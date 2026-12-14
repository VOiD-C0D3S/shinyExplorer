---
name: shiny-ui-verify
description: >-
  Use this skill to visually test the shinyExplorer Windows Explorer modal UI,
  theme presets, Details/Grid views, and pluggable slots in a live browser.
---

# Shiny UI Verification (`shinyExplorer`)

Use this workflow after modifying `R/explorer_ui.R`, `R/explorer_server.R`, `inst/www/css/explorer.css`, or `inst/www/js/explorer.js`.

## Steps

1. **Launch the demo app** on a fixed port (outside sandbox if testing from Antigravity's browser):
   ```powershell
   & "C:\Program Files\R\R-4.5.2\bin\x64\Rscript.exe" -e "pkgload::load_all('d:/VO_i_D/shinyExplorer'); shinyExplorer::run_demo(port = 4848, launch.browser = FALSE)"
   ```
2. **Inspect via the `browser` subagent** at `http://127.0.0.1:4848`:
   - Open the standard File Picker modal and verify the 3-pane Windows Explorer layout (sidebar tree, Details view columns, preview pane, breadcrumbs, filename bar).
   - Switch between Details view and Grid view, toggle the preview pane, and test search filtering.
   - Open the Dark + Plugins modal and verify `win11_dark` theming, the custom sidebar plugin button, and the custom preview plugin output.
   - Confirm a selection and verify the reactive output updates in the host Shiny app.
3. **Stop the background Shiny server** once verification is complete.
