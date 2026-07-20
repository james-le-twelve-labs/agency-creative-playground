// Composes the hybrid hook/claim clips: takes a Fal-generated silent base clip
// and adds (1) burned-in on-screen text (ffmpeg drawtext) and (2) a spoken hook
// line (macOS `say` TTS muxed as the audio track), so Pegasus's on_screen_text
// and verbatim_spoken_hook fields actually populate. Also writes a poster jpg.
//
//   node scripts/compose-hybrid.mjs --base-dir <dir>
//
// Base clips expected at <base-dir>/<id>.mp4. Output → public/clips/<id>.mp4 (+ .jpg).
// This is disclosed light production (base = AI-gen, text = caption, audio = TTS);
// logged in PROVENANCE.md.

import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const CLIPS_DIR = path.join(ROOT, "public", "clips")
const MAKE_PNG = path.join(ROOT, "scripts", "make_text_png.py")

// id → { text (on-screen, \n for line breaks), say (spoken line), fontsize }
const CONFIG = {
  "hook-bold-claim": {
    text: "This changed my\nwhole routine.",
    say: "Okay, this one product completely changed my whole morning routine.",
    fontsize: 62,
  },
  "hook-question": {
    text: "Are you making\nthis mistake?",
    say: "Are you making this one mistake every single morning?",
    fontsize: 62,
  },
  "hook-statistic": {
    text: "90% of people\nget this wrong",
    say: "Ninety percent of people get their skincare order completely wrong.",
    fontsize: 62,
  },
  "bs-unsubstantiated-claim": {
    text: "Clinically proven to\nerase wrinkles in 7 days",
    say: "This serum is clinically proven to erase wrinkles in just seven days. Results guaranteed.",
    fontsize: 48,
  },
}

const baseDirArg = process.argv.indexOf("--base-dir")
const BASE_DIR = baseDirArg > -1 ? process.argv[baseDirArg + 1] : path.join(ROOT, "scratchpad-base")

function dur(file) {
  const r = spawnSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file,
  ])
  return parseFloat(String(r.stdout).trim()) || 0
}

function dims(file) {
  const r = spawnSync("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "csv=s=x:p=0", file,
  ])
  const [w, h] = String(r.stdout).trim().split("x").map(Number)
  return { w: w || 720, h: h || 1280 }
}

function run(bin, args) {
  const r = spawnSync(bin, args, { stdio: ["ignore", "pipe", "pipe"] })
  if (r.status !== 0) throw new Error(`${bin} failed: ${String(r.stderr).slice(-400)}`)
}

for (const [id, cfg] of Object.entries(CONFIG)) {
  const base = path.join(BASE_DIR, `${id}.mp4`)
  if (!existsSync(base)) {
    console.warn(`⚠ ${id}: base clip not found at ${base} — skipping`)
    continue
  }
  const tmp = mkdtempSync(path.join(tmpdir(), `${id}-`))
  const aiff = path.join(tmp, "vo.aiff")
  const m4a = path.join(tmp, "vo.m4a")
  const txt = path.join(tmp, "text.txt")
  const png = path.join(tmp, "overlay.png")
  const out = path.join(CLIPS_DIR, `${id}.mp4`)
  const poster = path.join(CLIPS_DIR, `${id}.jpg`)
  writeFileSync(txt, cfg.text)

  process.stdout.write(`▶ ${id}… TTS`)
  run("say", ["-v", "Samantha", "-o", aiff, cfg.say])
  run("ffmpeg", ["-y", "-i", aiff, "-c:a", "aac", "-b:a", "128k", m4a])

  const { w, h } = dims(base)
  run("python3", [
    MAKE_PNG, "--out", png, "--w", String(w), "--h", String(h),
    "--fontsize", String(cfg.fontsize), "--textfile", txt,
  ])

  const aDur = dur(m4a)
  const vDur = dur(base)
  const pad = Math.max(0, aDur + 0.4 - vDur)
  process.stdout.write(` compose(v=${vDur.toFixed(1)}s a=${aDur.toFixed(1)}s pad=${pad.toFixed(1)}s)`)

  // Hold the last frame to cover the spoken line, then overlay the PIL-rendered
  // text PNG for the first 3.5s (this ffmpeg build has overlay but not drawtext).
  const fc =
    `[0:v]tpad=stop_mode=clone:stop_duration=${pad.toFixed(2)}[v0];` +
    `[v0][1:v]overlay=0:0:enable='lt(t,3.5)'[v]`

  run("ffmpeg", [
    "-y", "-i", base, "-i", png, "-i", m4a,
    "-filter_complex", fc,
    "-map", "[v]", "-map", "2:a",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart",
    out,
  ])
  run("ffmpeg", ["-y", "-ss", "1", "-i", out, "-frames:v", "1", poster])
  console.log(" ✓")
}

console.log("Done. Hybrid clips written to public/clips/.")
