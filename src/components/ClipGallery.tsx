import { Chip, Text, cn } from "@twelvelabs-io/react"
import type { ClipDef } from "../lib/types"
import { StepLabel } from "./StepLabel"

interface ClipGalleryProps {
  clips: ClipDef[]
  selectedClipId: string
  onSelect: (clipId: string) => void
}

function chipVariant(expected: ClipDef["expected"]) {
  if (expected === "pass") return "success" as const
  if (expected === "fail") return "warning" as const
  return "gray-outline" as const
}

export function ClipGallery({ clips, selectedClipId, onSelect }: ClipGalleryProps) {
  return (
    <div className="flex flex-col gap-2">
      <StepLabel n={1} title="Pick a clip" />
      <Text variant="paragraph-small" className="text-foreground-subtle">
        Sample vertical creative — the kind of clip you'd run across a client roster.
      </Text>
      {clips.map((clip) => {
        const selected = clip.id === selectedClipId
        return (
          <button
            key={clip.id}
            type="button"
            onClick={() => onSelect(clip.id)}
            aria-pressed={selected}
            className={cn(
              "flex cursor-default items-center gap-3 rounded-tlds-3 border p-2 text-left transition-colors",
              selected
                ? "border-border-primary bg-surface-secondary"
                : "border-border-secondary bg-transparent hover:bg-surface-secondary",
            )}
          >
            <img
              src={clip.poster ?? undefined}
              alt=""
              className="h-16 w-10 shrink-0 rounded-tlds-2 bg-surface-secondary object-cover"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <Text variant="title-small" className="truncate">
                {clip.title}
              </Text>
              <Chip size="sm" variant={chipVariant(clip.expected)} className="w-fit">
                {clip.defectLabel}
              </Chip>
            </div>
          </button>
        )
      })}
      <Text variant="paragraph-small" className="mt-1 text-foreground-subtle">
        Licensed stock — source + license logged per clip in PROVENANCE.md.
      </Text>
    </div>
  )
}
