(function () {
  "use strict";

  const stateCache = new Map();
  const anchorCache = new Map();
  const previewModeCache = new Map();

  const ICONS = {
    folder:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M2.5 6.5A2.5 2.5 0 0 1 5 4h4.2l2.1 2.2H19A2.5 2.5 0 0 1 21.5 8.7v8.8A2.5 2.5 0 0 1 19 20H5a2.5 2.5 0 0 1-2.5-2.5V6.5Z" fill="#F7C948" stroke="#D99B00" stroke-width="1.2"/></svg>',
    code:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" fill="#EEF4FF" stroke="#3B82F6" stroke-width="1.4"/><path d="M10 13 8 15l2 2M14 13l2 2-2 2" stroke="#2563EB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    table:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" fill="#ECFDF5" stroke="#10B981" stroke-width="1.4"/><path d="M8 12h8M8 15.5h8M12 10v8" stroke="#059669" stroke-width="1.3"/></svg>',
    data:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="1.4"/><circle cx="12" cy="14" r="3" stroke="#7C3AED" stroke-width="1.4"/></svg>',
    doc:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" fill="#F8FAFC" stroke="#64748B" stroke-width="1.4"/><path d="M8.5 12h7M8.5 15.2h7M8.5 18.2h4.5" stroke="#475569" stroke-width="1.4" stroke-linecap="round"/></svg>',
    image:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" fill="#FFF7ED" stroke="#F97316" stroke-width="1.4"/><circle cx="10" cy="12" r="1.4" fill="#EA580C"/><path d="m7.5 18 3.2-3.2 2.2 2 2-2.2 2.1 3.4h-9.5Z" fill="#FB923C"/></svg>',
    archive:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" fill="#FEFCE8" stroke="#CA8A04" stroke-width="1.4"/><path d="M12 7v9M10.5 9h3M10.5 12h3M10.5 15h3" stroke="#A16207" stroke-width="1.4" stroke-linecap="round"/></svg>',
    file:
      '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.4"/></svg>',
    chevron:
      '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4.2 2.5 3.6 3.5-3.6 3.5"/></svg>'
  };

  function renderIcon(keyOrHtml) {
    if (!keyOrHtml) return ICONS.file;
    const trimmed = String(keyOrHtml).trim();
    if (trimmed.startsWith("<")) return trimmed;
    return ICONS[trimmed] || ICONS.file;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function setShinyInput(overlay, suffix, value) {
    if (!window.Shiny || !overlay) return;
    const ns = overlay.getAttribute("data-xpl-ns") || "";
    window.Shiny.setInputValue(ns + suffix, value, { priority: "event" });
  }

  function bindOverlayEvents(overlay) {
    if (!overlay || overlay.dataset.xplBound === "1") return;
    overlay.dataset.xplBound = "1";

    const id = overlay.id;
    const addrWrap = overlay.querySelector(".xpl-address-wrap");
    const addrInput = overlay.querySelector('[data-xpl-role="address-input"]');
    const searchInput = overlay.querySelector('[data-xpl-role="search-input"]');
    const filenameInput = overlay.querySelector('[data-xpl-role="filename-input"]');
    const filetypeSelect = overlay.querySelector('[data-xpl-role="filetype-select"]');

    // Click delegation for action buttons
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) {
        setShinyInput(overlay, "xpl_cancel", Date.now());
        return;
      }

      const actEl = e.target.closest("[data-xpl-action]");
      if (actEl) {
        const action = actEl.getAttribute("data-xpl-action");
        handleToolbarAction(overlay, action);
        return;
      }

      const crumbEl = e.target.closest("[data-xpl-crumb]");
      if (crumbEl) {
        e.stopPropagation();
        setShinyInput(overlay, "xpl_nav", {
          root: crumbEl.getAttribute("data-xpl-root"),
          rel_path: crumbEl.getAttribute("data-xpl-rel")
        });
        return;
      }

      const chevEl = e.target.closest("[data-xpl-tree-toggle]");
      if (chevEl) {
        e.stopPropagation();
        setShinyInput(overlay, "xpl_tree_toggle", {
          root: chevEl.getAttribute("data-xpl-root"),
          rel_path: chevEl.getAttribute("data-xpl-rel")
        });
        return;
      }

      const treeRow = e.target.closest(".xpl-tree-node-row");
      if (treeRow) {
        setShinyInput(overlay, "xpl_nav", {
          root: treeRow.getAttribute("data-xpl-root"),
          rel_path: treeRow.getAttribute("data-xpl-rel")
        });
        return;
      }

      const colHead = e.target.closest(".xpl-col-head");
      if (colHead) {
        setShinyInput(overlay, "xpl_sort", {
          col: colHead.getAttribute("data-xpl-col")
        });
        return;
      }

      const prevTab = e.target.closest("[data-xpl-preview-tab]");
      if (prevTab) {
        const mode = prevTab.getAttribute("data-xpl-preview-tab");
        previewModeCache.set(overlay.id, mode);
        const st = stateCache.get(overlay.id);
        const prevBody = overlay.querySelector('[data-xpl-role="preview-body"]');
        if (prevBody && st && st.preview) {
          prevBody.innerHTML = renderPreviewHtml(st.preview, mode);
        }
        return;
      }

      const itemEl = e.target.closest("[data-xpl-rel-item]");
      if (itemEl) {
        handleItemClick(overlay, itemEl, e);
      }
    });

    // Double-click item to enter folder or confirm file
    overlay.addEventListener("dblclick", function (e) {
      const itemEl = e.target.closest("[data-xpl-rel-item]");
      if (!itemEl) return;
      const isDir = itemEl.getAttribute("data-xpl-isdir") === "1";
      const rel = itemEl.getAttribute("data-xpl-rel-item");
      const st = stateCache.get(id);
      if (!st) return;

      if (isDir) {
        setShinyInput(overlay, "xpl_nav", { root: st.root, rel_path: rel });
      } else if (st.mode !== "dir") {
        setShinyInput(overlay, "xpl_select", [rel]);
        setShinyInput(overlay, "xpl_confirm", Date.now());
      }
    });

    // Address bar edit toggle
    if (addrWrap && addrInput) {
      addrWrap.addEventListener("click", function (e) {
        if (e.target.closest("[data-xpl-crumb]")) return;
        const st = stateCache.get(id);
        addrWrap.classList.add("is-editing");
        addrInput.value = st ? st.rel_path || "" : "";
        addrInput.focus();
        addrInput.select();
      });

      addrInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          const st = stateCache.get(id);
          addrWrap.classList.remove("is-editing");
          if (st) {
            setShinyInput(overlay, "xpl_nav", {
              root: st.root,
              rel_path: addrInput.value.trim()
            });
          }
        } else if (e.key === "Escape") {
          e.stopPropagation();
          addrWrap.classList.remove("is-editing");
        }
      });

      addrInput.addEventListener("blur", function () {
        addrWrap.classList.remove("is-editing");
      });
    }

    // Live search input
    if (searchInput) {
      let timer = null;
      searchInput.addEventListener("input", function () {
        clearTimeout(timer);
        const val = searchInput.value;
        timer = setTimeout(function () {
          setShinyInput(overlay, "xpl_search", val);
        }, 120);
      });
    }

    // Save-mode filename input
    if (filenameInput) {
      filenameInput.addEventListener("input", function () {
        const st = stateCache.get(id);
        if (st && st.mode === "save") {
          setShinyInput(overlay, "xpl_save_name", filenameInput.value);
        }
      });
      filenameInput.addEventListener("keydown", function (e) {
        const st = stateCache.get(id);
        if (e.key === "Enter" && st && st.mode === "save") {
          e.preventDefault();
          setShinyInput(overlay, "xpl_confirm", Date.now());
        }
      });
    }

    // Extension filter select
    if (filetypeSelect) {
      filetypeSelect.addEventListener("change", function () {
        setShinyInput(overlay, "xpl_ext_filter", filetypeSelect.value);
      });
    }

    // Pane drag & keyboard resizing
    bindResizers(overlay);

    // Keyboard shortcuts inside modal
    overlay.addEventListener("keydown", function (e) {
      const tag = (e.target && e.target.tagName) || "";
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "Escape") {
        e.preventDefault();
        setShinyInput(overlay, "xpl_cancel", Date.now());
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        setShinyInput(overlay, "xpl_history", { action: "back", t: Date.now() });
        return;
      }
      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        setShinyInput(overlay, "xpl_history", { action: "forward", t: Date.now() });
        return;
      }
      if (e.altKey && e.key === "ArrowUp") {
        e.preventDefault();
        setShinyInput(overlay, "xpl_history", { action: "up", t: Date.now() });
        return;
      }

      if (isTyping) return;

      if (e.key === "Backspace") {
        e.preventDefault();
        setShinyInput(overlay, "xpl_history", { action: "up", t: Date.now() });
        return;
      }

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        moveSelectionByStep(overlay, e.key === "ArrowDown" ? 1 : -1);
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        const st = stateCache.get(id);
        if (!st) return;
        const selected = st.selected_rels || [];
        if (selected.length === 1) {
          const hit = (st.items || []).find((it) => it.rel_path === selected[0]);
          if (hit && hit.is_dir) {
            setShinyInput(overlay, "xpl_nav", { root: st.root, rel_path: hit.rel_path });
            return;
          }
        }
        setShinyInput(overlay, "xpl_confirm", Date.now());
      }
    });
  }

  function handleToolbarAction(overlay, action) {
    if (action === "cancel") {
      setShinyInput(overlay, "xpl_cancel", Date.now());
    } else if (action === "confirm") {
      setShinyInput(overlay, "xpl_confirm", Date.now());
    } else if (action === "toggle_maximize") {
      overlay.classList.toggle("is-maximized");
    } else if (action === "back" || action === "forward" || action === "up" || action === "refresh") {
      setShinyInput(overlay, "xpl_history", { action: action, t: Date.now() });
    } else if (action === "view_details") {
      setShinyInput(overlay, "xpl_view_mode", "details");
    } else if (action === "view_grid") {
      setShinyInput(overlay, "xpl_view_mode", "grid");
    } else if (action === "toggle_preview") {
      setShinyInput(overlay, "xpl_preview_toggle", Date.now());
    } else if (action === "clear_filters") {
      setShinyInput(overlay, "xpl_clear_filters", Date.now());
    } else if (action === "mkdir") {
      openInlineMkdir(overlay);
    }
  }

  function bindResizers(overlay) {
    const bodyEl = overlay.querySelector(".xpl-body");
    const sidebarEl = overlay.querySelector(".xpl-sidebar");
    const previewEl = overlay.querySelector(".xpl-preview");
    const resizers = overlay.querySelectorAll("[data-xpl-resizer]");
    if (!bodyEl || resizers.length === 0) return;

    resizers.forEach(function (handle) {
      const targetKind = handle.getAttribute("data-xpl-resizer");
      const targetEl = targetKind === "sidebar" ? sidebarEl : previewEl;
      if (!targetEl) return;

      const clampWidth = function (desired) {
        const minW = targetKind === "sidebar" ? 140 : 180;
        const maxW = targetKind === "sidebar" ? 420 : 520;
        const otherEl = targetKind === "sidebar" ? previewEl : sidebarEl;
        const otherVisible = otherEl && getComputedStyle(otherEl).display !== "none";
        const otherW = otherVisible ? otherEl.getBoundingClientRect().width : 0;
        const maxAllowed = Math.max(minW, bodyEl.getBoundingClientRect().width - otherW - 250);
        return Math.max(minW, Math.min(Math.min(maxW, maxAllowed), desired));
      };

      handle.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        const startW = targetEl.getBoundingClientRect().width;
        handle.classList.add("is-resizing");
        bodyEl.classList.add("is-resizing");

        const onMove = function (ev) {
          const delta = ev.clientX - startX;
          const nextW = targetKind === "sidebar" ? startW + delta : startW - delta;
          targetEl.style.width = Math.round(clampWidth(nextW)) + "px";
        };

        const onUp = function () {
          handle.classList.remove("is-resizing");
          bodyEl.classList.remove("is-resizing");
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });

      handle.addEventListener("dblclick", function () {
        targetEl.style.width = "";
      });

      handle.addEventListener("keydown", function (e) {
        if (e.key === "Home") {
          e.preventDefault();
          targetEl.style.width = "";
          return;
        }
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const step = e.shiftKey ? 48 : 16;
        const sign = e.key === "ArrowRight" ? 1 : -1;
        const delta = targetKind === "sidebar" ? sign * step : -sign * step;
        const curW = targetEl.getBoundingClientRect().width;
        targetEl.style.width = Math.round(clampWidth(curW + delta)) + "px";
      });
    });
  }

  function openInlineMkdir(overlay) {
    const main = overlay.querySelector('[data-xpl-role="main-pane"]');
    if (!main) return;
    const existing = main.querySelector(".xpl-mkdir-bar");
    if (existing) {
      existing.querySelector("input").focus();
      return;
    }

    const bar = document.createElement("div");
    bar.className = "xpl-mkdir-bar";
    bar.innerHTML =
      '<span style="font-weight:600;font-size:12px;">New folder:</span>' +
      '<input type="text" class="xpl-mkdir-input" placeholder="Folder name..." />' +
      '<button type="button" class="xpl-btn xpl-btn-primary" style="height:28px;min-width:64px;">Create</button>' +
      '<button type="button" class="xpl-btn xpl-btn-secondary" style="height:28px;min-width:64px;">Cancel</button>';

    const input = bar.querySelector("input");
    const createBtn = bar.querySelector(".xpl-btn-primary");
    const cancelBtn = bar.querySelector(".xpl-btn-secondary");

    const closeBar = function () {
      bar.remove();
    };
    const submit = function () {
      const name = input.value.trim();
      if (!name) return;
      setShinyInput(overlay, "xpl_mkdir", { name: name, t: Date.now() });
      closeBar();
    };

    createBtn.addEventListener("click", submit);
    cancelBtn.addEventListener("click", closeBar);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      } else if (e.key === "Escape") {
        e.stopPropagation();
        closeBar();
      }
    });

    main.insertBefore(bar, main.firstChild);
    input.focus();
  }

  function handleItemClick(overlay, itemEl, event) {
    const st = stateCache.get(overlay.id);
    if (!st) return;

    const rel = itemEl.getAttribute("data-xpl-rel-item");
    const items = st.items || [];
    const allowMulti = st.mode === "files";
    let next = [];

    if (allowMulti && event.shiftKey && anchorCache.has(overlay.id)) {
      const anchor = anchorCache.get(overlay.id);
      const idxA = items.findIndex((x) => x.rel_path === anchor);
      const idxB = items.findIndex((x) => x.rel_path === rel);
      if (idxA !== -1 && idxB !== -1) {
        const lo = Math.min(idxA, idxB);
        const hi = Math.max(idxA, idxB);
        next = items.slice(lo, hi + 1).map((x) => x.rel_path);
      } else {
        next = [rel];
      }
    } else if (allowMulti && (event.ctrlKey || event.metaKey)) {
      const cur = new Set(st.selected_rels || []);
      if (cur.has(rel)) cur.delete(rel);
      else cur.add(rel);
      next = Array.from(cur);
      anchorCache.set(overlay.id, rel);
    } else {
      next = [rel];
      anchorCache.set(overlay.id, rel);
    }

    setShinyInput(overlay, "xpl_select", next);
  }

  function moveSelectionByStep(overlay, delta) {
    const st = stateCache.get(overlay.id);
    if (!st || !st.items || st.items.length === 0) return;

    const items = st.items;
    const curRel = (st.selected_rels || [])[0];
    let idx = items.findIndex((x) => x.rel_path === curRel);
    if (idx === -1) {
      idx = delta > 0 ? 0 : items.length - 1;
    } else {
      idx = Math.max(0, Math.min(items.length - 1, idx + delta));
    }
    const targetRel = items[idx].rel_path;
    anchorCache.set(overlay.id, targetRel);
    setShinyInput(overlay, "xpl_select", [targetRel]);
  }

  function renderState(payload) {
    const overlay = document.getElementById(payload.id);
    if (!overlay) return;
    bindOverlayEvents(overlay);
    stateCache.set(payload.id, payload);

    overlay.setAttribute("data-xpl-view", payload.view_mode || "details");
    overlay.setAttribute("data-xpl-preview", payload.preview_open ? "open" : "closed");

    // Toolbar active states
    const backBtn = overlay.querySelector('[data-xpl-action="back"]');
    const fwdBtn = overlay.querySelector('[data-xpl-action="forward"]');
    const upBtn = overlay.querySelector('[data-xpl-action="up"]');
    const detBtn = overlay.querySelector('[data-xpl-action="view_details"]');
    const gridBtn = overlay.querySelector('[data-xpl-action="view_grid"]');
    const prevBtn = overlay.querySelector('[data-xpl-action="toggle_preview"]');

    if (backBtn) backBtn.disabled = !payload.can_back;
    if (fwdBtn) fwdBtn.disabled = !payload.can_forward;
    if (upBtn) upBtn.disabled = !payload.can_up;
    if (detBtn) detBtn.classList.toggle("is-active", payload.view_mode === "details");
    if (gridBtn) gridBtn.classList.toggle("is-active", payload.view_mode === "grid");
    if (prevBtn) prevBtn.classList.toggle("is-active", !!payload.preview_open);

    // Breadcrumbs
    const crumbsEl = overlay.querySelector('[data-xpl-role="breadcrumbs"]');
    if (crumbsEl) {
      const crumbs = payload.breadcrumbs || [];
      crumbsEl.innerHTML = crumbs
        .map(function (c, i) {
          const sep = i > 0 ? '<span class="xpl-crumb-sep">&rsaquo;</span>' : "";
          return (
            sep +
            '<button type="button" class="xpl-crumb-btn" data-xpl-crumb="1" data-xpl-root="' +
            escapeHtml(c.root) +
            '" data-xpl-rel="' +
            escapeHtml(c.rel_path) +
            '">' +
            escapeHtml(c.label) +
            "</button>"
          );
        })
        .join("");
    }

    // Sidebar tree
    const treeEl = overlay.querySelector('[data-xpl-role="tree"]');
    if (treeEl) {
      treeEl.innerHTML = renderTreeNodes(payload.tree || [], payload.root, payload.rel_path, 0);
    }

    // Details column headers
    const cols = payload.columns || [];
    const gridTemplate = cols.map((c) => c.width || "120px").join(" ");
    const headerEl = overlay.querySelector('[data-xpl-role="details-header"]');
    if (headerEl) {
      headerEl.style.gridTemplateColumns = gridTemplate;
      headerEl.innerHTML = cols
        .map(function (c) {
          const arrow =
            payload.sort_col === c.id
              ? payload.sort_dir === "asc"
                ? " &#9652;"
                : " &#9662;"
              : "";
          return (
            '<div class="xpl-col-head align-' +
            escapeHtml(c.align || "left") +
            '" data-xpl-col="' +
            escapeHtml(c.id) +
            '">' +
            escapeHtml(c.label) +
            arrow +
            "</div>"
          );
        })
        .join("");
    }

    // Items list / grid
    const itemsEl = overlay.querySelector('[data-xpl-role="items"]');
    const emptyEl = overlay.querySelector('[data-xpl-role="empty-state"]');
    const items = payload.items || [];
    const selectedSet = new Set(payload.selected_rels || []);

    if (itemsEl && emptyEl) {
      if (items.length === 0) {
        itemsEl.innerHTML = "";
        itemsEl.style.display = "none";
        emptyEl.style.display = "flex";
        emptyEl.classList.toggle("is-error", !!payload.list_error);
        emptyEl.innerHTML = renderEmptyStateHtml(overlay, payload);
      } else {
        itemsEl.style.display = "";
        emptyEl.style.display = "none";
        emptyEl.classList.remove("is-error");
        if (payload.view_mode === "grid") {
          itemsEl.innerHTML = items
            .map(function (it) {
              const selCls = selectedSet.has(it.rel_path) ? " is-selected" : "";
              return (
                '<div class="xpl-card' +
                selCls +
                '" data-xpl-rel-item="' +
                escapeHtml(it.rel_path) +
                '" data-xpl-isdir="' +
                (it.is_dir ? "1" : "0") +
                '">' +
                '<div class="xpl-card-icon">' +
                renderIcon(it.icon) +
                "</div>" +
                '<div class="xpl-card-name" title="' +
                escapeHtml(it.name) +
                '">' +
                escapeHtml(it.name) +
                "</div>" +
                "</div>"
              );
            })
            .join("");
        } else {
          itemsEl.innerHTML = items
            .map(function (it) {
              const selCls = selectedSet.has(it.rel_path) ? " is-selected" : "";
              const cellHtml = cols
                .map(function (c, idx) {
                  const val = it.cells && it.cells[c.id] != null ? it.cells[c.id] : "";
                  const alignCls = " align-" + escapeHtml(c.align || "left");
                  if (idx === 0 || c.id === "name") {
                    return (
                      '<div class="xpl-cell xpl-cell-name' +
                      alignCls +
                      '" title="' +
                      escapeHtml(val) +
                      '">' +
                      '<span class="xpl-item-icon">' +
                      renderIcon(it.icon) +
                      "</span>" +
                      '<span style="overflow:hidden;text-overflow:ellipsis;">' +
                      escapeHtml(val) +
                      "</span></div>"
                    );
                  }
                  return (
                    '<div class="xpl-cell xpl-cell-muted' +
                    alignCls +
                    '" title="' +
                    escapeHtml(val) +
                    '">' +
                    escapeHtml(val) +
                    "</div>"
                  );
                })
                .join("");

              return (
                '<div class="xpl-row' +
                selCls +
                '" style="grid-template-columns:' +
                escapeHtml(gridTemplate) +
                ';" data-xpl-rel-item="' +
                escapeHtml(it.rel_path) +
                '" data-xpl-isdir="' +
                (it.is_dir ? "1" : "0") +
                '">' +
                cellHtml +
                "</div>"
              );
            })
            .join("");
        }
      }
    }

    // Default Preview pane
    const prevBody = overlay.querySelector('[data-xpl-role="preview-body"]');
    if (prevBody && payload.preview) {
      prevBody.innerHTML = renderPreviewHtml(payload.preview, previewModeCache.get(overlay.id) || "table");
    }

    // Sync search & filetype inputs with server state
    const searchInput = overlay.querySelector('[data-xpl-role="search-input"]');
    if (searchInput && document.activeElement !== searchInput && typeof payload.search === "string") {
      searchInput.value = payload.search;
    }

    const filetypeSelect = overlay.querySelector('[data-xpl-role="filetype-select"]');
    if (filetypeSelect && document.activeElement !== filetypeSelect && payload.ext_filter_name) {
      filetypeSelect.value = payload.ext_filter_name;
    }

    // Footer status, filename & validation
    const statusEl = overlay.querySelector('[data-xpl-role="status-text"]');
    if (statusEl) {
      const selCount = (payload.selected_rels || []).length;
      const itemLabel = items.length === 1 ? "1 item" : items.length + " items";
      statusEl.textContent = selCount > 0 ? itemLabel + " | " + selCount + " selected" : itemLabel;
    }

    const valEl = overlay.querySelector('[data-xpl-role="validation-msg"]');
    if (valEl) {
      valEl.textContent = payload.validation_msg || "";
    }

    const fnInput = overlay.querySelector('[data-xpl-role="filename-input"]');
    if (fnInput && document.activeElement !== fnInput) {
      fnInput.value = payload.filename_display || "";
    }
  }

  function renderTreeNodes(nodes, activeRoot, activeRel, depth) {
    return nodes
      .map(function (node) {
        const isActive = node.root === activeRoot && node.rel_path === activeRel;
        const padLeft = 6 + depth * 14;
        const expCls = node.expanded ? " is-expanded" : "";
        const actCls = isActive ? " is-active" : "";
        let html =
          '<div class="xpl-tree-node-row' +
          actCls +
          '" style="padding-left:' +
          padLeft +
          'px;" data-xpl-root="' +
          escapeHtml(node.root) +
          '" data-xpl-rel="' +
          escapeHtml(node.rel_path) +
          '">' +
          '<button type="button" class="xpl-tree-chevron' +
          expCls +
          '" data-xpl-tree-toggle="1" data-xpl-root="' +
          escapeHtml(node.root) +
          '" data-xpl-rel="' +
          escapeHtml(node.rel_path) +
          '" aria-label="Expand folder">' +
          ICONS.chevron +
          "</button>" +
          '<span class="xpl-tree-icon">' +
          ICONS.folder +
          "</span>" +
          '<span class="xpl-tree-label">' +
          escapeHtml(node.label) +
          "</span></div>";

        if (node.expanded && node.children && node.children.length > 0) {
          html += renderTreeNodes(node.children, activeRoot, activeRel, depth + 1);
        }
        return html;
      })
      .join("");
  }

  function renderEmptyStateHtml(overlay, payload) {
    if (payload.list_error) {
      const upBtn = payload.can_up
        ? '<button type="button" class="xpl-btn xpl-btn-secondary" data-xpl-action="up">Go Up</button>'
        : "";
      return (
        '<div class="xpl-empty-icon">' +
        ICONS.doc +
        "</div>" +
        '<div class="xpl-empty-title">Unable to open folder</div>' +
        '<div class="xpl-empty-desc">' +
        escapeHtml(payload.list_error) +
        "</div>" +
        '<div class="xpl-empty-actions">' +
        upBtn +
        '<button type="button" class="xpl-btn xpl-btn-primary" data-xpl-action="refresh">Retry</button>' +
        "</div>"
      );
    }

    if (payload.has_active_filter) {
      return (
        '<div class="xpl-empty-icon">' +
        ICONS.doc +
        "</div>" +
        '<div class="xpl-empty-title">No matching items</div>' +
        '<div class="xpl-empty-desc">Nothing in this folder matches your current search or file type filter.</div>' +
        '<div class="xpl-empty-actions">' +
        '<button type="button" class="xpl-btn xpl-btn-secondary" data-xpl-action="clear_filters">Clear filters</button>' +
        "</div>"
      );
    }

    const allowMkdir = overlay.getAttribute("data-xpl-allow-mkdir") === "1";
    const mkdirCta = allowMkdir
      ? '<div class="xpl-empty-actions"><button type="button" class="xpl-btn xpl-btn-secondary" data-xpl-action="mkdir">New folder</button></div>'
      : "";
    return (
      '<div class="xpl-empty-icon">' +
      ICONS.folder +
      "</div>" +
      '<div class="xpl-empty-title">This folder is empty</div>' +
      '<div class="xpl-empty-desc">There are no files or subfolders in this location.</div>' +
      mkdirCta
    );
  }

  function renderPreviewHtml(prev, preferredTab) {
    if (!prev) {
      return '<div class="xpl-preview-empty">Select a file or folder to preview details</div>';
    }
    const iconHtml = renderIcon(
      prev.is_dir
        ? "folder"
        : prev.kind === "image"
          ? "image"
          : prev.table
            ? "table"
            : prev.kind === "text"
              ? "doc"
              : "file"
    );
    const dirSummary =
      prev.dir_count != null && prev.file_count != null
        ? prev.item_count === 0
          ? "Empty folder"
          : prev.dir_count + " folders, " + prev.file_count + " files"
        : escapeHtml(prev.item_count) + " items";

    let body =
      '<div class="xpl-preview-hero">' +
      '<div class="xpl-preview-hero-icon">' +
      iconHtml +
      "</div>" +
      '<div class="xpl-preview-name">' +
      escapeHtml(prev.name) +
      "</div>" +
      "</div>" +
      '<div class="xpl-preview-meta">' +
      '<span class="xpl-preview-meta-key">Location</span><span class="xpl-preview-meta-val">' +
      escapeHtml(prev.root + (prev.rel_path ? "/" + prev.rel_path : "")) +
      "</span>" +
      (prev.is_dir
        ? '<span class="xpl-preview-meta-key">Contents</span><span class="xpl-preview-meta-val">' +
          escapeHtml(dirSummary) +
          "</span>"
        : '<span class="xpl-preview-meta-key">Size</span><span class="xpl-preview-meta-val">' +
          escapeHtml(prev.size || "0 B") +
          "</span>") +
      (prev.kind === "text" && prev.line_count != null
        ? '<span class="xpl-preview-meta-key">Lines</span><span class="xpl-preview-meta-val">' +
          escapeHtml(prev.line_count) +
          (prev.truncated ? "+" : "") +
          "</span>"
        : "") +
      '<span class="xpl-preview-meta-key">Modified</span><span class="xpl-preview-meta-val">' +
      escapeHtml(prev.modified || "-") +
      "</span></div>";

    if (prev.kind === "image" && prev.data_uri &&
        /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(prev.data_uri)) {
      body += '<img class="xpl-preview-img" src="' + escapeHtml(prev.data_uri) + '" alt="Preview" />';
    } else if (prev.kind === "text") {
      if (prev.table && Array.isArray(prev.table.headers) && prev.table.headers.length > 0) {
        const activeTab = preferredTab === "raw" ? "raw" : "table";
        body +=
          '<div class="xpl-preview-toolbar">' +
          '<div class="xpl-preview-tabs">' +
          '<button type="button" class="xpl-preview-tab' +
          (activeTab === "table" ? " is-active" : "") +
          '" data-xpl-preview-tab="table">Table</button>' +
          '<button type="button" class="xpl-preview-tab' +
          (activeTab === "raw" ? " is-active" : "") +
          '" data-xpl-preview-tab="raw">Raw</button>' +
          "</div>" +
          '<span class="xpl-preview-note">' +
          prev.table.rows.length +
          (prev.table.truncated_rows ? "+" : "") +
          " rows</span>" +
          "</div>";

        if (activeTab === "table") {
          const thHtml = prev.table.headers
            .map(function (h) {
              return '<th title="' + escapeHtml(h) + '">' + escapeHtml(h) + "</th>";
            })
            .join("");
          const trHtml = (prev.table.rows || [])
            .map(function (row) {
              const cells = (row || [])
                .map(function (cell) {
                  return '<td title="' + escapeHtml(cell) + '">' + escapeHtml(cell) + "</td>";
                })
                .join("");
              return "<tr>" + cells + "</tr>";
            })
            .join("");
          body +=
            '<div class="xpl-preview-table-wrap"><table class="xpl-preview-table"><thead><tr>' +
            thHtml +
            "</tr></thead><tbody>" +
            trHtml +
            "</tbody></table></div>";
          if (prev.table.truncated_rows || prev.table.truncated_cols) {
            body += '<div class="xpl-preview-note" style="margin-top:6px;">Showing preview slice</div>';
          }
        } else {
          body += '<pre class="xpl-preview-code">' + escapeHtml(prev.text || "") + "</pre>";
        }
      } else {
        body += '<pre class="xpl-preview-code">' + escapeHtml(prev.text || "") + "</pre>";
        if (prev.truncated) {
          body += '<div class="xpl-preview-note" style="margin-top:6px;">Preview truncated</div>';
        }
      }
    } else if (prev.kind === "binary") {
      const msg = prev.too_large
        ? "Image exceeds the 2 MB preview limit."
        : prev.ext
          ? "No preview available for ." + escapeHtml(prev.ext) + " files."
          : "No preview available for binary files.";
      body += '<div class="xpl-preview-notice">' + msg + "</div>";
    }
    return body;
  }

  if (window.Shiny) {
    window.Shiny.addCustomMessageHandler("xpl-open", function (msg) {
      const overlay = document.getElementById(msg.id);
      if (!overlay) return;
      bindOverlayEvents(overlay);
      overlay.classList.add("is-open");
      setTimeout(function () {
        const itemsEl = overlay.querySelector('[data-xpl-role="items"]');
        if (itemsEl) itemsEl.focus();
      }, 30);
    });

    window.Shiny.addCustomMessageHandler("xpl-close", function (msg) {
      const overlay = document.getElementById(msg.id);
      if (!overlay) return;
      overlay.classList.remove("is-open");
    });

    window.Shiny.addCustomMessageHandler("xpl-state", function (payload) {
      renderState(payload);
    });
  }
})();
