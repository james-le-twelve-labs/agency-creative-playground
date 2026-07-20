import checksJson from "../../checks/checks.json"
import clipsJson from "../../assets/clips/clips.json"
import type { CheckDef, ClipDef, Workflow } from "../lib/types"

export const checks = checksJson.checks as CheckDef[]
export const clips = clipsJson.clips as ClipDef[]

export interface WorkflowMeta {
  id: Workflow
  label: string
  tagline: string
}

// The two toggleable modes. Order here drives the toggle order and the default.
export const workflows: WorkflowMeta[] = [
  { id: "hook", label: "Hook Scoring", tagline: "Score the first 5 seconds of every client's creative" },
  {
    id: "brand-safety",
    label: "Brand Safety",
    tagline: "Pre-publish pass/fail review against each client's rules",
  },
]

export const clipsForWorkflow = (w: Workflow): ClipDef[] => clips.filter((c) => c.workflow === w)
export const checksForWorkflow = (w: Workflow): CheckDef[] => checks.filter((c) => c.workflow === w)

export function getCheck(id: string): CheckDef {
  const check = checks.find((c) => c.id === id)
  if (!check) throw new Error(`Unknown check: ${id}`)
  return check
}

export function getClip(id: string): ClipDef {
  const clip = clips.find((c) => c.id === id)
  if (!clip) throw new Error(`Unknown clip: ${id}`)
  return clip
}

export function fillTemplate(template: string, params: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => params[key] || `<${key}>`)
}
