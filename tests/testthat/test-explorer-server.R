suppressWarnings(library(shiny))

test_that("explorer_server navigates, filters, creates folders, and confirms selection", {
  tmp <- tempfile("xpl_srv_")
  dir.create(file.path(tmp, "sub"), recursive = TRUE)
  writeLines("x <- 1", file.path(tmp, "alpha.R"))
  writeLines("a,b\n1,2", file.path(tmp, "sub", "nested.csv"))
  on.exit(unlink(tmp, recursive = TRUE), add = TRUE)

  shiny::testServer(
    explorer_server,
    args = list(
      roots = c(Work = tmp),
      mode = "file",
      allow_mkdir = TRUE
    ),
    {
      expect_null(session$returned())

      # Navigate into sub/
      session$setInputs(xpl_nav = list(root = "Work", rel_path = "sub"))
      expect_equal(state$rel_path, "sub")
      expect_equal(visible_items()$name, "nested.csv")

      # History back & forward
      session$setInputs(xpl_history = list(action = "back", t = 1))
      expect_equal(state$rel_path, "")
      session$setInputs(xpl_history = list(action = "forward", t = 2))
      expect_equal(state$rel_path, "sub")

      # Confirm file selection inside sub/
      session$setInputs(xpl_select = "nested.csv") # note: rel_path is "sub/nested.csv"
      session$setInputs(xpl_confirm = 1)
      expect_match(state$validation_msg, "Select a file")

      session$setInputs(xpl_select = "sub/nested.csv")
      session$setInputs(xpl_confirm = 2)
      res <- session$returned()
      expect_type(res, "list")
      expect_equal(res$names, "nested.csv")
      expect_equal(res$rel_paths, "sub/nested.csv")
      expect_equal(res$mode, "file")

      # Create folder inside root
      session$setInputs(xpl_history = list(action = "up", t = 3))
      expect_equal(state$rel_path, "")
      session$setInputs(xpl_mkdir = list(name = "created_dir", t = 4))
      expect_true(dir.exists(file.path(tmp, "created_dir")))
    }
  )
})

test_that("explorer_server save mode resolves new filename safely", {
  tmp <- tempfile("xpl_save_")
  dir.create(tmp, recursive = TRUE)
  on.exit(unlink(tmp, recursive = TRUE), add = TRUE)

  shiny::testServer(
    explorer_server,
    args = list(
      roots = c(Work = tmp),
      mode = "save",
      default_filename = "output.csv"
    ),
    {
      session$setInputs(xpl_save_name = "bad:file.csv")
      session$setInputs(xpl_confirm = 1)
      expect_match(state$validation_msg, "invalid characters")
      expect_null(session$returned())

      session$setInputs(xpl_save_name = "clean_report.csv")
      session$setInputs(xpl_confirm = 2)
      res <- session$returned()
      expect_equal(res$names, "clean_report.csv")
      expect_equal(res$mode, "save")
      expect_false(res$exists)
    }
  )
})

test_that("explorer_server clears filters and captures directory listing errors", {
  tmp <- tempfile("xpl_err_")
  dir.create(tmp, recursive = TRUE)
  writeLines("x <- 1", file.path(tmp, "keep.R"))
  on.exit(unlink(tmp, recursive = TRUE), add = TRUE)

  shiny::testServer(
    explorer_server,
    args = list(
      roots = c(Work = tmp),
      filetypes = list("All" = "*", "CSV" = "csv")
    ),
    {
      expect_equal(state$list_error, "")
      session$setInputs(xpl_search = "nomatch", xpl_ext_filter = "CSV")
      expect_equal(nrow(visible_items()), 0L)

      session$setInputs(xpl_clear_filters = 1)
      expect_equal(state$search, "")
      expect_equal(state$ext_filter_name, "All")
      expect_equal(visible_items()$name, "keep.R")

      session$setInputs(xpl_nav = list(root = "Work", rel_path = "missing_dir"))
      expect_match(state$validation_msg, "does not exist|not found|Path")
    }
  )
})
