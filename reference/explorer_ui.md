# Explorer Asset Placeholder UI

Attaches `shinyExplorer` frontend dependencies when launching the modal
programmatically via
[`open_explorer()`](https://vatsal9195.github.io/shinyExplorer/reference/open_explorer.md)
without an
[`explorer_button()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_button.md).

## Usage

``` r
explorer_ui(id)
```

## Arguments

- id:

  Module ID matching `explorer_server(id, ...)`.

## Value

An invisible span with the `shinyExplorer` dependency attached.
