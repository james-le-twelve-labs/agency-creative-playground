# Agency Creative Playground

Score and screen every client's creative with [TwelveLabs Pegasus](https://docs.twelvelabs.io).
One combined demo with two toggleable modes — **Hook Scoring** and **Brand
Safety** — modeled on the Cohort-1 [Pegasus QC Playground](https://pegasus-qc-playground.vercel.app).
Pick a vertical clip, run a check, get a structured (and for the timeline check,
**timestamped**) result in seconds. Then open **See the code** and steal the
exact API call that produced it.

Built by the Self-Serve Tiger Team (Cohort 2: *TwelveLabs for Agencies* —
agencies running one internal QC/scoring layer across their whole client
roster). Companion blogs: *"How Agencies Score Every Client's Hook Before It
Goes Live"* and *"Automating Brand-Safety Review Across Every Client Account."*

## The two modes

| Mode | Checks | Pegasus call | Returns |
|---|---|---|---|
| **Hook Scoring** | Hook score · Persona scroll-test | `POST /v1.3/analyze` (sync, prompt) | A scored JSON verdict on the first 5s |
| **Brand Safety** | Brand-safety checklist · Brand-safety timeline | checklist = sync `analyze`; timeline = async `analyze/tasks` | Pass/fail per client rules · timestamped flags |

Brand-safety verdicts are evaluated against **per-client rules** (`client` +
`approved_claims` in `clips.json`) — the same clip can pass for one client and
flag for another, which is the whole "one tool, every client" story.

## Run it locally (< 5 min)

```sh
# TwelveLabs folks: drop the @twelvelabs-io/react tarball into vendor/ (see note)
npm install
# keys live in .env.local (gitignored): TWELVELABS_API_KEY + PEXELS_API_KEY
npm run dev                 # → http://localhost:5173
```

All clip+check pairs ship with cached results, so the demo works out of the box;
live calls need `TWELVELABS_API_KEY`.

> **Note on the UI kit:** the frontend uses `@twelvelabs-io/react`, TwelveLabs'
> internal component library (SSO-gated GitHub Packages, **not** publicly
> distributable). The dependency points at
> `vendor/twelvelabs-io-react-0.23.0.tgz`, deliberately not committed. Everything
> that teaches the patterns — `checks/checks.json`, the `api/` proxy,
> `server/handlers.mjs`, and the cached results — works without the UI kit.

## Rebuilding the clip set (one-time)

```sh
# 1. Source 10 licensed vertical stock clips from Pexels (see assets/clips/CLIP-BRIEFS.md)
npm run fetch-stock              # needs PEXELS_API_KEY
# 2. Upload them as TwelveLabs assets (writes asset_ids back into clips.json)
npm run upload-assets            # needs TWELVELABS_API_KEY
# 3. Pre-run + cache every clip against its mode's checks (timeline is async)
npm run prerun-checks -- --all
```

No real client footage — licensed Pexels stock only; source + license logged
per clip in `assets/clips/PROVENANCE.md`.

## Repo map

```
src/                  React + Vite frontend (@twelvelabs-io/react UI kit)
src/components/ModeToggle.tsx   Hook Scoring ⇄ Brand Safety switch
api/                  Vercel functions — the key-safe proxy (key never reaches the browser)
server/handlers.mjs   Shared proxy logic (Vite dev middleware + Vercel functions)
checks/checks.json    4 checks across 2 workflows (Verdict prompts + segment definitions)
checks/cache/         Pre-run results, returned instantly by the API routes
assets/clips/         clips.json (ids, per-client params, asset_ids), CLIP-BRIEFS.md, PROVENANCE.md
scripts/              fetch-stock.mjs · upload-assets.mjs · prerun-checks.mjs
vendor/               @twelvelabs-io/react tarball (GitHub Packages is SSO-gated)
```

## Deploy

Vercel: `vercel deploy` from the repo root. Set `TWELVELABS_API_KEY` in the
project env. `vercel.json` bundles `checks/` + `assets/` into the functions and
raises `maxDuration` for the async timeline path.

## Gotchas we teach on purpose

- `prompt` is **not allowed** with `analysis_mode: "time_based_metadata"` —
  instructions live in the segment/field `description`s (400 otherwise).
- Every segment field needs a `description`.
- `finish_reason: "length"` → truncated JSON; raise `max_tokens` or trim fields.
- Keep `temperature` ≈ 0.2 for consistent, repeatable scoring.
- Pegasus 1.5 takes `asset_id` / `video_url` directly — no index required.
