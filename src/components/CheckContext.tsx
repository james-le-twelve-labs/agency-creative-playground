import { Text } from "@twelvelabs-io/react"
import type { CheckDef, ClipDef } from "../lib/types"

interface CheckContextProps {
  clip: ClipDef
  check: CheckDef
}

function Row({ label, value, quote }: { label: string; value: string; quote?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <Text variant="mono-paragraph-small" className="shrink-0 text-foreground-subtle sm:w-36">
        {label}
      </Text>
      <Text variant="paragraph-small" className="min-w-0">
        {quote ? `“${value}”` : value}
      </Text>
    </div>
  )
}

// Shows what the selected clip is being evaluated *against*. For brand safety
// this is the whole agency story: the same clip is compliant for one client and
// flagged for another, so surfacing the client + approved-claims rules makes
// every verdict legible. Renders nothing when there's no per-clip context (hook
// scoring is a general read of the first 5 seconds).
export function CheckContext({ clip, check }: CheckContextProps) {
  const params = check.params ?? []
  const rows: { label: string; value: string; quote?: boolean }[] = []

  if (params.includes("client") && clip.params.client)
    rows.push({ label: "client", value: clip.params.client })
  if (params.includes("approved_claims") && clip.params.approved_claims)
    rows.push({ label: "approved_claims", value: clip.params.approved_claims, quote: true })

  if (rows.length === 0) return null

  return (
    <div className="flex flex-col gap-1.5 rounded-tlds-3 border border-border-secondary bg-surface-secondary/40 px-3 py-2.5">
      <Text variant="all-caps" className="text-foreground-analyze">
        Checking against this client's rules
      </Text>
      {rows.map((r) => (
        <Row key={r.label} {...r} />
      ))}
    </div>
  )
}
