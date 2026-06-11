"""FastAPI app driving CFS onboarding end-to-end with a small web UI."""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel

from slice_onboarding.catalog.cfs_catalog import SAMPLE_SOURCES, SourceDocument
from slice_onboarding.pipeline import OnboardingPipeline

TEMPLATES_DIR = Path(__file__).parent / "templates"

app = FastAPI(
    title="Ontology-Aligned Slice-as-a-Service Onboarding for intelligent 5G/6G network Slicing Catalogs",
    version="0.1.0",
)
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))

# A single long-lived pipeline (NST catalog + RAG index built once).
pipeline = OnboardingPipeline()


class OnboardRequest(BaseModel):
    title: str = "Untitled offer"
    text: str
    origin: str = "api"


def _serialize_result(seg_result) -> dict:
    results = []
    for r in seg_result.results:
        results.append(
            {
                "cfs_id": r.offer.cfs_id,
                "offer_name": r.offer.name.value,
                "target_vertical": _field(r.offer.target_vertical),
                "slice_type": _field(r.offer.slice_type),
                "isolation": _field(r.offer.isolation),
                "characteristics": [_field(c) for c in r.offer.service_characteristics],
                "slos": [
                    {
                        "kind": s.kind.value,
                        "value": s.field.value,
                        "quantitative_value": s.field.quantitative_value,
                        "unit": s.field.unit,
                        "status": s.field.status.value,
                        "is_quantitative": s.is_quantitative,
                    }
                    for s in r.offer.slos
                ],
                "candidate_nst": [
                    {"nst_id": m.nst_id, "score": m.score, "rationale": m.rationale}
                    for m in r.offer.candidate_nst
                ],
                "verification_ok": r.verification.ok,
                "verification_issues": [
                    {"field": i.field_name, "problem": i.problem} for i in r.verification.issues
                ],
                "review_warnings": r.review_sheet.warnings,
                "shacl_conforms": r.shacl.conforms,
                "onboarded": r.onboarded,
                "metrics": {
                    "total_fields": r.metrics.total_fields,
                    "explicit": r.metrics.explicit_fields,
                    "inferred": r.metrics.inferred_fields,
                    "not_specified": r.metrics.not_specified_fields,
                    "grounded_ratio": r.metrics.grounded_ratio,
                    "hallucination_count": r.metrics.hallucination_count,
                },
                "ttl": r.ttl,
            }
        )
    return {
        "source_id": seg_result.source_id,
        "source_class": {
            "category": seg_result.source_class.category,
            "confidence": seg_result.source_class.confidence,
            "rationale": seg_result.source_class.rationale,
        },
        "results": results,
    }


def _field(f) -> dict | None:
    if f is None:
        return None
    return {
        "value": f.value,
        "status": f.status.value,
        "inference_strength": f.inference_strength.value if f.inference_strength else None,
        "evidence": [ev.snippet for ev in f.evidence],
    }


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "nst_count": len(pipeline.nst_catalog), "cfs_count": len(pipeline.cfs_catalog)}


@app.get("/api/nst")
def list_nst() -> JSONResponse:
    data = [
        {
            "nst_id": n.nst_id,
            "name": n.name,
            "family": n.family,
            "slice_type": n.slice_type.value,
            "sst": n.sst,
            "s_nssai": n.s_nssai,
            "status": n.status.value,
            "isolation": n.slice_profile.isolation_level.value,
            "verticals": [v.value for v in n.target_verticals],
        }
        for n in pipeline.nst_catalog.all()
    ]
    return JSONResponse(data)


@app.get("/api/samples")
def list_samples() -> JSONResponse:
    return JSONResponse(
        [{"source_id": s.source_id, "title": s.title, "text": s.text} for s in SAMPLE_SOURCES]
    )


@app.post("/api/onboard")
def onboard(req: OnboardRequest) -> JSONResponse:
    source = SourceDocument(
        source_id="SRC-API", title=req.title, text=req.text, origin=req.origin
    )
    result = pipeline.onboard_source(source)
    return JSONResponse(_serialize_result(result))


@app.get("/api/catalog/cfs")
def cfs_catalog() -> JSONResponse:
    return JSONResponse(
        [
            {"cfs_id": o.cfs_id, "name": o.name.value, "validation_status": o.validation_status,
             "candidate_nst": [m.nst_id for m in o.candidate_nst]}
            for o in pipeline.cfs_catalog.all()
        ]
    )


@app.get("/", response_class=HTMLResponse)
def index(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(request, "index.html", {"samples": SAMPLE_SOURCES})


# Convenience form endpoint (non-JS fallback).
@app.post("/onboard", response_class=HTMLResponse)
def onboard_form(request: Request, title: str = Form(...), text: str = Form(...)) -> HTMLResponse:
    source = SourceDocument(source_id="SRC-FORM", title=title, text=text, origin="form")
    result = pipeline.onboard_source(source)
    return templates.TemplateResponse(
        request, "result.html", {"data": _serialize_result(result)}
    )
