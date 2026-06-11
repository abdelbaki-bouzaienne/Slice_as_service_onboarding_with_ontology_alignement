# Ontology-Aligned Slice-as-a-Service Onboarding for intelligent 5G/6G network Slicing Catalogs

> Repository: `Slice_as_service_onboarding_with_ontology_alignement`

A methodology + reference implementation for onboarding **"Slice as a Service"**
offers by aligning a client-facing **CFS** catalog to a technical **NST** catalog
through an **ontology**, driven by an evidence-grounded **agent pipeline** with a
**hybrid RAG** layer and **deterministic** TTL/RDF generation.

## What it does

Given an unstructured client offer description, the pipeline:

1. classifies the source, 2. segments multiple offers, 3. extracts CFS fields
with evidence + provenance status (`Explicit` / `Inferred` / `NotSpecified`),
4. verifies and 5. repairs unsupported values (no hallucinated KPIs),
6. aligns fields to ontology classes, 7. matches compatible NSTs (vector + graph
RAG), 8. builds a human-review sheet, 9. generates TTL **deterministically**,
10. validates with SHACL, 11. onboards into the CFS catalog (gated on SHACL),
12. evaluates grounding/coverage metrics.

## Architecture (where things live)

- `src/slice_onboarding/models/` — pydantic models + controlled vocabularies
  (`common.py` holds the SST mapping; V2X = SST 4, eMBB = 1, URLLC = 2, MIoT = 3).
- `src/slice_onboarding/catalog/` — NST catalog (`nst_catalog.py`, 10 reference
  templates) and CFS catalog (`cfs_catalog.py`, sample sources).
- `src/slice_onboarding/ontology/` — `ontology.ttl` (TBox, 5 layers), `shapes.ttl`
  (SHACL), `ttl_generator.py` (deterministic RDF), `shacl_validator.py`.
- `src/slice_onboarding/extraction/` — `rule_based.py` deterministic extractor +
  `rules.py` mapping rules (ontology Layer 4).
- `src/slice_onboarding/agents/` — the agent pipeline steps.
- `src/slice_onboarding/rag/` — in-memory vector + graph stores and hybrid retriever.
- `src/slice_onboarding/api/` — FastAPI app + web UI; `pipeline.py` orchestrates.
- `tests/` — unit + integration + API tests.

## Standard commands

Console scripts install to `~/.local/bin` (may not be on `PATH`); prefer the
`python3 -m` forms below.

- Tests: `python3 -m pytest`
- Lint: `python3 -m ruff check src tests`
- CLI: `python3 -m slice_onboarding.cli --samples` (or `--text "..." --title "..."`)
- Dev server: `python3 -m uvicorn slice_onboarding.api.app:app --host 127.0.0.1 --port 8000`
  then open `/` (web UI) or POST `/api/onboard`.

## Design rules to preserve

- The LLM must **never** write the final TTL — TTL is generated deterministically
  from validated objects, then SHACL-validated. The default extractor is
  rule-based (no external LLM needed); swap in an LLM behind
  `extraction/base.py::Extractor` without changing the rest.
- Never invent quantitative KPIs: a value is `quantitative_value` only when a
  number+unit is literally present in the source; otherwise the SLO stays
  qualitative.

## Cursor Cloud specific instructions

- Python only; **no Docker/Qdrant/Neo4j needed**. The RAG layer uses in-memory
  vector/graph stores by default, so the full pipeline, tests and app run with no
  external services. (Optional Qdrant/Neo4j backends live behind the
  `pip install -e ".[rag]"` extra and the store protocols in `rag/`.)
- Dependencies are installed into the **system** Python via
  `pip install --break-system-packages` (the base image lacks `python3-venv`, so
  no virtualenv is used). Just run `python3 -m pytest` / `python3 -m uvicorn ...`
  directly — do **not** look for a `.venv` to activate.
- The server binds `127.0.0.1:8000`. `GET /health` returns NST/CFS counts; the
  home page `/` is a self-contained UI (no build step, vanilla JS/CSS).
