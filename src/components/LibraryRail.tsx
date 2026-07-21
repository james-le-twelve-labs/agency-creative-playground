import { Chip, Text, cn } from "@twelvelabs-io/react"
import { accounts, clips, clipsForAccount, shortClient } from "../data/library"

interface LibraryRailProps {
  activeClipId?: string
  onFocus: (clipId: string) => void
}

// Compact roster view: a "connected" status line + each client account with its
// clips as clickable thumbnails. Selling the "one library, every client" story.
export function LibraryRail({ activeClipId, onFocus }: LibraryRailProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Text variant="title-small-bold">Your creative library</Text>
        <Chip size="sm" variant="success" className="shrink-0">
          ● Connected to Jockey MCP
        </Chip>
      </div>
      <Text variant="paragraph-small" className="text-foreground-subtle">
        {clips.length} vertical ad clips · {accounts.length} client accounts. Jockey reasons across
        the whole library at once.
      </Text>

      <div className="flex flex-col gap-2.5">
        {accounts.map((a) => {
          const accClips = clipsForAccount(a.id)
          if (accClips.length === 0) return null
          return (
            <div key={a.id} className="flex flex-col gap-1.5 rounded-tlds-3 border border-border-secondary p-2">
              <div className="flex items-center justify-between gap-2">
                <Text variant="mono-paragraph-small" className="truncate">
                  {shortClient(a.client)}
                </Text>
                <Text variant="paragraph-small" className="shrink-0 text-foreground-subtle">
                  {accClips.length} clips
                </Text>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {accClips.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.title}
                    aria-pressed={c.id === activeClipId}
                    onClick={() => onFocus(c.id)}
                    className={cn(
                      "h-14 w-9 shrink-0 overflow-hidden rounded-tlds-2 border transition-all",
                      c.id === activeClipId
                        ? "border-border-primary ring-2 ring-border-primary"
                        : "border-border-secondary opacity-80 hover:opacity-100",
                    )}
                  >
                    <img src={c.poster ?? undefined} alt={c.title} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
