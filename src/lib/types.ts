// Types for the Jockey-MCP conversation demo. The old per-clip QC/verdict model
// is gone — the demo now replays real, pre-captured Jockey MCP runs (grounded
// answers with cited clips) over a mock agency creative library.

export type Workflow = "hook" | "brand-safety"

export interface Account {
  id: string
  client: string
  approved_claims: string
}

export interface LibraryClip {
  id: string
  workflow: Workflow
  client: string
  account: string
  title: string
  defectLabel: string
  file: string
  poster?: string
  durationSec: number
}

// A pointer from a Jockey answer to a specific clip + moment. Clicking one
// focuses that clip in the player and seeks to `start`.
export interface Citation {
  clipId: string
  label: string
  start?: number
  end?: number
}

// One scored hook row from the real hook-leaderboard run.
export interface HookRow {
  clipId: string
  account: string
  hookType: string
  openingEmotion: string
  onScreenText: string
  verbatimSpokenHook: string
  scrollStopStrength: number
  rationale: string
  startSec: number
  endSec: number
}

// One flagged issue inside a brand-safety review.
export interface BsIssue {
  issueType: string
  severity: "minor" | "major"
  evidence: string
  description: string
  startSec: number
  endSec: number
}

// One clip's brand-safety verdict from the real roster-sweep run.
export interface BsReview {
  clipId: string
  account: string
  verdict: "pass" | "fail"
  issues: BsIssue[]
  notes: string
}

// A turn in the scripted conversation. Jockey turns carry a `kind` that selects
// how the message body renders.
export interface UserTurn {
  role: "user"
  text: string
}

export interface JockeyTurn {
  role: "jockey"
  kind: "leaderboard" | "sweep" | "prose"
  text?: string
  summary?: string
  rows?: HookRow[]
  reviews?: BsReview[]
  citations?: Citation[]
}

export type Turn = UserTurn | JockeyTurn

export interface Conversation {
  workflow: Workflow
  turns: Turn[]
}

export interface WorkflowMeta {
  id: Workflow
  label: string
  tagline: string
}
