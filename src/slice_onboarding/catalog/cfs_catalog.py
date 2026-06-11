"""CFS catalog: stores onboarded client-facing offers and sample sources."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from slice_onboarding.models.cfs import CFSOffer


@dataclass
class SourceDocument:
    """A raw, unstructured source describing one or more service offers."""

    source_id: str
    title: str
    text: str
    origin: str = "unknown"  # web | pdf | brochure | standard | testbed


SAMPLE_SOURCES: list[SourceDocument] = [
    SourceDocument(
        source_id="SRC-001",
        title="Manufacturing private 5G brochure",
        origin="brochure",
        text=(
            "We offer an ultra-low latency private 5G slice for Industry 4.0 with "
            "guaranteed bandwidth and secure isolation. The service targets factory "
            "automation and mission-critical robotics on the plant floor."
        ),
    ),
    SourceDocument(
        source_id="SRC-002",
        title="Smart city IoT connectivity offer",
        origin="web",
        text=(
            "Massive IoT connectivity for smart city deployments. Connect millions of "
            "sensors and meters with delay-tolerant, low-power wide-area coverage. "
            "Availability of 99.5% across the metropolitan area."
        ),
    ),
    SourceDocument(
        source_id="SRC-003",
        title="Connected vehicles V2X service",
        origin="brochure",
        text=(
            "Automotive V2X slice for connected mobility with 10 ms latency and high "
            "mobility support across highways. Reliable vehicle-to-everything messaging "
            "for assisted driving."
        ),
    ),
]


class CFSCatalog:
    """Stores onboarded CFS offers."""

    def __init__(self) -> None:
        self._offers: dict[str, CFSOffer] = {}

    def __len__(self) -> int:
        return len(self._offers)

    def add(self, offer: CFSOffer) -> None:
        self._offers[offer.cfs_id] = offer

    def get(self, cfs_id: str) -> CFSOffer | None:
        return self._offers.get(cfs_id)

    def all(self) -> list[CFSOffer]:
        return list(self._offers.values())

    def to_json(self, path: str | Path) -> None:
        data = [o.model_dump(mode="json") for o in self._offers.values()]
        Path(path).write_text(json.dumps(data, indent=2), encoding="utf-8")


__all__ = ["CFSCatalog", "SourceDocument", "SAMPLE_SOURCES"]
