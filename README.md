# Agency Creative Playground — Jockey MCP edition

An interactive demo of **[Jockey MCP](https://docs.twelvelabs.io/agents/advanced/model-context-protocol)**
for creative & marketing agencies. Instead of wiring a per-clip API, a strategist
connects Jockey MCP to the assistant they already use, points it at their whole
client creative library, and just **asks** — Jockey reasons across the entire
library and answers with the exact clips and moments.

Two toggleable modes replay **real, pre-captured Jockey runs** over a 20-clip
mock library (5 fictional client accounts):

- **Hook Scoring** — "Score the hook of every ad and rank them." → a cross-library
  leaderboard (archetype, opening emotion, verbatim on-screen/spoken hook, 1–5
  scroll-stop strength) + a grounded, cited drill-down.
- **Brand Safety** — "Run a pre-publish pass against each client's own rules." →
  a roster-wide sweep (pass/fail per client, flagged issue + verbatim evidence +
  timestamp) + a moment-by-moment cited walkthrough.

Built by the Self-Serve Tiger Team (Cohort 2: *TwelveLabs for Agencies*).
Companion blogs: *"How Agencies Score Every Client's Hook Before It Goes Live"*
and *"Automating Brand-Safety Review Across Every Client Account."*

> **Why Jockey MCP?** Per the routing decision, MCP users start on **Jockey MCP**
> (the agent layer over Pegasus + Marengo — no code, grounded citations). For
> production workflows or scale beyond ~500 hours, graduate to the Pegasus/Marengo API.

## The data is real

Every score, verdict, quote, and citation in the demo comes verbatim from real
`jockey_query` / `jockey_search` runs, captured 2026-07-21 and saved in
`jockey/runs/`. Nothing is fabricated. Outputs were curated against known ground
truth (e.g. the hybrid clips returned their exact staged text; a clip that
honestly passed was relabeled rather than forced to fail).

## Run it locally (< 5 min)

```sh
# TwelveLabs folks: drop the @twelvelabs-io/react tarball into vendor/ first
npm install
npm run dev                 # → http://localhost:5173
```

The demo is fully static — the conversation replays the bundled fixtures in
`src/data/runs/`, so there is no API key or server needed to run it.

> **Note on the UI kit:** the frontend uses `@twelvelabs-io/react`, TwelveLabs'
> internal component library (SSO-gated GitHub Packages, **not** publicly
> distributable). The dependency points at `vendor/twelvelabs-io-react-0.23.0.tgz`,
> deliberately not committed.

## Repo map

```
src/App.tsx                     Conversation container (mode toggle, focus/seek, reveal)
src/components/ChatThread.tsx    User/Jockey turns; renders leaderboard | sweep | prose
src/components/HookLeaderboard.tsx     Ranked cross-library hook table
src/components/BrandSafetyReview.tsx   Per-client pass/fail sweep with cited flags
src/components/FocusedClipPlayer.tsx   9:16 player + brand-safety flag timeline
src/components/LibraryRail.tsx         Roster: 5 accounts, clickable clip thumbnails
src/components/ConnectMcpPanel.tsx     "Connect Jockey MCP yourself" (replaces the old API panel)
src/data/library.ts              Clips + accounts from assets/clips/clips.json
src/data/conversations.ts        Builds the two scripted convos from src/data/runs/*.json
src/data/runs/                   Bundled copy of the real Jockey fixtures
jockey/                          knowledge-store.json (KS + item/asset ids) + runs/ (provenance)
assets/clips/                    clips.json (roster + per-client rules), PROVENANCE.md
public/clips/                    the 20 vertical mp4s + posters
scripts/fetch-stock.mjs          Pexels sourcing · compose-hybrid.mjs (AI-gen hybrids)
```

## How the library was built

1. `scripts/fetch-stock.mjs` sources licensed Pexels stock (16 clips); the 4
   hybrids come from `scripts/compose-hybrid.mjs` (WAN 2.2 via fal.ai + text + TTS).
2. All 20 clips are ingested into a Jockey knowledge store via
   `jockey_add_media` (see `jockey/knowledge-store.json` for the ids).
3. Real `jockey_query`/`jockey_search` runs are captured into `jockey/runs/`,
   which drive both the demo and the blogs.

No real client footage — see `assets/clips/PROVENANCE.md`.

## Deploy

Vercel, static: `vercel build --prod && vercel deploy --prebuilt --prod`
(prebuilt avoids the private-tarball install on Vercel's builder).
