# Resolve and Validate a Relative Path Within a Root

Resolve and Validate a Relative Path Within a Root

## Usage

``` r
provider_resolve(provider, root, rel_path = "", must_exist = TRUE)
```

## Arguments

- provider:

  An `xpl_provider` object.

- root:

  Character scalar naming one of `provider_roots(provider)`.

- rel_path:

  Relative path inside `root`.

- must_exist:

  Logical; if `TRUE`, requires the target to exist.

## Value

A list with `root`, `root_path`, `rel_path`, and `full_path`.
