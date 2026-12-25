# iNSIGHTS AI: The Activation Quest

A 2D strategy-adventure game for the **iNSIGHTS School Activation Campaign**, bringing **iNSIGHTS, the AI Student OS for all students**, into schools through a focused **45-minute workshop**.

## What It Covers

- **iNSIGHTS (AI Student OS)**: Built for all students across school, college, and exam prep, featuring AI Deep Search, Document Intelligence, Multilingual Search, Knowledge Clusters, ARTH, and Creatya.
- **This Campaign**: A single-period **45-minute school activation workshop**.
- **CRAFT Prompting**: Context, Role, Action, Format, and Tone with practical student examples.
- **Activation Timetable**: Standard 45-minute run-of-show, flexible slot formats (15, 30, 45, 60+ min), and the 7-Day Study Sprint.
- **Classroom Readiness**: Fact-checking hallucinations, child privacy rules, and offline backup planning.

## Local Setup

Prerequisites: Node.js 20+

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional local reference path (already ignored by Git via `.env.local`):
   ```env
   INSIGHTS_PATH="D:\Yash\Insights\School Activation"
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Type-check and build:
   ```bash
   npm run lint
   npm run build
   ```

## Vercel Deployment

- Pure static Vite SPA with zero backend API calls.
- All sound effects and Indian-accent (`en-IN`) voiceovers are stored locally as `.wav` files in `public/audio/`.
- `vercel.json` configures SPA rewrites and immutable cache headers for `/audio/*` and `/assets/*`.
