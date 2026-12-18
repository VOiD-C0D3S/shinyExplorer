# Configure Details-View Columns

Combines the built-in Windows Explorer columns (`Name`, `Date modified`,
`Type`, `Size`) with optional custom columns.

## Usage

``` r
explorer_columns(..., include_defaults = TRUE)
```

## Arguments

- ...:

  Additional
  [`explorer_column()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_column.md)
  objects.

- include_defaults:

  Logical; include the standard 4 Explorer columns.

## Value

A list of `xpl_column` objects.
