---
name: r-pkg-check
description: >-
  Use this skill when updating R package code, documentation, or tests in
  shinyExplorer to regenerate NAMESPACE/man files, run testthat unit tests,
  and validate CRAN package cleanliness with devtools::check().
---

# R Package Check Cycle (`shinyExplorer`)

Run this verification sequence from `d:/VO_i_D/shinyExplorer` after modifying files in `R/`, `man/`, `inst/`, or `tests/`.

## Steps

1. **Generate roxygen2 docs & NAMESPACE**:
   ```powershell
   & "C:\Program Files\R\R-4.5.2\bin\x64\Rscript.exe" -e "devtools::document()"
   ```
2. **Run the testthat suite**:
   ```powershell
   & "C:\Program Files\R\R-4.5.2\bin\x64\Rscript.exe" -e "devtools::test()"
   ```
3. **Run full R CMD check** (ensure 0 errors, 0 warnings, 0 notes):
   ```powershell
   & "C:\Program Files\R\R-4.5.2\bin\x64\Rscript.exe" -e "devtools::check()"
   ```
4. **Validation**: Confirm all `testthat` tests pass and `devtools::check()` finishes cleanly without unexpected `.agents` or `GEMINI.md` file warnings (keep `.Rbuildignore` updated).
