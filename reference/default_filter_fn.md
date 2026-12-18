# Default Filter Hook

Filters directory listing rows by search query and active file extension
filter. Folders are always kept when filtering by extension so users can
continue navigating subdirectories.

## Usage

``` r
default_filter_fn(items, query = "", ext_filter = NULL)
```

## Arguments

- items:

  Data.frame returned by
  [`provider_list()`](https://voidlogiclabs.github.io/shinyExplorer/reference/provider_list.md).

- query:

  Search query string.

- ext_filter:

  Optional character vector of allowed extensions (without dot).

## Value

Filtered data.frame.
