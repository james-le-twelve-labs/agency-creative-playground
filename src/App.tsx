import { useMemo, useState } from "react"
import { Chip, Text, TwelveLabsLogo, cn } from "@twelvelabs-io/react"
import { ModeToggle } from "./components/ModeToggle"
import { LibraryRail } from "./components/LibraryRail"
import { FocusedClipPlayer, type Flag } from "./components/FocusedClipPlayer"
import { ChatThread } from "./components/ChatThread"
import { ConnectMcpPanel } from "./components/ConnectMcpPanel"
import { clipsByWorkflow, getClip, workflows } from "./data/library"
import { bsConversation, conversationFor } from "./data/conversations"
import { track } from "./lib/analytics"
import type { Turn, Workflow } from "./lib/types"

const defaultFocus = (w: Workflow): string | undefined => clipsByWorkflow(w)[0]?.id

// Embed mode: the landing page embeds one single-purpose demo per iframe via
// `?embed=hook` / `?embed=brand-safety`. It fixes the workflow (no toggle),
// shows the whole conversation at once, and strips every bit of marketing
// chrome — logo, headline, badges, connect panel, footer — because the landing
// page carries all of that (Kayla's spec, 2026-07-23). With no param, the app
// is the full standalone "sales" version, unchanged.
const EMBED_WORKFLOWS = new Set<Workflow>(["hook", "brand-safety"])
const readEmbedWorkflow = (): Workflow | null => {
  if (typeof window === "undefined") return null
  const value = new URLSearchParams(window.location.search).get("embed")
  return value && EMBED_WORKFLOWS.has(value as Workflow) ? (value as Workflow) : null
}

export default function App() {
  const embedWorkflow = useMemo(readEmbedWorkflow, [])
  const embedded = embedWorkflow !== null

  const [workflow, setWorkflow] = useState<Workflow>(embedWorkflow ?? workflows[0].id)
  // How many turns of the current conversation are revealed. Standalone starts
  // with the first user+Jockey exchange and advances on click; embedded reveals
  // the whole conversation up front (there is no advance affordance).
  const [shown, setShown] = useState(() =>
    embedWorkflow ? conversationFor(embedWorkflow).turns.length : 2,
  )
  const [focusedClipId, setFocusedClipId] = useState<string | undefined>(
    defaultFocus(embedWorkflow ?? workflows[0].id),
  )
  const [seekTo, setSeekTo] = useState<number | undefined>(undefined)
  const [seekNonce, setSeekNonce] = useState(0)

  const conversation = useMemo(() => conversationFor(workflow), [workflow])
  const visibleTurns = conversation.turns.slice(0, shown)
  const nextTurn: Turn | undefined = conversation.turns[shown]
  const focusedClip = focusedClipId ? getClip(focusedClipId) : undefined

  const flags = useMemo<Flag[]>(() => {
    if (workflow !== "brand-safety" || !focusedClipId) return []
    const sweep = bsConversation.turns.find(
      (t): t is Extract<Turn, { role: "jockey" }> => t.role === "jockey" && t.kind === "sweep",
    )
    const review = sweep?.reviews?.find((r) => r.clipId === focusedClipId)
    if (!review) return []
    return review.issues.map((i) => ({
      start: i.startSec,
      end: i.endSec,
      label: i.issueType.replace(/_/g, " "),
      severity: i.severity,
    }))
  }, [workflow, focusedClipId])

  const selectWorkflow = (next: Workflow) => {
    if (next === workflow) return
    setWorkflow(next)
    setShown(2)
    setFocusedClipId(defaultFocus(next))
    setSeekTo(undefined)
    track("toggle_mode", { mode: next })
  }

  const focusClip = (clipId: string) => {
    setFocusedClipId(clipId)
    track("focus_clip", { clip: clipId })
  }

  const cite = (clipId: string, start: number) => {
    setFocusedClipId(clipId)
    setSeekTo(start)
    setSeekNonce((n) => n + 1)
    track("play_citation", { clip: clipId, start: String(start) })
  }

  const advance = () => {
    setShown((s) => Math.min(s + 2, conversation.turns.length))
    track("advance_turn", { mode: workflow })
  }

  return (
    <div
      className={cn(
        "mx-auto flex max-w-6xl flex-col px-4",
        embedded ? "gap-4 py-4" : "min-h-screen gap-6 py-6",
      )}
    >
      {!embedded && (
        <>
          <header className="flex items-center justify-between">
            <TwelveLabsLogo className="h-6" />
            <div className="flex items-center gap-2">
              <Chip size="sm" variant="gray-outline" mono>
                Jockey MCP
              </Chip>
              <Text variant="mono-paragraph-small" className="text-foreground-subtle">
                Agency Creative Playground
              </Text>
            </div>
          </header>

          <div className="flex flex-col gap-2">
            <Text variant="display-small" as="h1">
              Score and screen every client's creative — just by asking
            </Text>
            <Text variant="paragraph-large" className="max-w-3xl text-foreground-subtle">
              Connect <strong>Jockey MCP</strong> to the assistant you already use, point it at your
              whole client roster, and ask. Jockey reasons across the entire library and answers with
              the exact clips and moments — hook scores in <strong>Hook Scoring</strong>, pre-publish
              brand-safety verdicts in <strong>Brand Safety</strong>. No code, no per-clip API calls.
            </Text>
          </div>

          <ModeToggle value={workflow} onChange={selectWorkflow} />
        </>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="flex flex-col gap-5 lg:col-span-5">
          <FocusedClipPlayer clip={focusedClip} flags={flags} seekTo={seekTo} seekNonce={seekNonce} />
          <LibraryRail activeClipId={focusedClipId} onFocus={focusClip} />
        </aside>

        <main className="flex flex-col gap-4 lg:col-span-7">
          <ChatThread turns={visibleTurns} onCite={cite} hideUserLabel={embedded} />

          {!embedded &&
            (nextTurn && nextTurn.role === "user" ? (
              <button
                type="button"
                onClick={advance}
                className="self-end rounded-tlds-3 border border-border-secondary bg-surface-secondary px-3 py-2 text-right transition-colors hover:bg-surface-body"
              >
                <Text variant="mono-paragraph-small" className="text-foreground-subtle">
                  Suggested follow-up →
                </Text>
                <Text variant="paragraph-small" className="block max-w-md">
                  {nextTurn.text}
                </Text>
              </button>
            ) : (
              <div className="self-end rounded-tlds-3 border border-border-secondary px-3 py-2">
                <Text variant="paragraph-small" className="text-foreground-subtle">
                  End of the sample conversation — connect Jockey MCP below to ask your own library.
                </Text>
              </div>
            ))}

          {!embedded && <ConnectMcpPanel />}
        </main>
      </div>

      {!embedded && (
        <footer className="mt-auto flex flex-col gap-1 border-t border-border-secondary pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Text variant="paragraph-small" className="text-foreground-subtle">
            Powered by Jockey MCP (TwelveLabs) — real grounded answers over a 20-clip mock library.
          </Text>
          <Text variant="paragraph-small" className="text-foreground-subtle">
            Sample creative only — fictional clients, illustrative, not client work.
          </Text>
        </footer>
      )}
    </div>
  )
}
