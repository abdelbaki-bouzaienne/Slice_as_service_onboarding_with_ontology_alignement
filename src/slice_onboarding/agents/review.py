"""Human review agent: build a clear review sheet for the expert."""

from __future__ import annotations

from dataclasses import dataclass, field

from slice_onboarding.models.cfs import CFSOffer
from slice_onboarding.models.common import ValueStatus


@dataclass
class ReviewSheet:
    cfs_id: str
    offer_name: str
    fields: list[dict] = field(default_factory=list)
    candidate_nst: list[dict] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


class HumanReviewAgent:
    def run(self, offer: CFSOffer) -> ReviewSheet:
        sheet = ReviewSheet(cfs_id=offer.cfs_id, offer_name=offer.name.value or offer.cfs_id)
        for f in offer.all_fields():
            if f.name == "offer_name":
                continue
            sheet.fields.append(
                {
                    "field": f.name,
                    "value": f.value,
                    "quantitative_value": f.quantitative_value,
                    "unit": f.unit,
                    "status": f.status.value,
                    "inference_strength": f.inference_strength.value if f.inference_strength else None,
                    "evidence": [ev.snippet for ev in f.evidence],
                }
            )
            if f.status == ValueStatus.INFERRED:
                sheet.warnings.append(f"{f.name} is INFERRED ({f.value}); confirm before activation.")
            if f.status == ValueStatus.EXPLICIT and f.quantitative_value is None and (
                f.name in {"LatencySLO", "ThroughputSLO"}
            ):
                sheet.warnings.append(
                    f"{f.name} is qualitative (no number in source); keep as qualitative SLO."
                )
        for m in offer.candidate_nst:
            sheet.candidate_nst.append(
                {"nst_id": m.nst_id, "score": m.score, "rationale": m.rationale}
            )
        return sheet
