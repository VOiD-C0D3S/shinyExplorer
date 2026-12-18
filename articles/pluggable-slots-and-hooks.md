# Pluggable Slots, Columns, and Behavior Hooks

`shinyExplorer` separates the core modal shell from domain-specific
extensions. You can inject custom UI or full Shiny modules into four
modal regions via
[`explorer_slots()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_slots.md),
append computed columns in Details view via
[`explorer_columns()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_columns.md),
and swap icon, filter, and validation behavior through plain R hook
functions.

![Modal anatomy, pluggable slots, and behavior
hooks](../reference/figures/explorer-anatomy.svg)

Modal anatomy, pluggable slots, and behavior hooks

## Pluggable UI/Server Slots

[`explorer_slots()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_slots.md)
accepts up to four slots corresponding to regions of the Explorer modal:

- `toolbar`: Left side of the command toolbar next to **New folder**.
- `sidebar`: Left navigation pane below the **Locations** folder tree.
- `preview`: Replaces the right-hand preview pane body.
- `footer`: Bottom status area next to the item count and validation
  message.

Each slot can be either static `htmltools` tags or an
`explorer_slot(ui, server)` module pair:

``` r

library(shiny)
library(shinyExplorer)

static_slots <- explorer_slots(
  footer = tags$span(class = "badge bg-secondary", "Read-only mirror")
)

names(static_slots)
#> [1] "toolbar" "sidebar" "preview" "footer"
```

### Reactive `state` Contract for Slot Modules

When `server = function(id, state)` is supplied to
[`explorer_slot()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_slot.md),
[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md)
initializes your module inside a nested namespace and passes a `state`
list with:

| Member | Type | Description |
|:---|:---|:---|
| `state$root()` | `reactive` | Current root label. |
| `state$rel_path()` | `reactive` | Current folder relative path (`""` at root). |
| `state$full_path()` | `reactive` | Current folder resolved full path. |
| `state$selection()` | `reactive` | Data.frame of currently selected rows. |
| `state$active_item()` | `reactive` | First selected row (1-row data.frame) or `NULL`. |
| `state$mode` | Character | Active picker mode (`"file"`, `"files"`, `"dir"`, `"save"`). |
| `state$navigate(root, rel_path)` | Function | Programmatically navigate the Explorer modal. |
| `state$refresh()` | Function | Trigger a fresh directory listing. |

### Example: Toolbar, Sidebar, Preview, and Footer Slots

The example below uses all four regions together—calling
`state$navigate()`, `state$refresh()`, `state$active_item()`,
`state$selection()`, `state$full_path()`, and `state$mode`:

``` r

custom_slots <- explorer_slots(
  toolbar = explorer_slot(
    ui = function(id) {
      ns <- NS(id)
      actionButton(ns("touch_readme"), "Create README.md", class = "btn btn-sm btn-outline-secondary")
    },
    server = function(id, state) {
      moduleServer(id, function(input, output, session) {
        observeEvent(input$touch_readme, {
          target <- file.path(state$full_path(), "README.md")
          if (!file.exists(target)) {
            writeLines("# Notes", target)
          }
          state$refresh()
        })
      })
    }
  ),
  sidebar = explorer_slot(
    ui = function(id) {
      ns <- NS(id)
      tagList(
        tags$div(class = "xpl-sidebar-section-label", "Quick Jump"),
        actionButton(ns("jump_data"), "Go to data/", class = "btn btn-sm btn-outline-primary w-100")
      )
    },
    server = function(id, state) {
      moduleServer(id, function(input, output, session) {
        observeEvent(input$jump_data, {
          state$navigate("Project", "data")
        })
      })
    }
  ),
  preview = explorer_slot(
    ui = function(id) {
      ns <- NS(id)
      tableOutput(ns("csv_head"))
    },
    server = function(id, state) {
      moduleServer(id, function(input, output, session) {
        output$csv_head <- renderTable({
          item <- state$active_item()
          req(item, !isTRUE(item$is_dir[[1L]]), identical(tolower(item$ext[[1L]]), "csv"))
          utils::read.csv(item$full_path[[1L]], nrows = 5)
        })
      })
    }
  ),
  footer = explorer_slot(
    ui = function(id) {
      ns <- NS(id)
      textOutput(ns("sel_summary"), inline = TRUE)
    },
    server = function(id, state) {
      moduleServer(id, function(input, output, session) {
        output$sel_summary <- renderText({
          sel <- state$selection()
          if (nrow(sel) == 0L) {
            return(paste0("Mode: ", state$mode, " | /", state$rel_path()))
          }
          total <- sum(sel$size_bytes[!sel$is_dir], na.rm = TRUE)
          sprintf("%d selected (%s bytes)", nrow(sel), format(total, big.mark = ","))
        })
      })
    }
  )
)
```

## Custom Details-View Columns

Use
[`explorer_columns()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_columns.md)
and
[`explorer_column()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_column.md)
to append computed columns to the four defaults (`Name`,
`Date modified`, `Type`, `Size`), or set `include_defaults = FALSE` to
define your own layout from scratch. Columns are automatically aligned
using CSS Grid (`width` becomes part of `grid-template-columns`).

``` r

cols <- explorer_columns(
  explorer_column(
    id = "ext_tag",
    label = "Ext",
    width = "70px",
    align = "center",
    fn = function(item) {
      if (isTRUE(item$is_dir)) "-" else toupper(item$ext)
    }
  )
)

vapply(cols, function(x) x$label, character(1L))
#> [1] "Name"          "Date modified" "Type"          "Size"         
#> [5] "Ext"

# Or replace the default columns entirely:
minimal_cols <- explorer_columns(
  explorer_column("name", "File", width = "1fr", align = "left"),
  explorer_column("ext_tag", "Ext", width = "70px", align = "center", fn = function(item) {
    if (isTRUE(item$is_dir)) "DIR" else toupper(item$ext)
  }),
  include_defaults = FALSE
)
vapply(minimal_cols, function(x) x$label, character(1L))
#> [1] "File" "Ext"
```

## Behavior Hooks

[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md)
accepts three functional hooks:

### 1. `icon_fn(item)`

Receives a single-row item list and returns either a built-in icon key
(`"folder"`, `"code"`, `"table"`, `"data"`, `"doc"`, `"image"`,
`"archive"`, `"file"`) or raw inline HTML/SVG markup:

``` r

default_icon_fn(list(is_dir = FALSE, ext = "csv"))
#> [1] "table"
default_icon_fn(list(is_dir = TRUE, ext = ""))
#> [1] "folder"

custom_icon_fn <- function(item) {
  if (!isTRUE(item$is_dir) && identical(tolower(item$ext), "rds")) {
    return("data")
  }
  if (!isTRUE(item$is_dir) && identical(tolower(item$ext), "parquet")) {
    return('<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="2" fill="#0ea5e9"/></svg>')
  }
  default_icon_fn(item)
}

custom_icon_fn(list(is_dir = FALSE, ext = "rds"))
#> [1] "data"
custom_icon_fn(list(is_dir = FALSE, ext = "parquet"))
#> [1] "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"12\" height=\"12\" rx=\"2\" fill=\"#0ea5e9\"/></svg>"
```

### 2. `filter_fn(items, query, ext_filter)`

Filters the data.frame returned by
[`provider_list()`](https://voidlogiclabs.github.io/shinyExplorer/reference/provider_list.md).
By default,
[`default_filter_fn()`](https://voidlogiclabs.github.io/shinyExplorer/reference/default_filter_fn.md)
keeps folders visible when an extension filter is active so users can
still traverse subdirectories:

``` r

sample_items <- data.frame(
  name = c("raw", "sales.csv", "notes.txt"),
  is_dir = c(TRUE, FALSE, FALSE),
  ext = c("", "csv", "txt"),
  stringsAsFactors = FALSE
)

default_filter_fn(sample_items, query = "", ext_filter = "csv")
#>        name is_dir ext
#> 1       raw   TRUE    
#> 2 sales.csv  FALSE csv

# Wrap default_filter_fn() to exclude backup or oversized files
no_backups_filter <- function(items, query = "", ext_filter = NULL) {
  out <- default_filter_fn(items, query = query, ext_filter = ext_filter)
  out[!grepl("\\.bak$", out$name, ignore.case = TRUE), , drop = FALSE]
}

sample_with_bak <- rbind(
  sample_items,
  data.frame(name = "old.csv.bak", is_dir = FALSE, ext = "bak", stringsAsFactors = FALSE)
)
no_backups_filter(sample_with_bak, query = "", ext_filter = "*")
#>        name is_dir ext
#> 1       raw   TRUE    
#> 2 sales.csv  FALSE csv
#> 3 notes.txt  FALSE txt
```

### 3. `validate_fn(selection, mode, save_name)`

Runs when the user clicks **Open**, **Select Folder**, or **Save** and
must return `list(valid = TRUE/FALSE, message = "...")`. You can wrap
[`default_validate_fn()`](https://voidlogiclabs.github.io/shinyExplorer/reference/default_validate_fn.md)
to add domain-specific constraints:

``` r

csv_only_validate <- function(selection, mode, save_name = NULL) {
  base <- default_validate_fn(selection, mode = mode, save_name = save_name)
  if (!base$valid) return(base)

  if (mode == "file" && !identical(tolower(selection$ext[[1L]]), "csv")) {
    return(list(valid = FALSE, message = "Please select a .csv file."))
  }
  list(valid = TRUE, message = "")
}

bad_pick <- data.frame(name = "notes.txt", is_dir = FALSE, ext = "txt", stringsAsFactors = FALSE)
csv_only_validate(bad_pick, mode = "file")
#> $valid
#> [1] FALSE
#> 
#> $message
#> [1] "Please select a .csv file."
```

## Putting Slots, Columns, and Hooks Together

Pass your customized `slots`, `columns`, `icon_fn`, `filter_fn`, and
`validate_fn` directly to
[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md):

``` r

picked <- explorer_server(
  id = "custom_picker",
  roots = c(Project = getwd()),
  mode = "files",
  slots = custom_slots,
  columns = cols,
  icon_fn = custom_icon_fn,
  filter_fn = no_backups_filter,
  validate_fn = csv_only_validate
)
```
