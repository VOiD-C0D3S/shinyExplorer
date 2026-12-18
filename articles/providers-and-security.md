# Storage Providers and Root-Jail Security

All filesystem access in `shinyExplorer` flows through an S3
`xpl_provider` interface rather than calling `fs` or base R file
functions directly inside
[`explorer_server()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_server.md).
This design enforces strict path containment for local disks while
allowing custom remote or virtual storage backends.

![Root-jailed security pipeline and S3 xpl_provider
generics](../reference/figures/security-pipeline.svg)

Root-jailed security pipeline and S3 xpl_provider generics

## Root-Jailed Security in `local_provider()`

Because browser clients can modify JavaScript state or send crafted
inputs over Shiny’s WebSocket,
[`local_provider()`](https://voidlogiclabs.github.io/shinyExplorer/reference/local_provider.md)
treats every incoming `root` and `rel_path` as untrusted and validates
requests in four layers:

1.  **Named Root Allow-List**: `root` must match one of the configured
    names in `provider_roots(provider)`. Each root path is canonicalized
    via `fs::path_real(fs::path_abs(...))` at initialization.
2.  **Relative Path Sanitization**: Null bytes (`0x00`), leading
    slashes, Windows drive prefixes (`C:`), and `..` traversal segments
    are rejected before any disk read occurs.
3.  **Real-Path Containment**: Existing targets are resolved with
    [`fs::path_real()`](https://fs.r-lib.org/reference/path_math.html)
    (following symlinks and junctions) and verified with
    [`fs::path_has_parent()`](https://fs.r-lib.org/reference/path_math.html)
    to remain inside the root jail. When resolving non-existent targets
    (such as
    [`provider_mkdir()`](https://voidlogiclabs.github.io/shinyExplorer/reference/provider_mkdir.md)
    or `"save"` mode), the parent directory is resolved and verified
    instead.
4.  **Directory Listing Guard**:
    [`provider_list()`](https://voidlogiclabs.github.io/shinyExplorer/reference/provider_list.md)
    checks the real path of every child entry and drops any symlink
    pointing outside the root.

## Working Directly with `local_provider()`

You can test and reuse
[`local_provider()`](https://voidlogiclabs.github.io/shinyExplorer/reference/local_provider.md)
directly from R:

``` r

library(shinyExplorer)

sandbox <- tempfile("xpl_vignette_")
dir.create(file.path(sandbox, "docs"), recursive = TRUE)
writeLines(c("id,value", "1,42"), file.path(sandbox, "sample.csv"))

prov <- local_provider(
  roots = c(Workspace = sandbox),
  show_hidden = FALSE,
  allow_mkdir = TRUE
)

# List root contents
listing <- provider_list(prov, root = "Workspace")
listing[, c("name", "is_dir", "type", "size")]
#>         name is_dir        type size
#> 1       docs   TRUE File folder     
#> 2 sample.csv  FALSE    CSV File 14 B

# Create a subfolder safely
created <- provider_mkdir(prov, root = "Workspace", rel_path = "docs", name = "exports")
created$rel_path
#> [1] "docs/exports"

# Preview a text/CSV file (capped at max_bytes)
prev <- provider_preview(prov, root = "Workspace", rel_path = "sample.csv")
prev$kind
#> [1] "text"
prev$text
#> [1] "id,value\n1,42\n"
```

Path traversal attempts outside the configured root fail with an error:

``` r

try(provider_resolve(prov, root = "Workspace", rel_path = "../../etc/passwd"))
#> Error : Path traversal ('..') is not permitted.
```

## Preview Safety Limits

[`provider_preview()`](https://voidlogiclabs.github.io/shinyExplorer/reference/provider_preview.md)
guards Shiny sessions against oversized or binary payloads:

- **Images** (`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg` up to 2
  MB) are base64-encoded into `data:` URIs with `kind = "image"`.
- **Text and code files** are read up to `max_bytes` (default `24576L`
  bytes), checked for `0x00` bytes so disguised binaries are not
  rendered as text, and normalized to UTF-8 (`kind = "text"`, with
  `truncated = TRUE/FALSE`).
- **Directories** report `kind = "dir"` and `item_count`.
- **Other files** fall back to metadata only (`kind = "binary"`).

## Implementing a Custom Storage Provider

To browse an S3 bucket, database catalog, or virtual dataset registry
instead of local directories, create an S3 object inheriting from
`"xpl_provider"` and implement methods for the six provider generics:

- `provider_roots(provider)` — return a named character vector of root
  labels.
- `provider_resolve(provider, root, rel_path = "", must_exist = TRUE)` —
  return `list(root, root_path, rel_path, full_path)`.
- `provider_list(provider, root, rel_path = "", include_hidden = NULL)`
  — return a data.frame with columns `name`, `root`, `rel_path`,
  `full_path`, `is_dir`, `ext`, `type`, `size_bytes`, `size`,
  `modified_ts`, `modified`.
- `provider_tree(provider, root, rel_path = "")` — return child
  directories (`name`, `root`, `rel_path`, `full_path`).
- `provider_mkdir(provider, root, rel_path = "", name)` — optional if
  `isTRUE(provider$allow_mkdir)`.
- `provider_preview(provider, root, rel_path = "", max_bytes = 24576L)`
  — return preview metadata (`name`, `root`, `rel_path`, `full_path`,
  `is_dir`, `ext`, `size`, `modified`, `kind`, and `text` / `data_uri` /
  `item_count`).

Pass your custom provider instance via
`explorer_server(..., provider = my_provider)`.
