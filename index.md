# shinyExplorer

A modern, Windows File Explorer-inspired file and directory chooser
modal for **R Shiny**, built with custom CSS variable theming, `bslib`
integration, and pluggable UI/server slots.

## Features

- **Windows Explorer-style UX**: Three-pane modal with interactive
  drag/keyboard pane resizing, a collapsible folder tree (`Locations`),
  clickable breadcrumbs & editable address bar, Back / Forward / Up /
  Refresh navigation, live folder search, **Details** (sortable columns)
  and **Grid** views, collapsible Preview pane (with structured CSV/TSV
  table previews, directory counts, and clear empty/error states), and
  keyboard shortcuts (`ArrowUp`/`ArrowDown`, `Enter`, `Backspace`,
  `Alt+Left`/`Right`/`Up`, `Ctrl+F`, `Escape`).
- **Four Picker Modes**: Single file (`"file"`), multi-file (`"files"`),
  directory (`"dir"`), and Save As (`"save"`), plus optional inline
  folder creation (`allow_mkdir = TRUE`).
- **Three-Tier Theming**:
  - Built-in presets (`"win11"`, `"win11_dark"`, `"minimal"`,
    `"compact"`).
  - Automatic Bootstrap 5 / `bslib` CSS variable inheritance
    (`--bs-body-bg`, `--bs-primary`, `--bs-border-color`, etc.).
  - Scoped `--xpl-*` CSS tokens (`accent`, `tokens = list(...)`) and
    `custom_css` overrides via
    [`explorer_theme()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_theme.md).
- **Pluggable Architecture**:
  - **UI/Server Slots**
    ([`explorer_slots()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_slots.md) +
    [`explorer_slot()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_slot.md)):
    Plug custom HTML tags or full Shiny modules into `toolbar`,
    `sidebar`, `preview`, or `footer`.
  - **Behavior Hooks**: Customize `columns`
    ([`explorer_columns()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_columns.md)
    /
    [`explorer_column()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_column.md)),
    `icon_fn`, `filter_fn`, and `validate_fn`.
- **Root-Jailed Security**:
  [`local_provider()`](https://vatsal9195.github.io/shinyExplorer/reference/local_provider.md)
  normalizes paths with `fs`, blocking `..` traversal, drive-prefix
  escapes, and escaping symlinks outside configured `roots`.

## Installation

Install locally from the repository directory:

``` r

# install.packages("devtools")
devtools::install()
```

Or from GitHub once pushed:

``` r

devtools::install_github("Vatsal9195/shinyExplorer")
```

## Quick Start

``` r

library(shiny)
library(shinyExplorer)

ui <- fluidPage(
  titlePanel("shinyExplorer Quick Start"),
  explorer_button("picker", "Open File...", icon = icon("folder-open")),
  verbatimTextOutput("selected")
)

server <- function(input, output, session) {
  picked <- explorer_server(
    id = "picker",
    roots = c(Home = fs::path_home()),
    mode = "file",
    allow_mkdir = TRUE
  )

  output$selected <- renderPrint(picked())
}

shinyApp(ui, server)
```

## Custom Themes & Pluggable Slots

``` r

theme <- explorer_theme(
  preset = "win11_dark",
  accent = "#4cc2ff",
  tokens = list(radius = "12px"),
  custom_css = ".xpl-titlebar { border-bottom-width: 2px; }"
)

slots <- explorer_slots(
  sidebar = explorer_slot(
    ui = function(id) {
      ns <- NS(id)
      actionButton(ns("jump_home"), "Jump to Home", class = "btn btn-sm btn-outline-info w-100")
    },
    server = function(id, state) {
      moduleServer(id, function(input, output, session) {
        observeEvent(input$jump_home, state$navigate("Home", ""))
      })
    }
  )
)
```

## Interactive Demo

Launch the bundled multi-example Shiny app (standard file picker with
custom column, dark theme with pluggable sidebar/preview slots, and Save
As mode):

``` r

shinyExplorer::run_demo()
```

## Documentation & Community

- Full documentation & articles:
  <https://vatsal9195.github.io/shinyExplorer/>
- Contributing guide:
  [CONTRIBUTING.md](https://vatsal9195.github.io/shinyExplorer/CONTRIBUTING.md)
- Code of Conduct:
  [CODE_OF_CONDUCT.md](https://vatsal9195.github.io/shinyExplorer/CODE_OF_CONDUCT.md)
- Security policy:
  [SECURITY.md](https://vatsal9195.github.io/shinyExplorer/SECURITY.md)

## License

MIT — see [LICENSE](https://vatsal9195.github.io/shinyExplorer/LICENSE)
and [LICENSE.md](https://vatsal9195.github.io/shinyExplorer/LICENSE.md).
