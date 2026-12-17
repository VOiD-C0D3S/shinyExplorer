# Package index

## Explorer Module & Controls

Core UI triggers, server module, programmatic modal controls, and demo
launcher.

- [`explorer_button()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_button.md)
  : Explorer Trigger Button

- [`explorer_ui()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_ui.md)
  : Explorer Asset Placeholder UI

- [`explorer_server()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_server.md)
  :

  Shiny Server Module for `shinyExplorer`

- [`open_explorer()`](https://vatsal9195.github.io/shinyExplorer/reference/open_explorer.md)
  [`close_explorer()`](https://vatsal9195.github.io/shinyExplorer/reference/open_explorer.md)
  : Programmatically Open or Close an Explorer Modal

- [`explorer_dependency()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_dependency.md)
  :

  HTML Dependency for `shinyExplorer`

- [`run_demo()`](https://vatsal9195.github.io/shinyExplorer/reference/run_demo.md)
  :

  Launch the `shinyExplorer` Interactive Demo App

## Theming

Presets, bslib integration, –xpl-\* CSS tokens, and scoped custom CSS.

- [`explorer_theme()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_theme.md)
  :

  Create a Theme Configuration for `shinyExplorer`

## Pluggable Slots

Inject custom UI tags or Shiny modules into modal regions.

- [`explorer_slots()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_slots.md)
  :

  Configure Pluggable Modal Slots for `shinyExplorer`

- [`explorer_slot()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_slot.md)
  :

  Define a Pluggable UI/Server Slot for `shinyExplorer`

## Columns & Behavior Hooks

Customize Details-view columns, file icons, search/extension filters,
and validation.

- [`explorer_columns()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_columns.md)
  : Configure Details-View Columns

- [`explorer_column()`](https://vatsal9195.github.io/shinyExplorer/reference/explorer_column.md)
  :

  Define a Details-View Column for `shinyExplorer`

- [`default_icon_fn()`](https://vatsal9195.github.io/shinyExplorer/reference/default_icon_fn.md)
  : Default Icon Mapper Hook

- [`default_filter_fn()`](https://vatsal9195.github.io/shinyExplorer/reference/default_filter_fn.md)
  : Default Filter Hook

- [`default_validate_fn()`](https://vatsal9195.github.io/shinyExplorer/reference/default_validate_fn.md)
  : Default Selection Validation Hook

## Storage Providers

Root-jailed local filesystem provider and extensible S3 storage
generics.

- [`local_provider()`](https://vatsal9195.github.io/shinyExplorer/reference/local_provider.md)
  [`provider_roots()`](https://vatsal9195.github.io/shinyExplorer/reference/local_provider.md)
  : Create a Root-Jailed Local Filesystem Provider
- [`provider_resolve()`](https://vatsal9195.github.io/shinyExplorer/reference/provider_resolve.md)
  : Resolve and Validate a Relative Path Within a Root
- [`provider_list()`](https://vatsal9195.github.io/shinyExplorer/reference/provider_list.md)
  : List Directory Contents Safely
- [`provider_tree()`](https://vatsal9195.github.io/shinyExplorer/reference/provider_tree.md)
  : List Immediate Subdirectories for Navigation Tree
- [`provider_mkdir()`](https://vatsal9195.github.io/shinyExplorer/reference/provider_mkdir.md)
  : Create a Subdirectory Safely Inside a Root
- [`provider_preview()`](https://vatsal9195.github.io/shinyExplorer/reference/provider_preview.md)
  : Read Safe Preview Metadata and Content for an Entry
