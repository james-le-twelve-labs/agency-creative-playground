import clipsJson from "../../assets/clips/clips.json"
import type { Account, LibraryClip, Workflow, WorkflowMeta } from "../lib/types"

// The mock agency creative library: 20 vertical ad clips across 5 fictional
// client accounts. Backed by assets/clips/clips.json (also the manifest ingested
// into the Jockey knowledge store). No real client footage.

interface RawClip {
  id: string
  workflow: string
  client: string
  title: string
  defectLabel: string
  file: string
  poster?: string
  durationSec: number
}

export const accounts = clipsJson.accounts as Account[]

const accountIdForClient = (client: string): string =>
  accounts.find((a) => a.client === client)?.id ?? "other"

export const clips: LibraryClip[] = (clipsJson.clips as RawClip[]).map((c) => ({
  id: c.id,
  workflow: c.workflow as Workflow,
  client: c.client,
  account: accountIdForClient(c.client),
  title: c.title,
  defectLabel: c.defectLabel,
  file: c.file,
  poster: c.poster,
  durationSec: c.durationSec,
}))

// The two toggleable modes. Order drives the toggle order and the default.
export const workflows: WorkflowMeta[] = [
  {
    id: "hook",
    label: "Hook Scoring",
    tagline: "Score every client's hook across the whole library — just ask Jockey",
  },
  {
    id: "brand-safety",
    label: "Brand Safety",
    tagline: "Pre-publish review against each client's own rules — across the roster at once",
  },
]

export const getClip = (id: string): LibraryClip | undefined => clips.find((c) => c.id === id)

export const accountFor = (id: string): Account | undefined => accounts.find((a) => a.id === id)

export const clipsByWorkflow = (w: Workflow): LibraryClip[] => clips.filter((c) => c.workflow === w)

export const clipsForAccount = (accountId: string): LibraryClip[] =>
  clips.filter((c) => c.account === accountId)

// Short display name, e.g. "Aria Skincare (calm…)" -> "Aria Skincare".
export const shortClient = (client: string): string => client.replace(/\s*\(.*$/, "")
