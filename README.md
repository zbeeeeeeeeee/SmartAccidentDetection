<p align="center">
  <em>中文文档：<a href="./README_CN.md">README_CN.md</a></em>
</p>

---

# SmartTrans — Traffic Accident Image Analysis

An intelligent system that analyzes traffic accident photos and provides liability assessments. Upload an image, and the system will:

1. **Visual Analysis** — Qwen-VL analyzes the scene: vehicles involved, collision points, road conditions, traffic signals, and damage.
2. **Legal Retrieval** — Relevant traffic laws are retrieved from a LanceDB vector store using semantic search.
3. **Liability Assessment** — DeepSeek combines the visual analysis with the retrieved laws to produce a structured liability judgment.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vue 3, TypeScript, Vite |
| Backend | Express 5, TypeScript, tsx |
| AI / LLM | Qwen-VL (vision), DeepSeek (reasoning), Qwen3-Embedding-8B (embeddings) |
| Vector DB | LanceDB (embedded, on-disk) |
| LLM Framework | LangChain (`@langchain/openai`, `@langchain/community`) |
| Validation | Zod |
| Package Manager | pnpm (monorepo) |

## Project Structure

```
SmartTrans_nodejs_demo/
├── client/                 # Vue 3 frontend
│   └── src/
│       ├── i18n/           # Internationalization (zh-CN, zh-TW, en)
│       ├── App.vue         # Root component
│       └── useAnalysis.ts  # Analysis flow composable
├── server/                 # Express 5 backend
│   ├── agents/             # LLM agents (vision + responsibility)
│   ├── api/                # Route handlers
│   ├── rag/                # LanceDB vector store + document loader
│   ├── models/             # Zod schemas
│   └── index.ts            # Entry point
├── data/
│   ├── traffic_laws/       # Source .txt law documents
│   └── lancedb/            # LanceDB persistent storage (gitignored)
└── .env                    # API keys and config (gitignored)
```

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **pnpm** ≥ 8

### Installation

```bash
pnpm install
```

### Configuration

Create a `.env` file at the project root:

```env
# Qwen Vision Model (Aliyun DashScope)
QWEN_API_KEY=sk-your-key-here
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
QWEN_VISION_MODEL=qwen-vl-plus

# DeepSeek
DEEPSEEK_API_KEY=sk-your-key-here
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-chat

# Embedding Model (Aliyun DashScope)
EMBEDDING_API_KEY=sk-your-key-here
EMBEDDING_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
EMBEDDING_MODEL=text-embedding-v2

# LanceDB
LANCEDB_URI=./data/lancedb

# Server
PORT=8000
```

> **Note:** All three models default to Aliyun DashScope as the API gateway, but can be pointed to any OpenAI-compatible endpoint.

### Development

```bash
pnpm dev              # Start server (:8000) + client (:5173) in parallel
pnpm dev:server       # Server only with hot-reload
pnpm dev:client       # Client only with HMR
```

Open **http://localhost:5173** in your browser.

### Production

```bash
pnpm build            # Build client (vue-tsc + vite build → client/dist/)
pnpm start            # Start production server (:8000, serves API + static files)
```

## Data Flow

```
┌──────────┐     POST /api/vision/analyze      ┌──────────┐
│  Upload  │ ─────────────────────────────────→ │  Qwen-VL  │
│  Image   │     (multipart form-data)          │  Vision   │
└──────────┘                                    └────┬─────┘
                                                    │ scene analysis JSON
                                                    ▼
┌──────────────┐   POST /api/liability/assess  ┌──────────┐
│  Frontend    │ ←───────────────────────────── │  DeepSeek │
│  renders     │     structured JSON result     │  Reasoning │
└──────────────┘                                └────┬─────┘
                                                     ▲
                                                     │ relevant laws
                                               ┌─────┴─────┐
                                               │  LanceDB   │
                                               │  Vector DB │
                                               └───────────┘
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/vision/analyze` | Upload an image (multipart), returns scene analysis JSON |
| `POST` | `/api/liability/assess` | Accepts vision result + locale, returns liability assessment JSON |

## i18n

The frontend supports three locales: **zh-CN**, **zh-TW**, **en**. Locale-aware prompts are sent to the backend to generate results in the selected language.

## Configuration Reference

See [server/config.ts](server/config.ts) for all environment variables and their defaults.

## License

MIT
