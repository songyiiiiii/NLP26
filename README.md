# CWW — Civilization Without Words

A nine-chapter interactive web experience examining modern urban life through the lens of a post-human archaeological archive. CWW treats everyday digital behaviors — commuting, consuming, scrolling, misreading — as artifacts for a future civilization to decode.

## Flow

```
00 BOOT → 01 SCAN → 02 INPUT → 03 COMPRESS → 03.5 TRANSMISSION → 04 SCROLL → 05 MISREAD → 06 MIRROR → 07 ARCHIVE → (loop)
```

## Chapters

| # | Page | Description |
|---|------|-------------|
| 00 | **BOOT** | System wake sequence. A dormant machine reactivates after 1000 years, recovers symbolic memory, and initiates excavation protocol. |
| 01 | **SCAN** | Cinematic title sequence. A slow reveal of the project's central question: what remains of a civilization that no longer reads? |
| 02 | **INPUT** | Conversational interface. Describe your day and an AI behavior analyzer (DeepSeek) decomposes it into emotions, behaviors, and matched emoji symbols from a curated database of 230+ entries. |
| 03 | **COMPRESS** | Data rain visualization. Your linguistic data is compressed into streaming symbols with emotion analysis bars and behavior tags. |
| 03.5 | **TRANSMISSION** | Data uplink transition. Behavior packets travel along 28 bezier curves from a central node to edge cities with pulse rings and packet loss effects. |
| 04 | **SCROLL** | Global emotion surveillance HUD. A Mapbox 3D globe surrounded by radar rings, tactical panels, spectrum bars, and system logs. |
| 05 | **MISREAD** | Post-Human Symbol Dictionary. A scrollable three-column reference catalog where emoji are classified as archaeological finds — each with designation, functional analysis, cultural context, psychological interpretation, and observational notes, rendered in Chinese academic prose styled as a 3026 CE excavation report. |
| 06 | **MIRROR** | Behavioral reflection. Your journey through the previous chambers is synthesized into a verdict — part psychoanalysis, part indictment, entirely machine-authored. |
| 07 | **ARCHIVE** | Civilization archive. The user's symbolic portrait is classified, assigned a behavioral verdict, and archived into an emoji grid — frozen among millions of symbols. The loop closes. |

## Tech Stack

- **React 19** + **TypeScript 6** (strict mode, verbatimModuleSyntax)
- **Vite 8** bundler with HMR
- **Three.js** / **React Three Fiber** — 3D particle fields, rotating emoji displays
- **Mapbox GL JS** — 3D globe projection with custom fog, markers, and fly-to animation
- **p5.js** — creative coding sketches
- **DeepSeek API** — LLM-powered behavior decomposition and emoji mapping
- **CSS** — custom keyframe animations, HUD overlays, sci-fi UI components

## Getting Started

```bash
npm install
npm run dev
```

Requires a `.env` file with:

```
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key
VITE_MAPBOX_TOKEN=your_mapbox_public_token
```

## Project Structure

```
src/
├── api/
│   └── deepseek.ts            # DeepSeek API client (behavior analysis + emoji mapping)
├── components/
│   ├── CursorTrail.tsx         # Mouse particle trail (canvas)
│   ├── DeepSeaBackground.tsx   # Three.js particle field background
│   └── VideoBackground.tsx     # Looping video backdrop with filter controls
├── data/
│   └── behaviorDB.json         # 233 curated emoji behavior entries
├── pages/
│   ├── Page00_Boot.tsx         # Chapter 00 — system boot sequence
│   ├── Page01_Scan.tsx         # Chapter 01 — title sequence
│   ├── Page02_Input.tsx        # Chapter 02 — chat + behavior analysis
│   ├── Page03_Compress.tsx     # Chapter 03 — data rain
│   ├── Page03_5_Transmission.tsx # Transition — data uplink to surveillance network
│   ├── Page04_Scroll.tsx       # Chapter 04 — global surveillance HUD
│   ├── Page05_Misread.tsx      # Chapter 05 — post-human symbol dictionary
│   ├── Page06_Mirror.tsx       # Chapter 06 — behavioral verdict mirror
│   └── Page07_Archive.tsx      # Chapter 07 — civilization archive (final)
├── App.tsx                     # Router, navigation, audio, page transitions
├── App.css                     # Global layout + nav styles
├── index.css                   # Reset + base styles
└── main.tsx                    # Entry point
```

## Build

```bash
npm run build     # TypeScript check + Vite production build
npm run preview   # Preview production build locally
```

## License

This is an artistic research project. All rights reserved.
