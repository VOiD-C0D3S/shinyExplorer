# `shinyExplorer` — GitHub Actions Workflows, CI/CD & Versioning Guide

This guide documents every GitHub Actions workflow in `.github/workflows/`, how they work together from branch PRs through `v0.1.0` releases and `pkgdown` documentation updates, and how to run equivalent checks locally.

---

## 1. Workflows at a Glance

| Workflow | File | Triggers | Permissions | Output / Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **R-CMD-check** | [R-CMD-check.yaml](../.github/workflows/R-CMD-check.yaml) | `push` / `pull_request` on `main`, `DEV`; `workflow_dispatch` | `read-all` | Cross-platform `R CMD check` + `testthat` across 5 OS/R configs |
| **test-coverage** | [test-coverage.yaml](../.github/workflows/test-coverage.yaml) | `push` / `pull_request` on `main`, `DEV`; `workflow_dispatch` | `read-all` | `covr` line coverage summary table, `cobertura.xml` artifact, optional Codecov |
| **pkgdown** | [pkgdown.yaml](../.github/workflows/pkgdown.yaml) | `push` on `main`; `workflow_dispatch` | `contents: write` | Builds pkgdown site + vignettes and deploys to `gh-pages` |
| **release-version** | [release-version.yaml](../.github/workflows/release-version.yaml) | `push` tags `v*.*.*`; `workflow_dispatch` | `contents: write` | Runs tests, bumps/verifies version, tags `vX.Y.Z`, builds `.tar.gz`, publishes GitHub Release |

`R-CMD-check`, `test-coverage`, and `pkgdown` configure `concurrency` (`group: ${{ github.workflow }}-${{ github.ref }}`, `cancel-in-progress: true`) so rapid pushes cancel superseded runs automatically, while `release-version` runs to completion without cancellation.

---

## 2. End-to-End Lifecycle (`Feature Branch` → `DEV` → `main` → `Release & Docs`)

1. **Feature / Fix Branch → PR into `DEV`**:
   - Triggers **R-CMD-check** and **test-coverage** (`pull_request` on `DEV`).
   - Confirm all 5 check matrix jobs pass and inspect the coverage table in the **test-coverage** Job Summary.
2. **Merge PR into `DEV`**:
   - Triggers **R-CMD-check** and **test-coverage** on `DEV`.
3. **Merge `DEV` → `main` (via PR)**:
   - Triggers **R-CMD-check** and **test-coverage** on `main` (`pull_request`, then `push` on merge).
   - On push to `main`, **pkgdown** automatically rebuilds and publishes the documentation site to `gh-pages`.
4. **Cut a Release (`vX.Y.Z`)**:
   - Run **release-version** manually from GitHub Actions on `main` (or push a matching `vX.Y.Z` tag).
   - Publishes the GitHub Release with `shinyExplorer_<version>.tar.gz` attached.

---

## 3. Detailed Workflow Reference

### A. Cross-Platform Package Checks ([R-CMD-check.yaml](../.github/workflows/R-CMD-check.yaml))
* **Triggers**: `push` or `pull_request` targeting `main` or `DEV`, plus manual `workflow_dispatch`.
* **Permissions**: `read-all` (read-only).
* **Test Matrix** (`fail-fast: false`, 5 environments in parallel):
  * `macos-latest` (`r: 'release'`)
  * `windows-latest` (`r: 'release'`)
  * `ubuntu-latest` (`r: 'devel'`, `http-user-agent: 'release'`)
  * `ubuntu-latest` (`r: 'release'`)
  * `ubuntu-latest` (`r: 'oldrel-1'`)
* **Steps**:
  1. Checks out source (`actions/checkout@v4`).
  2. Installs Pandoc (`r-lib/actions/setup-pandoc@v2`) so R Markdown vignettes compile cleanly.
  3. Installs R (`r-lib/actions/setup-r@v2`) using `use-public-rspm: true` for fast binary package installs.
  4. Installs package + check dependencies (`r-lib/actions/setup-r-dependencies@v2` with `extra-packages: any::rcmdcheck`, `needs: check`).
  5. Runs `R CMD check` with `args: 'c("--no-manual")'` and `upload-snapshots: true` (`r-lib/actions/check-r-package@v2`).

### B. Automated Test Coverage ([test-coverage.yaml](../.github/workflows/test-coverage.yaml))
* **Triggers**: `push` or `pull_request` targeting `main` or `DEV`, plus manual `workflow_dispatch`.
* **Permissions**: `read-all`.
* **Runner**: `ubuntu-latest` with R `release`.
* **Steps**:
  1. Installs `covr` and `xml2` alongside coverage dependencies (`needs: coverage`).
  2. Runs `covr::package_coverage(type = "tests")` in an `Rscript` step.
  3. Aggregates covered vs. total lines per file and writes a Markdown coverage report directly to `$GITHUB_STEP_SUMMARY` (visible in the GitHub Actions **Summary** tab with no external service required).
  4. Exports `cobertura.xml` via `covr::to_cobertura()` and uploads it as the `coverage-cobertura` workflow artifact (`actions/upload-artifact@v4`).
  5. *(Optional)* If a `CODECOV_TOKEN` repository secret is configured, uploads `cobertura.xml` to Codecov (`codecov/codecov-action@v5`, `fail_ci_if_error: false`).

### C. Documentation Site Deployment ([pkgdown.yaml](../.github/workflows/pkgdown.yaml))
* **Triggers**: Every `push` to `main`, plus manual `workflow_dispatch`.
* **Permissions**: `contents: write` (needed to push generated static HTML to the `gh-pages` branch).
* **Runner**: `ubuntu-latest` with R `release` + Pandoc.
* **Configuration Files**:
  * [_pkgdown.yml](../_pkgdown.yml): Bootstrap 5 template with light/dark switch, reference grouping, and 4 vignette articles under `vignettes/`.
  * [DESCRIPTION](../DESCRIPTION): Lists `knitr` and `rmarkdown` in `Suggests`, `VignetteBuilder: knitr`, and `URL: https://vatsal9195.github.io/shinyExplorer/`.
* **Steps**:
  1. Installs `pkgdown` and local package dependencies (`extra-packages: any::pkgdown, local::.`, `needs: website`).
  2. Builds the site into `docs/` via `pkgdown::build_site_github_pages(new_process = FALSE, install = FALSE)`.
  3. Deploys `docs/` to the `gh-pages` branch using `JamesIves/github-pages-deploy-action@v4` (`clean: false`).
* **One-Time GitHub Pages Setup**:
  * In GitHub **Settings → Pages**, set **Source** to **Deploy from a branch** and select **`gh-pages`** / **`/ (root)`** once the first `pkgdown` run creates the `gh-pages` branch.

### D. Versioning & Automated Releases ([release-version.yaml](../.github/workflows/release-version.yaml))
* **Triggers**:
  * Manual **Run workflow** (`workflow_dispatch`) with `bump_type` (`patch`, `minor`, `major`) or explicit `custom_version` (e.g., `0.1.0`).
  * Pushing a semantic version tag matching `v*.*.*` (e.g., `v0.1.0`).
* **Permissions**: `contents: write`.
* **Runner**: `ubuntu-latest` with R `release` and `fetch-depth: 0`.
* **Steps**:
  1. **Resolve / bump version**:
     * On `workflow_dispatch`: computes the next version from `DESCRIPTION` (or uses `custom_version`), updates `Version:` in [DESCRIPTION](../DESCRIPTION), updates the top `# shinyExplorer ...` heading in [NEWS.md](../NEWS.md), and outputs `version` + `tag`.
     * On tag push (`v*.*.*`): verifies the tag version matches `Version:` in `DESCRIPTION` (exits with error if mismatched).
  2. **Unit test gate**: Runs `devtools::test(stop_on_failure = TRUE)` and aborts the release if any test fails.
  3. **Commit & tag** (`workflow_dispatch` only): Commits `DESCRIPTION` and `NEWS.md` as `github-actions[bot]` with `"chore: release v<version>"`, creates annotated tag `v<version>`, and pushes both commit and tag to `origin`.
  4. **Build tarball**: Runs `R CMD build . --no-manual` to generate `shinyExplorer_<version>.tar.gz`.
  5. **Publish GitHub Release**: Uses `softprops/action-gh-release@v2` with `generate_release_notes: true` and attaches `shinyExplorer_*.tar.gz`.

#### Option 1: One-Click Release in GitHub UI (Recommended)
1. Ensure `DEV` is merged into `main` and **R-CMD-check** / **test-coverage** are green.
2. Go to **Actions → release-version → Run workflow** on branch **`main`**.
3. Either select `bump_type` (`patch`, `minor`, `major`) **or** enter `custom_version` (e.g., `0.1.0` for the first public release).
4. After release, sync `main` back to `DEV` (and optionally bump `DEV` to `0.1.0.9000` for ongoing development).

#### Option 2: Tag-First Release from Terminal
```r
# Update DESCRIPTION & NEWS.md locally (e.g., to 0.1.0)
usethis::use_version("minor")
```
```powershell
git add DESCRIPTION NEWS.md
git commit -m "chore: release v0.1.0"
git tag v0.1.0
git push origin main v0.1.0
```

---

## 4. Package Metadata & Build Cleanliness

To keep `R CMD check` at `0 errors | 0 warnings | 0 notes` across all workflows:
* **[DESCRIPTION](../DESCRIPTION)**: Includes maintainer `email`, `covr` / `knitr` / `rmarkdown` / `testthat` in `Suggests`, `VignetteBuilder: knitr`, `URL`, and `BugReports`.
* **[.Rbuildignore](../.Rbuildignore)**: Excludes non-package files from `R CMD build` tarballs (`^\.github$`, `^_pkgdown\.yml$`, `^docs$`, `^pkgdown$`, `^dev$`, `^CONTRIBUTING\.md$`, `^CODE_OF_CONDUCT\.md$`, `^SECURITY\.md$`, `^LICENSE\.md$`, `^GEMINI\.md$`, `^\.agents$`, R session artifacts).
* **[.gitignore](../.gitignore)**: Excludes local R/IDE artifacts (`.Rproj.user`, `.Rhistory`, `.RData`, `.Ruserdata`, `.Renviron`, `*.Rproj`, `rsconnect/`, `*.Rcheck/`, `*.tar.gz`, `docs/`, `Meta/`, `inst/doc/`).

---

## 5. R Version Numbering Convention (`0.0.0.9000` vs `0.1.0`)

* **4-part `.9000`** (e.g., `0.0.0.9000`, `0.1.0.9000`): Unreleased development version on `DEV`.
* **3-part `X.Y.Z`**:
  * `patch` (`0.1.0 → 0.1.1`): Bug fixes, no breaking changes.
  * `minor` (`0.1.0 → 0.2.0`): Backwards-compatible features, themes, slots, or previews.
  * `major` (`0.x.y → 1.0.0`): First major stable release or breaking API changes.

---

## 6. Local Verification & Common Troubleshooting

### Running Checks Locally
```powershell
cd d:\VO_i_D\shinyExplorer

# Regenerate man/ and NAMESPACE
Rscript -e "devtools::document()"

# Run all unit tests
Rscript -e "devtools::test(stop_on_failure = TRUE)"

# Measure code coverage
Rscript -e "covr::package_coverage(type = 'tests')"

# Full package check (requires Pandoc for vignettes)
Rscript -e "devtools::check()"

# Package check without Pandoc installed locally
Rscript -e "devtools::check(vignettes = FALSE)"
```

### Troubleshooting
* **Vignette error locally (`Pandoc is required to build R Markdown vignettes`)**: Install Pandoc locally or run `devtools::check(vignettes = FALSE)`; CI installs Pandoc automatically via `setup-pandoc@v2`.
* **`R CMD check` NOTE about non-standard top-level files**: Add a `^filename$` Perl regex entry in [.Rbuildignore](../.Rbuildignore).
* **`release-version` fails on tag push (`Tag vX.Y.Z does not match DESCRIPTION Version`)**: Ensure `Version:` in [DESCRIPTION](../DESCRIPTION) matches the pushed tag without the `v` prefix before tagging.
* **`pkgdown` deploys `gh-pages` but site 404s**: Enable GitHub Pages in **Settings → Pages** pointing to branch `gh-pages` / `(root)`.
