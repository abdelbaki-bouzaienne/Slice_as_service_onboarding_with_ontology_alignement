"""Ontology alignment agent: map extracted fields to ontology classes."""

from __future__ import annotations

from dataclasses import dataclass, field

from slice_onboarding.models.cfs import CFSOffer
from slice_onboarding.models.common import ValueStatus


@dataclass
class AlignmentEntry:
    source_expression: str
    ontology_class: str
    value: str | None
    status: ValueStatus


@dataclass
class AlignmentRecord:
    cfs_id: str
    entries: list[AlignmentEntry] = field(default_factory=list)


_SLO_TO_CLASS = {
    "LatencySLO": "LatencySLO",
    "ThroughputSLO": "ThroughputSLO",
    "AvailabilitySLO": "AvailabilitySLO",
    "ReliabilitySLO": "ReliabilitySLO",
    "JitterSLO": "JitterSLO",
    "UEDensitySLO": "UEDensitySLO",
}


class OntologyAlignmentAgent:
    def run(self, offer: CFSOffer) -> AlignmentRecord:
        record = AlignmentRecord(cfs_id=offer.cfs_id)
        if offer.target_vertical and offer.target_vertical.status != ValueStatus.NOT_SPECIFIED:
            record.entries.append(
                AlignmentEntry(
                    offer.target_vertical.value or "",
                    "TargetVerticalCharacteristic",
                    offer.target_vertical.value,
                    offer.target_vertical.status,
                )
            )
        if offer.slice_type and offer.slice_type.status != ValueStatus.NOT_SPECIFIED:
            record.entries.append(
                AlignmentEntry(
                    offer.slice_type.value or "",
                    "SliceTypeCharacteristic",
                    offer.slice_type.value,
                    offer.slice_type.status,
                )
            )
        if offer.isolation and offer.isolation.status != ValueStatus.NOT_SPECIFIED:
            record.entries.append(
                AlignmentEntry(
                    offer.isolation.value or "",
                    "IsolationCharacteristic",
                    offer.isolation.value,
                    offer.isolation.status,
                )
            )
        for char in offer.service_characteristics:
            if char.status != ValueStatus.NOT_SPECIFIED:
                record.entries.append(
                    AlignmentEntry(char.value or "", "ServiceCharacteristic", char.value, char.status)
                )
        for slo in offer.slos:
            record.entries.append(
                AlignmentEntry(
                    slo.field.value or "",
                    _SLO_TO_CLASS.get(slo.kind.value, "ServiceLevelObjective"),
                    slo.field.value,
                    slo.field.status,
                )
            )
        return record
