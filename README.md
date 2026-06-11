# Ontology-Aligned Slice-as-a-Service Onboarding for intelligent 5G/6G network Slicing Catalogs

> Repository: `Slice_as_service_onboarding_with_ontology_alignement`

Onboard **"Slice as a Service"** offers by bridging two catalogs with an ontology:

- **NST catalog** (technical): network slice templates — eMBB, URLLC, mMTC, V2X,
  Private Enterprise, AI-Native, ISAC, Digital Twin, Deterministic — each with
  SST/SD, S-NSSAI, Service/Slice profiles, RAN/CN/TN subnet profiles, GST mapping,
  admission rules, isolation, SLA tiers and lifecycle status.
- **CFS catalog** (client-facing): service offers described in business language.
- **Ontology** (TMF 633 / GST / 3GPP inspired): the semantic bridge that turns an
  unstructured CFS description into structured, validated, traceable objects and
  links them to compatible NSTs.

The system is **not** "just a RAG" or "just a catalog": it is
**RAG + AI agents + ontology + NST catalog + CFS catalog + human validation +
deterministic TTL generation**.

## Quickstart

```bash
# Install (system Python; base image has no python3-venv)
python3 -m pip install --break-system-packages -e ".[dev]"

# Run tests + lint
python3 -m pytest
python3 -m ruff check src tests

# CLI: onboard the built-in samples, or a free-text offer
python3 -m slice_onboarding.cli --samples
python3 -m slice_onboarding.cli --text "URLLC slice for factory automation with ultra-low latency and secure isolation." --title "URLLC for Robotics"

# Web app
python3 -m uvicorn slice_onboarding.api.app:app --host 127.0.0.1 --port 8000
# open http://127.0.0.1:8000/
```

> If you prefer a virtualenv, install `python3-venv` first
> (`sudo apt-get install -y python3.12-venv`), then `python3 -m venv .venv`.

## Pipeline

`Source classification → Offer segmentation → Evidence extraction → Verification
→ Repair → Ontology alignment → NST matching → Human review → Deterministic
TTL/RDF → SHACL validation → Catalog onboarding → Evaluation`

## Key design principles

- **Evidence grounding**: every extracted field carries a status
  (`Explicit` / `Inferred` / `NotSpecified`) and the source snippet that supports
  it. Quantitative KPIs (e.g. `5 ms`, `1 Gbps`) are only recorded when literally
  present — qualitative phrases stay qualitative.
- **Deterministic TTL**: the LLM never writes the final TTL. RDF is generated from
  validated objects via templates and gated by SHACL before onboarding.
- **Correct SST mapping**: V2X = SST 4, eMBB = 1, URLLC = 2, MIoT = 3 (3GPP TS
  23.501); contradictory SSTs are rejected at model-validation time.
- **Pluggable LLM / RAG**: the default extractor is rule-based and the RAG stores
  are in-memory, so everything runs with no external services. Real LLMs and
  Qdrant/Neo4j backends drop in behind the `Extractor`, `VectorStore` and
  `GraphStore` interfaces (`pip install -e ".[rag]"`).

See [`AGENTS.md`](AGENTS.md) for the module map and developer notes.

## License

MIT
