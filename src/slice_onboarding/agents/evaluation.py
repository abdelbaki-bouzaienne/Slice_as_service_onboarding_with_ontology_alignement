"""Evaluation agent: coverage, grounding and mapping metrics."""

from __future__ import annotations

from dataclasses import dataclass

from slice_onboarding.catalog.cfs_catalog import SourceDocument
from slice_onboarding.models.cfs import CFSOffer
from slice_onboarding.models.common import ValueStatus


@dataclass
class EvaluationMetrics:
    total_fields: int
    explicit_fields: int
    inferred_fields: int
    not_specified_fields: int
    grounded_ratio: float  # explicit fields whose evidence is in source / explicit fields
    hallucination_count: int  # explicit fields with evidence absent from source
    candidate_nst_count: int


class EvaluationAgent:
    def run(self, offer: CFSOffer, source: SourceDocument) -> EvaluationMetrics:
        fields = [f for f in offer.all_fields() if f.name != "offer_name"]
        explicit = [f for f in fields if f.status == ValueStatus.EXPLICIT]
        inferred = [f for f in fields if f.status == ValueStatus.INFERRED]
        not_spec = [f for f in fields if f.status == ValueStatus.NOT_SPECIFIED]

        haystack = source.text.lower()
        grounded = 0
        hallucinated = 0
        for f in explicit:
            if f.evidence and all(ev.snippet.lower() in haystack for ev in f.evidence):
                grounded += 1
            else:
                hallucinated += 1

        grounded_ratio = grounded / len(explicit) if explicit else 1.0
        return EvaluationMetrics(
            total_fields=len(fields),
            explicit_fields=len(explicit),
            inferred_fields=len(inferred),
            not_specified_fields=len(not_spec),
            grounded_ratio=round(grounded_ratio, 3),
            hallucination_count=hallucinated,
            candidate_nst_count=len(offer.candidate_nst),
        )
