# CLAUDE.md — MiroFish Codebase Guide

MiroFish is a **multi-agent AI prediction engine** that simulates social media opinion dynamics on Twitter and Reddit. It uses knowledge graphs (Zep Cloud), OASIS social-simulation agents, and LLMs (via OpenAI SDK) to generate high-fidelity predictions from uploaded documents.

---

## Repository Layout

```
MiroFish/
├── backend/               # Python 3.11/3.12 Flask backend
│   ├── run.py             # Entry point — validates env, starts Flask on :5001
│   ├── pyproject.toml     # Python packaging & deps (canonical)
│   ├── requirements.txt   # Mirror of pyproject.toml deps
│   ├── app/
│   │   ├── __init__.py    # Flask app factory (create_app())
│   │   ├── config.py      # Config class reads env vars
│   │   ├── api/           # Flask blueprints: graph.py, simulation.py, report.py
│   │   ├── models/        # task.py (TaskManager), project.py (ProjectManager)
│   │   ├── services/      # 13 service modules (core logic — see below)
│   │   └── utils/         # llm_client.py, file_parser.py, retry.py, logger.py
│   ├── scripts/           # Ad-hoc/test scripts
│   └── uploads/           # Runtime data (gitignored): simulations/, reports/, projects/
├── frontend/              # Vue 3 SPA built with Vite
│   ├── src/
│   │   ├── main.js        # Vue app entry point
│   │   ├── App.vue        # Root component
│   │   ├── api/           # Axios clients: graph.js, simulation.js, report.js
│   │   ├── router/        # Vue Router (6 routes)
│   │   ├── store/         # pendingUpload.js (lightweight upload state)
│   │   ├── views/         # Page-level components (MainView, SimulationView, etc.)
│   │   └── components/    # Reusable step components + GraphPanel (D3)
│   └── vite.config.js     # Dev server :3000, proxies /api → :5001
├── .env.example           # Required environment variables template
├── Dockerfile             # Multi-stage: Python 3.11 + Node 18 + uv
├── docker-compose.yml     # Single-service orchestration
├── package.json           # Root npm workspace (backend + frontend)
└── .github/workflows/     # CI: Docker build → GHCR on tags
```

---

## Core Services (backend/app/services/)

| File | Responsibility |
|---|---|
| `graph_builder.py` | Builds Zep Cloud knowledge graphs from uploaded documents |
| `ontology_generator.py` | LLM-driven entity type & relationship generation |
| `zep_entity_reader.py` | Reads/filters entities from Zep graphs |
| `zep_tools.py` | Graph-search tools: InsightForge, PanoramaSearch (used by agents) |
| `zep_graph_memory_updater.py` | Updates graphs after simulation completes |
| `simulation_config_generator.py` | LLM generates simulation config from graph context |
| `oasis_profile_generator.py` | Generates realistic agent personas with memories |
| `simulation_manager.py` | Orchestrates simulation lifecycle & state |
| `simulation_runner.py` | Runs OASIS in background subprocess; emits JSONL logs |
| `simulation_ipc.py` | Named-pipe IPC for simulation control |
| `report_agent.py` | ReACT-pattern agent: reads logs → structured report |
| `text_processor.py` | Text chunking for graph ingestion |

---

## API Endpoints

### Graph (`/api/graph`)
| Method | Path | Description |
|---|---|---|
| GET | `/api/graph/project/<project_id>` | Get project details |
| POST | `/api/graph/upload` | Upload file(s), trigger ontology generation |
| POST | `/api/graph/build/<project_id>` | Async graph build |
| GET | `/api/graph/build/<project_id>/status` | Build progress |

### Simulation (`/api/simulation`)
| Method | Path | Description |
|---|---|---|
| GET | `/api/simulation/entities/<graph_id>` | Extract entities from graph |
| POST | `/api/simulation/create` | Create a new simulation |
| POST | `/api/simulation/prepare/<simulation_id>` | Generate agent profiles |
| POST | `/api/simulation/start/<simulation_id>` | Start OASIS run |
| GET | `/api/simulation/status/<simulation_id>` | Status + live JSONL logs |

### Report (`/api/report`)
| Method | Path | Description |
|---|---|---|
| POST | `/api/report/generate` | Async report generation |
| GET | `/api/report/generate/status` | Report task progress |
| GET | `/api/report/<simulation_id>` | Retrieve final report |
| POST | `/api/report/interact` | Chat with report or agents |

### Health
| Method | Path | Description |
|---|---|---|
| GET | `/health` | Service health check |

---

## Development Workflow

### Prerequisites
- Python 3.11 or 3.12
- Node.js 18+
- `uv` package manager (`pip install uv`)
- A Zep Cloud account and API key
- An OpenAI-compatible LLM API key

### Setup
```bash
# Clone and install all dependencies
npm run setup:all
# Equivalent to: uv sync (backend) + npm install (frontend)
```

### Running locally
```bash
# Start both services concurrently
npm run dev

# Or start separately
npm run backend   # Flask on http://localhost:5001
npm run frontend  # Vite on http://localhost:3000
```

### Environment variables
Copy `.env.example` to `.env` and fill in:
```
LLM_API_KEY=<your key>
LLM_BASE_URL=<provider base URL>
LLM_MODEL_NAME=<e.g. qwen-plus>
ZEP_API_KEY=<your Zep Cloud key>

# Optional: separate "boost" LLM for heavier tasks
BOOST_LLM_API_KEY=
BOOST_LLM_BASE_URL=
BOOST_LLM_MODEL_NAME=
```
The defaults in `app/config.py` are configured for Alibaba Qwen Plus via Dashscope.

### Docker
```bash
# Build and run
docker-compose up --build

# The compose file mounts ./backend/uploads for persistence
```

### Production build
```bash
npm run build   # Vite builds frontend to frontend/dist/
```

---

## Testing

```bash
# Backend (pytest)
cd backend
uv run pytest

# Manually test a profile format script
uv run python scripts/test_profile_format.py
```

Tests live in `backend/scripts/`. The project uses `pytest` and `pytest-asyncio` (declared as dev deps in `pyproject.toml`). Test coverage is minimal — expand before adding new services.

---

## Key Conventions

### Backend (Python)
- **App factory**: always create the Flask app via `create_app()` in `app/__init__.py`. Never instantiate `Flask` directly in service code.
- **Config access**: read all env vars through `Config` class (`app/config.py`). Do not call `os.environ` directly in services.
- **Singletons**: `TaskManager` and `ProjectManager` are module-level singletons. Use their `.instance` or import pattern — do not create new instances.
- **Async work**: long-running jobs (graph building, simulation, report) are dispatched as background threads. Use `TaskManager` to register and track them.
- **LLM calls**: always use `llm_client.py` (`LLMClient`) wrapper — it handles retries and provider-agnostic config. Never call `openai` directly.
- **Logging**: import from `app/utils/logger.py`. Do not use `print()` in service code.
- **Retries**: use `app/utils/retry.py` decorators for external API calls (Zep, LLM).
- **File storage**: runtime state goes under `backend/uploads/` (already gitignored). Keep subpaths consistent: `simulations/`, `reports/`, `projects/`.

### Frontend (Vue 3)
- **API calls**: always go through the typed clients in `src/api/` (not raw `axios`). The shared instance in `src/api/index.js` sets a 5-minute timeout.
- **Routing**: routes are defined in `src/router/index.js`. Add new pages there before creating view components.
- **Workflow state**: the 5-step workflow (Graph → Env → Simulation → Report → Interact) maps to the `Step*.vue` components. Keep step concerns isolated.
- **Graph visualization**: D3 rendering is encapsulated in `GraphPanel.vue`. Avoid adding D3 code to other components.

### General
- **Python version**: 3.11 or 3.12 strictly (OASIS and some deps are sensitive to version).
- **Dependency management**: edit `pyproject.toml` as canonical source; regenerate `requirements.txt` via `uv pip compile pyproject.toml -o requirements.txt`.
- **No database**: all state is file-system JSON/JSONL or in-memory. Do not add a database dependency without discussion.
- **AGPL-3.0**: all contributions must be compatible with this license.

---

## Architecture Overview

```
User Browser (Vue 3 / Vite)
        │  REST + SSE
        ▼
Flask Backend (:5001)
  ├── Blueprints (graph / simulation / report)
  ├── Services
  │     ├── GraphBuilderService ──────► Zep Cloud (knowledge graph)
  │     ├── OasisProfileGenerator ────► LLM (OpenAI-compat)
  │     ├── SimulationRunner ─────────► OASIS subprocess (Twitter + Reddit)
  │     └── ReportAgent (ReACT) ──────► Zep tools + LLM
  └── TaskManager (in-memory async tracking)
```

**Data flow**:
1. User uploads document(s) → chunked → Zep graph built
2. LLM generates ontology + simulation config from graph
3. OASIS multi-agent simulation runs in subprocess; logs streamed as JSONL
4. ReportAgent reads logs + graph → structured markdown report
5. User can chat with report or individual agents via `/api/report/interact`

---

## CI/CD

- **Trigger**: push of a version tag (e.g. `v1.0.0`) or manual `workflow_dispatch`
- **Pipeline**: Docker multi-stage build → push to `ghcr.io/666ghj/mirofish`
- **Tags applied**: `latest`, semver tag, short SHA
- No automated tests run in CI currently — add `uv run pytest` as a step when coverage improves.
