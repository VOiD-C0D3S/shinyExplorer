# List Directory Contents Safely

List Directory Contents Safely

## Usage

``` r
provider_list(provider, root, rel_path = "", include_hidden = NULL)
```

## Arguments

- provider:

  An `xpl_provider` object.

- root:

  Root name.

- rel_path:

  Relative directory path inside `root`.

- include_hidden:

  Optional logical override for hidden files.

## Value

A data.frame of file and directory entries.
