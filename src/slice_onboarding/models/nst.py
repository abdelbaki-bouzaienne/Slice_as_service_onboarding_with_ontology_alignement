"""Network Slice Template (NST) data model.

A NST is the *technical* catalog entry maintained by the NSMF and consumed by
OSS/BSS, MANO and RAN/CN/TN managers. Each template carries SST/SD, S-NSSAI,
Service/Slice profiles, per-subnet profiles, GST mapping, admission rules,
isolation, SLA tiers and a lifecycle status.
"""

from __future__ import annotations

from pydantic import BaseModel, Field, model_validator

from slice_onboarding.models.common import (
    SST_BY_SLICE_TYPE,
    IsolationLevel,
    LifecycleStatus,
    ResourceSharingLevel,
    SliceType,
    Vertical,
)


class LatencyBudget(BaseModel):
    value_ms: float | None = None
    description: str | None = None


class ServiceProfile(BaseModel):
    """GSMA/3GPP-style ServiceProfile attributes (slice-level KPIs)."""

    latency: LatencyBudget = Field(default_factory=LatencyBudget)
    availability_percent: float | None = None
    reliability_percent: float | None = None
    jitter_ms: float | None = None
    dl_throughput_mbps: float | None = None
    ul_throughput_mbps: float | None = None
    max_ue_density_per_km2: int | None = None
    coverage_area: str | None = None


class SubnetSliceProfile(BaseModel):
    """RAN / CN / Transport subnet slice profile."""

    domain: str  # "RAN" | "CN" | "TN"
    description: str
    key_attributes: dict[str, str] = Field(default_factory=dict)


class SliceProfile(BaseModel):
    """SliceProfile decomposes a ServiceProfile into network-level requirements."""

    isolation_level: IsolationLevel
    resource_sharing: ResourceSharingLevel
    subnet_profiles: list[SubnetSliceProfile] = Field(default_factory=list)


class SLATier(BaseModel):
    name: str  # e.g. Bronze / Silver / Gold / Platinum
    availability_percent: float
    description: str | None = None


class AdmissionRule(BaseModel):
    name: str
    expression: str
    description: str | None = None


class NetworkSliceTemplate(BaseModel):
    """A complete NST catalog entry."""

    nst_id: str
    name: str
    version: str = "1.0.0"
    status: LifecycleStatus = LifecycleStatus.DRAFT
    family: str

    slice_type: SliceType
    sst: int | None = None  # derived from slice_type when standardized
    sd: str | None = None  # Slice Differentiator (hex, 6 digits) or None
    target_verticals: list[Vertical] = Field(default_factory=list)

    service_profile: ServiceProfile = Field(default_factory=ServiceProfile)
    slice_profile: SliceProfile

    gst_mapping: dict[str, str] = Field(default_factory=dict)
    nest_id: str | None = None
    nssi_refs: list[str] = Field(default_factory=list)

    admission_rules: list[AdmissionRule] = Field(default_factory=list)
    sla_tiers: list[SLATier] = Field(default_factory=list)

    description: str | None = None

    @model_validator(mode="after")
    def _fill_sst(self) -> NetworkSliceTemplate:
        """Derive/validate SST from the standardized slice type mapping."""
        standardized = SST_BY_SLICE_TYPE.get(self.slice_type)
        if standardized is not None:
            if self.sst is None:
                self.sst = standardized
            elif self.sst != standardized:
                raise ValueError(
                    f"NST {self.nst_id}: SST={self.sst} contradicts slice_type "
                    f"{self.slice_type.value} (expected SST={standardized})."
                )
        return self

    @property
    def s_nssai(self) -> str:
        """Composite S-NSSAI string (SST[-SD])."""
        sst = self.sst if self.sst is not None else 0
        return f"{sst}-{self.sd}" if self.sd else f"{sst}"
