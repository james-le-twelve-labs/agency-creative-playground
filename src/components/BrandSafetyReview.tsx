import { Button, Chip, PlayFilledIcon, Text } from "@twelvelabs-io/react"
import type { BsReview } from "../lib/types"
import { getClip, shortClient } from "../data/library"

interface BrandSafetyReviewProps {
  reviews: BsReview[]
  onCite: (clipId: string, start: number) => void
}

const issueLabel = (t: string) => t.replace(/_/g, " ")
const fmt = (s: number) => (Number.isInteger(s) ? `0:${String(s).padStart(2, "0")}` : `${s.toFixed(1)}s`)

// The roster-wide brand-safety sweep: one row per clip, each judged against its
// own client's rules. Fails expand into the flagged issues with verbatim
// evidence and a jump-to-moment button.
export function BrandSafetyReview({ reviews, onCite }: BrandSafetyReviewProps) {
  const fails = reviews.filter((r) => r.verdict === "fail").length
  return (
    <div className="flex flex-col gap-2">
      <Text variant="paragraph-small" className="text-foreground-subtle">
        {reviews.length} clips reviewed · {fails} flagged · {reviews.length - fails} cleared
      </Text>
      {reviews.map((r) => {
        const clip = getClip(r.clipId)
        const failed = r.verdict === "fail"
        return (
          <div
            key={r.clipId}
            className="flex flex-col gap-2 rounded-tlds-2 border border-border-secondary bg-surface-body px-2.5 py-2"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <Chip size="sm" variant={failed ? "error" : "success"}>
                {failed ? "FAIL" : "PASS"}
              </Chip>
              <Text variant="title-small-bold" className="truncate">
                {clip?.title ?? r.clipId}
              </Text>
              <Chip size="sm" variant="gray-outline">
                {shortClient(clip?.client ?? r.account)}
              </Chip>
            </div>

            {failed ? (
              <div className="flex flex-col gap-2">
                {r.issues.map((issue, i) => (
                  <div key={i} className="flex flex-col gap-1 border-l-2 border-border-secondary pl-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Chip size="sm" variant="error">
                        {issueLabel(issue.issueType)}
                      </Chip>
                      <Chip size="sm" variant={issue.severity === "minor" ? "warning" : "gray-outline"} mono>
                        {issue.severity}
                      </Chip>
                      <Button variant="secondary" size="sm" onClick={() => onCite(r.clipId, issue.startSec)}>
                        <PlayFilledIcon />
                        {fmt(issue.startSec)}–{fmt(issue.endSec)}
                      </Button>
                    </div>
                    <Text variant="paragraph-small" className="text-foreground-subtle">
                      {issue.evidence}
                    </Text>
                  </div>
                ))}
              </div>
            ) : (
              <Text variant="paragraph-small" className="text-foreground-subtle">
                {r.notes}
              </Text>
            )}
          </div>
        )
      })}
    </div>
  )
}
