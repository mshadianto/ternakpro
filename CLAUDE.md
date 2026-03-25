# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TernakPro is a poultry farm management app ("Manajemen Peternakan Ayam") built with React. It's an Indonesian-language application for tracking egg production, feed, health, finances, and analytics for chicken coops.

## Build & Dev

```bash
npm install         # install dependencies
npm run dev         # start Vite dev server
npm run build       # production build to dist/
npm run preview     # preview production build
```

Deployed to GitHub Pages via `.github/workflows/deploy.yml` on push to `main`. Base path is `/ternakpro/` (configured in `vite.config.js`).

## Architecture

- **`App.jsx`** — Main app component (v2, dark theme with CSS classes). Active entry point.
- **`peternakan-ayam.jsx`** — Original v1 (light theme with inline styles). Kept as reference.
- **`src/main.jsx`** — Entry point. Imports `App.jsx`, provides `window.storage` polyfill wrapping `localStorage`, renders into `#root`.
- **`index.html`** — Minimal HTML shell.

### App.jsx Structure

Single default-exported `App` component containing:

- **Data layer**: `window.storage.get/set` for persistence with localStorage key `"poultry-farm-data"`. Default data in `defaultData`.
- **State**: Single `data` state object holds all domain data (kandang, produksiTelur, pakan, kesehatan, keuangan, stokPakan, mortalitas). `formData` + `showModal` drives modal forms. `toasts` for notifications, `confirmDialog` for delete confirmations.
- **Dynamic dates**: Uses `new Date()` for TODAY/YESTERDAY — no hardcoded dates in logic.
- **Computed stats**: `useMemo`-derived `stats` and `alerts` recalculate KPIs (HDP, FCR, profit, 7-day charts).
- **Pages**: `pages` object maps IDs to render functions (dashboard, produksi, kandang, pakan, kesehatan, keuangan, analisis).
- **CSS**: Embedded in a `CSS` constant string injected via `<style>` tag. Uses CSS variables, `@import` for Google Fonts (DM Serif Display + Plus Jakarta Sans). Dark theme.
- **Icons**: Inline SVG components in the `Icons` object.
- **Modal helper**: `renderModal(id, title, body)` reduces modal boilerplate. `F()`, `sel()`, `inp()` are form field helpers.

## Key Domain Concepts

All terminology is Indonesian:
- **Kandang** = Coop/house (Layer or Broiler type)
- **Produksi Telur** = Egg production (tracked daily per kandang with pecah/abnormal counts)
- **HDP** = Hen Day Production (eggs/population percentage — key KPI, target ≥85%)
- **FCR** = Feed Conversion Ratio
- **Pakan** = Feed; **StokPakan** = Feed inventory (auto-decrements on use)
- **Kesehatan** = Health records (Vaksinasi, Pengobatan, Vitamin)
- **Mortalitas** = Mortality records (auto-decrements kandang populasi)
- **Keuangan** = Financial transactions (Pemasukan=income, Pengeluaran=expense)

## Development Notes

- `window.storage` API is polyfilled in `src/main.jsx` to wrap `localStorage`.
- All formatting uses Indonesian locale (`id-ID`) for currency (IDR/Rupiah) and dates.
- Records support deletion with confirmation dialog. Feed usage validates against stock.
- Toast notifications provide user feedback on all CRUD operations.
- Responsive: persistent sidebar on desktop (≥769px), drawer with overlay on mobile.
