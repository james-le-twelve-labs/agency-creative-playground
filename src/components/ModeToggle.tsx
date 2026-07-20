import { Text, cn } from "@twelvelabs-io/react"
import type { Workflow } from "../lib/types"
import { workflows } from "../data/catalog"

interface ModeToggleProps {
  value: Workflow
  onChange: (workflow: Workflow) => void
  disabled?: boolean
}

// The single combined playground has two modes — Hook Scoring and Brand Safety —
// matching the two case studies. Switching mode swaps both the clip gallery and
// the available checks (App resets the selection).
export function ModeToggle({ value, onChange, disabled }: ModeToggleProps) {
  const active = workflows.find((w) => w.id === value) ?? workflows[0]
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="tablist"
        aria-label="Workflow"
        className="inline-flex w-full gap-1 rounded-tlds-3 border border-border-secondary bg-surface-secondary p-1 sm:w-fit"
      >
        {workflows.map((w) => {
          const selected = w.id === value
          return (
            <button
              key={w.id}
              type="button"
              role="tab"
              aria-selected={selected}
              disabled={disabled}
              onClick={() => onChange(w.id)}
              className={cn(
                "flex-1 rounded-tlds-2 px-4 py-1.5 transition-colors sm:flex-none disabled:opacity-50",
                selected
                  ? "bg-surface-body shadow-sm"
                  : "bg-transparent hover:bg-surface-body/50",
              )}
            >
              <Text
                variant="title-small-bold"
                className={selected ? "text-foreground-body" : "text-foreground-subtle"}
              >
                {w.label}
              </Text>
            </button>
          )
        })}
      </div>
      <Text variant="paragraph-small" className="text-foreground-subtle">
        {active.tagline}
      </Text>
    </div>
  )
}
