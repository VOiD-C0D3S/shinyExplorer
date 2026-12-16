# `shinyExplorer` — Step-by-Step CI/CD & Versioning Guide

This guide explains **what** was added for GitHub Actions CI/CD, **why** each piece exists, and **step-by-step how to use it** from your repository.

---

## 1. Plain-English Overview: What Do These Pipelines Do?

* **CI (Continuous Integration)** = Every time you `git push` to `DEV` or `main` (or open a Pull Request), GitHub spins up clean computers (Windows, macOS, Linux), installs your package, runs all `testthat` tests, runs `R CMD check`, and measures **test coverage** (`covr`). You immediately know if a change broke another operating system.
* **CD (Continuous Delivery / Release Versioning)** = When you are ready to ship a version (like `0.1.0`), GitHub runs your tests, bumps `Version:` in `DESCRIPTION` + `NEWS.md`, creates a Git tag (`v0.1.0`), builds the `.tar.gz` package bundle, and publishes a **GitHub Release** automatically.

---

## 2. Step-by-Step: Everything Configured in Your Repo

### Step 1 — Package Metadata & Build Ignores
* **[DESCRIPTION](../DESCRIPTION)**:
  * Added maintainer `email = "vtslgarg77@gmail.com"` inside `Authors@R` (required by `R CMD build` / `R CMD check` so CI passes).
  * Added `covr` to `Suggests` for test coverage.
  * Added `URL` and `BugReports` pointing to `https://github.com/Vatsal9195/shinyExplorer`.
* **[.Rbuildignore](../.Rbuildignore)**:
  * Added `^\.github$` so `R CMD build` skips the `.github/` folder and `R CMD check` stays at `0 errors | 0 warnings | 0 notes`.
* **[NEWS.md](../NEWS.md)**:
  * Standard R changelog file tracking what changed in each version.

### Step 2 — Cross-Platform Tests & Package Checks ([R-CMD-check.yaml](../.github/workflows/R-CMD-check.yaml))
* **Triggers**: Every `push` or `pull_request` to `main` or `DEV` (plus manual run via **Actions → R-CMD-check → Run workflow**).
* **Test Matrix**: Runs on 5 environments in parallel:
  * `windows-latest` (`release` R)
  * `macos-latest` (`release` R)
  * `ubuntu-latest` (`devel`, `release`, and `oldrel-1` R)
* **Steps**:
  1. Checks out your code (`actions/checkout@v4`).
  2. Installs Pandoc + R (`r-lib/actions/setup-r@v2`) with fast binary package caching (`use-public-rspm: true`).
  3. Installs `shinyExplorer` dependencies (`r-lib/actions/setup-r-dependencies@v2`).
  4. Runs `R CMD check` + all `testthat` tests (`r-lib/actions/check-r-package@v2`).

### Step 3 — Automated Code Coverage ([test-coverage.yaml](../.github/workflows/test-coverage.yaml))
* **Triggers**: Every `push` or `pull_request` to `main` or `DEV`.
* **What it does**:
  1. Runs `covr::package_coverage(type = "tests")` on Ubuntu with R `release`.
  2. Calculates per-file and total % of R lines executed by your tests, and writes a Markdown coverage table directly to the **GitHub Actions Job Summary** (no external account needed!).
  3. Exports `cobertura.xml` and uploads it as a downloadable build artifact (`coverage-cobertura`).
  4. *(Optional)* If you later connect Codecov and add a `CODECOV_TOKEN` repository secret, it automatically uploads `cobertura.xml` to Codecov as well.

### Step 4 — Versioning & Automated Releases ([release-version.yaml](../.github/workflows/release-version.yaml))
Supports **two ways** to release a version:

#### Option A: One-Click Release in GitHub UI (Recommended)
1. Go to your GitHub repo → **Actions** tab → click **release-version** on the left.
2. Click **Run workflow**:
   * Select branch (`main` or `DEV`).
   * Choose `bump_type`: `patch` (`0.0.1`), `minor` (`0.1.0`), or `major` (`1.0.0`), **or** type an exact `custom_version` (e.g. `0.1.0`).
3. GitHub Actions automatically:
   * Updates `Version:` in `DESCRIPTION` and updates the `# shinyExplorer (development version)` heading in `NEWS.md`.
   * Runs `devtools::test(stop_on_failure = TRUE)` (aborts if any test fails).
   * Commits `"chore: release v0.1.0"`, creates tag `v0.1.0`, and pushes both.
   * Builds `shinyExplorer_0.1.0.tar.gz` and creates a **GitHub Release** with auto-generated release notes.

#### Option B: Tag-First Release from Your Terminal
1. Bump version locally:
   ```r
   usethis::use_version("minor") # or "patch" / "major"
   ```
2. Commit `DESCRIPTION` and `NEWS.md`, then tag and push:
   ```powershell
   git add DESCRIPTION NEWS.md
   git commit -m "chore: release v0.1.0"
   git tag v0.1.0
   git push origin main v0.1.0
   ```
3. The workflow checks that the Git tag matches `DESCRIPTION`, runs tests, builds the `.tar.gz`, and creates the GitHub Release.

---

## 3. R Version Numbering Convention (`0.0.0.9000` vs `0.1.0`)

In R packages:
* **4th number `.9000`** (e.g., `0.0.0.9000` or `0.1.0.9000`) = **Development version** (unreleased work in progress).
* **3-part version** (e.g., `0.1.0`, `0.1.1`, `1.0.0`) = **Released version**:
  * **Patch** (`0.1.0 → 0.1.1`): Bug fixes, no breaking changes.
  * **Minor** (`0.1.0 → 0.2.0`): New features/slots/themes, backwards compatible.
  * **Major** (`0.x.y → 1.0.0`): First stable public release or breaking API changes.

After cutting a release like `0.1.0`, it is good practice to bump back to a dev version (`0.1.0.9000` via `usethis::use_dev_version()`) on your `DEV` branch while building the next set of features.

---

## 4. Verifying Locally Before Pushing

You can run the exact same checks locally in PowerShell before pushing to GitHub:

```powershell
cd d:\VO_i_D\shinyExplorer

# Run package check (0 errors, 0 warnings, 0 notes)
Rscript -e "devtools::check()"

# Measure code coverage locally (after installing covr)
Rscript -e "covr::package_coverage()"
```
