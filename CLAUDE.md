# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TernakPro is a poultry farm management app ("Manajemen Peternakan Ayam") built as a single React JSX file (`peternakan-ayam.jsx`). It's an Indonesian-language application for tracking egg production, feed, health, finances, and analytics for chicken coops.

## Architecture

The entire app lives in `peternakan-ayam.jsx` (~1000 lines) — a single default-exported React component (`PoultryFarmApp`) with:

- **Data layer**: Uses `window.storage.get/set` for persistence with localStorage key `"poultry-farm-data"`. Default data is hardcoded in `defaultData`.
- **State**: Single `data` state object holds all domain data (kandang, produksiTelur, pakan, kesehatan, keuangan, stokPakan, mortalitas). A generic `formData` state + `showModal` string drives all modal forms.
- **Computed stats**: `useMemo`-derived `stats` and `alerts` objects recalculate KPIs (HDP, FCR, profit, 7-day charts) from `data`.
- **Pages**: Rendered via a `pages` object mapping page IDs to render functions (`renderDashboard`, `renderProduksi`, `renderKandang`, `renderPakan`, `renderKesehatan`, `renderKeuangan`, `renderAnalisis`).
- **UI components**: `StatCard`, `MiniBarChart`, `Modal`, `FormField` — all defined in the same file with inline styles (no CSS files/modules).
- **Icons**: Inline SVG components in the `Icons` object.

## Key Domain Concepts

All terminology is Indonesian:
- **Kandang** = Coop/house (Layer or Broiler type)
- **Produksi Telur** = Egg production (tracked daily per kandang with pecah/abnormal counts)
- **HDP** = Hen Day Production (eggs/population percentage — key KPI, target ≥85%)
- **FCR** = Feed Conversion Ratio
- **Pakan** = Feed; **StokPakan** = Feed inventory (auto-decrements on use)
- **Kesehatan** = Health records (Vaksinasi, Pengobatan, Vitamin)
- **Mortalitas** = Mortality records
- **Keuangan** = Financial transactions (Pemasukan=income, Pengeluaran=expense)

## Development Notes

- No build system, package.json, or dependencies in the repo — this JSX file is meant to be consumed by an external runtime/bundler that provides React.
- The app assumes `window.storage` API exists (not standard localStorage — likely a platform-specific storage wrapper).
- All formatting uses Indonesian locale (`id-ID`) for currency (IDR/Rupiah) and dates.
- Dates in default data are hardcoded to late March 2026; the stats computation also hardcodes `"2026-03-24"` as "today".
