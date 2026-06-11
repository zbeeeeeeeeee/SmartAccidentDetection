# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Smart交通事故分析 — a traffic accident image analysis system. User uploads a photo; the system: (1) calls Qwen-VL for visual analysis, (2) retrieves relevant traffic laws from a LanceDB vector store, (3) calls DeepSeek for liability assessment. Vue 3 frontend, Express 5 backend, pnpm monorepo.

## Commands

```bash
pnpm dev              # Run server + client in parallel
pnpm dev:server       # Server only (tsx watch, auto-reload on :8000)
pnpm dev:client       # Client only (Vite dev server on :5173)
pnpm build            # Production build of client (vue-tsc + vite build → client/dist/)
pnpm start            # Production: NODE_ENV=production tsx server/index.ts (serves API + static files on :8000)
```

There is no test suite, linter, or formatter configured.

## Architecture

**Data flow:** Upload image → `POST /api/vision/analyze` (multipart) → Qwen-VL → `POST /api/liability/assess` (JSON) → LanceDB retrieval → DeepSeek → structured JSON response.

**Backend (`server/`):**
- `index.ts` → `app.ts` → inits LanceDB on first run (checks if `data/lancedb/` exists), then starts Express.
- `config.ts` — loads `.env` from the project root (path: `../.env` relative to server). All three API keys (Qwen, DeepSeek, Embedding) point to `api.siliconflow.cn/v1` by default.
- `agents/vision_agent.ts` — calls Qwen-VL via `@langchain/openai` `ChatOpenAI` with a multimodal `HumanMessage` (text + base64 image). Prompt includes analysis reasoning + structured JSON output.
- `agents/responsibility_agent.ts` — calls DeepSeek via `@langchain/openai` `ChatOpenAI`. Builds a prompt from vision results + retrieved law documents. DeepSeek-specific `reasoning: { effort: "low" }` parameter.
- `rag/vector_store.ts` — LanceDB via `@langchain/community`. Embedding model: `Qwen3-Embedding-8B` via OpenAI-compatible API. Table name: `traffic_laws`. `createVectorStore()` for initial ingest, `loadVectorStore()` for retrieval.
- `rag/loader.ts` — loads `.txt` files from `data/traffic_laws/`, splits with `RecursiveCharacterTextSplitter` (chunkSize=500, overlap=50, Chinese-aware separators).
- `api/vision_api.ts` and `api/liability_api.ts` — plain JSON request/response (NOT streaming SSE, despite the plan document and `sse.ts` utility suggesting otherwise). If SSE streaming is added later, `server/sse.ts` has the `formatSSE()` helper ready.
- `models/schemas.ts` — Zod schemas with `.default()` on every field (safe to parse partial LLM output). TS types inferred via `z.infer`.
- `utils.ts` — `parseJsonFromText()` with 3-attempt fallback: strip markdown fences → extract `{…}` → fix trailing commas, single quotes, unquoted keys.

**Frontend (`client/`):**
- `App.vue` switches between `UploadStage` and `AnalysisStage` based on `useAnalysis().stage`.
- `useAnalysis.ts` composable orchestrates the two-step analysis flow via `apiPost()` (in `useSSE.ts`, which is misnamed — it's a plain fetch wrapper, not SSE).
- `useSSE.ts` exports `apiPost<T>(url, body)` — a thin fetch wrapper that JSON-serializes the body and parses the response.
- CORS in `server/app.ts` is hard-coded to `http://localhost:5173`. If the Vite port changes, both `vite.config.ts` proxy target and the CORS origin must be updated.
- i18n in `src/i18n/` supports zh-CN, zh-TW, en with locale-aware prompts sent to the backend via a `locale` field.

**Key design decisions:**
- LanceDB is embedded (no server process) — data persists to disk at `LANCEDB_URI` (default `./data/lancedb` from the server's CWD). Vector store init is idempotent via directory existence check.
- `@langchain/community` is deprecated but functional. If LanceDB moves to `@langchain/lancedb`, only import paths need updating.
- Multer uses memoryStorage — large uploads (>10MB) risk OOM. The Express JSON body limit is 10MB.
- All Zod schemas use `.default()` so `parseJsonFromText()`'s output is always safe to spread into the typed result, even when the LLM omits fields.
- SPA fallback in production uses `/{*path}` (Express 5 syntax), serving `client/dist/index.html` for any non-API route.

## Environment Variables

All in `.env` at the project root. Three models share one API gateway (`api.siliconflow.cn/v1`) and one API key. See `server/config.ts` for defaults and variable names.
