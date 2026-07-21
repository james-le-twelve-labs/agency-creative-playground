// Funnel events for the Jockey-MCP conversation demo. Swap console.debug for the
// real tracker (PostHog/GA) before public launch.

type DemoEvent =
  | "toggle_mode"
  | "advance_turn"
  | "play_citation"
  | "focus_clip"
  | "open_connect"
  | "copy_connect"

export function track(event: DemoEvent, props: Record<string, string> = {}) {
  const utm = Object.fromEntries(
    [...new URLSearchParams(window.location.search)].filter(([k]) => k.startsWith("utm_")),
  )
  console.debug("[analytics]", event, { ...props, ...utm })
}
