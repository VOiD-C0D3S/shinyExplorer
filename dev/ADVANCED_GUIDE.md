# `shinyExplorer` — Advanced Plain-English Guide

This guide goes deeper under the hood than [BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md), explaining **why** each engineering pattern in `shinyExplorer` is built the way it is—in plain English, without assuming prior R package or JavaScript experience.

---

## 1. How `R/provider.R` Works (Security + Swappable Storage)

If you open [R/provider.R](../R/provider.R), you will see two ideas working together: **S3 polymorphism** (so storage can be swapped later) and a **strict root jail** (so users can never read outside allowed folders).

### 1.1 Why `UseMethod(...)`? (S3 Object-Oriented R in Plain English)
In basic R, you write one function that directly calls `fs::dir_ls()`. The problem is: if tomorrow you want `shinyExplorer` to browse an Amazon S3 bucket or a database table instead of your hard drive, you would have to rewrite `explorer_server()`.

Instead, `R/provider.R` uses **S3 generics**—R's simplest built-in way to let one function name behave differently depending on what kind of object you pass it:
1. `local_provider()` returns a plain `list(...)` stamped with a label:
   `class = c("xpl_local_provider", "xpl_provider")`.
2. Functions like `provider_list(provider, ...)` just say `UseMethod("provider_list")`.
3. R looks at `class(provider)` and automatically calls `provider_list.xpl_local_provider(...)`.

**Why this is powerful**: `explorer_server()` only ever calls `provider_roots()`, `provider_resolve()`, `provider_list()`, `provider_tree()`, `provider_mkdir()`, and `provider_preview()`. It neither knows nor cares whether those files live on Windows, Linux, or in the cloud.

### 1.2 Walking Through the Root-Jail Security Chain
Web browsers cannot be trusted—someone can edit JS variables in DevTools and send `rel_path = "../../Windows/System32"` or a symlink pointing outside the project. `provider_resolve()` stops that in 4 layers:

1. **Root Allow-List Check**: `root` must match one of the named entries in `provider$roots` (already resolved to real canonical paths via `fs::path_real(fs::path_abs(...))` at startup).
2. **String Sanitization (`normalize_rel_path()`)**:
   - Checks raw bytes (`any(charToRaw(p) == as.raw(0x00))`) to block null-byte injection tricks (note: R's parser forbids writing `"\0"` directly inside string literals, so inspecting `charToRaw()` is both cleaner and safer).
   - Converts Windows `\` to `/`, blocks leading `/` or drive prefixes like `C:`, and rejects any `..` path segment.
3. **Real-Path Containment (`assert_inside_root()`)**:
   - If the target exists (`must_exist = TRUE`), `fs::path_real()` follows any symlinks or junctions to their *true* disk location, then `fs::path_has_parent(resolved_real, root_real)` verifies it is still inside the root directory.
   - **The `must_exist = FALSE` trick**: When creating a new folder (`provider_mkdir()`) or picking a new Save-As filename, the final file does not exist on disk yet—so `fs::path_real()` on the full path would fail. Instead, `provider_resolve()` resolves `fs::path_real()` on the **parent directory**, checks that the parent is inside the root jail, and appends the validated filename.
4. **Directory Listing Guard (`provider_list()`)**:
   - Even when listing a valid folder, a shortcut/symlink inside it might point *outside* the root. `provider_list()` runs `fs::path_real()` on every listed entry and silently filters out anything escaping `root_path`.

### 1.3 How Safe File Previews Work (`provider_preview()`)
Reading arbitrary files into a web page can crash the browser (e.g., a 500 MB binary file). `provider_preview()` protects the app by:
- Checking file size and extension first.
- For images (`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg`) under 2 MB: reading raw bytes with `readBin()` and encoding them with an internal pure-R base64 helper (`base64_encode_raw()`) into a `data:image/...;base64,...` URI—zero extra CRAN dependencies needed.
- For text/code files: reading at most `max_bytes` (`24576L` bytes = 24 KB), checking for binary `0x00` bytes so disguised binaries aren't dumped as garbage text, and normalizing UTF-8 via `iconv(..., sub = "\uFFFD")`.

---

## 2. How Namespacing & Pluggable Slots Work (`R/slots.R`, `R/explorer_ui.R`, `R/explorer_server.R`)

### 2.1 Why `NS(id)` Matters
In a Shiny app, every HTML element ID and input ID must be unique across the whole page. If a developer puts two file pickers on the same page (`"pick_file"` and `"pick_save"` in [inst/examples/app.R](../inst/examples/app.R)), their internal buttons (`trigger`, `xpl_nav`, `xpl_confirm`) would collide unless prefixed.

`shiny::NS(id)` turns `"xpl_nav"` into `"pick_file-xpl_nav"` in the UI, while `shiny::moduleServer(id, ...)` automatically strips `"pick_file-"` inside R so the server code just reads `input$xpl_nav`.

### 2.2 Nested Namespaces for Plug-In Slots
`explorer_slots()` takes that one step further:
- Suppose you pass a custom Shiny module into `sidebar = explorer_slot(ui = ..., server = ...)`.
- `build_explorer_modal()` renders `render_slot_ui(slots$sidebar, ns("slot_sidebar"))`, creating a *nested* namespace like `"pick_dark-slot_sidebar-jump_r"`.
- `explorer_server()` runs `sl$server("slot_sidebar", slot_state)`, passing a shared `slot_state` list of reactive functions:
  - `root()`, `rel_path()`, `full_path()` — where the user currently is
  - `selection()`, `active_item()` — which row(s) are currently highlighted
  - `mode` — `"file"`, `"files"`, `"dir"`, or `"save"`
  - `navigate(root, rel_path)` and `refresh()` — functions allowing a plugin (like a "Pinned Shortcuts" sidebar) to drive the Explorer directly!

### 2.3 Why `open_explorer()` Uses Attributes on a `reactive()`
Ideally, `picked <- explorer_server("my_id", ...)` behaves like a normal Shiny reactive (`picked()` returns `NULL` until confirmed, then returns the picked path list). At the same time, some apps want to open the modal from custom logic (`open_explorer(picked)`).

Attaching `attr(result_rx, "open") <- ...` and `attr(result_rx, "close") <- ...` lets `result_rx` stay a genuine `shiny::reactive()` callable function **and** carry programmatic open/close controls.

---

## 3. The Browser ↔ R Bridge (`explorer.js` ↔ `explorer_server.R`)

### 3.1 Why JSON State Snapshots Beat `renderUI()`
A common Shiny approach is `uiOutput("file_table")` + `renderUI(...)`. For a Windows Explorer modal, that has serious downsides: every click destroys and recreates the entire HTML table, losing scroll position, losing keyboard focus, and creating visible flicker.

Instead, `shinyExplorer` uses a clean split:
1. **R (`explorer_server.R`) is the single source of truth** for files, filtering, sorting, breadcrumbs, history stacks (`back_stack` / `forward_stack`), and validation.
2. Whenever anything changes while the modal is open, a single `observe()` packages the state into a plain R list and sends it over Shiny's WebSocket using `session$sendCustomMessage("xpl-state", payload)`.
3. **JS (`explorer.js`) updates only the DOM regions inside the already-open modal**, keeping keyboard focus and event listeners intact.

### 3.2 Two Subtle Shiny Pitfalls Solved in `shinyExplorer`
1. **`{ priority: "event" }` in JS**:
   By default, `Shiny.setInputValue("id", val)` ignores updates if `val` equals the previous value. Passing `{ priority: "event" }` in `explorer.js` guarantees that clicking **Refresh**, **Open**, or **ArrowUp** twice always reaches R.
2. **`ignoreInit = FALSE` in `observeEvent()`**:
   In `shiny::testServer()`, inputs start uninitialized (`NULL`). Using `ignoreInit = TRUE` on an `observeEvent` causes Shiny to treat the *very first* `session$setInputs()` call in a test as initialization and skip it! Keeping default `ignoreInit = FALSE` (combined with `ignoreNULL = TRUE`, or `ignoreNULL = FALSE` for `xpl_select` so clearing selection to empty also works) makes every event behave identically in both live browsers and `testServer()`.

### 3.3 Dynamic Columns from R to CSS Grid
In Details view, `explorer_columns()` defines each column's `id`, `label`, `width`, `align`, and optional `fn`.
- On the server, `serialize_items()` runs `cc$fn(row_list)` for every custom column and attaches `cells[[cc$id]]`.
- On the client, `explorer.js` joins all column widths (`cols.map(c => c.width).join(" ")`) into CSS `grid-template-columns` on both `.xpl-details-header` and every `.xpl-row`. That means custom columns added in R automatically align pixel-for-pixel with headers without editing CSS.

---

## 4. How the 3-Tier CSS System Works (`R/theme.R` + `explorer.css`)

1. **Isolation**: Every rule in [explorer.css](../inst/www/css/explorer.css) starts with `.xpl-overlay` or `.xpl-modal`, and uses `.xpl-overlay *, *::before, *::after { box-sizing: border-box; }` so host app styles (Bootstrap 3, Bootstrap 5, or plain HTML) don't break Explorer spacing, and Explorer doesn't alter host buttons or tables.
2. **CSS Custom Properties + `bslib` Inheritance**:
   Inside `.xpl-modal`, colors and dimensions are stored in variables like:
   ```css
   --xpl-bg: var(--bs-body-bg, #ffffff);
   --xpl-accent: var(--bs-primary, #0067c0);
   --xpl-border: var(--bs-border-color, #e2e8f0);
   ```
   If the app uses `bslib::bs_theme()`, `--bs-*` variables exist and Explorer inherits them automatically; otherwise it falls back cleanly to Windows 11 defaults.
3. **Overrides from R**: `explorer_theme()` writes `[data-xpl-preset="..."]` for built-in presets (`win11`, `win11_dark`, `minimal`, `compact`), applies `accent` / `tokens` as inline `--xpl-*` style properties on `.xpl-modal` (higher CSS specificity than defaults), and optionally injects `<style>` tags for `custom_css`.

---

## 5. Package Packaging & Testing Internals

* **Asset Serving (`explorer_dependency()`)**:
  Uses `system.file("www", package = "shinyExplorer")` (falling back to `"inst/www"` if unloaded) wrapped in `htmltools::htmlDependency()`. Shiny automatically mounts that folder on a local HTTP path and injects `<link>` and `<script>` tags once per page, even if you place 10 `explorer_button()` widgets on the screen.
* **`Imports` vs `Suggests` in `DESCRIPTION`**:
  Every package in `Imports` must actually be called in `R/`—otherwise `R CMD check` raises a NOTE (which happened with `jsonlite` before we removed it, since `shiny::sendCustomMessage()` already handles JSON serialization). Optional packages like `bslib` and `testthat` belong in `Suggests`.
* **Two-Layer Automated Tests (`tests/testthat/`)**:
  * Pure logic & security tests ([test-provider.R](../tests/testthat/test-provider.R), [test-theme-slots.R](../tests/testthat/test-theme-slots.R)).
  * Reactive module tests ([test-explorer-server.R](../tests/testthat/test-explorer-server.R)) using `shiny::testServer()` to drive `xpl_nav`, `xpl_history`, `xpl_select`, `xpl_mkdir`, `xpl_save_name`, and `xpl_confirm` in milliseconds without spinning up a browser.

---

## 6. Three Practical Recipes You Can Try Next

### Recipe A: Add a Custom Preview Plugin for `.csv` Files
```r
csv_preview <- explorer_slot(
  ui = function(id) {
    ns <- shiny::NS(id)
    shiny::tableOutput(ns("head_tbl"))
  },
  server = function(id, state) {
    shiny::moduleServer(id, function(input, output, session) {
      output$head_tbl <- shiny::renderTable({
        item <- state$active_item()
        shiny::req(item, !item$is_dir[[1L]], identical(item$ext[[1L]], "csv"))
        utils::read.csv(item$full_path[[1L]], nrows = 5)
      })
    })
  }
)
```

### Recipe B: Add a Custom Column + Validation Rule
```r
# Custom column showing uppercase extension
ext_col <- explorer_column("ext_tag", "Kind", width = "80px", fn = function(item) {
  if (isTRUE(item$is_dir)) "DIR" else toupper(item$ext)
})

# Custom validator requiring .csv files only
csv_only <- function(selection, mode, save_name = NULL) {
  base <- default_validate_fn(selection, mode = mode, save_name = save_name)
  if (!base$valid) return(base)
  if (mode == "file" && !identical(tolower(selection$ext[[1L]]), "csv")) {
    return(list(valid = FALSE, message = "Please pick a .csv file."))
  }
  list(valid = TRUE, message = "")
}
```

### Recipe C: Sketching a Custom Storage Provider
To support a virtual or remote source (e.g., an in-memory dataset list or S3), return an object with class `c("my_provider", "xpl_provider")` and implement methods for `provider_roots`, `provider_resolve`, `provider_list`, `provider_tree`, and `provider_preview`. Everything in `explorer_server()` and `explorer.js` will work automatically.
