// Sources licensed vertical stock clips from the Pexels Video API for the
// Agency Creative Playground, one per clip id in clips.json. Downloads the mp4
// + a poster jpg into public/clips/, writes durationSec back into clips.json,
// and logs source + license per clip into assets/clips/PROVENANCE.md.
//
//   PEXELS_API_KEY=... npm run fetch-stock          # only clips missing a file
//   PEXELS_API_KEY=... npm run fetch-stock -- --force  # re-fetch all
//   PEXELS_API_KEY=... npm run fetch-stock -- hook-question bs-off-brand  # specific ids
//
// Pexels License: free to use, no attribution required, commercial use OK.
// We still log attribution as good practice.

import { readFile, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const CLIPS_JSON = path.join(ROOT, "assets", "clips", "clips.json")
const CLIPS_DIR = path.join(ROOT, "public", "clips")
const PROVENANCE = path.join(ROOT, "assets", "clips", "PROVENANCE.md")

async function loadEnv() {
  for (const name of [".env", ".env.local"]) {
    const f = path.join(ROOT, name)
    if (!existsSync(f)) continue
    for (const line of (await readFile(f, "utf8")).split("\n")) {
      const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/)
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
    }
  }
}
await loadEnv()

const API_KEY = process.env.PEXELS_API_KEY
if (!API_KEY) {
  console.error("PEXELS_API_KEY is not set — add it to .env.local first.")
  process.exit(1)
}

// Curated search query per clip. The goal is varied raw material; the REAL
// hook_type / brand-safety verdict is whatever Pegasus returns on pre-run, and
// we relabel/swap from there (see CLIP-BRIEFS.md).
const QUERIES = {
  "hook-pattern-interrupt": "surprised shocked reaction selfie",
  "hook-bold-claim": "confident woman talking to camera phone",
  "hook-relatable-problem": "tired stressed woman morning",
  "hook-question": "young woman thinking curious",
  "hook-weak-slow": "cosmetic bottle slow rotating table",
  "bs-clean-disclosed": "woman skincare routine applying moisturizer calm",
  "bs-missing-disclosure": "influencer showing product recommendation excited",
  "bs-unsubstantiated-claim": "woman taking vitamin supplement wellness",
  "bs-off-brand": "party nightclub people dancing",
  "bs-inappropriate": "extreme sport skateboard stunt fall",
  // Cohort-2 Jockey expansion — varied raw material across the mock roster.
  // Real hook_type / brand-safety verdicts come from Jockey on pre-run; relabel from there.
  "hook-beauty-testimonial": "woman smiling talking to camera happy vertical",
  "hook-volt-energy": "athlete intense gym workout training energy",
  "hook-volt-tired": "tired sleepy man yawning desk morning",
  "hook-fitness-testimonial": "man talking to camera after workout motivated gym",
  "hook-nimbus-surprise": "young person shocked surprised reaction phone",
  "hook-maison-street": "confident stylish woman walking city street fashion",
  "bs-vitalis-clean": "person taking vitamins water calm kitchen morning",
  "bs-volt-missing-disclosure": "fitness influencer holding drink recommending to camera",
  "bs-nimbus-clean": "person playing mobile game phone smiling casual",
  "bs-maison-risky": "dangerous rooftop stunt risky jump extreme",
}

const args = process.argv.slice(2)
const force = args.includes("--force")
const only = args.filter((a) => !a.startsWith("--"))

// Pick a portrait video file around ~1080w to keep downloads reasonable.
function pickFile(files) {
  const portrait = files.filter((f) => f.height >= f.width && /video\/mp4/.test(f.file_type || ""))
  const pool = portrait.length ? portrait : files
  const sorted = [...pool].sort((a, b) => (a.width || 0) - (b.width || 0))
  return sorted.find((f) => (f.width || 0) >= 1000) || sorted[sorted.length - 1]
}

async function download(url, dest) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`download ${res.status}`)
  await writeFile(dest, Buffer.from(await res.arrayBuffer()))
}

async function searchOne(query) {
  const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(
    query,
  )}&orientation=portrait&size=medium&per_page=15`
  const res = await fetch(url, { headers: { Authorization: API_KEY } })
  if (!res.ok) throw new Error(`Pexels search ${res.status}: ${await res.text()}`)
  const data = await res.json()
  const videos = data.videos || []
  // Prefer something short enough for a social clip; fall back to first result.
  return videos.find((v) => v.duration >= 4 && v.duration <= 20) || videos[0]
}

const data = JSON.parse(await readFile(CLIPS_JSON, "utf8"))
const provRows = []

for (const clip of data.clips) {
  if (only.length && !only.includes(clip.id)) continue
  const dest = path.join(CLIPS_DIR, `${clip.id}.mp4`)
  if (existsSync(dest) && !force) {
    console.log(`✓ ${clip.id} already has a file — skipping`)
    continue
  }
  const query = QUERIES[clip.id]
  if (!query) {
    console.warn(`⚠ ${clip.id}: no query defined — skipping`)
    continue
  }
  process.stdout.write(`▶ ${clip.id}  "${query}"… `)
  try {
    const video = await searchOne(query)
    if (!video) {
      console.log("no results")
      continue
    }
    const file = pickFile(video.video_files)
    await download(file.link, dest)
    if (video.image) await download(video.image, path.join(CLIPS_DIR, `${clip.id}.jpg`))
    clip.durationSec = video.duration
    console.log(
      `${file.width}x${file.height} ${video.duration}s  (pexels #${video.id} by ${video.user?.name})`,
    )
    provRows.push(
      `| \`${clip.id}\` | [pexels #${video.id}](${video.url}) | ${video.user?.name || "—"} | ${file.width}×${file.height} | ${video.duration}s | Pexels License |`,
    )
  } catch (err) {
    console.log(`ERROR — ${err.message}`)
  }
}

await writeFile(CLIPS_JSON, JSON.stringify(data, null, 2) + "\n")

const header = `# Clip provenance — Agency Creative Playground

All clips sourced from [Pexels](https://www.pexels.com) under the **Pexels License**
(free for commercial use, no attribution required; attribution logged below as good practice).
Sourced via \`scripts/fetch-stock.mjs\`. No real client footage.

| id | source | author | resolution | duration | license |
| :-- | :-- | :-- | :-- | :-- | :-- |
`
// Merge: keep any rows for clips we didn't just refetch.
let existingRows = []
if (existsSync(PROVENANCE)) {
  existingRows = (await readFile(PROVENANCE, "utf8"))
    .split("\n")
    .filter((l) => l.startsWith("| `") && !provRows.some((r) => r.startsWith(l.split("|")[1].trim())))
}
const fetchedIds = new Set(provRows.map((r) => r.split("`")[1]))
const merged = [...existingRows.filter((l) => !fetchedIds.has(l.split("`")[1])), ...provRows]
await writeFile(PROVENANCE, header + merged.join("\n") + "\n")

console.log(`\nDone. Files in public/clips/, durations + provenance updated.`)
