# shinyExplorer

![shinyExplorer hex logo](reference/figures/logo.svg)

A modern, Windows File Explorer-inspired modal file and directory
chooser for **R Shiny** — with three-tier CSS theming, `bslib`
inheritance, pluggable UI/server slots, and root-jailed filesystem
security.

4 Picker Modes 4 Built-in Presets Pluggable Slots & Hooks Root-Jailed
Security

[Get
Started](https://voidlogiclabs.github.io/shinyExplorer/articles/shinyExplorer.md)
[Function
Reference](https://voidlogiclabs.github.io/shinyExplorer/reference/index.md)
[Try Live Playground](#interactive-playground)

## Interactive Playground

Explore `shinyExplorer` directly in your browser — switch **themes**,
**accent colors**, **picker modes**, **Details / Grid views**, **preview
CSV/R/SVG files**, and inspect the live `picked()` R return value below.

Theme

Windows Light

Windows Dark

Minimal

Compact

Mode

file

files

dir

save

Accent

![](data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdib3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMS42Ij48cGF0aCBkPSJNMi41IDUuNUExLjUgMS41IDAgMCAxIDQgNGgzLjVsMS42IDEuOEgxNkExLjUgMS41IDAgMCAxIDE3LjUgNy4zdjcuMkExLjUgMS41IDAgMCAxIDE2IDE2SDRhMS41IDEuNSAwIDAgMS0xLjUtMS41VjUuNVoiIC8+PC9zdmc+)shinyExplorer
Preview

Interactive Simulator

Tip: double-click folders, Ctrl+Click in `files` mode

Details

Grid

Preview

←

→

↑

Locations

Name ▾

Type

Size

Preview

File name:

Open

Equivalent R Call

```
```

Confirmed Return Value — `picked()`

```
```

## Modal Anatomy & Interactive Slot Explorer

Click any region below to inspect how
[`explorer_slots()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_slots.md)
and behavior hooks plug into the modal shell.

![Annotated modal anatomy diagram showing the seven regions of
shinyExplorer](reference/figures/explorer-anatomy.svg)

Annotated modal anatomy diagram showing the seven regions of
shinyExplorer

**2. Toolbar Slot**  
Next to New folder button slot

**4. Sidebar Slot**  
Below Locations folder tree slot

**5. Columns & Hooks**  
explorer_columns(), icon_fn, filter_fn hooks

**6. Preview Slot**  
Replaces right preview pane slot

**7. Footer Slot & Validation**  
Status badges & validate_fn slot + hook

#### Sidebar Slot

``` mb-0
```

## Three-Tier Theming & Security Architecture

`shinyExplorer` adapts automatically to
[`bslib::bs_theme()`](https://rstudio.github.io/bslib/reference/bs_theme.html)
or lets you switch between four built-in presets, while
[`local_provider()`](https://voidlogiclabs.github.io/shinyExplorer/reference/local_provider.md)
enforces four layers of path containment on every request.

![Three-tier theming architecture and four built-in
presets](reference/figures/theming-tiers.svg)

Three-tier theming architecture and four built-in presets

![Root-jailed security pipeline and S3 xpl_provider
generics](reference/figures/security-pipeline.svg)

Root-jailed security pipeline and S3 xpl_provider generics

## Installation & Quick Start

``` r

# install.packages("devtools")
devtools::install_github("voidlogiclabs/shinyExplorer")

# Launch the bundled multi-example Shiny demo
shinyExplorer::run_demo()
```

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
