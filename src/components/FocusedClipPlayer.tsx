import { useEffect, useRef, useState } from "react"
import { Chip, Text } from "@twelvelabs-io/react"
import type { LibraryClip } from "../lib/types"
import { shortClient } from "../data/library"

export interface Flag {
  start: number
  end: number
  label: string
  severity?: "minor" | "major"
}

interface FocusedClipPlayerProps {
  clip: LibraryClip | undefined
  flags?: Flag[]
  // Bumped every time a citation is clicked, so re-clicking the same moment re-seeks.
  seekTo?: number
  seekNonce?: number
}

const fmt = (s: number) => (Number.isInteger(s) ? `0:${String(s).padStart(2, "0")}` : `${s.toFixed(1)}s`)

export function FocusedClipPlayer({ clip, flags, seekTo, seekNonce }: FocusedClipPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [duration, setDuration] = useState(clip?.durationSec ?? 0)

  useEffect(() => {
    setDuration(clip?.durationSec ?? 0)
  }, [clip?.id, clip?.durationSec])

  // Seek + play whenever a citation fires (seekNonce changes).
  useEffect(() => {
    const video = videoRef.current
    if (!video || seekTo == null) return
    const doSeek = () => {
      video.currentTime = seekTo
      video.play().catch(() => {})
    }
    if (video.readyState >= 1) doSeek()
    else video.addEventListener("loadedmetadata", doSeek, { once: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seekNonce])

  if (!clip) {
    return (
      <div className="flex aspect-[9/16] max-h-[52vh] items-center justify-center rounded-tlds-3 bg-surface-secondary">
        <Text variant="paragraph-small" className="text-foreground-subtle">
          Pick a clip or a citation to preview it here.
        </Text>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-center rounded-tlds-3 bg-black">
        <video
          ref={videoRef}
          key={clip.id}
          src={clip.file}
          poster={clip.poster}
          controls
          playsInline
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration
            if (Number.isFinite(d) && d > 0) setDuration(d)
          }}
          className="max-h-[52vh] w-auto rounded-tlds-3"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <Text variant="title-small-bold" className="truncate">
          {clip.title}
        </Text>
        <Chip size="sm" variant="gray-outline" className="shrink-0">
          {shortClient(clip.client)}
        </Chip>
      </div>

      {flags && flags.length > 0 && (
        <>
          {/* Flag timeline — each span is a Jockey-flagged moment; click to seek. */}
          <div className="relative h-2 w-full overflow-hidden rounded-tlds-2 bg-surface-secondary">
            {flags.map((f, i) => {
              const span = duration > 0 ? duration : clip.durationSec || 1
              const left = (f.start / span) * 100
              const width = Math.max(((f.end - f.start) / span) * 100, 2)
              return (
                <button
                  key={i}
                  type="button"
                  title={`${fmt(f.start)}–${fmt(f.end)} · ${f.label}`}
                  onClick={() => {
                    const v = videoRef.current
                    if (v) {
                      v.currentTime = f.start
                      v.play().catch(() => {})
                    }
                  }}
                  className="absolute top-0 h-full bg-surface-destructive hover:bg-surface-destructive/80"
                  style={{ left: `${left}%`, width: `${width}%` }}
                />
              )
            })}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {flags.map((f, i) => (
              <Chip key={i} asChild mono size="md" variant={f.severity === "minor" ? "warning" : "error"}>
                <button
                  type="button"
                  onClick={() => {
                    const v = videoRef.current
                    if (v) {
                      v.currentTime = f.start
                      v.play().catch(() => {})
                    }
                  }}
                >
                  {fmt(f.start)}–{fmt(f.end)} · {f.label}
                </button>
              </Chip>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
