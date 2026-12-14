# Project Rules: `shinyExplorer`

`shinyExplorer` is a CRAN-ready R package providing a modern, Windows File Explorer-inspired, themeable, and pluggable file/folder picker modal for Shiny.

## Architecture & Invariants
- **Package Packaging**:
  - Never edit `NAMESPACE` or `man/*.Rd` manually; always regenerate them with `devtools::document()`.
  - Keep `.Rbuildignore` updated so `.agents/`, `GEMINI.md`, and local dev notes do not trigger `R CMD check` NOTEs.
- **Web Assets**:
  - Place CSS, JS, and SVG assets under `inst/www/` and serve them exclusively through `htmltools::htmlDependency()`.
  - Do not rely on jQuery for new UI logic; keep client-side code in clean vanilla ES6 (`inst/www/js/explorer.js`) paired with Shiny custom message handlers and inputs.
  - Scope all styling under `.xpl-modal` using `--xpl-*` CSS custom properties so `explorer_theme()` and `bslib` themes work cleanly without leaking styles into host apps.
- **Filesystem Security**:
  - All filesystem operations MUST go through the `provider` abstraction (`R/provider.R`).
  - Every path received from the client must be normalized and verified to remain strictly inside the configured `roots` (blocking `..` traversal and symlink escapes).
- **Pluggability**:
  - Keep UI slots (`toolbar`, `sidebar`, `preview`, `footer`) modular via `explorer_slot()` / `explorer_slots()`, supporting `NULL`, static `htmltools` tags, or Shiny `ui`/`server` module pairs.
  - Keep behavior hooks (`icon_fn`, `filter_fn`, `validate_fn`, `columns`) cleanly separated in `R/hooks.R`.
