/* Interactive shinyExplorer pkgdown Playground & Slot Inspector */
(function () {
  "use strict";

  var VFS = {
    Project: {
      label: "Project",
      abs: "/srv/shiny/sales-dashboard",
      children: {
        "": [
          { name: "R", is_dir: true, type: "Folder", size: null, rel: "R" },
          { name: "data", is_dir: true, type: "Folder", size: null, rel: "data" },
          { name: "vignettes", is_dir: true, type: "Folder", size: null, rel: "vignettes" },
          { name: "DESCRIPTION", is_dir: false, type: "DCF File", size: 842, ext: "dcf", rel: "DESCRIPTION",
            previewKind: "text",
            previewText: "Package: shinyExplorer\nTitle: Windows Explorer-Style File Picker\nVersion: 0.0.0.9000\nImports: fs, htmltools, shiny" },
          { name: "app.R", is_dir: false, type: "R Script", size: 3120, ext: "r", rel: "app.R",
            previewKind: "text",
            previewText: "library(shiny)\nlibrary(shinyExplorer)\n\npicked <- explorer_server(\n  id = \"picker\",\n  roots = c(Project = \".\"),\n  mode = \"file\"\n)" }
        ],
        "R": [
          { name: "explorer_server.R", is_dir: false, type: "R Script", size: 14820, ext: "r", rel: "R/explorer_server.R",
            previewKind: "text",
            previewText: "explorer_server <- function(id, roots, mode = \"file\", ...) {\n  # Root-jailed reactive picker module\n  shiny::moduleServer(id, function(input, output, session) {\n    ...\n  })\n}" },
          { name: "explorer_ui.R", is_dir: false, type: "R Script", size: 11240, ext: "r", rel: "R/explorer_ui.R",
            previewKind: "text",
            previewText: "explorer_button <- function(id, label = \"Browse...\", ...) {\n  ns <- shiny::NS(id)\n  shiny::actionButton(ns(\"trigger\"), label, ...)\n}" },
          { name: "provider.R", is_dir: false, type: "R Script", size: 9640, ext: "r", rel: "R/provider.R",
            previewKind: "text",
            previewText: "local_provider <- function(roots, show_hidden = FALSE, allow_mkdir = TRUE) {\n  structure(list(roots = roots), class = c(\"xpl_local_provider\", \"xpl_provider\"))\n}" }
        ],
        "data": [
          { name: "sales_2026.csv", is_dir: false, type: "CSV File", size: 49356, ext: "csv", rel: "data/sales_2026.csv",
            previewKind: "csv",
            csvRows: [
              ["region", "quarter", "revenue", "units"],
              ["NA", "Q1", "$42,180", "312"],
              ["EMEA", "Q1", "$38,940", "284"],
              ["APAC", "Q1", "$29,410", "198"]
            ] },
          { name: "metrics_summary.tsv", is_dir: false, type: "TSV File", size: 12480, ext: "tsv", rel: "data/metrics_summary.tsv",
            previewKind: "csv",
            csvRows: [
              ["module", "tests", "coverage"],
              ["provider", "24", "96%"],
              ["ui_slots", "18", "94%"],
              ["theming", "14", "98%"]
            ] }
        ],
        "vignettes": [
          { name: "shinyExplorer.Rmd", is_dir: false, type: "R Markdown", size: 4910, ext: "rmd", rel: "vignettes/shinyExplorer.Rmd",
            previewKind: "text",
            previewText: "---\ntitle: \"Get Started with shinyExplorer\"\n---\nUse explorer_button() + explorer_server() to mount a root-jailed file modal." },
          { name: "theming.Rmd", is_dir: false, type: "R Markdown", size: 4120, ext: "rmd", rel: "vignettes/theming.Rmd",
            previewKind: "text",
            previewText: "explorer_theme(preset = \"windows_dark\", accent = \"#4cc2ff\")" }
        ]
      }
    },
    Home: {
      label: "Home",
      abs: "/home/analyst",
      children: {
        "": [
          { name: "Documents", is_dir: true, type: "Folder", size: null, rel: "Documents" },
          { name: "logo.svg", is_dir: false, type: "SVG Image", size: 5820, ext: "svg", rel: "logo.svg",
            previewKind: "logo" },
          { name: "notes.txt", is_dir: false, type: "Text File", size: 412, ext: "txt", rel: "notes.txt",
            previewKind: "text",
            previewText: "Keyboard shortcuts:\n- ArrowUp / ArrowDown: move selection\n- Enter: open folder or confirm\n- Ctrl+F: focus folder search\n- Esc: close modal" }
        ],
        "Documents": [
          { name: "quarterly_report.csv", is_dir: false, type: "CSV File", size: 18900, ext: "csv", rel: "Documents/quarterly_report.csv",
            previewKind: "csv",
            csvRows: [
              ["month", "active_users", "retention"],
              ["Oct", "1,420", "91%"],
              ["Nov", "1,690", "93%"],
              ["Dec", "2,110", "95%"]
            ] }
        ]
      }
    }
  };

  function formatBytes(bytes) {
    if (bytes === null || bytes === undefined) return "—";
    if (bytes < 1024) return bytes + " B";
    return (bytes / 1024).toFixed(1) + " KB";
  }

  function itemIcon(item) {
    if (item.is_dir) {
      return '<svg width="16" height="16" viewBox="0 0 16 16" fill="#f59e0b"><path d="M1.5 3.5A1.5 1.5 0 0 1 3 2h3l1.4 1.5H13A1.5 1.5 0 0 1 14.5 5v7.5A1.5 1.5 0 0 1 13 14H3a1.5 1.5 0 0 1-1.5-1.5V3.5z"/></svg>';
    }
    var colors = { csv: "#10b981", tsv: "#10b981", r: "#2563eb", rmd: "#7c3aed", svg: "#ec4899", txt: "#64748b", dcf: "#0ea5e9" };
    var col = colors[item.ext] || "#64748b";
    return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="3" y="1.5" width="10" height="13" rx="1.8" fill="' + col + '" fill-opacity="0.14" stroke="' + col + '" stroke-width="1.3"/><path d="M5.5 6h5M5.5 9h5M5.5 12h3" stroke="' + col + '" stroke-width="1.2" stroke-linecap="round"/></svg>';
  }

  function initPlayground(rootEl) {
    var state = {
      preset: "windows",
      accent: "#0067c0",
      mode: "file",
      view: "details",
      showPreview: true,
      root: "Project",
      rel: "",
      search: "",
      sortBy: "name",
      sortAsc: true,
      selected: [],
      history: [{ root: "Project", rel: "" }],
      histIdx: 0,
      saveName: "report.csv"
    };

    var modal = rootEl.querySelector("[data-xpl-sim-modal]");
    var bodyEl = rootEl.querySelector("[data-xpl-sim-body]");
    var treeEl = rootEl.querySelector("[data-xpl-sim-tree]");
    var crumbsEl = rootEl.querySelector("[data-xpl-sim-crumbs]");
    var itemsEl = rootEl.querySelector("[data-xpl-sim-items]");
    var hdrEl = rootEl.querySelector("[data-xpl-sim-hdr]");
    var previewEl = rootEl.querySelector("[data-xpl-sim-preview-body]");
    var searchEl = rootEl.querySelector("[data-xpl-sim-search]");
    var fileInputEl = rootEl.querySelector("[data-xpl-sim-filename]");
    var fileLabelEl = rootEl.querySelector("[data-xpl-sim-filelabel]");
    var statusEl = rootEl.querySelector("[data-xpl-sim-status]");
    var confirmBtn = rootEl.querySelector("[data-xpl-sim-confirm]");
    var rOutputEl = rootEl.querySelector("[data-xpl-sim-rout]");
    var rCodeEl = rootEl.querySelector("[data-xpl-sim-rcode]");
    var backBtn = rootEl.querySelector('[data-xpl-sim-nav="back"]');
    var fwdBtn = rootEl.querySelector('[data-xpl-sim-nav="forward"]');
    var upBtn = rootEl.querySelector('[data-xpl-sim-nav="up"]');

    function currentItems() {
      var list = (VFS[state.root].children[state.rel] || []).slice();
      if (state.search.trim()) {
        var q = state.search.trim().toLowerCase();
        list = list.filter(function (it) { return it.name.toLowerCase().indexOf(q) !== -1; });
      }
      list.sort(function (a, b) {
        if (a.is_dir !== b.is_dir) return a.is_dir ? -1 : 1;
        var va = state.sortBy === "size" ? (a.size || 0) : state.sortBy === "type" ? a.type : a.name.toLowerCase();
        var vb = state.sortBy === "size" ? (b.size || 0) : state.sortBy === "type" ? b.type : b.name.toLowerCase();
        if (va < vb) return state.sortAsc ? -1 : 1;
        if (va > vb) return state.sortAsc ? 1 : -1;
        return 0;
      });
      return list;
    }

    function navigate(root, rel, pushHistory) {
      state.root = root;
      state.rel = rel || "";
      state.selected = [];
      state.search = "";
      if (searchEl) searchEl.value = "";
      if (pushHistory !== false) {
        state.history = state.history.slice(0, state.histIdx + 1);
        state.history.push({ root: state.root, rel: state.rel });
        state.histIdx = state.history.length - 1;
      }
      render();
    }

    function renderTree() {
      var html = "";
      Object.keys(VFS).forEach(function (rk) {
        var activeRoot = state.root === rk && state.rel === "";
        html += '<button type="button" class="xpl-sim-tree-btn' + (activeRoot ? " is-active" : "") + '" data-tree-root="' + rk + '" data-tree-rel="">▾ 📁 ' + rk + "</button>";
        var rootItems = VFS[rk].children[""] || [];
        rootItems.filter(function (it) { return it.is_dir; }).forEach(function (dir) {
          var isAct = state.root === rk && state.rel === dir.rel;
          html += '<button type="button" class="xpl-sim-tree-btn' + (isAct ? " is-active" : "") + '" style="padding-left:1.35rem" data-tree-root="' + rk + '" data-tree-rel="' + dir.rel + '">▸ 📁 ' + dir.name + "</button>";
        });
      });
      treeEl.innerHTML = html;
      treeEl.querySelectorAll("[data-tree-root]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          navigate(btn.getAttribute("data-tree-root"), btn.getAttribute("data-tree-rel"));
        });
      });
    }

    function renderBreadcrumbs() {
      var segs = state.rel ? state.rel.split("/") : [];
      var html = '<button type="button" class="xpl-sim-crumb" data-crumb-rel="">' + state.root + "</button>";
      var acc = "";
      segs.forEach(function (seg) {
        acc = acc ? acc + "/" + seg : seg;
        html += '<span class="xpl-sim-crumb-sep">›</span><button type="button" class="xpl-sim-crumb" data-crumb-rel="' + acc + '">' + seg + "</button>";
      });
      crumbsEl.innerHTML = html;
      crumbsEl.querySelectorAll("[data-crumb-rel]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          navigate(state.root, btn.getAttribute("data-crumb-rel"));
        });
      });
    }

    function renderPreview() {
      if (!state.selected.length) {
        previewEl.innerHTML = '<div class="xpl-sim-preview-box" style="color:var(--xpl-text-muted)">Select a file or folder to preview details.</div>';
        return;
      }
      var item = state.selected[0];
      if (item.is_dir) {
        var count = (VFS[state.root].children[item.rel] || []).length;
        previewEl.innerHTML = '<div class="xpl-sim-preview-box"><strong>📁 ' + item.name + '</strong><div style="color:var(--xpl-text-muted);margin-top:4px;">Folder · ' + count + " item(s)</div></div>";
        return;
      }
      if (item.previewKind === "csv" && item.csvRows) {
        var tbl = '<table class="xpl-sim-preview-table"><thead><tr>' +
          item.csvRows[0].map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
          item.csvRows.slice(1).map(function (r) {
            return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table>";
        previewEl.innerHTML = '<div style="font-weight:600">' + item.name + '</div><div class="xpl-sim-preview-box">' + tbl + "</div>";
        return;
      }
      if (item.previewKind === "logo") {
        previewEl.innerHTML = '<div style="font-weight:600">' + item.name + '</div><div class="xpl-sim-preview-box" style="text-align:center"><img src="reference/figures/logo.svg" onerror="this.src=\'man/figures/logo.svg\'" alt="logo" style="width:92px;height:auto;"/></div>';
        return;
      }
      previewEl.innerHTML = '<div style="font-weight:600">' + item.name + '</div><pre class="xpl-sim-preview-box" style="margin:0;white-space:pre-wrap;font-size:0.78em;">' +
        (item.previewText || "Binary preview metadata only.") + "</pre>";
    }

    function renderItems() {
      var list = currentItems();
      hdrEl.style.display = state.view === "details" ? "grid" : "none";
      itemsEl.classList.toggle("is-grid", state.view === "grid");
      if (!list.length) {
        itemsEl.innerHTML = '<div style="padding:1.5rem;text-align:center;color:var(--xpl-text-muted)">No matching items in this folder.</div>';
        return;
      }
      itemsEl.innerHTML = list.map(function (it) {
        var sel = state.selected.some(function (s) { return s.rel === it.rel; });
        return '<div class="xpl-sim-row' + (sel ? " is-selected" : "") + '" data-item-rel="' + it.rel + '">' +
          '<div class="xpl-sim-name-cell">' + itemIcon(it) + '<span class="xpl-sim-name-text">' + it.name + "</span></div>" +
          '<div class="xpl-sim-col-meta">' + it.type + "</div>" +
          '<div class="xpl-sim-col-meta">' + formatBytes(it.size) + "</div>" +
          "</div>";
      }).join("");

      itemsEl.querySelectorAll("[data-item-rel]").forEach(function (row) {
        var rel = row.getAttribute("data-item-rel");
        var item = list.find(function (x) { return x.rel === rel; });
        row.addEventListener("click", function (ev) {
          if (state.mode === "files" && (ev.ctrlKey || ev.metaKey)) {
            var idx = state.selected.findIndex(function (s) { return s.rel === rel; });
            if (idx >= 0) state.selected.splice(idx, 1);
            else state.selected.push(item);
          } else {
            state.selected = [item];
          }
          if (state.mode === "save" && !item.is_dir) {
            state.saveName = item.name;
          }
          render();
        });
        row.addEventListener("dblclick", function () {
          if (item.is_dir) {
            navigate(state.root, item.rel);
          } else if (state.mode === "file") {
            state.selected = [item];
            emitReturnValue();
          }
        });
      });
    }

    function emitReturnValue() {
      var rootAbs = VFS[state.root].abs;
      var items = state.selected;
      var paths = [], rels = [], names = [], isDir = false, existsField = "";
      if (state.mode === "save") {
        var fname = (fileInputEl.value || state.saveName || "report.csv").trim();
        var rel = state.rel ? state.rel + "/" + fname : fname;
        var existing = (VFS[state.root].children[state.rel] || []).some(function (x) { return x.name === fname; });
        paths = [rootAbs + "/" + rel];
        rels = [rel];
        names = [fname];
        existsField = "\n$exists\n[1] " + (existing ? "TRUE" : "FALSE");
      } else if (state.mode === "dir" && (!items.length || !items[0].is_dir)) {
        var curRel = state.rel;
        var curName = curRel ? curRel.split("/").pop() : state.root;
        paths = [curRel ? rootAbs + "/" + curRel : rootAbs];
        rels = [curRel];
        names = [curName];
        isDir = true;
      } else if (items.length) {
        paths = items.map(function (it) { return rootAbs + "/" + it.rel; });
        rels = items.map(function (it) { return it.rel; });
        names = items.map(function (it) { return it.name; });
        isDir = items.every(function (it) { return it.is_dir; });
      } else {
        rOutputEl.textContent = "# Select an item or folder and click " + confirmBtn.textContent;
        return;
      }
      var fmtVec = function (arr) { return arr.map(function (v) { return '"' + v + '"'; }).join(" "); };
      rOutputEl.textContent =
        "$paths\n[1] " + fmtVec(paths) +
        "\n\n$rel_paths\n[1] " + fmtVec(rels) +
        "\n\n$root\n[1] \"" + state.root + "\"" +
        "\n\n$names\n[1] " + fmtVec(names) +
        "\n\n$mode\n[1] \"" + state.mode + "\"" +
        "\n\n$is_dir\n[1] " + (isDir ? "TRUE" : "FALSE") + existsField;
    }

    function renderCodeSnippet() {
      var viewArg = state.view === "grid" ? ',\n  view = "grid"' : "";
      var saveArg = state.mode === "save" ? ',\n  default_filename = "' + state.saveName + '"' : "";
      rCodeEl.textContent =
        'explorer_server(\n' +
        '  id = "picker",\n' +
        '  roots = c(Project = ".", Home = fs::path_home()),\n' +
        '  mode = "' + state.mode + '"' + viewArg + saveArg + ',\n' +
        '  theme = explorer_theme(\n' +
        '    preset = "' + state.preset + '",\n' +
        '    accent = "' + state.accent + '"\n' +
        '  )\n' +
        ')';
    }

    function render() {
      modal.setAttribute("data-xpl-preset", state.preset);
      modal.style.setProperty("--xpl-accent", state.accent);
      modal.style.setProperty("--xpl-selection-border", state.accent);
      bodyEl.classList.toggle("no-preview", !state.showPreview);

      backBtn.disabled = state.histIdx <= 0;
      fwdBtn.disabled = state.histIdx >= state.history.length - 1;
      upBtn.disabled = state.rel === "";

      fileLabelEl.textContent = state.mode === "dir" ? "Folder:" : "File name:";
      confirmBtn.textContent = state.mode === "dir" ? "Select Folder" : state.mode === "save" ? "Save" : "Open";
      fileInputEl.readOnly = state.mode !== "save";
      if (state.mode === "save") {
        fileInputEl.value = state.saveName;
      } else if (state.selected.length) {
        fileInputEl.value = state.selected.map(function (s) { return s.name; }).join(", ");
      } else {
        fileInputEl.value = state.mode === "dir" ? (state.rel || state.root) : "";
      }

      var listCount = currentItems().length;
      statusEl.textContent = listCount + " items" + (state.selected.length ? " · " + state.selected.length + " selected" : "");

      renderTree();
      renderBreadcrumbs();
      renderItems();
      renderPreview();
      renderCodeSnippet();
    }

    // Wire toolbar & control chips
    rootEl.querySelectorAll("[data-pg-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        rootEl.querySelectorAll("[data-pg-preset]").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        state.preset = btn.getAttribute("data-pg-preset");
        var defaultAccents = { windows: "#0067c0", windows_dark: "#4cc2ff", minimal: "#18181b", compact: "#0067c0" };
        state.accent = defaultAccents[state.preset] || "#0067c0";
        render();
      });
    });

    rootEl.querySelectorAll("[data-pg-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        rootEl.querySelectorAll("[data-pg-mode]").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        state.mode = btn.getAttribute("data-pg-mode");
        state.selected = [];
        render();
        emitReturnValue();
      });
    });

    rootEl.querySelectorAll("[data-pg-accent]").forEach(function (sw) {
      sw.addEventListener("click", function () {
        rootEl.querySelectorAll("[data-pg-accent]").forEach(function (b) { b.classList.remove("is-active"); });
        sw.classList.add("is-active");
        state.accent = sw.getAttribute("data-pg-accent");
        render();
      });
    });

    rootEl.querySelectorAll("[data-xpl-sim-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        rootEl.querySelectorAll("[data-xpl-sim-view]").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        state.view = btn.getAttribute("data-xpl-sim-view");
        render();
      });
    });

    var prevToggle = rootEl.querySelector("[data-xpl-sim-toggle-preview]");
    if (prevToggle) {
      prevToggle.addEventListener("click", function () {
        state.showPreview = !state.showPreview;
        prevToggle.classList.toggle("is-active", state.showPreview);
        render();
      });
    }

    backBtn.addEventListener("click", function () {
      if (state.histIdx > 0) {
        state.histIdx -= 1;
        var h = state.history[state.histIdx];
        navigate(h.root, h.rel, false);
      }
    });

    fwdBtn.addEventListener("click", function () {
      if (state.histIdx < state.history.length - 1) {
        state.histIdx += 1;
        var h = state.history[state.histIdx];
        navigate(h.root, h.rel, false);
      }
    });

    upBtn.addEventListener("click", function () {
      if (state.rel) {
        var parts = state.rel.split("/");
        parts.pop();
        navigate(state.root, parts.join("/"));
      }
    });

    searchEl.addEventListener("input", function () {
      state.search = searchEl.value;
      render();
    });

    fileInputEl.addEventListener("input", function () {
      if (state.mode === "save") state.saveName = fileInputEl.value;
    });

    hdrEl.querySelectorAll("[data-sort]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-sort");
        if (state.sortBy === k) state.sortAsc = !state.sortAsc;
        else { state.sortBy = k; state.sortAsc = true; }
        render();
      });
    });

    confirmBtn.addEventListener("click", emitReturnValue);

    render();
    state.selected = [VFS.Project.children[""][3]];
    render();
    emitReturnValue();
  }

  function initSlotInspector(rootEl) {
    var SPECS = {
      toolbar: {
        title: "Toolbar Slot — explorer_slots(toolbar = ...)",
        desc: "Adds custom buttons or filter controls on the left of the command toolbar next to New folder.",
        code: 'explorer_slots(\n  toolbar = explorer_slot(\n    ui = function(id) actionButton(NS(id)("reset"), "Reset Root", class = "btn btn-sm"),\n    server = function(id, state) {\n      moduleServer(id, function(input, output, session) {\n        observeEvent(input$reset, state$navigate("Project", ""))\n      })\n    }\n  )\n)'
      },
      sidebar: {
        title: "Sidebar Slot — explorer_slots(sidebar = ...)",
        desc: "Injects pinned quick-jump shortcuts or workspace metadata directly below the Locations tree.",
        code: 'explorer_slots(\n  sidebar = explorer_slot(\n    ui = function(id) actionButton(NS(id)("jump_data"), "Go to data/"),\n    server = function(id, state) {\n      moduleServer(id, function(input, output, session) {\n        observeEvent(input$jump_data, state$navigate("Project", "data"))\n      })\n    }\n  )\n)'
      },
      preview: {
        title: "Preview Slot — explorer_slots(preview = ...)",
        desc: "Replaces the default preview pane body with reactive plots, summary tables, or domain-specific file inspectors.",
        code: 'explorer_slots(\n  preview = explorer_slot(\n    ui = function(id) tableOutput(NS(id)("head_tbl")),\n    server = function(id, state) {\n      moduleServer(id, function(input, output, session) {\n        output$head_tbl <- renderTable({\n          item <- state$active_item()\n          req(item, !item$is_dir[[1L]])\n          utils::read.csv(item$full_path[[1L]], nrows = 5)\n        })\n      })\n    }\n  )\n)'
      },
      columns: {
        title: "Custom Columns & Hooks — explorer_columns(), icon_fn, filter_fn",
        desc: "Append computed columns to Details view and customize file icons or row visibility with plain R functions.",
        code: 'explorer_server(\n  id = "picker",\n  roots = c(Project = "."),\n  columns = explorer_columns(\n    explorer_column("ext", "Ext", width = "70px", fn = function(item) {\n      if (isTRUE(item$is_dir)) "-" else toupper(item$ext)\n    })\n  ),\n  filter_fn = function(item, query) !startsWith(item$name, "tmp_")\n)'
      },
      footer: {
        title: "Footer Slot & Validation — footer slot + validate_fn",
        desc: "Display custom badges in the footer status strip and enforce filename or selection rules before confirmation.",
        code: 'explorer_server(\n  id = "save_csv",\n  roots = c(Exports = tempdir()),\n  mode = "save",\n  slots = explorer_slots(footer = tags$span(class = "badge bg-info", "UTF-8")),\n  validate_fn = function(sel, path, mode) {\n    if (!endsWith(tolower(path), ".csv")) return("Filename must end in .csv")\n    TRUE\n  }\n)'
      }
    };

    var titleEl = rootEl.querySelector("[data-xpl-insp-title]");
    var descEl = rootEl.querySelector("[data-xpl-insp-desc]");
    var codeEl = rootEl.querySelector("[data-xpl-insp-code]");

    function selectKey(key) {
      var spec = SPECS[key];
      if (!spec) return;
      rootEl.querySelectorAll("[data-xpl-hotspot]").forEach(function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-xpl-hotspot") === key);
      });
      titleEl.textContent = spec.title;
      descEl.textContent = spec.desc;
      codeEl.textContent = spec.code;
    }

    rootEl.querySelectorAll("[data-xpl-hotspot]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectKey(btn.getAttribute("data-xpl-hotspot"));
      });
    });

    selectKey("sidebar");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var pg = document.getElementById("xpl-playground");
    if (pg) initPlayground(pg);
    var insp = document.getElementById("xpl-slot-inspector");
    if (insp) initSlotInspector(insp);
  });
})();
