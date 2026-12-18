# Theming and Visual Customization

`shinyExplorer` isolates all modal styles under `.xpl-overlay` and
`.xpl-modal` and uses a three-tier theming system powered by
[`explorer_theme()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_theme.md).
Styles neither leak out into your host application nor break when
Bootstrap 3, Bootstrap 5, or `bslib` is active.

![Three-tier theming architecture and built-in
presets](../reference/figures/theming-tiers.svg)

Three-tier theming architecture and built-in presets

## Tier 1: Built-in Presets

[`explorer_theme()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_theme.md)
ships with four ready-to-use visual presets:

- `"windows"` *(default)*: Windows File Explorer light appearance.
- `"windows_dark"`: Dark slate surface palette with cyan (`#4cc2ff`)
  highlights.
- `"minimal"`: Neutral high-contrast monochrome palette with tighter
  radius (`6px`).
- `"compact"`: Dense row height (`27px`) and `12px` typography for
  data-heavy apps.

``` r

library(shinyExplorer)

dark_theme <- explorer_theme(preset = "windows_dark")
dark_theme$preset
#> [1] "windows_dark"

compact_theme <- explorer_theme(preset = "compact")
compact_theme$preset
#> [1] "compact"
```

## Tier 2: Automatic `bslib` / Bootstrap 5 Inheritance

When your host Shiny app uses
[`bslib::bs_theme()`](https://rstudio.github.io/bslib/reference/bs_theme.html)
(Bootstrap 5), core variables in `explorer.css` automatically read
`--bs-*` CSS custom properties before falling back to Windows defaults:

- `--xpl-font` inherits `--bs-body-font-family`
- `--xpl-bg` inherits `--bs-body-bg`
- `--xpl-surface` inherits `--bs-tertiary-bg`
- `--xpl-border` inherits `--bs-border-color`
- `--xpl-text` inherits `--bs-body-color`
- `--xpl-accent` inherits `--bs-primary`

No extra configuration is required—passing the default
`theme = explorer_theme()` adapts to your `bslib` Bootswatch theme
automatically:

``` r

library(shiny)
library(bslib)
library(shinyExplorer)

ui <- page_fluid(
  theme = bs_theme(version = 5, bootswatch = "minty"),
  explorer_button("pick", "Choose File", class = "btn-primary")
)

server <- function(input, output, session) {
  picked <- explorer_server(
    id = "pick",
    roots = c(Project = getwd())
  )
}

shinyApp(ui, server)
```

## Tier 3: Accent, CSS Tokens, and Custom CSS

For fine-grained brand styling,
[`explorer_theme()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_theme.md)
lets you override the accent color, any `--xpl-*` CSS custom property
via `tokens`, extra container classes via `class`, and scoped CSS rules
via `custom_css`:

``` r

brand_theme <- explorer_theme(
  preset = "minimal",
  accent = "#7c3aed",
  tokens = list(
    radius = "14px",
    "row-height" = "38px",
    "selection-bg" = "rgba(124, 58, 237, 0.14)"
  ),
  custom_css = ".xpl-titlebar { border-bottom-width: 2px; }",
  class = "my-custom-explorer"
)

str(brand_theme)
#> List of 4
#>  $ preset    : chr "minimal"
#>  $ tokens    :List of 4
#>   ..$ --xpl-radius      : chr "14px"
#>   ..$ --xpl-row-height  : chr "38px"
#>   ..$ --xpl-selection-bg: chr "rgba(124, 58, 237, 0.14)"
#>   ..$ --xpl-accent      : chr "#7c3aed"
#>  $ custom_css: chr ".xpl-titlebar { border-bottom-width: 2px; }"
#>  $ class     : chr "my-custom-explorer"
#>  - attr(*, "class")= chr "xpl_theme"
```

Keys in `tokens` may omit the `--xpl-` prefix (e.g. `radius = "14px"`)
or pass the full `--xpl-*` variable name;
[`explorer_theme()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_theme.md)
normalizes both forms into inline CSS custom properties on `.xpl-modal`.

## Available `--xpl-*` CSS Tokens

The default stylesheet (`inst/www/css/explorer.css`) exposes the
following CSS custom properties inside `.xpl-modal`:

| Token | Purpose | Light Default |
|:---|:---|:---|
| `--xpl-font` | Modal font stack | `var(--bs-body-font-family, "Segoe UI Variable", ...)` |
| `--xpl-bg` | Main file pane & modal background | `var(--bs-body-bg, #ffffff)` |
| `--xpl-surface` | Titlebar, toolbar, sidebar, footer | `var(--bs-tertiary-bg, #f6f8fb)` |
| `--xpl-surface-alt` | Secondary surface / input fill | `#f0f4f9` |
| `--xpl-surface-hover` | Row and button hover background | `rgba(15, 23, 42, 0.05)` |
| `--xpl-border` | Panel dividers and outlines | `var(--bs-border-color, #e2e8f0)` |
| `--xpl-text` | Primary text color | `var(--bs-body-color, #1e293b)` |
| `--xpl-text-muted` | Secondary metadata & labels | `#64748b` |
| `--xpl-accent` | Primary button & focus accent | `var(--bs-primary, #0067c0)` |
| `--xpl-accent-text` | Text on accent-filled controls | `#ffffff` |
| `--xpl-selection-bg` | Selected item highlight fill | `rgba(0, 103, 192, 0.12)` |
| `--xpl-selection-border` | Selected item border color | `rgba(0, 103, 192, 0.45)` |
| `--xpl-danger` | Validation error text color | `#c42b1c` |
| `--xpl-radius` | Outer modal corner radius | `10px` |
| `--xpl-row-height` | Details view row height | `34px` |
| `--xpl-shadow` | Modal elevation shadow | `0 24px 64px ...` |

## Using a Custom Theme in Shiny

``` r

library(shiny)
library(bslib)
library(shinyExplorer)

ui <- page_fluid(
  theme = bs_theme(version = 5, bootswatch = "flatly"),
  explorer_button("pick", "Choose File", class = "btn-primary")
)

server <- function(input, output, session) {
  picked <- explorer_server(
    id = "pick",
    roots = c(Project = getwd()),
    theme = explorer_theme(
      preset = "windows_dark",
      accent = "#38bdf8",
      tokens = list(radius = "12px")
    )
  )
}

shinyApp(ui, server)
```
