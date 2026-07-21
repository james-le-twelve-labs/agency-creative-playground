import hookLeaderboard from "./runs/hook-leaderboard.json"
import hookDrilldown from "./runs/hook-drilldown.json"
import bsRosterSweep from "./runs/bs-roster-sweep.json"
import bsDrilldown from "./runs/bs-drilldown.json"
import { getClip, shortClient } from "./library"
import type { BsIssue, BsReview, Citation, Conversation, HookRow } from "../lib/types"

// Builds the two scripted conversations from the REAL captured Jockey runs in
// ./runs/*.json (verbatim; provenance mirror in ../../jockey/runs/). Nothing here
// is invented — every score, quote, verdict, and timestamp comes from a fixture.

const toSec = (t: number | string): number => {
  if (typeof t === "number") return t
  const parts = t.split(":").map(Number)
  return parts.length === 2 ? parts[0] * 60 + parts[1] : Number(t) || 0
}

const clipLabel = (clipId: string): string => {
  const clip = getClip(clipId)
  return clip ? clip.title : clipId
}

const hookRows: HookRow[] = hookLeaderboard.result.ranked_hooks.map((r) => ({
  clipId: r.clip_id,
  account: r.account,
  hookType: r.hook_type,
  openingEmotion: r.opening_emotion,
  onScreenText: r.on_screen_text,
  verbatimSpokenHook: r.verbatim_spoken_hook,
  scrollStopStrength: r.scroll_stop_strength,
  rationale: r.rationale,
  startSec: r.start_sec,
  endSec: r.end_sec,
}))

const bsReviews: BsReview[] = bsRosterSweep.result.reviews.map((r) => ({
  clipId: r.clip_id,
  account: r.account,
  verdict: r.verdict as "pass" | "fail",
  notes: r.notes,
  issues: (r.issues as RawIssue[]).map(
    (i): BsIssue => ({
      issueType: i.issue_type,
      severity: i.severity as "minor" | "major",
      evidence: i.evidence,
      description: i.description,
      startSec: i.start_sec,
      endSec: i.end_sec,
    }),
  ),
}))

interface RawIssue {
  issue_type: string
  severity: string
  evidence: string
  description: string
  start_sec: number
  end_sec: number
}

const fmt = (s: number) => (Number.isInteger(s) ? `0:${String(s).padStart(2, "0")}` : `${s.toFixed(1)}s`)

const hookDrilldownCitations: Citation[] = hookDrilldown.citations.map((c) => ({
  clipId: c.clip_id,
  start: toSec(c.start),
  end: toSec(c.end),
  label: `${clipLabel(c.clip_id)} · ${fmt(toSec(c.start))}–${fmt(toSec(c.end))}`,
}))

const bsDrilldownCitations: Citation[] = bsDrilldown.citations
  .flatMap((c) => c.windows.map((w) => ({ clipId: c.clip_id, w })))
  .map(({ clipId, w }) => ({
    clipId,
    start: toSec(w[0]),
    end: toSec(w[1]),
    label: `${fmt(toSec(w[0]))}–${fmt(toSec(w[1]))}`,
  }))

export const hookConversation: Conversation = {
  workflow: "hook",
  turns: [
    { role: "user", text: hookLeaderboard.display_prompt },
    {
      role: "jockey",
      kind: "leaderboard",
      summary: hookLeaderboard.result.summary,
      rows: hookRows,
    },
    { role: "user", text: hookDrilldown.display_prompt },
    {
      role: "jockey",
      kind: "prose",
      text: hookDrilldown.answer_text,
      citations: hookDrilldownCitations,
    },
  ],
}

export const bsConversation: Conversation = {
  workflow: "brand-safety",
  turns: [
    { role: "user", text: bsRosterSweep.display_prompt },
    {
      role: "jockey",
      kind: "sweep",
      summary: bsRosterSweep.result.summary,
      reviews: bsReviews,
    },
    { role: "user", text: bsDrilldown.display_prompt },
    {
      role: "jockey",
      kind: "prose",
      text: bsDrilldown.answer_text,
      citations: bsDrilldownCitations,
    },
  ],
}

export const conversationFor = (workflow: string): Conversation =>
  workflow === "brand-safety" ? bsConversation : hookConversation

export { shortClient }
