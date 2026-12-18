![Daymark OS — Local-First Planner](docs/social-preview.png)

# Daymark (`daymark-os`)

[![CI](https://github.com/a-menx/daymark-os/actions/workflows/ci.yml/badge.svg)](https://github.com/a-menx/daymark-os/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Launch_Daymark-F4CE14?style=flat&logoColor=141D14)](https://a-menx.github.io/daymark-os/)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/preview-light.png" alt="Daymark Light Mode weekly timeline" />
      <br />
      <sub><strong>Light Mode</strong> · Weekly Timeline &amp; Execution Telemetry</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/preview-dark.png" alt="Daymark Dark Mode weekly timeline" />
      <br />
      <sub><strong>Dark Mode</strong> · Weekly Timeline &amp; Focus Surface</sub>
    </td>
  </tr>
</table>

A privacy-first, offline-capable Progressive Web App (PWA) for personal life planning—combining a horizontal weekly timeline with tasks, habits, goals, projects, an idea studio, and weekly reviews.

Daymark runs 100% client-side with zero cloud backend, zero accounts, and zero telemetry. All schedules, notes, and backups stay on your device.

---

## Key Features

- **Horizontal Weekly Calendar (`Calendar`)**
  - 7-day horizontal timeline (`O2WeekWorkspace`) with time-scaled activity capsules, multi-lane overlap layout, and conflict detection.
  - **Standing Weekly Routines:** Recurring weekly blocks with per-date completion tracking and single-date skip/exclusion support.
  - **Bulk Multi-Day Scheduling:** Create and customize activities across multiple selected days in one pass.
  - **Day Folders & Custom Stickers:** Daily highlights, day-type tags, notes, urgent glow indicators, and customizable SVG "Chunky Stickers."
- **Tasks (`Tasks`)**
  - Task capture with priorities (`high`, `medium`, `low`, `none`), statuses (`todo`, `in_progress`, `done`, `cancelled`), subtasks, due/scheduled dates, and goal/project linking.
- **Habits (`Habits`)**
  - Daily, weekday, and custom-day habit tracking with completion logs and per-habit color themes.
- **Goals & Projects (`Goals`)**
  - Goals supporting milestone, numeric, or manual progress tracking, paired with projects that hold deadlines, scratchpad notes, resource links, and linked action tasks.
- **Idea Bank (`Idea Bank`)**
  - Structured studio supporting four archetypes—**Content**, **Concept**, **Poetry**, and **Business**—alongside modular blocks (text, quotes, tables, flow nodes, links, and checklists).
- **Weekly Review (`Review`)**
  - Guided weekly reflection (`what worked`, `what didn't`, `lessons learned`), week vibe selection, and next-week priority planning.
- **Local-First Storage & Live Disk Sync (`Settings`)**
  - **IndexedDB + Snapshot Cache:** Persists all stores in `IndexedDB` (`DaymarkDB`) with a synchronous `localStorage` master snapshot (`DAYMARK_MASTER_STATE_V1`) for instant startup.
  - **Live Disk Sync:** Optional File System Access API integration in Chromium browsers (Chrome, Edge, Brave) to automatically mirror state to a local `daymark-data.json` file.
  - **JSON Backup & Restore:** Full export and `merge` or `replace` restore, plus an optional sample dataset loader.
  - **BYO-LLM "AI Life Architect" JSON Protocol:** Generates a self-documenting prompt containing your current week context and schema (`_aiSystemSpec`) to copy into any external LLM (Claude, Gemini, ChatGPT), then validates, sanitizes, and merges the returned JSON plan locally—no API keys or server-side AI calls required.
- **Installable PWA & Windows Frameless Launcher**
  - Offline asset caching via `vite-plugin-pwa` / Workbox, plus `Launch-Daymark.vbs` for launching the production build in a standalone frameless Edge/Chrome window on Windows.

---

## Tech Stack

- **UI:** React 19, TypeScript, Tailwind CSS v4, `lucide-react`, `motion`
- **Build & PWA:** Vite 6, `vite-plugin-pwa`, `workbox-window`, `serve`
- **Testing:** Vitest
- **Persistence:** Browser `IndexedDB`, `localStorage`, and optional File System Access API

---

## Quickstart

**Prerequisites:** Node.js 22+ and npm

```bash
# 1. Clone the repository
git clone https://github.com/a-menx/daymark-os.git
cd daymark-os

# 2. Install dependencies
npm install

# 3. Start the local dev server (http://localhost:3000)
npm run dev
```

### Verification & Production Scripts

```bash
# Type-check with TypeScript
npm run lint

# Run unit tests
npm test

# Build production bundle (outputs to dist/)
npm run build

# Preview production build via Vite
npm run preview

# Serve built dist/ on port 4173 (SPA fallback)
npm run serve
```

> **Windows Desktop Mode:** After running `npm run build` (or letting the script build `dist/` automatically), double-click `Launch-Daymark.vbs` to start the local server silently and open Daymark in a standalone Edge or Chrome app window.

---

## Project Structure

```text
daymark-os/
├── public/                 # PWA manifest, icons, and local theme wallpapers
├── src/
│   ├── components/         # Views (Calendar, Tasks, Habits, Goals, Ideas, Review, Settings) & modals
│   ├── context/            # DaymarkContext global state, auto-save, and PWA install state
│   ├── services/           # IndexedDB/localStorage persistence, AI JSON sanitizer, File System Access sync
│   ├── types/              # TypeScript domain models (Activity, Task, Habit, Goal, Idea, etc.)
│   ├── utils/              # Date/week calculations, timeline lane layout, conflict detection, sticker engine
│   ├── App.tsx             # Main layout, wallpaper/theme layer, tab routing
│   ├── index.css           # Tailwind CSS v4 theme tokens & surface styles
│   └── main.tsx            # App bootstrap & PWA service worker registration
├── Launch-Daymark.vbs      # Windows silent background server & frameless browser launcher
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Roadmap

- Expand unit and component test coverage across views and modals
- Keyboard shortcut navigation across workspace tabs and quick-capture modals
- Accessibility (ARIA/keyboard focus) refinements for timeline drag/resize interactions
- Optional encrypted backup export format

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup instructions, verification commands, and pull request guidelines.

## License

Licensed under the [MIT License](LICENSE). Copyright (c) 2026 Amen.
