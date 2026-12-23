# Paul The Pundit — Interactive Case Board

An atmospheric, detective-noir portfolio for (**Paul The Pundit**). Built as a pitch-black room lit by an overhead tungsten bulb on a pull-chain, revealing a framed pinboard of redacted evidence papers, Polaroids, sagging crimson strings, and a live phosphor-green ASCII terminal.

---

## Features

- **Overhead Bulb & Pull-Chain:** Opens in pitch black. Visitors can yank/tap the dangling pull-chain (with spring rebound and a 2-frame electrical flicker) to illuminate the framed board.
- **Physical Framed Pinboard (`1600 × 1100`):** Pannable, pinch-to-zoom canvas with varied paper silhouettes (redacted dossiers, Polaroids, torn memo notes) and SVG gravity strings connecting related exhibits.
- **Concert Spotlight & ASCII Terminal:** Clicking any pinned paper dims the room to a single radial spotlight and types out the exhibit verbatim (`30ms/char`, tap-to-complete) in a phosphor-green-on-black CRT terminal.
- **Flagship Wireframes:** Renders interactive wireframe holograms for flagship projects (`Graben Labs`, `Moxie Markets`, `Percorium`, `Sabitax`) with automatic phosphor-green CRT image fallback.
- **`[ CASE FILES ]` Storyboard Menu:** Minimal corner trigger with no persistent bottom dock. Includes:
  - **Bio:** Verbatim 3rd-person biography rendered with an agentic multi-cursor build effect.
  - **Live Storyboard Mode:** Guided camera pan through `Projects`, `Leadership`, `Media & Writing`, `Achievements`, `I Was Here`, and `Contact`.
  - **Plain Text Dossier:** 1-tap clean scrollable view for quick reading.
- **4×4 Evidence Puzzle (Easter Egg):** Hidden behind a blank torn note marked `?` (and inside `[ CASE FILES ]`). Slices `/media/paul-portrait.webp` into a randomized 4×4 swap puzzle with a live timer, `[ VERIFY ]` check for misplaced tiles, and a Cloudflare D1 leaderboard.
- **`I Was Here` Visitor Log:** Single-sided pinned archival paper sheet backed by Cloudflare D1 with SHA-256 IP hashing to enforce one signature per IP.
- **3-Track Ambient Audio Switcher:** Strictly muted by default (`OFF` → `CINEMATIC` → `LO-FI` → `AFROPHONK`). Auto-ducks during terminal typing and pauses immediately when switching tabs or leaving the site.

---

## Tech Stack

- **Frontend:** Vite, React 18, TypeScript, Tailwind CSS, Framer Motion, `lucide-react`
- **Backend / Storage:** Cloudflare Pages Functions + Cloudflare D1 (`schema.sql`)
- **Hosting:** Cloudflare Pages (`public/_redirects` for SPA routing)

---

## Project Structure

```text
├── functions/api/
│   ├── guestbook.ts        # GET/POST for "I Was Here" (SHA-256 IP check)
│   └── puzzle-scores.ts    # GET/POST for 4×4 puzzle leaderboard
├── public/
│   ├── audio/
│   │   ├── cinematic.mp3   # Mystery/noir ambient loop
│   │   ├── lofi.mp3        # Chill lo-fi loop
│   │   └── afrophonk.mp3   # Chill afrophonk loop
│   ├── media/              # Portrait, certificates & project proof images
│   └── _redirects          # SPA fallback for Cloudflare Pages
├── src/
│   ├── components/         # WireframeObject, Terminal, Puzzle, Pinboard
│   └── data/
│       └── museumData.ts   # Verbatim bio, projects, leadership & links
└── schema.sql              # Cloudflare D1 tables (guestbook, puzzle_scores)

Local Development
 * Install dependencies:
   npm install

 * Start the dev server:
   npm run dev

   (If Cloudflare D1 isn't bound locally, I Was Here and the puzzle leaderboard gracefully fall back to local mock state.)
 * Type-check & build:
   npx tsc --noEmit && npm run build

Cloudflare D1 Setup
 * Create a D1 database in your Cloudflare dashboard and bind it to your Pages project.
 * Apply the schema:
   npx wrangler d1 execute <DB_NAME> --file=./schema.sql

 * Ensure the audio files are placed in public/audio/ (cinematic.mp3, lofi.mp3, afrophonk.mp3) and portrait/proof images are in public/media/.
Contact
 * Email: paulthepundit@gmail.com
 * GitHub: Alajemba-Paul
 * X: @realpauldpundit
 * LinkedIn: paulalajemba
 * Substack: @paulthepundit

You can paste this straight into a new `README.md` file in the root of your GitHub repo and commit it.

