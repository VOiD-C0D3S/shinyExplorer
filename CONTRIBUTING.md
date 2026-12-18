# Contributing to shinyExplorer

Thank you for your interest in contributing to `shinyExplorer`! This
guide covers local environment setup, coding standards, and the pull
request workflow.

## Development Setup

1.  **Fork and clone** the repository, and create a branch from `DEV`:

    ``` bash
    git checkout DEV
    git pull origin DEV
    git checkout -b fix/my-change
    ```

2.  **Prerequisites**:

    - **R (\>= 4.2.0)**
    - **Pandoc** (required to build R Markdown vignettes and `pkgdown`
      documentation)

3.  **Install package dependencies** from R:

    ``` r

    # install.packages("devtools")
    devtools::install_deps(dependencies = TRUE)
    ```

## Local Verification Workflow

Run these checks from the repository root before opening a pull request:

``` r

# 1. Regenerate roxygen2 docs & NAMESPACE (never edit man/ or NAMESPACE by hand)
devtools::document()

# 2. Run the testthat suite
devtools::test(stop_on_failure = TRUE)

# 3. Check test coverage
covr::package_coverage(type = "tests")

# 4. Run full R CMD check (aim for 0 errors, 0 warnings, 0 notes)
devtools::check()

# 5. Launch the interactive demo to verify UI/UX changes visually
pkgload::load_all()
shinyExplorer::run_demo()
```

## Coding & Architecture Guidelines

- **R Style**:
  - Prefer the native R pipe `|>` over `%>%`.
  - Use `snake_case` for functions and variables.
  - Document all exported functions with `roxygen2` (`#'` comments with
    Markdown enabled).
  - Use `testthat` edition 3 (`Config/testthat/edition: 3`).
  - Never edit `NAMESPACE` or `man/*.Rd` manually; always run
    `devtools::document()`.
- **Frontend Assets (`inst/www/`)**:
  - Serve all CSS, JS, and SVG assets through
    [`htmltools::htmlDependency()`](https://rstudio.github.io/htmltools/reference/htmlDependency.html)
    ([`explorer_dependency()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_dependency.md)).
  - Keep client-side code in clean vanilla ES6
    (`inst/www/js/explorer.js`) without introducing jQuery dependencies
    for new UI logic.
  - Scope all styles under `.xpl-modal` using `--xpl-*` CSS custom
    properties so
    [`explorer_theme()`](https://voidlogiclabs.github.io/shinyExplorer/reference/explorer_theme.md)
    and `bslib` themes work cleanly without leaking styles into host
    apps.
- **Filesystem Security**:
  - Route all filesystem operations through the `provider` S3
    abstraction (`R/provider.R`).
  - Normalize and validate every client-supplied path so it remains
    strictly inside configured `roots` (blocking `..` traversal and
    symlink escapes).
- **Package Cleanliness**:
  - Keep `.Rbuildignore` updated whenever adding non-package root files
    so `R CMD check` stays clean.

## Submitting a Pull Request

1.  Reference the related GitHub issue in your PR description (e.g.,
    `Closes #12`).
2.  Target the `DEV` branch unless instructed otherwise.
3.  Update `NEWS.md` for any user-facing feature, bug fix, or API
    change.
4.  Ensure all GitHub Actions checks (`R-CMD-check` across
    Windows/macOS/Linux and `test-coverage`) pass green.

By participating in this project, you agree to abide by the [Code of
Conduct](https://voidlogiclabs.github.io/shinyExplorer/CODE_OF_CONDUCT.md).
