test_that("explorer_theme normalizes presets, accent, tokens, and custom CSS", {
  th <- explorer_theme(
    preset = "windows_dark",
    accent = "#ff5500",
    tokens = list(radius = "12px", `--xpl-bg` = "#101010"),
    custom_css = ".xpl-modal { border-width: 2px; }",
    class = "my-custom-modal"
  )
  expect_s3_class(th, "xpl_theme")
  expect_equal(th$preset, "windows_dark")
  expect_equal(th$tokens[["--xpl-accent"]], "#ff5500")
  expect_equal(th$tokens[["--xpl-radius"]], "12px")
  expect_equal(th$tokens[["--xpl-bg"]], "#101010")
  expect_match(shinyExplorer:::theme_inline_style(th), "--xpl-accent: #ff5500;")
})

test_that("explorer_slots wraps static UI and module slot specs", {
  sl <- explorer_slots(
    sidebar = shiny::tags$div("Pinned"),
    preview = explorer_slot(
      ui = function(id) shiny::tags$div(id = id),
      server = function(id, state) NULL
    )
  )
  expect_s3_class(sl, "xpl_slots")
  expect_s3_class(sl$sidebar, "xpl_slot")
  expect_null(sl$toolbar)
  expect_true(is.function(sl$preview$server))
})

test_that("default hooks handle icons, filtering, columns, and validation", {
  cols <- explorer_columns(explorer_column("tag", "Tag", fn = function(x) "v1"))
  expect_length(cols, 5L)
  expect_equal(default_icon_fn(list(is_dir = TRUE, ext = "")), "folder")
  expect_equal(default_icon_fn(list(is_dir = FALSE, ext = "csv")), "table")
  expect_equal(default_icon_fn(list(is_dir = FALSE, ext = "R")), "code")

  df <- data.frame(
    name = c("docs", "report.csv", "script.R"),
    is_dir = c(TRUE, FALSE, FALSE),
    ext = c("", "csv", "r"),
    stringsAsFactors = FALSE
  )
  filtered <- default_filter_fn(df, query = "rep", ext_filter = "csv")
  expect_equal(filtered$name, "report.csv")

  expect_false(default_validate_fn(df[0, ], mode = "file")$valid)
  expect_false(default_validate_fn(df[1, ], mode = "file")$valid)
  expect_true(default_validate_fn(df[2, ], mode = "file")$valid)
  expect_true(default_validate_fn(df[1, ], mode = "dir")$valid)
  expect_true(default_validate_fn(df[0, ], mode = "save", save_name = "out.csv")$valid)
  expect_false(default_validate_fn(df[0, ], mode = "save", save_name = "bad|name")$valid)
  expect_false(default_validate_fn(df[0, ], mode = "save", save_name = "CON.csv")$valid)
  expect_false(default_validate_fn(df[0, ], mode = "save", save_name = "out.")$valid)
  expect_false(default_validate_fn(df[0, ], mode = "save", save_name = c("a.csv", "b.csv"))$valid)
})
