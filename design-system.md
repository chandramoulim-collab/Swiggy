---
name: "Swiggy Campus Window"
description: "High-energy, trustworthy food delivery and campus operations design system inspired by Swiggy's signature orange warmth, crisp white food cards, and Instamart's quick-commerce clarity."
---

## Overview

Swiggy Campus Window brings Swiggy's familiar, high-velocity food ordering experience to college hostels with warden-controlled delivery slots and supervised OTP counter pickups. The interface balances two distinct moods:

- **Student App:** Appetizing, fast, and effortless—crisp white menu cards over warm alabaster surfaces, punctuated by Swiggy Orange (`#FC8019`) calls to action, FSSAI-style veg/non-veg indicators, and Instamart's quick-add essentials rail.
- **Warden & Counter Consoles:** Operational, high-contrast, and zero-ambiguity—built for rapid PIN sign-in, slot rule toggles, live batch tracking, and fast OTP + roll number verification at busy hostel gates.

The design style is **Corporate / Modern** with tactile quick-commerce energy: clean 12px–16px rounded cards, subtle hairline borders paired with soft ambient elevation, and tabular numerals for every price, countdown, and OTP.

## Colors

The palette anchors on Swiggy's signature orange (`#FC8019`) as `primary-container` and `swiggy-orange`, paired with a deep accessible burnt-orange `primary` (`#984800`) for white-text buttons and links, plus crisp white `surface-container-lowest` cards over a warm `#FFF8F5` canvas.

- **Primary & Swiggy Orange:** Drives primary actions, active delivery slot banners, and batch savings highlights.
- **Veg / Success (`veg` / `success`):** Reserved strictly for vegetarian indicators, open slots, and verified/collected states.
- **Non-Veg / Error (`error`):** Reserved strictly for non-veg indicators, expired OTPs, and destructive or blocked states.

```yaml
colors:
  swiggy-orange: "#FC8019"
  on-swiggy-orange: "#1A0B00"
  veg: "#137A53"
  on-veg: "#FFFFFF"
  veg-container: "#E6F7F0"
  on-veg-container: "#0B4D34"
  instamart: "#006590"
  on-instamart: "#FFFFFF"
  instamart-container: "#E5F2FF"
  on-instamart-container: "#003D59"
  light:
    primary: "#984800"
    on-primary: "#FFFFFF"
    primary-container: "#FC8019"
    on-primary-container: "#241912"
    secondary: "#895029"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEB383"
    on-secondary-container: "#3B1B05"
    tertiary: "#006590"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#E5F2FF"
    on-tertiary-container: "#003D59"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F5"
    on-background: "#241912"
    surface: "#FFF8F5"
    surface-dim: "#EBD6CA"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF1EA"
    surface-container: "#FFEADF"
    surface-container-high: "#FAE4D8"
    surface-container-highest: "#F4DED3"
    on-surface: "#241912"
    surface-variant: "#FCDCCB"
    on-surface-variant: "#574236"
    outline: "#8B7264"
    outline-variant: "#DEC1B0"
    inverse-surface: "#3B2E26"
    inverse-on-surface: "#FFEDE4"
  dark:
    primary: "#FFB689"
    on-primary: "#512300"
    primary-container: "#FC8019"
    on-primary-container: "#241912"
    secondary: "#FFB689"
    on-secondary: "#512401"
    secondary-container: "#6D3914"
    on-secondary-container: "#FFDBC8"
    tertiary: "#87CEFF"
    on-tertiary: "#00344D"
    tertiary-container: "#004C6D"
    on-tertiary-container: "#C8E6FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#1B110B"
    on-background: "#F4DED3"
    surface: "#1B110B"
    surface-dim: "#160C06"
    surface-bright: "#44362E"
    surface-container-lowest: "#160C06"
    surface-container-low: "#241912"
    surface-container: "#291D16"
    surface-container-high: "#342720"
    surface-container-highest: "#3F322A"
    on-surface: "#F4DED3"
    surface-variant: "#574236"
    on-surface-variant: "#DEC1B0"
    outline: "#A68B7C"
    outline-variant: "#574236"
    inverse-surface: "#F4DED3"
    inverse-on-surface: "#3B2E26"
```

## Typography

**Alata** brings geometric clarity and approachable warmth to headlines, slot titles, and OTP readouts. **Instrument Sans** handles all menu items, prices, rules, and operational tables with crisp neo-grotesque legibility. **Red Hat Mono** is used for 4-digit OTP codes, student roll numbers, and Slot Buddy's live tool-call log.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Alata"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Alata"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 21px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 13.5px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11.5px
    fontWeight: 600
    lineHeight: 15px
    letterSpacing: 0.25px
  mono-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 4px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12.5px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The Student App uses a single-column mobile layout (`max-width: 430px` centered or full mobile viewport) with `16px` horizontal gutters and a sticky bottom checkout bar. The Warden Console and Pickup Counter use a `1280px`–`1440px` fluid desktop grid with `24px` gutters and `16px`–`20px` internal card padding on a strict `4px` / `8px` spacing scale.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
```

## Elevation & Depth

Hierarchy relies on **tonal surface steps** (`surface` `#FFF8F5` → `surface-container-lowest` `#FFFFFF` for interactive cards → `surface-container-low` `#FFF1EA` for grouped trays) paired with subtle `1px` `outline-variant` borders and soft warm ambient shadows (`0 8px 24px rgba(36, 25, 18, 0.06)`) on sticky cart bars and modals. Avoid heavy drop shadows or glassmorphism blurs.

## Shapes

Friendly, tactile quick-commerce geometry: `12px`–`16px` rounded cards, `12px` buttons and inputs, and `9999px` pill badges for slot status, veg/non-veg tags, and filter chips.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel snappy and immediate like a live food-delivery app: `100ms` state transitions on quantity steppers and toggles, `200ms` decelerating reveals for Slot Buddy suggestions and checkout drawers. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, helpful, and transparent—like a smart campus companion.
- **Capitalisation:** Sentence case for headings, buttons, and labels (`Place batch order`, `Verify & hand over`, `Ask Slot Buddy`).
- **Terminology:** Use "slot" (never "window" in button labels), "batch" for grouped campus drops, "delivery share" for split rider fees, and "pickup point" for hostel gates/offices.
- **Numbers:** Always use `₹` with `tabular-nums`, 12-hour `am`/`pm` times (`8:00 pm`), and 4-digit monospace OTPs.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
