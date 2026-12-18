# Security Policy

## Supported Versions

Security fixes are applied to the latest release on `main` and active
development on `DEV`.

| Version  | Supported |
|----------|-----------|
| 0.1.x    | ✅        |
| \< 0.1.0 | ❌        |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub
issues.**

Instead, report them privately using one of the following channels:

1.  **GitHub Security Advisories** (preferred): Open a private draft
    advisory at
    <https://github.com/voidlogiclabs/shinyExplorer/security/advisories/new>.
2.  **Email**: Send details to **<vtslgarg77@gmail.com>** with
    `[shinyExplorer Security]` in the subject line.

Please include: - A clear description of the vulnerability and potential
impact. - Step-by-step reproduction instructions or a minimal Shiny
example. - Affected `shinyExplorer`, R, and OS versions.

You can expect an initial acknowledgment within 72 hours and coordinated
updates as a fix is validated and released.

## Security Model & Scope

Because `shinyExplorer` exposes server-side filesystem browsing to Shiny
clients, reports affecting these boundaries are especially relevant:

- **Root-jail enforcement (`R/provider.R`)**:
  [`local_provider()`](https://voidlogiclabs.github.io/shinyExplorer/reference/local_provider.md)
  normalizes paths and rejects `..` traversal, drive-prefix/absolute
  overrides, null bytes, dangling symlinks, hidden dot-path access when
  `show_hidden = FALSE`, invalid/reserved filenames, and symlinks
  resolving outside configured `roots`.
- **File preview bounds
  ([`provider_preview()`](https://voidlogiclabs.github.io/shinyExplorer/reference/provider_preview.md))**:
  Text previews are bounded by `max_bytes` (default 24 KB), restricted
  to regular files with known size, null-byte checked, and image
  previews are restricted to safe web formats up to 2 MB.
- **Client rendering (`inst/www/js/explorer.js`)**: File names, paths,
  table cells, grid column styles, and error messages rendered into the
  DOM must be properly HTML-escaped, and image `data:` URIs validated,
  to prevent XSS.
