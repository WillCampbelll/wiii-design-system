# WIII Design System

WIII is a personal design system, designed in Figma and built as a React component library. Every color, size, radius and type style in the code comes from a Figma variable, and every coded component matches its Figma component property for property.

- **Storybook:** [wiii-design-system.vercel.app](https://wiii-design-system.vercel.app)
- **Figma file:** [WIII on Figma](https://www.figma.com/design/nLTB84OEykCTgWvhiVxRl3/WIII)

Designed and built by Will Campbell.

## What's inside

**16 components**, each with Storybook stories and documentation:

| | | | |
|---|---|---|---|
| Button | Card (incl. selectable tiles) | Checkbox | Chip |
| Combobox (single + multi) | Dialog (standard + alert) | Menu | Multi-Select |
| Option List | Radio | Select | Supporting Text |
| Surface | Tabs | Text Input | Toggle |

**1,347 design tokens** in 12 collections, exported straight from Figma variables.

## How the tokens work

```
Figma variables  →  tokens/*.tokens.json  →  Style Dictionary  →  src/styles/tokens.css
```

1. **Figma is the source of truth.** Variables are organized in tiers: Primitives (raw values), Neutrals Theme and Brand Theme, then the semantic Color collection, and finally component-level collections such as Chip Colors and Option List.
2. **Export.** The variables are exported to W3C-format token files in `tokens/`, keeping every Figma mode.
3. **Build.** `npm run tokens` runs Style Dictionary with a custom format (`sd/css-modes.js`) that turns each Figma mode into a CSS block keyed by a `data-` attribute. Pixel values become rem, and token references stay as `var()` references, so switching a theme only changes the few variables that need to change.

Modes work the same way they do in Figma:

| Global (set on `<html>`) | Local (set on any element) |
|---|---|
| `data-theme`: light, dark | `data-surface`: on primary, secondary or tertiary backgrounds |
| `data-neutral`: neutral, slate, gray, zinc, stone | `data-roundness`: small to xlarge |
| `data-brand`: neutral, blue | `data-chip-color`: 10 colors |
| `data-typescale`: light, base, strong | `data-chip-text`: sans, mono |
| `data-shape`: square, round, circular | `data-option-list`: xsmall to large |

Storybook's toolbar switches all the global modes, so every component can be checked in every combination.

## Accessibility

- Interactive components are built on [Radix](https://www.radix-ui.com/) primitives or follow the W3C ARIA patterns directly (the Combobox keeps focus in the text box and uses `aria-activedescendant`).
- Text colors were checked against WCAG AA in every theme. Failing pairs were fixed in Figma first, then exported, for example a new Neutral 550 step for tertiary text and darker tint backgrounds for two chip colors.
- Small close buttons get an invisible 24px hit area (WCAG 2.2 target size) without changing how they look.
- Storybook runs axe checks on every story through the accessibility addon.

## Tech stack

React 19 · TypeScript · Vite · CSS Modules · Radix UI · Style Dictionary 5 · Storybook 10 · lucide-react icons · DM Sans and DM Mono

## Run it locally

```bash
npm install
npm run storybook    # component workshop at http://localhost:6006
npm run tokens       # rebuild src/styles/tokens.css from tokens/
npm run lint
npm run build
```

## Project structure

```
tokens/              Token files exported from Figma (one per collection)
sd.config.js         Style Dictionary setup
sd/css-modes.js      Custom format: Figma modes → data-attribute CSS blocks
src/styles/          Generated tokens.css and font imports
src/components/      One folder per component: .tsx, .module.css, .stories.tsx
.storybook/          Storybook config and the mode toolbar
```
