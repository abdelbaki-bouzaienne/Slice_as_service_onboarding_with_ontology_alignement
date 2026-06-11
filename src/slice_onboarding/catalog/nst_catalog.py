"""Reference NST catalog.

The catalog is defined as validated :class:`NetworkSliceTemplate` objects so
that every entry is guaranteed consistent (e.g. SST values are checked against
the standardized slice-type mapping). It can be exported to / loaded from JSON
to mirror the NSMF-maintained catalog described in the design.
"""

from __future__ import annotations

import json
from pathlib import Path

from slice_onboarding.models.common import (
    DeploymentModel,
    IsolationLevel,
    LifecycleStatus,
    ResourceSharingLevel,
    SliceType,
    Vertical,
)
from slice_onboarding.models.nst import (
    AdmissionRule,
    LatencyBudget,
    NetworkSliceTemplate,
    ServiceProfile,
    SLATier,
    SliceProfile,
    SubnetSliceProfile,
)

_GOLD = SLATier(name="Gold", availability_percent=99.999, description="Mission-critical")
_SILVER = SLATier(name="Silver", availability_percent=99.99)
_BRONZE = SLATier(name="Bronze", availability_percent=99.9)


def _ran(desc: str, **attrs: str) -> SubnetSliceProfile:
    return SubnetSliceProfile(domain="RAN", description=desc, key_attributes=attrs)


def _cn(desc: str, **attrs: str) -> SubnetSliceProfile:
    return SubnetSliceProfile(domain="CN", description=desc, key_attributes=attrs)


def _tn(desc: str, **attrs: str) -> SubnetSliceProfile:
    return SubnetSliceProfile(domain="TN", description=desc, key_attributes=attrs)


def _reference_templates() -> list[NetworkSliceTemplate]:
    return [
        NetworkSliceTemplate(
            nst_id="NST-001",
            name="eMBB Standard",
            family="Consumer eMBB",
            status=LifecycleStatus.ACTIVE,
            slice_type=SliceType.EMBB,
            sd="000001",
            target_verticals=[Vertical.MEDIA, Vertical.GENERIC],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=20, description="Best-effort broadband"),
                availability_percent=99.9,
                dl_throughput_mbps=1000,
                ul_throughput_mbps=100,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.SHARED,
                resource_sharing=ResourceSharingLevel.SHARED,
                subnet_profiles=[
                    _ran("Shared RAN, eMBB scheduler", scheduler="proportional-fair"),
                    _cn("Shared UPF, large session count"),
                    _tn("Best-effort transport"),
                ],
            ),
            gst_mapping={"availability": "99.9", "downlinkThroughput": "1Gbps"},
            sla_tiers=[_BRONZE, _SILVER],
            admission_rules=[
                AdmissionRule(name="capacity", expression="active_sessions < 50000")
            ],
            description="General-purpose enhanced mobile broadband slice.",
        ),
        NetworkSliceTemplate(
            nst_id="NST-002",
            name="URLLC Industrial",
            family="URLLC",
            status=LifecycleStatus.ACTIVE,
            slice_type=SliceType.URLLC,
            sd="000010",
            target_verticals=[Vertical.INDUSTRIAL_AUTOMATION],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=5, description="Closed-loop control"),
                availability_percent=99.999,
                reliability_percent=99.9999,
                jitter_ms=1,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.DEDICATED,
                resource_sharing=ResourceSharingLevel.NON_SHARED,
                subnet_profiles=[
                    _ran("Dedicated RAN, low-latency scheduler", scheduler="low-latency"),
                    _cn("Edge UPF, local breakout", upf="edge"),
                    _tn("Deterministic transport, TSN-aware", tsn="enabled"),
                ],
            ),
            gst_mapping={"latency": "5ms", "reliability": "99.9999"},
            sla_tiers=[_GOLD],
            admission_rules=[
                AdmissionRule(name="latency-guard", expression="measured_latency_ms <= 5")
            ],
            description="Ultra-reliable low-latency slice for industrial control.",
        ),
        NetworkSliceTemplate(
            nst_id="NST-003",
            name="mMTC Massive IoT",
            family="Massive IoT",
            status=LifecycleStatus.ACTIVE,
            slice_type=SliceType.MIOT,
            sd="000020",
            target_verticals=[Vertical.ENERGY, Vertical.SMART_CITY],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=100, description="Delay-tolerant"),
                availability_percent=99.5,
                max_ue_density_per_km2=1_000_000,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.SHARED,
                resource_sharing=ResourceSharingLevel.SHARED,
                subnet_profiles=[
                    _ran("Massive connection RAN, NB-IoT", access="NB-IoT"),
                    _cn("Lightweight signalling CN"),
                    _tn("Best-effort transport"),
                ],
            ),
            gst_mapping={"maxNumberofUEs": "1000000"},
            sla_tiers=[_BRONZE],
            description="Massive machine-type communications for sensors and meters.",
        ),
        NetworkSliceTemplate(
            nst_id="NST-004",
            name="V2X Automotive",
            family="V2X",
            status=LifecycleStatus.ACTIVE,
            # Fix flagged inconsistency: V2X -> SST=4 (3GPP), not eMBB SST=1.
            slice_type=SliceType.V2X,
            sd="000040",
            target_verticals=[Vertical.AUTOMOTIVE],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=10, description="V2X messaging"),
                availability_percent=99.99,
                reliability_percent=99.999,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.PARTIAL,
                resource_sharing=ResourceSharingLevel.SHARED,
                subnet_profiles=[
                    _ran("Mobility-optimized RAN, high handover rate"),
                    _cn("Distributed UPF along roads"),
                    _tn("Low-latency edge transport"),
                ],
            ),
            gst_mapping={"latency": "10ms", "mobility": "high"},
            sla_tiers=[_SILVER, _GOLD],
            description="Vehicle-to-everything slice for connected mobility.",
        ),
        NetworkSliceTemplate(
            nst_id="NST-005",
            name="eMBB Gold",
            family="Consumer eMBB",
            status=LifecycleStatus.ACTIVE,
            slice_type=SliceType.EMBB,
            sd="000002",
            target_verticals=[Vertical.MEDIA, Vertical.GAMING],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=10),
                availability_percent=99.99,
                dl_throughput_mbps=2000,
                ul_throughput_mbps=300,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.PARTIAL,
                resource_sharing=ResourceSharingLevel.SHARED,
                subnet_profiles=[
                    _ran("Premium RAN, guaranteed bit-rate", gbr="enabled"),
                    _cn("Shared UPF with QoS"),
                    _tn("QoS-managed transport"),
                ],
            ),
            gst_mapping={"downlinkThroughput": "2Gbps", "availability": "99.99"},
            sla_tiers=[_SILVER, _GOLD],
            description="Premium broadband slice with guaranteed throughput.",
        ),
        NetworkSliceTemplate(
            nst_id="NST-006",
            name="Private Enterprise",
            family="Private Network",
            status=LifecycleStatus.ACTIVE,
            slice_type=SliceType.URLLC,
            sd="0000A0",
            target_verticals=[Vertical.INDUSTRIAL_AUTOMATION, Vertical.HEALTHCARE],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=8),
                availability_percent=99.999,
                reliability_percent=99.999,
                coverage_area="Campus / on-premise",
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.FULL,
                resource_sharing=ResourceSharingLevel.NON_SHARED,
                subnet_profiles=[
                    _ran("On-premise RAN, fully isolated", deployment="private"),
                    _cn("Dedicated local core", upf="on-prem"),
                    _tn("Private transport, no internet breakout"),
                ],
            ),
            gst_mapping={"isolation": "FULL", "availability": "99.999"},
            sla_tiers=[_GOLD],
            admission_rules=[
                AdmissionRule(name="tenant-isolation", expression="dedicated_tenant == true")
            ],
            description="Fully isolated private 5G slice for enterprise campuses.",
        ),
        NetworkSliceTemplate(
            nst_id="NST-007",
            name="AI-Native Slice",
            family="6G-ready",
            status=LifecycleStatus.DRAFT,
            # AI-Native is operator-specific (no standardized SST); declare it.
            slice_type=SliceType.OPERATOR_SPECIFIC,
            sst=140,
            sd="0000B0",
            target_verticals=[Vertical.GENERIC],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=5),
                availability_percent=99.99,
                description=None,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.DEDICATED,
                resource_sharing=ResourceSharingLevel.NON_SHARED,
                subnet_profiles=[
                    _ran("AI-RAN with in-network inference", ai="enabled"),
                    _cn("ML pipeline integrated CN"),
                    _tn("GPU-attached edge transport"),
                ],
            ),
            gst_mapping={"feature": "AI-Native"},
            sla_tiers=[_GOLD],
            description="6G AI-native slice with in-network intelligence.",
        ),
        NetworkSliceTemplate(
            nst_id="NST-008",
            name="ISAC Sensing Slice",
            family="6G-ready",
            status=LifecycleStatus.DRAFT,
            slice_type=SliceType.OPERATOR_SPECIFIC,
            sst=141,
            sd="0000B1",
            target_verticals=[Vertical.SMART_CITY, Vertical.PUBLIC_SAFETY],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=10),
                availability_percent=99.99,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.DEDICATED,
                resource_sharing=ResourceSharingLevel.NON_SHARED,
                subnet_profiles=[
                    _ran("Integrated sensing and communication RAN", sensing="enabled"),
                    _cn("Sensing data fusion CN"),
                    _tn("High-bandwidth sensing backhaul"),
                ],
            ),
            gst_mapping={"feature": "ISAC"},
            sla_tiers=[_GOLD],
            description="Integrated sensing and communication slice (6G).",
        ),
        NetworkSliceTemplate(
            nst_id="NST-009",
            name="Digital Twin Slice",
            family="6G-ready",
            status=LifecycleStatus.DRAFT,
            slice_type=SliceType.OPERATOR_SPECIFIC,
            sst=142,
            sd="0000B2",
            target_verticals=[Vertical.INDUSTRIAL_AUTOMATION],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=3),
                availability_percent=99.999,
                reliability_percent=99.9999,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.DEDICATED,
                resource_sharing=ResourceSharingLevel.NON_SHARED,
                subnet_profiles=[
                    _ran("Synchronized RAN for twin sync"),
                    _cn("State-replication CN, edge twin"),
                    _tn("Deterministic low-jitter transport"),
                ],
            ),
            gst_mapping={"feature": "DigitalTwin", "latency": "3ms"},
            sla_tiers=[_GOLD],
            description="Digital twin synchronization slice (6G).",
        ),
        NetworkSliceTemplate(
            nst_id="NST-010",
            name="Deterministic TSN Slice",
            family="6G-ready",
            status=LifecycleStatus.ACTIVE,
            slice_type=SliceType.URLLC,
            sd="0000C0",
            target_verticals=[Vertical.INDUSTRIAL_AUTOMATION],
            service_profile=ServiceProfile(
                latency=LatencyBudget(value_ms=2, description="Bounded deterministic latency"),
                availability_percent=99.9999,
                reliability_percent=99.99999,
                jitter_ms=0.1,
            ),
            slice_profile=SliceProfile(
                isolation_level=IsolationLevel.FULL,
                resource_sharing=ResourceSharingLevel.NON_SHARED,
                subnet_profiles=[
                    _ran("TSN-synchronized RAN", tsn="802.1Qbv"),
                    _cn("Deterministic CN, bounded queuing"),
                    _tn("Time-sensitive networking transport", tsn="enabled"),
                ],
            ),
            gst_mapping={"latency": "2ms", "jitter": "0.1ms", "feature": "Deterministic"},
            sla_tiers=[_GOLD],
            admission_rules=[
                AdmissionRule(name="jitter-guard", expression="measured_jitter_ms <= 0.1")
            ],
            description="Deterministic TSN slice for hard real-time control loops.",
        ),
    ]


class NSTCatalog:
    """In-memory NST catalog with lookup, filtering and JSON (de)serialization."""

    def __init__(self, templates: list[NetworkSliceTemplate] | None = None) -> None:
        self._templates: dict[str, NetworkSliceTemplate] = {}
        for tpl in templates if templates is not None else _reference_templates():
            self._templates[tpl.nst_id] = tpl

    def __len__(self) -> int:
        return len(self._templates)

    def all(self) -> list[NetworkSliceTemplate]:
        return list(self._templates.values())

    def get(self, nst_id: str) -> NetworkSliceTemplate | None:
        return self._templates.get(nst_id)

    def by_slice_type(self, slice_type: SliceType) -> list[NetworkSliceTemplate]:
        return [t for t in self._templates.values() if t.slice_type == slice_type]

    def active(self) -> list[NetworkSliceTemplate]:
        return [t for t in self._templates.values() if t.status == LifecycleStatus.ACTIVE]

    def to_json(self, path: str | Path) -> None:
        data = [t.model_dump(mode="json") for t in self._templates.values()]
        Path(path).write_text(json.dumps(data, indent=2), encoding="utf-8")

    @classmethod
    def from_json(cls, path: str | Path) -> NSTCatalog:
        raw = json.loads(Path(path).read_text(encoding="utf-8"))
        return cls([NetworkSliceTemplate.model_validate(item) for item in raw])


__all__ = ["NSTCatalog", "DeploymentModel"]
