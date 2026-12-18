<!-- Website homepage for pkgdown (README.md stays clean for GitHub) -->

<div class="xpl-hero-card">
<img src="man/figures/logo.svg" alt="shinyExplorer hex logo" class="xpl-hero-logo" />
<div class="xpl-hero-copy">
<h1>shinyExplorer</h1>
<p class="xpl-hero-lead">
A modern, Windows File Explorer-inspired modal file and directory chooser for <strong>R Shiny</strong> — with three-tier CSS theming, <code>bslib</code> inheritance, pluggable UI/server slots, and root-jailed filesystem security.
</p>
<div class="xpl-hero-pills">
<span class="xpl-pill">4 Picker Modes</span>
<span class="xpl-pill">4 Built-in Presets</span>
<span class="xpl-pill">Pluggable Slots &amp; Hooks</span>
<span class="xpl-pill">Root-Jailed Security</span>
</div>
<p class="mb-0">
<a class="btn btn-primary btn-sm me-2" href="articles/shinyExplorer.html">Get Started</a>
<a class="btn btn-outline-primary btn-sm me-2" href="reference/index.html">Function Reference</a>
<a class="btn btn-outline-secondary btn-sm" href="#interactive-playground">Try Live Playground</a>
</p>
</div>
</div>

## Interactive Playground {#interactive-playground}

Explore `shinyExplorer` directly in your browser — switch **themes**, **accent colors**, **picker modes**, **Details / Grid views**, **preview CSV/R/SVG files**, and inspect the live `picked()` R return value below.

```{=html}
<div id="xpl-playground" class="xpl-pg-wrap">
<div class="xpl-pg-controls">
<div class="xpl-pg-group">
<span class="xpl-pg-label">Theme</span>
<button type="button" class="xpl-pg-chip is-active" data-pg-preset="windows">Windows Light</button>
<button type="button" class="xpl-pg-chip" data-pg-preset="windows_dark">Windows Dark</button>
<button type="button" class="xpl-pg-chip" data-pg-preset="minimal">Minimal</button>
<button type="button" class="xpl-pg-chip" data-pg-preset="compact">Compact</button>
</div>
<div class="xpl-pg-group">
<span class="xpl-pg-label">Mode</span>
<button type="button" class="xpl-pg-chip is-active" data-pg-mode="file">file</button>
<button type="button" class="xpl-pg-chip" data-pg-mode="files">files</button>
<button type="button" class="xpl-pg-chip" data-pg-mode="dir">dir</button>
<button type="button" class="xpl-pg-chip" data-pg-mode="save">save</button>
</div>
<div class="xpl-pg-group">
<span class="xpl-pg-label">Accent</span>
<button type="button" class="xpl-pg-swatch is-active" data-pg-accent="#0067c0" style="background:#0067c0" title="Windows Blue (#0067c0)" aria-label="Windows Blue"></button>
<button type="button" class="xpl-pg-swatch" data-pg-accent="#4cc2ff" style="background:#4cc2ff" title="Cyan (#4cc2ff)" aria-label="Cyan"></button>
<button type="button" class="xpl-pg-swatch" data-pg-accent="#7c3aed" style="background:#7c3aed" title="Violet (#7c3aed)" aria-label="Violet"></button>
<button type="button" class="xpl-pg-swatch" data-pg-accent="#059669" style="background:#059669" title="Emerald (#059669)" aria-label="Emerald"></button>
<button type="button" class="xpl-pg-swatch" data-pg-accent="#e11d48" style="background:#e11d48" title="Rose (#e11d48)" aria-label="Rose"></button>
</div>
</div>

<div class="xpl-pg-stage">
<div class="xpl-sim-modal" data-xpl-sim-modal data-xpl-preset="windows">
<div class="xpl-sim-titlebar">
<div class="xpl-sim-title-left">
<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h3.5l1.6 1.8H16A1.5 1.5 0 0 1 17.5 7.3v7.2A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5V5.5Z"/></svg>
<span>shinyExplorer Preview</span>
</div>
<span style="font-size:0.78em;color:var(--xpl-text-muted)">Interactive Simulator</span>
</div>

<div class="xpl-sim-toolbar">
<div class="xpl-pg-group">
<span style="font-size:0.82em;color:var(--xpl-text-muted)">Tip: double-click folders, Ctrl+Click in <code>files</code> mode</span>
</div>
<div class="xpl-pg-group">
<button type="button" class="xpl-sim-btn is-active" data-xpl-sim-view="details">Details</button>
<button type="button" class="xpl-sim-btn" data-xpl-sim-view="grid">Grid</button>
<button type="button" class="xpl-sim-btn is-active" data-xpl-sim-toggle-preview>Preview</button>
</div>
</div>

<div class="xpl-sim-navstrip">
<button type="button" class="xpl-sim-btn" data-xpl-sim-nav="back" title="Back">←</button>
<button type="button" class="xpl-sim-btn" data-xpl-sim-nav="forward" title="Forward">→</button>
<button type="button" class="xpl-sim-btn" data-xpl-sim-nav="up" title="Up">↑</button>
<div class="xpl-sim-breadcrumbs" data-xpl-sim-crumbs></div>
<input type="search" class="xpl-sim-search" data-xpl-sim-search placeholder="Search folder..." aria-label="Search folder" />
</div>

<div class="xpl-sim-body" data-xpl-sim-body>
<div class="xpl-sim-sidebar">
<div class="xpl-sim-sec-label">Locations</div>
<div data-xpl-sim-tree></div>
</div>
<div class="xpl-sim-main">
<div class="xpl-sim-details-hdr" data-xpl-sim-hdr>
<button type="button" class="xpl-sim-hdr-btn" data-sort="name">Name ▾</button>
<button type="button" class="xpl-sim-hdr-btn" data-sort="type">Type</button>
<button type="button" class="xpl-sim-hdr-btn" data-sort="size">Size</button>
</div>
<div class="xpl-sim-items" data-xpl-sim-items></div>
</div>
<div class="xpl-sim-preview">
<div class="xpl-sim-sec-label">Preview</div>
<div data-xpl-sim-preview-body></div>
</div>
</div>

<div class="xpl-sim-footer">
<div class="xpl-sim-footer-top">
<span data-xpl-sim-filelabel style="font-weight:600;font-size:0.9em;">File name:</span>
<input type="text" class="xpl-sim-filename-input" data-xpl-sim-filename aria-label="Selected file name" />
</div>
<div class="xpl-sim-footer-bottom">
<span data-xpl-sim-status style="font-size:0.86em;color:var(--xpl-text-muted)"></span>
<div class="xpl-pg-group">
<button type="button" class="xpl-sim-primary" data-xpl-sim-confirm>Open</button>
</div>
</div>
</div>
</div>
</div>

<div class="xpl-pg-outputs">
<div class="xpl-pg-out-pane">
<span class="xpl-pg-label">Equivalent R Call</span>
<pre><code data-xpl-sim-rcode></code></pre>
</div>
<div class="xpl-pg-out-pane">
<span class="xpl-pg-label">Confirmed Return Value — <code>picked()</code></span>
<pre><code data-xpl-sim-rout></code></pre>
</div>
</div>
</div>
```

## Modal Anatomy & Interactive Slot Explorer

Click any region below to inspect how `explorer_slots()` and behavior hooks plug into the modal shell.

![Annotated modal anatomy diagram showing the seven regions of shinyExplorer](man/figures/explorer-anatomy.svg){.xpl-diagram-frame}

```{=html}
<div id="xpl-slot-inspector" class="xpl-inspector-grid">
<div class="xpl-hotspot-list">
<button type="button" class="xpl-hotspot-btn" data-xpl-hotspot="toolbar">
<span><strong>2. Toolbar Slot</strong><br><small>Next to New folder button</small></span>
<span class="xpl-hotspot-tag">slot</span>
</button>
<button type="button" class="xpl-hotspot-btn is-active" data-xpl-hotspot="sidebar">
<span><strong>4. Sidebar Slot</strong><br><small>Below Locations folder tree</small></span>
<span class="xpl-hotspot-tag">slot</span>
</button>
<button type="button" class="xpl-hotspot-btn" data-xpl-hotspot="columns">
<span><strong>5. Columns &amp; Hooks</strong><br><small>explorer_columns(), icon_fn, filter_fn</small></span>
<span class="xpl-hotspot-tag">hooks</span>
</button>
<button type="button" class="xpl-hotspot-btn" data-xpl-hotspot="preview">
<span><strong>6. Preview Slot</strong><br><small>Replaces right preview pane</small></span>
<span class="xpl-hotspot-tag">slot</span>
</button>
<button type="button" class="xpl-hotspot-btn" data-xpl-hotspot="footer">
<span><strong>7. Footer Slot &amp; Validation</strong><br><small>Status badges &amp; validate_fn</small></span>
<span class="xpl-hotspot-tag">slot + hook</span>
</button>
</div>

<div class="xpl-inspector-detail">
<h4 data-xpl-insp-title>Sidebar Slot</h4>
<p data-xpl-insp-desc class="text-muted mb-2"></p>
<pre class="mb-0"><code data-xpl-insp-code></code></pre>
</div>
</div>
```

## Three-Tier Theming & Security Architecture

`shinyExplorer` adapts automatically to `bslib::bs_theme()` or lets you switch between four built-in presets, while `local_provider()` enforces four layers of path containment on every request.

![Three-tier theming architecture and four built-in presets](man/figures/theming-tiers.svg){.xpl-diagram-frame}

![Root-jailed security pipeline and S3 xpl_provider generics](man/figures/security-pipeline.svg){.xpl-diagram-frame}

## Installation & Quick Start

```r
# install.packages("devtools")
devtools::install_github("voidlogiclabs/shinyExplorer")

# Launch the bundled multi-example Shiny demo
shinyExplorer::run_demo()
```

```r
library(shiny)
library(shinyExplorer)

ui <- fluidPage(
  titlePanel("shinyExplorer Quick Start"),
  explorer_button("picker", "Open File...", icon = icon("folder-open")),
  verbatimTextOutput("selected")
)

server <- function(input, output, session) {
  picked <- explorer_server(
    id = "picker",
    roots = c(Home = fs::path_home()),
    mode = "file",
    allow_mkdir = TRUE
  )

  output$selected <- renderPrint(picked())
}

shinyApp(ui, server)
```
