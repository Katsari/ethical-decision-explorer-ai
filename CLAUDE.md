# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server at localhost:3000
npm run build     # Production build
npm run generate  # Static site generation
npm run preview   # Preview production build
```

No test framework is configured.

## Environment

No server or environment variables required. Users provide their own Gemini API key via a modal in the browser. The key is stored in memory only (cleared on tab close) via `composables/useApiKey.ts`. The Gemini API is called directly from the browser.

## Architecture

Nuxt 3 SPA that generates ethical decision trees from user questions using Google Gemini. The UI renders trees as interactive node graphs via Vue Flow.

**Data flow:** User question → `utils/gemini.ts` (prompt + Gemini API call + response validation) → parsed `GeminiResponse` → `app.vue` (tree layout positioning) → `FlowCanvas` (Vue Flow rendering)

### Key modules

- **`utils/gemini.ts`** — Contains the full Gemini prompt, response validation logic, and API call. The prompt enforces a strict JSON schema for decision trees combining MEC (Maximize Expected Choice-Worthiness) and Moral Parliament analysis. Validation checks framework credences sum to 100%, choice-worthiness ranges, and recalculates expected scores.
- **`types/index.ts`** — Core domain types: `DecisionNode`, `Choice`, `FrameworkWeights`, `FrameworkCredences`, `MoralParliamentResult`, `GeminiResponse`.
- **`data/ethicalScenarios.ts`** — Hardcoded initial scenario (self-driving car dilemma) shown on load.
- **`composables/useApiKey.ts`** — Session-only API key storage (reactive, shared across components).
- **`composables/useEthicalScores.ts`** — Color mapping and formatting for the five ethical frameworks.
- **`app.vue`** — Root component handling tree generation, BFS-style layout positioning, and node selection state.

### Components

- `FlowCanvas.client.vue` — Client-only Vue Flow wrapper (graph rendering)
- `DecisionNode.vue` — Custom Vue Flow node displaying ethical analysis data
- `SidePanel.vue` — Detail panel for selected nodes
- `QuestionInterface.vue` — Input form for ethical questions
- `ApiKeyForm.vue` — API key configuration

### Ethical frameworks

Five frameworks are used throughout: utilitarianism, deontology, virtueEthics, contractualism, careEthics. These keys are consistent across types, prompt, validation, and UI. The Gemini model is `gemini-3-flash-preview`.
