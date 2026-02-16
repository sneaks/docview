# DocView

_A lightweight .docx viewer for people who refuse to install Microsoft Office_

**Requirements & Project Plan · v0.1 · February 2026**

---

## Problem Statement

You receive .docx files from clients, collaborators, and institutions. On macOS, opening these without Microsoft Office means lost formatting, broken tables, missing images, and general pain. Apple's Quick Look and TextEdit mangle complex documents. Google Docs requires uploading private files to the cloud. Pages reformats everything.

DocView solves this: a fast, local, offline-capable tool that renders .docx files with full fidelity — tables, images, headers, styles — and lets you copy clean text out.

---

## User Stories

|As a…|I want to…|So that…|
|---|---|---|
|Mac user|Drag & drop a .docx file and see it rendered|I can read it without installing Office|
|Consultant|Copy formatted text selections|I can paste content into my own docs or emails|
|Anyone|See tables, images, and headers rendered correctly|I get the full document, not a stripped-down version|
|Privacy-conscious user|View docs entirely locally, no upload|My files never leave my machine|
|Power user|Use a CLI to quickly view or convert docs|I can integrate it into my workflow|

---

## Architecture

Two-phase build with shared core logic:

|Layer|Phase 1: CLI|Phase 2: Web/Native App|
|---|---|---|
|Interface|Terminal commands|Drag & drop browser UI|
|Rendering|Rich (terminal) + HTML output|In-browser HTML rendering|
|Parsing engine|mammoth.js (Node)|Same mammoth.js (client-side)|
|Image handling|Extract to temp dir, open in browser|Inline rendering|
|Distribution|npm package / Homebrew|PWA or Electron/Tauri wrapper|

---

## Technical Decisions

### Stack: Node.js + mammoth.js

**Why Node over Python:** mammoth.js is the gold standard for docx → HTML conversion. Using Node means the exact same parsing library works in both the CLI (Phase 1) and browser (Phase 2) with zero rewrite. Your frontend expertise makes this the natural choice.

### Key Libraries

|Package|Purpose|Why|
|---|---|---|
|mammoth|docx → HTML conversion|Battle-tested, excellent table/image/style support|
|commander|CLI framework|Industry standard, clean API|
|chalk|Terminal colors|Readable output for terminal mode|
|open|Open browser|Cross-platform 'open in browser' for --open flag|
|serve-handler (Phase 2)|Local web server|Zero-config static serving for web UI|

---

## Phase 1: CLI Tool

### Commands

|Command|Output|Description|
|---|---|---|
|`docview <file.docx>`|Terminal|Renders doc as formatted text in terminal|
|`docview <file.docx> --html`|stdout|Outputs clean HTML to stdout (pipeable)|
|`docview <file.docx> --open`|Browser|Renders HTML and opens in default browser|
|`docview <file.docx> --output out.html`|File|Saves rendered HTML to specified file|
|`docview <file.docx> --json`|stdout|Outputs document structure as JSON (for integrations)|
|`docview --version`|Terminal|Shows version|
|`docview --help`|Terminal|Shows usage info|

### Rendering Requirements

|Element|Terminal Mode|HTML Mode|
|---|---|---|
|Headings|Bold + size indication|H1-H6 with styles|
|Paragraphs|Wrapped text with spacing|Styled paragraphs|
|Bold / Italic|ANSI bold/italic|Strong / em tags|
|Tables|ASCII table rendering|HTML tables with borders|
|Images|Placeholder [Image: filename]|Inline base64 or extracted files|
|Lists (ordered)|Numbered lines|OL/LI elements|
|Lists (unordered)|Bullet characters|UL/LI elements|
|Hyperlinks|URL shown inline|Clickable anchor tags|
|Headers/Footers|Shown at top/bottom|Rendered in HTML header/footer|
|Page breaks|Separator line|CSS page-break or visual divider|

---

## Phase 2: Web App / Native Wrapper

### Core Features

Drag & drop zone — drop a .docx file anywhere on the page to render it. All parsing happens client-side in the browser; no file ever leaves the user's machine. Text is selectable and copyable with formatting preserved. Clean, minimal UI with document-centric layout. Responsive design for tablet and desktop.

### Enhanced Features

Document outline / table of contents sidebar generated from headings. Search within document (Cmd+F style). Dark mode toggle. Print-friendly rendering. Recent files list (localStorage). Multiple documents open in tabs.

### Distribution Options

|Option|Pros|Cons|Effort|
|---|---|---|---|
|PWA|No install, works offline, cross-platform|Limited file system access|Low|
|Electron|Full native feel, file associations|Large bundle size (~200MB)|Medium|
|Tauri|Tiny bundle (~5MB), native perf, Rust backend|Newer ecosystem|Medium|
|Web + CLI combo|CLI for power users, web for everyone|Two things to maintain|Low-Med|

---

## Development Checklist

### Phase 1: CLI — Core

- [ ] **P0** Project scaffolding (package.json, eslint, project structure)
- [ ] **P0** Basic docx → HTML conversion with mammoth.js
- [ ] **P0** CLI argument parsing with commander
- [ ] **P0** Terminal text output mode (formatted text from HTML)
- [ ] **P0** `--html` flag: output raw HTML to stdout
- [ ] **P0** `--open` flag: write temp HTML + open in browser
- [ ] **P1** `--output` flag: save HTML to file
- [ ] **P1** Table rendering in terminal mode
- [ ] **P1** Image extraction and inline base64 in HTML mode
- [ ] **P0** Error handling: missing file, corrupt docx, permissions
- [ ] **P2** `--json` flag: structured document output

### Phase 1: CLI — Polish

- [ ] **P1** Custom HTML template with clean CSS styling
- [ ] **P2** Syntax highlighting for code blocks in docs
- [ ] **P1** Hyperlink handling (clickable in terminal, linked in HTML)
- [ ] **P2** Header/footer rendering
- [ ] **P1** npm package publishing setup
- [ ] **P2** Homebrew formula
- [ ] **P1** README with examples and GIFs
- [ ] **P1** Unit tests for core conversion logic
- [ ] **P1** Integration tests with sample .docx files

### Phase 2: Web App

- [ ] **P0** Drag & drop file zone UI
- [ ] **P0** Client-side mammoth.js rendering
- [ ] **P0** Text selection and copy functionality
- [ ] **P0** Clean, minimal document viewer layout
- [ ] **P1** Document outline sidebar from headings
- [ ] **P1** In-document search (Cmd+F)
- [ ] **P1** Dark mode toggle
- [ ] **P2** Print-friendly styles
- [ ] **P2** Recent files (localStorage)
- [ ] **P2** Multi-doc tabs
- [ ] **P1** PWA manifest + service worker for offline use
- [ ] **P2** Landing page / marketing site

### Phase 2: Distribution

- [ ] **P1** Evaluate Tauri vs Electron vs PWA-only
- [ ] **P2** Native app build pipeline (if Tauri/Electron)
- [ ] **P2** File association registration (.docx → DocView)
- [ ] **P2** Auto-update mechanism
- [ ] **P2** Mac App Store submission (if applicable)

---

## Success Criteria

|Metric|Target|How to Measure|
|---|---|---|
|Render accuracy|95%+ fidelity vs Word rendering|Visual comparison test suite of 20 sample docs|
|Performance|< 2s for a 50-page doc|Benchmark script|
|File size (CLI)|< 5MB installed|npm package size|
|File size (Tauri)|< 10MB bundle|Build output|
|Zero data leakage|100% local processing|Network monitor during usage|
|Copy fidelity|Paste preserves basic formatting|Manual QA across target apps|

---

## Risks & Mitigations

|Risk|Impact|Mitigation|
|---|---|---|
|mammoth.js doesn't support some .docx features|Medium|Test with diverse real-world docs early; fall back to raw text for unsupported elements|
|Complex tables render poorly|Medium|Custom CSS post-processing for table styles|
|Embedded fonts not available|Low|Map to system font equivalents|
|Large files slow in browser|Medium|Lazy render pages, virtual scrolling|
|Competition (existing tools)|Low|Focus on speed, privacy, and UX — our differentiators|

---

## Competitive Landscape

|Tool|Approach|Weakness|
|---|---|---|
|Apple Quick Look|Built-in macOS preview|Mangles tables, no copy, poor fidelity|
|TextEdit|Basic RTF viewer|Strips most formatting|
|Google Docs|Cloud upload + convert|Privacy concern, requires internet|
|LibreOffice|Full office suite|Heavy install, slow launch, not Mac-native feel|
|Pages|Apple's word processor|Reformats everything, not a viewer|
|Pandoc|CLI converter|Great engine, no viewer UI, developer-only|

---

_DocView — Because life's too short to install Microsoft Office to read a paragraph._