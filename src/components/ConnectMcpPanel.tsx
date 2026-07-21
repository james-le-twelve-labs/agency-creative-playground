import { useState } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  CheckmarkIcon,
  Chip,
  CopyIcon,
  Link,
  Text,
} from "@twelvelabs-io/react"
import { track } from "../lib/analytics"

const MCP_URL = "https://mcp.twelvelabs.io/jockey/mcp"
const ADD_CMD = `claude mcp add --transport http --scope user jockey ${MCP_URL}`
const CLIENT_JSON = `{
  "jockey": {
    "type": "http",
    "url": "${MCP_URL}"
  }
}`

const PROMPTS = [
  "Score the hook of every ad in my creative library and rank them.",
  "Which one would you fix first before we spend on it?",
  "Run a pre-publish brand-safety pass over the whole library, against each client's rules.",
  "Walk me through exactly where that ad breaks the rules, with timestamps.",
]

function CopyRow({ label, value, event }: { label: string; value: string; event: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    track("copy_connect", { what: event })
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="overflow-hidden rounded-tlds-3 border border-border-secondary bg-surface-secondary">
      <div className="flex items-center justify-between gap-2 border-b border-border-secondary px-3 py-1.5">
        <Text variant="mono-paragraph-small" className="text-foreground-subtle">
          {label}
        </Text>
        <Button variant="secondary" size="sm" onClick={copy}>
          {copied ? <CheckmarkIcon /> : <CopyIcon />}
          {copied ? "Copied!" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-auto p-3 font-tl-mono text-[12px] leading-4">{value}</pre>
    </div>
  )
}

// Replaces the old "see the API call" panel. The point of the Jockey-MCP demo
// is that the destination IS the assistant you already use — so this teaches how
// to connect Jockey MCP and ask the same questions of your own library.
export function ConnectMcpPanel() {
  return (
    <Accordion
      type="single"
      collapsible
      onValueChange={(open) => {
        if (open) track("open_connect")
      }}
    >
      <AccordionItem value="connect">
        <AccordionTrigger>
          <span className="flex items-center gap-2">
            <Text variant="title-small-bold">Connect Jockey MCP yourself</Text>
            <Chip size="sm" variant="gray-outline" mono>
              no code
            </Chip>
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-3">
            <Text variant="paragraph-small" className="text-foreground-subtle">
              This whole demo runs on Jockey MCP. Point it at your own creative library and ask the
              same questions in the assistant you already use — no code, no pipeline.
            </Text>

            <CopyRow label="Claude Code" value={ADD_CMD} event="cli" />

            <div className="flex flex-col gap-1">
              <Text variant="mono-paragraph-small" className="text-foreground-subtle">
                Claude web / desktop
              </Text>
              <Text variant="paragraph-small">
                Settings › Connectors › add a custom connector with the URL{" "}
                <span className="font-tl-mono text-[12px]">{MCP_URL}</span>, then sign in (OAuth).
                Free tier available.
              </Text>
            </div>

            <CopyRow label="Any MCP client (config)" value={CLIENT_JSON} event="json" />

            <div className="flex flex-col gap-1.5">
              <Text variant="mono-paragraph-small" className="text-foreground-subtle">
                Then just ask — the prompts in this demo
              </Text>
              <div className="flex flex-col gap-1">
                {PROMPTS.map((p) => (
                  <Text key={p} variant="paragraph-small" className="text-foreground-body">
                    • {p}
                  </Text>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-tlds-3 border border-border-secondary bg-surface-analyze/40 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex flex-col gap-0.5">
                <Text variant="title-small-bold">Start with Jockey MCP</Text>
                <Text variant="paragraph-small" className="text-foreground-subtle">
                  Connect your library and talk to it. For production workflows or scale beyond ~500
                  hours, graduate to the Pegasus / Marengo API.
                </Text>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Link
                  href="https://docs.twelvelabs.io/agents/advanced/model-context-protocol?utm_source=demo&utm_medium=connect_panel&utm_campaign=agency-creative"
                  target="_blank"
                  rel="noreferrer"
                >
                  Read the docs →
                </Link>
                <Button asChild variant="primary" size="sm">
                  <a
                    href="https://playground.twelvelabs.io?utm_source=demo&utm_medium=connect_panel&utm_campaign=agency-creative"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => track("open_connect", { cta: "get_started" })}
                  >
                    Get started free →
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
