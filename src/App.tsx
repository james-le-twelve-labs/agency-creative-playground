import { useMemo, useState } from "react"
import {
  Banner,
  BannerContent,
  BannerIcon,
  Button,
  PlayFilledIcon,
  Spinner,
  Text,
  TwelveLabsLogo,
} from "@twelvelabs-io/react"
import { ClipGallery } from "./components/ClipGallery"
import { CheckSelector } from "./components/CheckSelector"
import { CheckContext } from "./components/CheckContext"
import { ModeToggle } from "./components/ModeToggle"
import { PlayerWithTimeline } from "./components/PlayerWithTimeline"
import { StepLabel } from "./components/StepLabel"
import { VerdictCard } from "./components/VerdictCard"
import { CodePanel } from "./components/CodePanel"
import { clipsForWorkflow, checksForWorkflow, getCheck, getClip, workflows } from "./data/catalog"
import { runQc } from "./lib/api"
import { track } from "./lib/analytics"
import type { QcResult, Workflow } from "./lib/types"

export default function App() {
  const [workflow, setWorkflow] = useState<Workflow>(workflows[0].id)
  const [clipId, setClipId] = useState(clipsForWorkflow(workflows[0].id)[0].id)
  const [checkId, setCheckId] = useState(clipsForWorkflow(workflows[0].id)[0].defaultCheck)
  const [result, setResult] = useState<QcResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const galleryClips = useMemo(() => clipsForWorkflow(workflow), [workflow])
  const modeChecks = useMemo(() => checksForWorkflow(workflow), [workflow])
  const clip = getClip(clipId)
  const check = getCheck(checkId)

  const selectWorkflow = (next: Workflow) => {
    if (next === workflow) return
    const first = clipsForWorkflow(next)[0]
    setWorkflow(next)
    setClipId(first.id)
    setCheckId(first.defaultCheck)
    setResult(null)
    setError(null)
    track("toggle_mode", { mode: next })
  }

  const selectClip = (id: string) => {
    setClipId(id)
    setCheckId(getClip(id).defaultCheck)
    setResult(null)
    setError(null)
  }

  const selectCheck = (id: string) => {
    setCheckId(id)
    setResult(null)
    setError(null)
  }

  const run = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    track("run_qc", { clip: clipId, check: checkId, mode: workflow })
    try {
      setResult(await runQc(clipId, checkId, check.mode))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="flex items-center justify-between">
        <TwelveLabsLogo className="h-6" />
        <Text variant="mono-paragraph-small" className="text-foreground-subtle">
          Agency Creative Playground
        </Text>
      </header>

      <div className="flex flex-col gap-2">
        <Text variant="display-small" as="h1">
          Score and screen every client's creative — automatically
        </Text>
        <Text variant="paragraph-large" className="max-w-2xl text-foreground-subtle">
          One tool across your whole client roster. Pick a clip, run a check, and get a structured
          result from TwelveLabs Pegasus in seconds — a hook score in <strong>Hook Scoring</strong>,
          a pass/fail brand-safety verdict in <strong>Brand Safety</strong>. Then steal the exact API
          call behind it.
        </Text>
      </div>

      <ModeToggle value={workflow} onChange={selectWorkflow} disabled={loading} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <ClipGallery clips={galleryClips} selectedClipId={clipId} onSelect={selectClip} />
        </aside>

        <main className="flex flex-col gap-5 lg:col-span-8">
          <PlayerWithTimeline
            clip={clip}
            check={check}
            segments={result?.mode === "timeline" ? (result.segments ?? []) : null}
          />

          <div className="flex flex-col gap-2">
            <StepLabel n={2} title="Choose a check, then run it" />
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-1">
                <Text variant="mono-paragraph-small" className="text-foreground-subtle">
                  Check
                </Text>
                <CheckSelector
                  checks={modeChecks}
                  value={checkId}
                  onChange={selectCheck}
                  disabled={loading}
                />
              </div>
              <Button size="lg" onClick={run} disabled={loading} className="w-full sm:w-40">
                {loading ? <Spinner size="sm" /> : <PlayFilledIcon />}
                {loading ? "Running…" : "Run check"}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <StepLabel n={3} title="Read the result" />
            <CheckContext clip={clip} check={check} />

            {error && (
              <Banner variant="warning">
                <BannerIcon />
                <BannerContent>{error}</BannerContent>
              </Banner>
            )}

            {!result && !loading && !error && (
              <Banner variant="pegasus">
                <BannerIcon />
                <BannerContent>
                  Hit <strong>Run check</strong> for a structured result here. Hook Scoring returns a
                  scored JSON verdict; Brand Safety returns a pass/fail checklist, or clickable
                  timestamped flags in the timeline check.
                </BannerContent>
              </Banner>
            )}

            {result && <VerdictCard check={check} result={result} />}
          </div>

          <CodePanel check={check} clip={clip} />
        </main>
      </div>

      <footer className="mt-auto flex items-center justify-between border-t border-border-secondary pt-4">
        <Text variant="paragraph-small" className="text-foreground-subtle">
          Built on TwelveLabs Pegasus 1.5 — prompt-based analyze + time-based metadata.
        </Text>
        <Text variant="paragraph-small" className="text-foreground-subtle">
          Sample creative only — illustrative, not client work.
        </Text>
      </footer>
    </div>
  )
}
