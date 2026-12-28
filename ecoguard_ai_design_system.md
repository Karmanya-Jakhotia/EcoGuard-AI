---
name: "EcoGuard AI — Environmental Intelligence"
description: "Minimalist GIS-first design system for urban environmental intelligence and data-centre impact assessment in Pune."
---

## Overview

EcoGuard AI is a calm, authoritative, minimalist GIS platform for environmental officers, urban planners, and infrastructure developers. The aesthetic prioritizes generous whitespace, restrained botanical and geological tones, crisp typographic hierarchy, and unobstructed geographical focus over dense dashboard clutter.

The design style blends **Minimalism** with **Tonal Layering & Low-Contrast Outlines**: off-white editorial backgrounds (`#F9FAF6`), pure white floating map drawers and cards (`#FFFFFF`), deep forest green primary actions (`#1B4332`), muted sage accents (`#526259`), and charcoal typography (`#1A1C1A`).

## Colors

The palette is anchored by deep forest green (`#1B4332`) for primary actions and brand authority, paired with muted sage (`#526259` and `#D5E7DB`) for secondary controls and active map states. Off-white and soft stone surfaces keep the Pune map visually dominant, while semantic risk tokens communicate groundwater, heat, and ecological vulnerability without visual noise.

```yaml
colors:
  sage-tint: "#E3F5E9"
  risk-low: "#1B6B46"
  on-risk-low: "#FFFFFF"
  risk-low-container: "#E3F5E9"
  on-risk-low-container: "#0E3727"
  risk-moderate: "#8A5300"
  on-risk-moderate: "#FFFFFF"
  risk-moderate-container: "#FFF0D6"
  on-risk-moderate-container: "#4A2B00"
  risk-high: "#BA1A1A"
  on-risk-high: "#FFFFFF"
  risk-high-container: "#FFDAD6"
  on-risk-high-container: "#690005"
  light:
    primary: "#1B4332"
    on-primary: "#FFFFFF"
    primary-container: "#D5E7DB"
    on-primary-container: "#0E3727"
    secondary: "#526259"
    on-secondary: "#FFFFFF"
    secondary-container: "#EBF3EC"
    on-secondary-container: "#25342C"
    tertiary: "#3F6653"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#690005"
    background: "#F9FAF6"
    on-background: "#1A1C1A"
    surface: "#FFFFFF"
    on-surface: "#1A1C1A"
    surface-container-low: "#F3F4F1"
    surface-container: "#EEEEEB"
    surface-container-high: "#E5E7E3"
    surface-variant: "#DDE4DE"
    on-surface-variant: "#414844"
    outline: "#717973"
    outline-variant: "#C1C8C2"
```

## Typography

**Inter** serves as both the headline and body typeface, offering neutral, high-legibility clarity for geographical labels, policy summaries, and environmental tables. **Spline Sans Mono** is used sparingly for coordinates, station IDs, and tabular metric readouts.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 56px
    letterSpacing: -0.96px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.48px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.42px
  headline-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.22px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop (`1280px+`) is the primary viewport. The landing page uses a spacious fixed-max-width (`1200px`) editorial layout, while the map dashboard uses a full-bleed fluid canvas where the Pune GIS map occupies at least 70% of the viewport and inspection drawers slide in cleanly without crowding the map. All spacing follows a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy is conveyed through **subtle tonal surface contrast and crisp 1px borders** (`outline-variant` `#C1C8C2` or `surface-variant` `#DDE4DE`). Floating map controls and inspection drawers use a clean 1px border paired with a soft, ultra-diffused neutral shadow (`0 4px 16px rgba(26, 28, 26, 0.06)`) to float gently above map tiles without heavy drop shadows or glassmorphism blur.

## Shapes

Corners are calm and architectural—neither overly sharp nor overly pill-shaped—using `8px` for buttons and inputs, `12px` for cards and drawers, and `9999px` for status badges and map filter chips.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp, immediate, and restrained. Map layer toggles and tab switches settle in 150ms, while location drawers decelerate smoothly over 220ms. Nothing pulses or animates decoratively.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  drawer-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, objective, policy-ready, and accessible without technical jargon.
- **Capitalisation:** Sentence case for headings, labels, and table headers; title case only for proper nouns (Pune, EcoGuard AI, Hinjewadi Phase II).
- **Data transparency:** Clearly label prototype figures as illustrative baseline or scenario estimates rather than live field measurements.
- **Navigation restraint:** Keep top-level navigation strictly to Home, Explore, and About; keep secondary workflows (What-if Simulation, Site Comparison) contextual.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
