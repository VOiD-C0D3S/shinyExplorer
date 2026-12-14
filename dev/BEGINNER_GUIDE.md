# `shinyExplorer` — Plain-English Guide for Beginners

If you know basic R (`function()`, `list()`, `data.frame`) and have never built an R package before, here is how everything in `shinyExplorer` works without the jargon.

---

## 1. First: What Is an R Package, Really?

Normally, you write R code in a single `.R` script. An **R package** is just a standardized folder layout so you (or anyone else) can load your code with `library(shinyExplorer)` and get help pages, tests, and browser files bundled cleanly:

* **`DESCRIPTION`**: The label on the box — package name, version, description, and which helper packages it relies on (`shiny`, `fs`, `htmltools`).
* **`R/`**: All your R functions, split neatly by job.
* **`inst/www/`**: Files meant for the web browser (`.css` for styling, `.js` for clicks and keyboard shortcuts).
* **`man/` & `NAMESPACE`**: Help pages and the list of public functions. **You never edit these by hand** — running `devtools::document()` reads the `#'` comments above your R functions and writes them for you.
* **`tests/`**: Automated checks (`devtools::test()`) that pretend to click through your code and verify nothing broke.

---

## 2. How the Core Modules Work (The "Office Building" Analogy)

Imagine the Explorer popup window is a secure **filing office** inside your Shiny app. Each file in `R/` and `inst/www/` has one clear job:

### 1. `R/provider.R` — The Security Guard & Filing Clerk
* **The problem**: A Shiny app runs on a computer/server. If a web user could type `../../secret_passwords.txt`, that would be dangerous.
* **What this file does**:
  * You give `local_provider()` a list of **approved folders** (`roots`).
  * **The Guard (`provider_resolve()`)**: Checks every folder or file request to make sure nobody can sneak outside those approved folders (blocking `..`, drive tricks, or shortcut links pointing elsewhere).
  * **The Clerk (`provider_list()`, `provider_tree()`, `provider_mkdir()`, `provider_preview()`)**: Reads file names, sizes, and modified dates, creates new folders safely (if allowed), and reads safe text/image previews.
* **Why it's separate**: Later, if you want to browse files in Amazon S3 or a database instead of a local disk, you only swap the provider — the rest of the UI stays identical.

### 2. `R/hooks.R` — The Swappable Rulebook
* **The problem**: One app wants `.csv` icons and a 4-column table; another app wants custom rules or an extra column.
* **What this file does**: Provides small default functions that app developers can replace anytime:
  * `default_icon_fn()`: Picks which icon name goes next to each file (`"folder"`, `"table"`, `"code"`, `"image"`, etc.).
  * `default_filter_fn()`: Handles typing in the Search box and file-type dropdown (while keeping folders visible so you can still open them).
  * `default_validate_fn()`: Checks rules before closing (e.g., *"You can't pick a folder when the app asked for a file"*).
  * `explorer_columns()` / `explorer_column()`: Defines the table columns (`Name`, `Date modified`, `Type`, `Size`, plus any custom column you write in R).

### 3. `R/theme.R` — The Paint & Styling Controls
* **The problem**: Older packages like `shinyFiles` were hard to restyle when you wanted dark mode, rounded corners, or brand colors.
* **What this file does**: `explorer_theme()` lets you style the modal in plain R without writing messy CSS overrides:
  * Pick a preset: `"win11"`, `"win11_dark"`, `"minimal"`, or `"compact"`.
  * Change the highlight color with `accent = "#0067c0"`.
  * Tweak details with `tokens = list(radius = "12px")` or pass `custom_css = "..."`.
  * If the host app already uses `bslib`, the CSS automatically picks up its colors and font.

### 4. `R/slots.R` — The LEGO Plug-In Ports
* **The problem**: Sometimes a developer wants to add their *own* button, favorite-folder shortcut, or live `.rds`/plot preview inside the popup window.
* **What this file does**: `explorer_slots()` opens 4 plug-in sockets inside the popup:
  * `toolbar` (top button strip)
  * `sidebar` (left panel under Locations)
  * `preview` (right-hand panel)
  * `footer` (bottom bar next to status text)
* Using `explorer_slot(ui, server)`, you can plug in either static HTML tags or a mini Shiny module that reacts whenever the user clicks a different file or folder.

### 5. `R/explorer_ui.R` & `R/explorer_server.R` — The Window & The Brain
* **`R/explorer_ui.R` (What gets placed on the page)**:
  * `explorer_button()` creates the "Browse..." button on your app.
  * `build_explorer_modal()` builds the Windows Explorer-style HTML skeleton (title bar, Back/Forward/Up buttons, address bar, search box, 3-pane body, bottom `File name:` + `Open`/`Cancel` buttons).
* **`R/explorer_server.R` (The Brain on the R server)**:
  * Opens/closes the modal when clicked (or via `open_explorer()`).
  * Remembers your current folder and Back/Forward history.
  * Runs the pipeline: ask `provider.R` for files -> filter & sort them -> attach icons/columns from `hooks.R` -> send the neat JSON summary to the browser.
  * When the user clicks **Open** / **Save**, validates the choice and returns the chosen file path(s) to your app as a standard Shiny `reactive()`.

### 6. `inst/www/css/explorer.css` & `inst/www/js/explorer.js` — The Look & Hands in the Browser
* Remember: **R lives on the server**, while **the user's clicks happen inside Chrome/Edge**.
* **`explorer.css`**: Makes the popup look like Windows 11 File Explorer (light/dark colors, clean spacing, Details table vs. Grid tiles, preview pane).
* **`explorer.js`**: Catches mouse clicks, double-clicks, `Ctrl+Click` / `Shift+Click` multi-select, and keyboard keys (`ArrowUp/Down`, `Enter`, `Backspace`, `Ctrl+F`, `Escape`) in the browser, draws the rows/cards smoothly, and messages `explorer_server.R` whenever R needs to load a folder or confirm a selection.

---

## 3. Putting It All Together in 5 Lines of App Code

When someone uses your package in a Shiny app, all of that complexity hides behind two simple calls:

```r
# In UI:
explorer_button("my_picker", "Open File...")

# In Server:
picked <- explorer_server("my_picker", roots = c(Home = fs::path_home()))
# Whenever the user clicks Open, picked()$paths has the chosen file path!
```
