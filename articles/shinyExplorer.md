# Get Started with shinyExplorer

`shinyExplorer` provides a Windows File Explorer-inspired modal file and
directory chooser for Shiny applications. It combines a familiar
three-pane desktop layout (navigation tree, details/grid file view, and
preview pane) with root-jailed server filesystem access, three-tier
theming, and pluggable UI/server slots.

![Modal anatomy, pluggable slots, and behavior
hooks](../reference/figures/explorer-anatomy.svg)

Modal anatomy, pluggable slots, and behavior hooks

## Installation

Install the development version from GitHub:

``` r

# install.packages("devtools")
devtools::install_github("voidlogiclabs/shinyExplorer")
```

To try the bundled multi-example Shiny app immediately:

``` r

shinyExplorer::run_demo()
```

## Minimal Shiny App

Every picker pairs a UI trigger
([`explorer_button()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_button.md))
with
[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md)
using a matching module `id`:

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

## Return Value Structure

[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md)
returns a
[`shiny::reactive()`](https://rdrr.io/pkg/shiny/man/reactive.html)
expression whose value is `NULL` until the user confirms a selection.
Once confirmed, it evaluates to a named list:

| Field | Description |
|:---|:---|
| `paths` | Character vector of resolved absolute path(s) on the server. |
| `rel_paths` | Character vector of path(s) relative to `root`. |
| `root` | Name of the selected root directory. |
| `names` | Base file or folder name(s). |
| `mode` | Picker mode (`"file"`, `"files"`, `"dir"`, or `"save"`). |
| `is_dir` | Logical indicating whether the selection is a directory. |
| `exists` | Logical (only in `"save"` mode) indicating if the target already exists. |

## Picker Modes

[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md)
supports four selection modes via `mode`:

- **`"file"`**: Select a single existing file (double-clicking a file
  confirms immediately).
- **`"files"`**: Multi-select files using `Ctrl+Click` or `Shift+Click`.
- **`"dir"`**: Choose an existing folder (or confirm with no item
  selected to pick the current folder).
- **`"save"`**: Enter or pick a filename in the editable footer input;
  `validate_fn` checks for invalid filename characters and reports
  `exists = TRUE/FALSE`.

### Multi-File Selection (`"files"`) and Grid View

``` r

ui <- fluidPage(
  explorer_button("multi", "Select CSV Files..."),
  tableOutput("summary")
)

server <- function(input, output, session) {
  picked <- explorer_server(
    id = "multi",
    roots = c(Data = tempdir()),
    mode = "files",
    view = "grid",
    filetypes = c("csv", "tsv")
  )

  output$summary <- renderTable({
    res <- picked()
    req(res)
    data.frame(
      file = res$names,
      rel_path = res$rel_paths,
      bytes = file.info(res$paths)$size
    )
  })
}
```

### Directory Selection (`"dir"`)

In `"dir"` mode, users can click a folder and press **Select Folder**,
or confirm with nothing selected to choose the currently open directory:

``` r

ui <- fluidPage(
  explorer_button("folder", "Choose Output Folder..."),
  verbatimTextOutput("folder_contents")
)

server <- function(input, output, session) {
  picked <- explorer_server(
    id = "folder",
    roots = c(Workspace = tempdir()),
    mode = "dir",
    title = "Select Output Directory",
    allow_mkdir = TRUE,
    show_preview = FALSE
  )

  output$folder_contents <- renderPrint({
    res <- picked()
    req(res)
    list(selected = res$paths, files = list.files(res$paths))
  })
}
```

### Save As (`"save"`) with Overwrite Check

``` r

ui <- fluidPage(
  explorer_button("save_btn", "Export Report..."),
  textOutput("save_status")
)

server <- function(input, output, session) {
  save_target <- explorer_server(
    id = "save_btn",
    roots = c(Reports = tempdir()),
    mode = "save",
    default_filename = "summary.csv",
    filetypes = list("CSV files" = "csv", "All files" = "*"),
    allow_mkdir = TRUE
  )

  status_msg <- reactiveVal("No export yet.")

  observeEvent(save_target(), {
    res <- save_target()
    req(res)
    if (isTRUE(res$exists)) {
      showNotification(paste("Overwriting", res$names), type = "warning")
    }
    utils::write.csv(head(mtcars), res$paths, row.names = FALSE)
    status_msg(paste("Saved to:", res$paths))
  })

  output$save_status <- renderText(status_msg())
}
```

## Multiple Roots, Initial Location, and Modal Options

Provide multiple named directories in `roots`, start inside a specific
subfolder using `default_root` and `default_path`, and toggle dotfiles
with `show_hidden`:

``` r

picked <- explorer_server(
  id = "project_browser",
  roots = c(Project = getwd(), Temp = tempdir()),
  default_root = "Project",
  default_path = "R",
  title = "Browse R Sources",
  view = "details",
  show_preview = TRUE,
  show_hidden = FALSE
)
```

You can also mount multiple independent
[`explorer_button()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_button.md)
/
[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md)
pairs with distinct `id`s on the same page (see
[`shinyExplorer::run_demo()`](https://voidlogiclabs.github.io/shinyExplorer/reference/run_demo.md)
for a three-picker `bslib` dashboard example).

## Programmatic Open and Close

If you want to launch or dismiss the modal from custom server logic (for
example, a row button, menu item, or background timer) instead of
[`explorer_button()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_button.md),
mount the assets with
[`explorer_ui()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_ui.md)
and call
[`open_explorer()`](https://voidlogiclabs.github.io/shinyExplorer/reference/open_explorer.md)
/
[`close_explorer()`](https://voidlogiclabs.github.io/shinyExplorer/reference/open_explorer.md)
on the reactive returned by
[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md):

``` r

ui <- fluidPage(
  explorer_ui("picker"),
  actionButton("launch", "Choose Dataset"),
  actionButton("dismiss", "Force Close")
)

server <- function(input, output, session) {
  picked <- explorer_server("picker", roots = c(Data = tempdir()))

  observeEvent(input$launch, {
    open_explorer(picked)
  })

  observeEvent(input$dismiss, {
    close_explorer(picked)
  })
}
```

## Filtering by File Type

Pass `filetypes` as either a character vector of extensions or a named
list to populate the footer dropdown:

``` r

# Single extension filter + "All files (*.*)" fallback
explorer_server("csv_picker", roots = c(Data = tempdir()), filetypes = c("csv", "tsv"))

# Named filter groups
explorer_server(
  id = "multi_filter",
  roots = c(Project = getwd()),
  filetypes = list(
    "Tabular data" = c("csv", "tsv", "parquet"),
    "R scripts"    = c("r", "rmd", "qmd"),
    "All files"    = "*"
  )
)
```

## Built-in UX and Keyboard Shortcuts

Inside the open modal, users can navigate with:

- **Mouse**: Click breadcrumbs or edit the address bar directly,
  expand/collapse the `Locations` tree, switch between **Details**
  (sortable columns) and **Grid** views, and toggle the **Preview**
  pane.
- **Keyboard**:
  - `ArrowUp` / `ArrowDown`: Move selection in the active folder.
  - `Enter`: Open selected folder or confirm selected file (or submit in
    `"save"` mode).
  - `Backspace` / `Alt+Up`: Navigate to the parent directory.
  - `Alt+Left` / `Alt+Right`: Navigate Back and Forward in history.
  - `Ctrl+F` (or `Cmd+F` on macOS): Focus the live folder search box.
  - `Escape`: Cancel and close the modal.

## Next Steps

- Customize presets, `bslib` inheritance, and `--xpl-*` CSS variables in
  [`vignette("theming")`](https://voidlogiclabs.github.io/shinyExplorer/articles/theming.md).
- Add custom UI/server plugins, columns, and hooks in
  [`vignette("pluggable-slots-and-hooks")`](https://voidlogiclabs.github.io/shinyExplorer/articles/pluggable-slots-and-hooks.md).
- Learn about root-jailing and custom storage backends in
  [`vignette("providers-and-security")`](https://voidlogiclabs.github.io/shinyExplorer/articles/providers-and-security.md).
