# shinyExplorer 0.0.0.9000

## New features

* Initial Windows File Explorer-style modal file/directory picker for Shiny (`explorer_button()`, `explorer_ui()`, `explorer_server()`, `open_explorer()`, `close_explorer()`).
* Root-jailed local filesystem provider (`local_provider()`) built on `fs` with path-traversal and symlink-escape protection.
* Three-tier theming (`explorer_theme()`) with `win11`, `win11_dark`, `minimal`, and `compact` presets, `--xpl-*` CSS variables, `bslib` inheritance, and custom CSS support.
* Pluggable UI/server slots (`explorer_slots()`, `explorer_slot()`) for `toolbar`, `sidebar`, `preview`, and `footer`, plus customizable `columns` and behavior hooks (`icon_fn`, `filter_fn`, `validate_fn`).
* Interactive demo app (`run_demo()`) and `testthat` / `shiny::testServer()` test suite.
