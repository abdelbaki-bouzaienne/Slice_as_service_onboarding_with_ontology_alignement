"""CFS (Customer Facing Service) / ServiceOffer data model.

A CFS describes the *client-facing* offer. Every value extracted from a source
carries an evidence-grounded :class:`ExtractedField` (value + provenance status
+ supporting evidence) so nothing is invented.
"""

from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field

from slice_onboarding.models.common import (
    DeploymentModel,
    InferenceStrength,
    ValueStatus,
)


class Evidence(BaseModel):
    """Source text snippet that supports an extracted field."""

    source_id: str
    snippet: str
    char_start: int | None = None
    char_end: int | None = None


class ExtractedField(BaseModel):
    """A single evidence-grounded extracted value.

    ``status`` records whether the value is Explicit (verbatim in source),
    Inferred (deduced) or NotSpecified (absent). ``quantitative_value`` stays
    ``None`` unless the source gives a real number/unit -- we never invent KPIs.
    """

    name: str
    value: str | None = None
    quantitative_value: float | None = None
    unit: str | None = None
    status: ValueStatus = ValueStatus.NOT_SPECIFIED
    inference_strength: InferenceStrength | None = None
    evidence: list[Evidence] = Field(default_factory=list)


class SLOKind(str, Enum):
    LATENCY = "LatencySLO"
    THROUGHPUT = "ThroughputSLO"
    AVAILABILITY = "AvailabilitySLO"
    RELIABILITY = "ReliabilitySLO"
    JITTER = "JitterSLO"
    UE_DENSITY = "UEDensitySLO"


class ServiceLevelObjective(BaseModel):
    """An SLO is qualitative unless ``field.quantitative_value`` is present."""

    kind: SLOKind
    field: ExtractedField

    @property
    def is_quantitative(self) -> bool:
        return self.field.quantitative_value is not None


class NSTMatch(BaseModel):
    nst_id: str
    score: float
    rationale: list[str] = Field(default_factory=list)


class CFSOffer(BaseModel):
    """A ConcreteCFSS: a client-facing slice offer."""

    cfs_id: str
    name: ExtractedField
    customer_segment: str | None = None

    target_vertical: ExtractedField | None = None
    deployment_model: DeploymentModel | None = None
    slice_type: ExtractedField | None = None
    isolation: ExtractedField | None = None

    service_description: str | None = None
    service_characteristics: list[ExtractedField] = Field(default_factory=list)
    slos: list[ServiceLevelObjective] = Field(default_factory=list)

    candidate_nst: list[NSTMatch] = Field(default_factory=list)
    validation_status: str = "pending_human_review"

    source_id: str | None = None

    def all_fields(self) -> list[ExtractedField]:
        """Every extracted field on the offer (for verification/SHACL checks)."""
        fields: list[ExtractedField] = [self.name]
        for opt in (self.target_vertical, self.slice_type, self.isolation):
            if opt is not None:
                fields.append(opt)
        fields.extend(self.service_characteristics)
        fields.extend(slo.field for slo in self.slos)
        return fields
