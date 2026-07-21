import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// Fully static demo: the conversation replays pre-captured Jockey MCP runs
// bundled from src/data/runs/, so there is no server/API to run locally.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
