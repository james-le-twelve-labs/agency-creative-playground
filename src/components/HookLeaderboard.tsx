import { Button, Chip, PlayFilledIcon, Text, cn } from "@twelvelabs-io/react"
import type { HookRow } from "../lib/types"
import { getClip, shortClient } from "../data/library"

interface HookLeaderboardProps {
  rows: HookRow[]
  onCite: (clipId: string, start: number) => void
}

const typeLabel = (t: string) => t.replace(/_/g, " ")

function StrengthMeter({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-secondary">
        <div
          className={cn(
            "h-full rounded-full",
            value >= 4 ? "bg-tl-system-color-dark-green" : value >= 3 ? "bg-surface-analyze" : "bg-surface-destructive",
          )}
          style={{ width: `${(value / 5) * 100}%` }}
        />
      </div>
      <Text variant="mono-paragraph-small" className="shrink-0">
        {value}/5
      </Text>
    </div>
  )
}

// Ranked hook leaderboard across the whole library — the structured extraction
// Jockey returned. Each row plays its clip's hook via a citation.
export function HookLeaderboard({ rows, onCite }: HookLeaderboardProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {rows.map((r, i) => {
        const clip = getClip(r.clipId)
        const hookText = r.onScreenText || r.verbatimSpokenHook
        return (
          <div
            key={r.clipId}
            className="flex items-start gap-3 rounded-tlds-2 border border-border-secondary bg-surface-body px-2.5 py-2"
          >
            <Text variant="mono-paragraph-small" className="mt-0.5 w-5 shrink-0 text-foreground-subtle">
              {i + 1}
            </Text>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Text variant="title-small-bold" className="truncate">
                  {clip?.title ?? r.clipId}
                </Text>
                <Chip size="sm" variant="gray-outline">
                  {shortClient(clip?.client ?? r.account)}
                </Chip>
                <Chip size="sm" variant="gray-outline" mono>
                  {typeLabel(r.hookType)}
                </Chip>
              </div>
              {hookText && (
                <Text variant="paragraph-small" className="line-clamp-2 text-foreground-subtle">
                  “{hookText.replace(/\n/g, " ")}”
                </Text>
              )}
              <StrengthMeter value={r.scrollStopStrength} />
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="shrink-0"
              onClick={() => onCite(r.clipId, r.startSec)}
            >
              <PlayFilledIcon />
            </Button>
          </div>
        )
      })}
    </div>
  )
}
