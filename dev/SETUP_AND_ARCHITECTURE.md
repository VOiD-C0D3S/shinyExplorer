# `shinyExplorer` — Setup Log & Core Architecture Guide

This document logs every setup step performed to bootstrap `shinyExplorer` (and its Antigravity AI workflow) inside `d:/VO_i_D`, followed by a detailed explanation of every core module.

---

## Part 1: Complete Setup Log (Reproducible Reference)

### 1.1 Windows & R 4.5.2 Environment
1. **Verified local toolchain**:
   - Git: `C:\Program Files\Git\cmd\git.exe`
   - R: `C:\Program Files\R\R-4.5.2\bin\x64\Rscript.exe` (plus `rtools45` at `C:\rtools45` for building source packages on Windows).
   - IDEs present: `RStudio` and `Positron`.
2. **Added R 4.5.2 to Windows User `PATH`**:
   - Appended `C:\Program Files\R\R-4.5.2\bin\x64` to the User `PATH` environment variable so `Rscript` works directly in new terminals.
   - *PowerShell note*: Never run bare `r` in PowerShell (it is an alias for `Invoke-History`); always run `Rscript` or `R.exe`.
3. **Installed CRAN Packages**:
   - Target user library: `C:/Users/vtslg/AppData/Local/R/win-library/4.5`
   - Installed: `devtools`, `usethis`, `roxygen2`, `testthat`, `shiny`, `bslib`, `htmltools`, `fs`, `jsonlite`, `cli` (and dependencies) from `https://cloud.r-project.org`.

### 1.2 Master Workspace vs. Project Repository
`d:/VO_i_D` is kept as the **parent container** for all future projects. Each package/project lives in its own subfolder with its own Git repository:
- Project directory: `d:/VO_i_D/shinyExplorer/`
- Git initialized on branch `main`: `git -C "d:\VO_i_D\shinyExplorer" init -b main`
- Core package files:
  - `DESCRIPTION`: Declares `Depends: R (>= 4.2.0)`, `Imports: fs, htmltools, shiny`, `Suggests: bslib, testthat (>= 3.0.0)`, `Roxygen: list(markdown = TRUE)`, and `Config/testthat/edition: 3`.
  - `LICENSE`: MIT license header.
  - `.gitignore`: Excludes RStudio artifacts, `*.Rcheck/`, `*.tar.gz`, `docs/` (for `pkgdown`), `Meta/`, `inst/doc/`.
  - `.Rbuildignore`: Excludes `^.*\.Rproj$`, `^\.Rproj\.user$`, `^\.agents$`, `^dev$`, `^GEMINI\.md$`, `^LICENSE\.md$` so developer/AI files never trigger `R CMD check` NOTEs.

### 1.3 Antigravity AI Setup (Zero → Hero Hierarchy)
Antigravity discovers customizations hierarchically by walking up from the project folder to the repository/workspace root:

1. **Level 1 — Workspace Rule (`d:/VO_i_D/GEMINI.md`)**:
   - Applies to *every* project inside `d:/VO_i_D`.
   - Encodes your Windows R 4.5.2 path, PowerShell `r` alias warning, native pipe (`|>`), `snake_case`, `roxygen2`, and `testthat` edition 3 standards.
2. **Level 1 — Project Rule (`d:/VO_i_D/shinyExplorer/GEMINI.md`)**:
   - Applies specifically to `shinyExplorer`.
   - Enforces: never hand-edit `NAMESPACE`/`man/*.Rd` (use `devtools::document()`), bundle frontend assets via `htmltools::htmlDependency()`, route all FS reads/writes through `R/provider.R` root jails, and keep UI slots/hooks modular.
3. **Level 2 — On-Demand Skills (`d:/VO_i_D/shinyExplorer/.agents/skills/`)**:
   - `r-pkg-check/SKILL.md`: Step-by-step `devtools::document()` → `devtools::test()` → `devtools::check()` verification loop.
   - `shiny-ui-verify/SKILL.md`: Workflow to launch `run_demo()` and verify the modal UI in a browser.

### 1.4 Daily Development Commands
Run from `d:/VO_i_D/shinyExplorer`:

```powershell
# 1. Regenerate NAMESPACE and man/*.Rd documentation from roxygen2 comments
Rscript -e "devtools::document()"

# 2. Run unit & Shiny testServer tests
Rscript -e "devtools::test()"

# 3. Install package locally into your R-4.5.2 user library
Rscript -e "devtools::install(upgrade = FALSE)"

# 4. Run full CRAN checks (target: 0 errors, 0 warnings, 0 notes)
Rscript -e "devtools::check()"

# 5. Launch the interactive Windows Explorer demo app
Rscript -e "shinyExplorer::run_demo()"
```

---

## Part 2: Core Modules Explained in Detail

### Architecture Data Flow

```mermaid
sequenceDiagram
    participant User as Browser User
    participant JS as inst/www/js/explorer.js
    participant Srv as R/explorer_server.R
    participant Prov as R/provider.R & R/hooks.R
    participant App as Host Shiny App

    User->>JS: Clicks "Open File..." / double-clicks folder
    JS->>Srv: Shiny.setInputValue("xpl_nav", {root, rel_path})
    Srv->>Prov: provider_resolve() + provider_list()
    Prov-->>Srv: Root-jailed file metadata data.frame
    Srv->>Prov: filter_fn() + sort_entries_df() + icon_fn() + columns
    Srv-->>JS: session$sendCustomMessage("xpl-state", payload)
    JS-->>User: Re-renders Breadcrumbs, Tree, Details/Grid, Preview
    User->>JS: Selects file & clicks "Open"
    JS->>Srv: Shiny.setInputValue("xpl_confirm", timestamp)
    Srv->>Prov: validate_fn(selection, mode, save_name)
    Srv-->>App: Updates returned reactive() list & closes modal
```

---

### Module 1: `R/provider.R` — Secure Filesystem Abstraction & Root Jail

**Purpose**: Separates *where files come from* from *how the Explorer modal renders them*. Every filesystem operation goes through S3 generics so future backends (e.g., S3 buckets, remote APIs, databases) can implement the exact same methods without changing `explorer_server()`.

**Key Functions**:
- `local_provider(roots, show_hidden = FALSE, allow_mkdir = FALSE)`:
  - Validates that `roots` is a non-empty character vector of existing directories.
  - Auto-names unnamed roots using `basename()` and deduplicates names with `make.unique()`.
  - Resolves every root to its canonical physical path via `fs::path_real(fs::path_abs(path))`.
- `provider_resolve(provider, root, rel_path = "", must_exist = TRUE)`:
  - **Security boundary**: Rejects unknown `root` names, null bytes (`charToRaw()`), absolute/drive-prefixed paths (`^(/|[A-Za-z]:)`), and `..` traversal segments via `normalize_rel_path()`.
  - Resolves symlinks using `fs::path_real()` (or resolves the parent directory when `must_exist = FALSE`, e.g., for `mkdir` or `save` mode) and verifies containment via `assert_inside_root()` (`fs::path_has_parent(resolved_real, root_real)`).
- `provider_list(provider, root, rel_path = "", include_hidden = NULL)`:
  - Lists entries via `fs::dir_ls()` and `fs::file_info()`.
  - Filters out any symlink whose `fs::path_real()` points outside the allowed `root_path`.
  - Computes friendly `size` labels (`format_bytes()`), Windows-style `type` labels (`"File folder"`, `"CSV File"`), and sorts folders ahead of files alphabetically.
- `provider_tree(provider, root, rel_path = "")`:
  - Returns immediate child subdirectories used to lazily expand nodes in the left navigation pane.
- `provider_mkdir(provider, root, rel_path = "", name)`:
  - Enforces `allow_mkdir = TRUE`, validates folder names against Windows/POSIX forbidden characters (`validate_entry_name()` / `is_invalid_filename()`), and creates the folder safely inside the root jail.
- `provider_preview(provider, root, rel_path = "", max_bytes = 24576L)`:
  - Returns safe preview payloads:
    - `"dir"`: item count inside the folder.
    - `"image"` (`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg` up to 2 MB): base64-encoded data URI via `base64_encode_raw()`.
    - `"text"` (code/text/config extensions or extensionless small files with no null bytes): reads up to `max_bytes` and normalizes UTF-8 via `iconv()`.
    - `"binary"`: metadata only.

---

### Module 2: `R/hooks.R` — Pluggable Behavior & Details Columns

**Purpose**: Lets Shiny developers customize icons, filtering, validation, and Details-view columns using plain R functions—without touching JavaScript or CSS.

**Key Functions**:
- `explorer_column(id, label, width = NULL, align = c("left", "right", "center"), fn = NULL)` and `explorer_columns(..., include_defaults = TRUE)`:
  - Builds the column layout for Details view. Defaults are `Name`, `Date modified`, `Type`, and `Size`.
  - Any custom column supplies `fn = function(item) ...`, which runs server-side per row and sends formatted strings to the frontend grid.
- `default_icon_fn(item)`:
  - Maps directories and file extensions to built-in SVG icon keys (`"folder"`, `"code"`, `"table"`, `"data"`, `"doc"`, `"image"`, `"archive"`, `"file"`).
  - Custom `icon_fn` hooks can return either a built-in key or raw inline `<svg>...</svg>` / HTML markup.
- `default_filter_fn(items, query = "", ext_filter = NULL)`:
  - Filters by case-insensitive substring match on `name` and optional extension filters while **always keeping folders** so users can continue browsing into subdirectories.
- `default_validate_fn(selection, mode = c("file", "files", "dir", "save"), save_name = NULL)`:
  - Enforces mode-specific rules before confirmation (e.g., `"file"` rejects folders and multi-selection; `"dir"` allows 0 or 1 folder; `"save"` validates filename characters via `is_invalid_filename()`).

---

### Module 3: `R/theme.R` — Three-Tier CSS & `bslib` Theming

**Purpose**: Solves `shinyFiles`'s rigid styling by giving developers effortless visual control at three layers:

1. **Tier 1 — CSS Custom Properties (`--xpl-*`)**:
   - `explorer_theme()` accepts `accent` and a `tokens = list(...)` map (automatically prefixing `--xpl-` if omitted) and emits scoped inline CSS variables directly onto `.xpl-modal`.
2. **Tier 2 — Automatic `bslib` / Bootstrap 5 Inheritance**:
   - In `inst/www/css/explorer.css`, default tokens read Bootstrap 5 variables (`--bs-body-font-family`, `--bs-body-bg`, `--bs-tertiary-bg`, `--bs-border-color`, `--bs-body-color`, `--bs-primary`) with clean fallbacks so classic `fluidPage()` apps still look polished.
3. **Tier 3 — Presets & Raw CSS Injection**:
   - `preset` switches `[data-xpl-preset="..."]` between `"win11"`, `"win11_dark"`, `"minimal"`, and `"compact"`.
   - `custom_css` and `class` attach scoped `<style>` tags and custom class names directly to the modal container.

---

### Module 4: `R/slots.R` — Pluggable Modal Slots

**Purpose**: Gives developers "plugin points" inside the Explorer modal without forking the package.

**Key Functions**:
- `explorer_slot(ui, server = NULL)`:
  - Wraps either static `htmltools` tags OR a full Shiny module pair (`ui = function(id) ...`, `server = function(id, state) ...`).
- `explorer_slots(toolbar = NULL, sidebar = NULL, preview = NULL, footer = NULL)`:
  - **4 Plug-In Regions**:
    - `toolbar`: Left side of the command bar (custom action buttons/toggles).
    - `sidebar`: Below the `Locations` folder tree (pinned shortcuts, dataset links, filters).
    - `preview`: Replaces the right-hand preview pane (e.g., live `.rds` summary, `ggplot2` preview, CSV `head()`).
    - `footer`: Next to the status text in the bottom action bar.
  - Every `server(id, state)` receives a shared reactive `state` object containing `root()`, `rel_path()`, `full_path()`, `selection()`, `active_item()`, `mode`, `navigate(root, rel_path)`, and `refresh()`.

---

### Module 5: `R/explorer_ui.R` & `R/explorer_server.R` — Modal Shell & State Engine

**UI Entry Points (`R/explorer_ui.R`)**:
- `explorer_dependency()`: Bundles `inst/www/css/explorer.css` and `inst/www/js/explorer.js` via `htmltools::htmlDependency()`.
- `explorer_button(id, label, icon, class, ...)`: Drop-in button whose `NS(id, "trigger")` ID automatically opens the matching `explorer_server(id, ...)`.
- `explorer_ui(id)` + `open_explorer(ctrl)` / `close_explorer(ctrl)`: Allows launching the modal programmatically from any custom trigger.
- `build_explorer_modal(...)`: Constructs the 5-part Windows Explorer DOM inside `.xpl-overlay`:
  1. `.xpl-titlebar` (Explorer icon, title, maximize/restore, close)
  2. `.xpl-toolbar` (New Folder button, `toolbar` slot, Details/Grid switcher, Preview toggle)
  3. `.xpl-navstrip` (Back, Forward, Up, Refresh, clickable breadcrumbs / editable address bar, Search box)
  4. `.xpl-body` (3-pane split: Sidebar tree + `sidebar` slot | Center Details/Grid view | Right Preview pane / `preview` slot)
  5. `.xpl-footer` (`File name:` box, filetype filter `<select>`, item count + validation banner, `footer` slot, `Open`/`Select Folder`/`Save` + `Cancel`)

**Server State Machine (`R/explorer_server.R`)**:
- **Lazy DOM Insertion**: Calls `shiny::insertUI("body", "beforeEnd", ...)` on the first `open_modal()` call, keeping initial page load lightweight.
- **Navigation History**: Tracks `back_stack` and `forward_stack` inside `state <- reactiveValues(...)` via `navigate_to()`.
- **Reactive Pipeline**: `raw_items()` → `visible_items()` (applies `filter_fn` and `sort_entries_df()` keeping folders grouped first) → `selected_items()`.
- **Client Sync**: Whenever state changes while open, an `observe()` serializes the snapshot (`breadcrumbs`, `tree`, `columns`, `items`, `preview`, `validation_msg`, `filename_display`) via `session$sendCustomMessage("xpl-state", payload)`.
- **Return Value**: Returns a `shiny::reactive()` containing `NULL` initially, and upon confirmation a list with `paths`, `rel_paths`, `root`, `names`, `mode`, and `is_dir` (plus `exists` in `"save"` mode), with `open`/`close` attributes attached.
- **Testability Note**: Event observers use default `ignoreInit = FALSE` (and `ignoreNULL = FALSE` on `xpl_select`) so `shiny::testServer()` triggers on the very first `session$setInputs()` call just like live browser events.

---

### Module 6: `inst/www/css/explorer.css` & `inst/www/js/explorer.js` — Windows Explorer UX

**Styling (`explorer.css`)**:
- Scoped inside `.xpl-overlay` / `.xpl-modal` so host app CSS is unaffected.
- Uses CSS Grid for pixel-aligned dynamic columns in Details view (`.xpl-details-header` + `.xpl-row`) and auto-fill responsive cards in Grid view (`.xpl-card`).
- Responsive breakpoint at `@media (max-width: 760px)` narrows the sidebar and hides the preview pane on small viewports.

**Interactivity (`explorer.js`)**:
- Uses delegated event listeners on `.xpl-overlay` bound once per modal (`data-xpl-bound="1"`).
- **Selection**: Single-click, `Ctrl/Cmd+Click` multi-toggle, and `Shift+Click` range selection (when `mode === "files"`).
- **Navigation**: Double-click folder to enter, double-click file to confirm, click breadcrumb segments, or click address bar empty space to type a relative path directly.
- **Inline New Folder**: Renders an inline `.xpl-mkdir-bar` inside the main pane rather than blocking browser `prompt()` dialogs.
- **Keyboard Shortcuts**: `ArrowUp`/`ArrowDown` move selection, `Enter` opens folder or confirms, `Backspace` / `Alt+Up` goes up a directory, `Alt+Left`/`Alt+Right` navigate history, `Ctrl+F` focuses search, and `Escape` closes the modal.

---

### Module 7: Tests & Demo (`tests/testthat/` & `inst/examples/app.R`)
- `tests/testthat/test-provider.R`: Verifies root validation, traversal/`..`/absolute path rejection, hidden file toggles, tree listing, `mkdir`, and text/dir previews.
- `tests/testthat/test-theme-slots.R`: Verifies CSS token normalization, slot wrapping, custom columns, icon mapping, filtering, and validation hooks.
- `tests/testthat/test-explorer-server.R`: Uses `shiny::testServer()` to test navigation, history stacks, confirmation validation, `mkdir`, and `"save"` mode resolution.
- `inst/examples/app.R` (`run_demo()`): Demonstrates 3 configurations side-by-side inside a `bslib::page_fluid()` app (Standard + custom column, `win11_dark` + Grid + pluggable sidebar & preview modules, and `minimal` + purple accent + Save As mode).
