test_that("local_provider validates roots and blocks path traversal", {
  tmp <- tempfile("xpl_prov_")
  dir.create(file.path(tmp, "sub"), recursive = TRUE)
  writeLines("hello world", file.path(tmp, "sub", "note.txt"))
  on.exit(unlink(tmp, recursive = TRUE), add = TRUE)

  expect_error(local_provider(character(0)))
  expect_error(local_provider(file.path(tmp, "missing_dir")))

  prov <- local_provider(c(Root = tmp), allow_mkdir = TRUE)
  expect_named(provider_roots(prov), "Root")

  res <- provider_resolve(prov, "Root", "sub/note.txt")
  expect_equal(res$rel_path, "sub/note.txt")

  expect_error(provider_resolve(prov, "Root", "../outside"), "Path traversal")
  expect_error(provider_resolve(prov, "Root", "/etc/passwd"), "Relative path")
  expect_error(provider_resolve(prov, "Other", ""), "Unknown root")
})

test_that("provider_list, provider_tree, provider_mkdir, and provider_preview work", {
  tmp <- tempfile("xpl_list_")
  dir.create(file.path(tmp, "alpha"), recursive = TRUE)
  writeLines(c("a,b", "1,2"), file.path(tmp, "data.csv"))
  writeLines("secret", file.path(tmp, ".hidden"))
  on.exit(unlink(tmp, recursive = TRUE), add = TRUE)

  prov <- local_provider(c(Work = tmp), show_hidden = FALSE, allow_mkdir = TRUE)
  listed <- provider_list(prov, "Work")
  expect_equal(listed$name, c("alpha", "data.csv"))
  expect_true(listed$is_dir[[1L]])
  expect_false(listed$is_dir[[2L]])

  listed_all <- provider_list(prov, "Work", include_hidden = TRUE)
  expect_true(".hidden" %in% listed_all$name)

  tree <- provider_tree(prov, "Work")
  expect_equal(tree$name, "alpha")

  created <- provider_mkdir(prov, "Work", "", "beta")
  expect_equal(created$rel_path, "beta")
  expect_true(dir.exists(created$full_path))
  expect_error(provider_mkdir(prov, "Work", "", "bad/name"), "Invalid")

  prev_txt <- provider_preview(prov, "Work", "data.csv")
  expect_equal(prev_txt$kind, "text")
  expect_match(prev_txt$text, "a,b")
  expect_equal(prev_txt$line_count, 2L)
  expect_equal(prev_txt$table$headers, list("a", "b"))
  expect_equal(prev_txt$table$rows, list(list("1", "2")))
  expect_false(prev_txt$table$truncated_rows)
  expect_false(prev_txt$table$truncated_cols)

  prev_dir <- provider_preview(prov, "Work", "alpha")
  expect_equal(prev_dir$kind, "dir")
  expect_equal(prev_dir$item_count, 0L)
  expect_equal(prev_dir$dir_count, 0L)
  expect_equal(prev_dir$file_count, 0L)

  writeBin(as.raw(c(0x00, 0x01, 0x02)), file.path(tmp, "blob.bin"))
  prev_bin <- provider_preview(prov, "Work", "blob.bin")
  expect_equal(prev_bin$kind, "binary")
  expect_false(prev_bin$too_large)
})
