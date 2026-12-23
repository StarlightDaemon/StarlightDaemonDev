# Changelog

All notable changes to the StarlightDaemon portfolio will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Seerr No-Confirm Request project card.
- Interlude (Personal Remote Development Toolkit) project card.
- "Archived Projects" section with an Archived status badge (`.status-archived`).

### Changed
- Check published paths, responsive image candidates, social preview files and the homelab redirect with offline regression fixtures.
- Check for a compatible Python interpreter before starting local previews and run it in isolated mode.
- Updated session guidance to use configured authentication and expanded ignore rules for local key files.
- Pinned the two CI actions to reviewed release commits and strengthened checks for page security policy, font integrity and the canonical homepage link.
- Updated local development and project reference instructions.
- Limited automatic header animations to four seconds and made the settings button appear when its controls are ready.
- Moved the retired CTRL, Hardlink Organizer and Hide RDP Connection Bar cards from Open Source Projects to Archived Projects.
- Bumped the stylesheet cache-busting query (now `v=1.0.15`) and the display settings files (`v=1.0.3`), and refreshed the sitemap `lastmod` for the card changes.
- Regression checks now cover the page hooks the scripts depend on (settings ids, script tags, theme and font names, footer), the footer year script, the settings button reveal, in-panel clicks, a second toggle click, Escape while closed, the skip-link target and the `lang` attribute itself.

### Removed
- Retired the PowerShell preview helper and Windows testing requirement. Local development now targets Linux only.

### Fixed
- Infrastructure skills now line up their status tags on the right, like the other skills panels.
- Skills panels keep their thin dividers on screens 2300px and wider, where wide grey bars had appeared.
- Skip links and section URLs now leave room above headings for the sticky header.
- Project tags and links kept their normal size on short screens; they had shrunk with the window height because the cards don't measure height.
- Sections 2–4 no longer flash into view before their slide-in starts.
- The VT323 font now scales with the screen up to 1699px wide (it was fixed at 22.4px everywhere, so 60% larger on phones). From 1700px it stays at 22.4px so the four-column grid isn't crowded.

---

## [1.1.0] - 2026-11-10

### Added
- Dependency-free regression checks for display settings, local resource paths, and stylesheet integrity.
- A PowerShell preview helper alongside the Bash helper, using Python's localhost-bound HTTP server.
- Custom `404.html` recovery page matching the portfolio design.
- SVG favicon, Apple touch icon, and a dedicated 1200×630 social preview image.
- `_config.yml` excluding repository documentation and tooling from the published site.
- Static site validator (`scripts/validate-site.mjs`) and a CI verification workflow that runs it and the `_checks/` suite on Linux for every push and pull request to `main`.

### Changed
- Preview instructions now preserve the production CSP and use manual refresh without globally installed npm tooling.
- Project cards expand to fit their content and selected font; narrow layouts and settings panels stay within the viewport.
- Display preferences tolerate blocked browser storage and reject obsolete saved values.
- Completed reduced-motion handling for smooth scrolling and display-setting transitions.
- Strengthened document-level CSP directives supported by meta delivery and removed the unsupported `frame-ancestors` meta directive.
- Improved Open Graph/Twitter metadata and updated the sitemap modification date.
- Homelab redirect page title now reads "StarlightDaemon Homelab".
- Machine-specific paths in the local RAIDEN overlay are replaced with placeholders; the real paths live in a gitignored `MACHINE.md`.
- Replaced incomplete ARIA radio semantics in display settings with toggle-button semantics and added Escape-key dismissal.

---

## [1.0.0] - 2026-06-24

### Refactored
- **Project Cards**: Complete overhaul of CSS architecture.
    - Implemented "Badge Block" subtitle style (Option 3).
    - Enforced strict grid layout with standard 1.5rem padding across all breakpoints (fixed 4K text truncation).
    - Introduced `.project-top` and `.header-row` structural classes for consistent spacing.
    - Isolated card themes variables (`--bg-card: #161616`) to maintain "Modern Dark" aesthetic regardless of global theme.
- **Skills Section**:
    - Replaced inline styles with new `.infra-grid` utility class.
- **Codebase Hygiene**:
    - Purged legacy "Pulse" animations and redundant comments from stylesheet.

### Added
- **Font Switcher**: Global font selection system with 4 retro terminal fonts (IBM Plex Mono, VT323, Space Mono, Fira Code)
- **Color-Coded Theme Buttons**: Theme buttons now preview their phosphor colors
- **V5.4 Header Layout**: Left-aligned "Strong Underline" header with solid black background and 3px green accent border
- **IBM Plex Mono**: Set as default consistent font across all devices
- **VT323 Size Adjustment**: Automatic font scaling (1.4em) for visual consistency

### Changed
- **Header Layout**: Migrated from centered to left-aligned V5.4 layout
- **Settings Panel**: Added scrolling support (max-height: 80vh) for expanded options
- **Terminal Widget**: Removed Stargate terminal from header (archived)
- **Spacing**: Increased gap between header and content (space-3xl)
- **Card Styling**: Updated project and skill cards to "Almost Black" (#161616) for unified premium aesthetic

### Removed
- **Scanlines Effect**: Deprecated feature removed from settings and codebase
- **Stargate Terminal Widget**: Removed from header (archived to separate repository)
- **Hero Section CTA Buttons**: Cleaned up unused UI elements

### Fixed
- **Settings Panel Visibility**: Corrected element IDs and classes to match JavaScript selectors
- **Font Button Styling**: Unified appearance with theme buttons
- **VT323 Font Size**: Increased multiplier to match visual size of other fonts

---

## Earlier Versions

For commit history prior to this changelog, see `git log`.

---

## Version Numbering

This project uses [Semantic Versioning](https://semver.org/):
- **MAJOR**: Incompatible visual/structural overhauls
- **MINOR**: New features (themes, fonts, layouts)
- **PATCH**: Bug fixes and refinements
