[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT) [![NVIDIA NIM](https://img.shields.io/badge/NVIDIA-NIM-76B900?logo=nvidia&logoColor=white)](https://build.nvidia.com) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/HayreBuilds/prometheus/pulls)

# PROMETHEUS — Autonomous AI Civilization Intelligence Engine

> The intelligence layer humanity should have built when the internet was invented.

PROMETHEUS ingests all of human knowledge, discovers hidden cross-domain connections that no human could find, autonomously generates hypotheses, and delivers actionable intelligence to scientists, governments, and corporations.

## The Vision

4 million scientific papers are published per year. No human reads across all domains simultaneously. The breakthrough that solves cancer might already exist in a 2019 materials science paper that no oncologist has read. PROMETHEUS finds these connections — automatically, continuously, at scale.

## Architecture — 7 Parallel Layers

```
Layer 1: Ingestion    → nemoretriever + OCR + ASR + deplot
Layer 2: Understanding → llama-vision + paligemma + cosmos-reason2
Layer 3: Memory       → nv-embedqa + nv-embedcode + bge-m3 + rerank  
Layer 4: Reasoning    → nemotron-ultra (1M ctx) + deepseek + mistral-large
Layer 5: Simulation   → esmfold + genmol + molmim + fourcastnet + cosmos3-nano
Layer 6: Delivery     → magpie-tts + riva-translate + studio-voice
Layer 7: Safety       → gliner-pii + nemoguard + nemojail
```

## Features

- **Mass Literature Ingestion** — Parse and index thousands of papers automatically
- **Cross-Domain Connection Discovery** — Find links between biology, physics, chemistry, economics
- **Autonomous Hypothesis Generation** — AI proposes novel research directions
- **Virtual Experiment Simulation** — ESMFold + GenMol + FourCastNet run experiments virtually
- **Multilingual Knowledge Base** — 100+ languages via BGE-M3 embeddings
- **Intelligence Briefings** — Spoken, translated, broadcast-ready reports
- **Subscriber Alerts** — Notify when new findings are relevant to your research area

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite + in-memory vector store
- **Queue**: Bull (Redis-backed job queue for async paper processing)
- **AI**: 40 NVIDIA NIM endpoints

## Quick Start

```bash
git clone https://github.com/HayreBuilds/prometheus.git
cd prometheus
cp .env.example .env

cd backend && npm install
cd ../frontend && npm install

cd backend && npm run dev
cd ../frontend && npm run dev
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/ingest/paper` | Ingest a scientific paper |
| POST | `/api/ingest/batch` | Batch ingest papers |
| POST | `/api/query/synthesize` | Cross-domain knowledge synthesis |
| POST | `/api/hypotheses/generate` | Generate novel hypotheses |
| POST | `/api/simulate/experiment` | Run virtual experiment |
| GET | `/api/knowledge/graph` | Get knowledge graph data |
| POST | `/api/alerts/subscribe` | Subscribe to domain alerts |
| GET | `/api/briefing/:id` | Get intelligence briefing |

## NVIDIA Endpoints Used (40 of 77)

Layer 1 (Ingestion): `nemoretriever-parse`, `nemotron-page-elements-v3`, `nemotron-graphic-elements-v1`, `nemotron-table-structure-v1`, `nemotron-ocr-v1`, `paddleocr`, `google/deplot`, `parakeet-ctc-1.1b-asr`, `canary-1b-asr`

Layer 2 (Understanding): `llama-3.2-90b-vision-instruct`, `paligemma`, `cosmos-reason2-8b`, `phi-4-multimodal-instruct`, `llama-3.1-nemotron-nano-vl-8b-v1`

Layer 3 (Memory): `nv-embedqa-e5-v5`, `nv-embedcode-7b-v1`, `bge-m3`, `llama-nemotron-embed-vl-1b-v2`, `llama-nemotron-embed-1b-v2`, `rerank-qa-mistral-4b`, `nemotron-rerank-1b-v2`

Layer 4 (Reasoning): `nemotron-3-ultra-550b-a55b`, `llama-3.3-nemotron-super-49b-v1`, `nemotron-3-nano-omni-30b-a3b-reasoning`, `deepseek-v4-flash`, `mistral-large-3-675b-instruct-2512`

Layer 5 (Simulation): `esmfold`, `esm2-650m`, `genmol`, `molmim`, `rfdiffusion`, `Boltz-2`, `msa-search`, `fourcastnet`, `cosmos-transfer2.5-2b`, `cosmos3-nano`

Layer 6 (Delivery): `magpie-tts-zeroshot`, `riva-translate-4b-instruct-v1.1`, `Studio Voice`, `Background Noise Removal`

Layer 7 (Safety): `gliner-pii`, `nemotron-3.5-content-safety`, `llama-3.1-nemoguard-8b-topic-control`, `nemojail-jailbreak-detect`

## License

MIT
