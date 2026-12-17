# Read Safe Preview Metadata and Content for an Entry

Read Safe Preview Metadata and Content for an Entry

## Usage

``` r
provider_preview(provider, root, rel_path = "", max_bytes = 24576L)
```

## Arguments

- provider:

  An `xpl_provider` object.

- root:

  Root name.

- rel_path:

  Relative path to file or directory.

- max_bytes:

  Maximum text preview bytes.

## Value

A list describing preview metadata and content.
