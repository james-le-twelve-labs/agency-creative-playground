import { Chip, PlayFilledIcon, Text, cn } from "@twelvelabs-io/react"
import type { Citation, Turn } from "../lib/types"
import { HookLeaderboard } from "./HookLeaderboard"
import { BrandSafetyReview } from "./BrandSafetyReview"

interface ChatThreadProps {
  turns: Turn[]
  onCite: (clipId: string, start: number) => void
  // Embedded on the landing page, the "You" role label is dropped (the page's
  // own copy frames the demo). Standalone keeps it for legibility.
  hideUserLabel?: boolean
}

function CitationChips({ citations, onCite }: { citations: Citation[]; onCite: ChatThreadProps["onCite"] }) {
  if (!citations.length) return null
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {citations.map((c, i) => (
        <Chip key={i} asChild mono size="md" variant="gray-outline">
          <button type="button" onClick={() => onCite(c.clipId, c.start ?? 0)}>
            <PlayFilledIcon className="h-3 w-3" />
            {c.label}
          </button>
        </Chip>
      ))}
    </div>
  )
}

function Prose({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2">
      {text.split("\n\n").map((para, i) => (
        <Text key={i} variant="paragraph-small" className="whitespace-pre-wrap text-foreground-body">
          {para}
        </Text>
      ))}
    </div>
  )
}

export function ChatThread({ turns, onCite, hideUserLabel }: ChatThreadProps) {
  return (
    <div className="flex flex-col gap-4">
      {turns.map((turn, i) => {
        if (turn.role === "user") {
          return (
            <div key={i} className="flex flex-col items-end gap-1">
              {!hideUserLabel && (
                <Text variant="mono-paragraph-small" className="text-foreground-subtle">
                  You
                </Text>
              )}
              <div className="max-w-[85%] rounded-tlds-3 bg-surface-secondary px-3 py-2">
                <Text variant="paragraph-small">{turn.text}</Text>
              </div>
            </div>
          )
        }
        return (
          <div key={i} className="flex flex-col items-start gap-1">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full bg-surface-analyze text-[11px]",
                )}
              >
                🐎
              </span>
              <Text variant="mono-paragraph-small" className="text-foreground-subtle">
                Jockey
              </Text>
            </div>
            <div className="w-full rounded-tlds-3 border border-border-secondary bg-surface-body px-3 py-3">
              {turn.summary && (
                <Text variant="paragraph-small" className="mb-2.5 block text-foreground-subtle">
                  {turn.summary}
                </Text>
              )}
              {turn.kind === "leaderboard" && turn.rows && (
                <HookLeaderboard rows={turn.rows} onCite={onCite} />
              )}
              {turn.kind === "sweep" && turn.reviews && (
                <BrandSafetyReview reviews={turn.reviews} onCite={onCite} />
              )}
              {turn.kind === "prose" && turn.text && <Prose text={turn.text} />}
              {turn.citations && <CitationChips citations={turn.citations} onCite={onCite} />}
            </div>
          </div>
        )
      })}
    </div>
  )
}
