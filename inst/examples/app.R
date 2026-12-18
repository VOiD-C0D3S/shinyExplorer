library(shiny)
library(bslib)
library(shinyExplorer)

pkg_candidate <- normalizePath(file.path("..", ".."), winslash = "/", mustWork = FALSE)
project_root <- if (dir.exists(file.path(pkg_candidate, "R"))) {
  pkg_candidate
} else {
  normalizePath(".", winslash = "/")
}

demo_roots <- c(
  Project = project_root,
  Home = fs::path_home()
)

ui <- page_fluid(
  theme = bs_theme(version = 5, bootswatch = "flatly"),
  tags$div(
    class = "container py-4",
    tags$h2("shinyExplorer Interactive Demo"),
    tags$p(
      class = "text-muted",
      "Windows File Explorer-style modal with custom themes, CSS variables, and pluggable UI/server slots."
    ),
    tags$div(
      class = "row g-3 mt-2",
      tags$div(
        class = "col-md-4",
        card(
          card_header("1. Standard File Picker (Windows Light + Custom Column)"),
          card_body(
            explorer_button("pick_file", "Open File...", icon = icon("folder-open"), class = "btn-primary"),
            tags$hr(),
            verbatimTextOutput("out_file")
          )
        )
      ),
      tags$div(
        class = "col-md-4",
        card(
          card_header("2. Dark Theme + Pluggable Preview & Sidebar"),
          card_body(
            explorer_button("pick_dark", "Browse (Dark + Plugins)", icon = icon("moon"), class = "btn-dark"),
            tags$hr(),
            verbatimTextOutput("out_dark")
          )
        )
      ),
      tags$div(
        class = "col-md-4",
        card(
          card_header("3. Save As + Custom CSS Accent"),
          card_body(
            explorer_button("pick_save", "Save As...", icon = icon("save"), class = "btn-outline-primary"),
            tags$hr(),
            verbatimTextOutput("out_save")
          )
        )
      )
    )
  )
)

server <- function(input, output, session) {
  # 1. File picker with extra computed "Extension" column
  res_file <- explorer_server(
    id = "pick_file",
    roots = demo_roots,
    mode = "file",
    allow_mkdir = TRUE,
    columns = explorer_columns(
      explorer_column("ext_col", "Ext", width = "70px", align = "center", fn = function(item) {
        if (isTRUE(item$is_dir)) "-" else toupper(item$ext)
      })
    )
  )

  # 2. Dark theme with pluggable sidebar jump button + reactive preview slot
  custom_slots <- explorer_slots(
    sidebar = explorer_slot(
      ui = function(id) {
        ns <- NS(id)
        tagList(
          tags$div(class = "xpl-sidebar-section-label", "Pinned Plugin"),
          actionButton(ns("jump_r"), "Jump to R/", class = "btn btn-sm btn-outline-info w-100")
        )
      },
      server = function(id, state) {
        moduleServer(id, function(input, output, session) {
          observeEvent(input$jump_r, {
            state$navigate("Project", "R")
          })
        })
      }
    ),
    preview = explorer_slot(
      ui = function(id) {
        ns <- NS(id)
        uiOutput(ns("custom_preview"))
      },
      server = function(id, state) {
        moduleServer(id, function(input, output, session) {
          output$custom_preview <- renderUI({
            item <- state$active_item()
            if (is.null(item)) {
              return(tags$div(class = "xpl-preview-empty", "Custom Plugin: select an item"))
            }
            tagList(
              tags$h6(item$name[[1L]]),
              tags$p(class = "text-muted mb-1", paste("Root:", state$root())),
              tags$p(class = "text-muted mb-1", paste("Path:", item$rel_path[[1L]])),
              tags$span(class = "badge bg-info text-dark", if (item$is_dir[[1L]]) "Folder" else item$type[[1L]])
            )
          })
        })
      }
    )
  )

  res_dark <- explorer_server(
    id = "pick_dark",
    roots = demo_roots,
    mode = "files",
    view = "grid",
    theme = explorer_theme(preset = "windows_dark"),
    slots = custom_slots
  )

  # 3. Save As mode with custom CSS token overrides
  res_save <- explorer_server(
    id = "pick_save",
    roots = demo_roots,
    mode = "save",
    default_filename = "report.csv",
    filetypes = list("CSV files" = "csv", "R scripts" = "r", "All files" = "*"),
    theme = explorer_theme(
      preset = "minimal",
      accent = "#7c3aed",
      tokens = list(radius = "14px"),
      custom_css = ".xpl-titlebar { border-bottom-width: 2px; }"
    )
  )

  output$out_file <- renderPrint(res_file())
  output$out_dark <- renderPrint(res_dark())
  output$out_save <- renderPrint(res_save())
}

shinyApp(ui, server)
