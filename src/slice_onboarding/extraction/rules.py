"""Mapping rules (ontology Layer 4).

Each rule maps a source expression to an ontology element. Rules are pure data
+ a compiled regex; the extractor applies them deterministically and attaches
the matched span as evidence. Quantitative patterns (e.g. ``5 ms``) capture a
numeric value and unit; qualitative patterns leave ``quantitative_value`` empty.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from slice_onboarding.models.cfs import SLOKind
from slice_onboarding.models.common import (
    InferenceStrength,
    IsolationLevel,
    SliceType,
    ValueStatus,
    Vertical,
)


@dataclass(frozen=True)
class VerticalRule:
    pattern: re.Pattern[str]
    vertical: Vertical
    status: ValueStatus = ValueStatus.EXPLICIT
    inference: InferenceStrength | None = None


@dataclass(frozen=True)
class SliceTypeRule:
    pattern: re.Pattern[str]
    slice_type: SliceType
    status: ValueStatus
    inference: InferenceStrength | None = None


@dataclass(frozen=True)
class IsolationRule:
    pattern: re.Pattern[str]
    level: IsolationLevel
    status: ValueStatus = ValueStatus.EXPLICIT


@dataclass(frozen=True)
class QualitativeSLORule:
    pattern: re.Pattern[str]
    kind: SLOKind


@dataclass(frozen=True)
class QuantitativeSLORule:
    """Captures group(1)=number, group(2)=unit."""

    pattern: re.Pattern[str]
    kind: SLOKind
    unit_normalizer: dict[str, str] = field(default_factory=dict)


def _ci(pat: str) -> re.Pattern[str]:
    return re.compile(pat, re.IGNORECASE)


VERTICAL_RULES: list[VerticalRule] = [
    VerticalRule(_ci(r"industry\s*4\.0|factory automation|manufacturing|industrial automation"),
                 Vertical.INDUSTRIAL_AUTOMATION),
    VerticalRule(_ci(r"smart\s*city|metropolitan"), Vertical.SMART_CITY),
    VerticalRule(_ci(r"automotive|connected (?:vehicle|mobility)|vehicle-to-everything|\bv2x\b"),
                 Vertical.AUTOMOTIVE),
    VerticalRule(_ci(r"healthcare|hospital|medical"), Vertical.HEALTHCARE),
    VerticalRule(_ci(r"\bmedia\b|streaming|broadcast"), Vertical.MEDIA),
    VerticalRule(_ci(r"\bgaming\b|cloud game"), Vertical.GAMING),
    VerticalRule(_ci(r"\benergy\b|smart (?:grid|meter)|utility"), Vertical.ENERGY),
    VerticalRule(_ci(r"public safety|first responder|emergency"), Vertical.PUBLIC_SAFETY),
]

SLICE_TYPE_RULES: list[SliceTypeRule] = [
    # Explicit literal mentions.
    SliceTypeRule(_ci(r"\burllc\b"), SliceType.URLLC, ValueStatus.EXPLICIT),
    SliceTypeRule(_ci(r"\bembb\b"), SliceType.EMBB, ValueStatus.EXPLICIT),
    SliceTypeRule(_ci(r"\bmmtc\b|massive iot|massive machine"), SliceType.MIOT, ValueStatus.EXPLICIT),
    SliceTypeRule(_ci(r"\bv2x\b|vehicle-to-everything"), SliceType.V2X, ValueStatus.EXPLICIT),
    # Inferred from semantics.
    SliceTypeRule(_ci(r"ultra-?reliable|mission-?critical|deterministic latency|ultra-?low latency"),
                  SliceType.URLLC, ValueStatus.INFERRED, InferenceStrength.PLAUSIBLE),
    SliceTypeRule(_ci(r"sensors? and meters|low-?power wide-?area|millions of (?:sensors|devices)"),
                  SliceType.MIOT, ValueStatus.INFERRED, InferenceStrength.PLAUSIBLE),
    SliceTypeRule(_ci(r"broadband|high(?:est)? throughput|video streaming"),
                  SliceType.EMBB, ValueStatus.INFERRED, InferenceStrength.PLAUSIBLE),
]

ISOLATION_RULES: list[IsolationRule] = [
    IsolationRule(_ci(r"fully isolated|full isolation|dedicated (?:network|slice|infrastructure)"),
                  IsolationLevel.FULL),
    IsolationRule(_ci(r"secure isolation|isolated|dedicated"), IsolationLevel.DEDICATED),
    IsolationRule(_ci(r"shared (?:infrastructure|network)"), IsolationLevel.SHARED),
]

QUALITATIVE_SLO_RULES: list[QualitativeSLORule] = [
    QualitativeSLORule(_ci(r"ultra-?low latency|low latency|deterministic latency"), SLOKind.LATENCY),
    QualitativeSLORule(_ci(r"guaranteed bandwidth|guaranteed (?:bit-?rate|throughput)|high throughput"),
                       SLOKind.THROUGHPUT),
    QualitativeSLORule(_ci(r"high(?:ly)? available|carrier-grade availability"), SLOKind.AVAILABILITY),
    QualitativeSLORule(_ci(r"ultra-?reliable|highly reliable"), SLOKind.RELIABILITY),
    QualitativeSLORule(_ci(r"delay-?tolerant"), SLOKind.LATENCY),
]

QUANTITATIVE_SLO_RULES: list[QuantitativeSLORule] = [
    QuantitativeSLORule(_ci(r"(\d+(?:\.\d+)?)\s*(ms|milliseconds?)\s+(?:latency|jitter)?"),
                        SLOKind.LATENCY, {"milliseconds": "ms", "millisecond": "ms"}),
    QuantitativeSLORule(_ci(r"latency\s+of\s+(\d+(?:\.\d+)?)\s*(ms|milliseconds?)"),
                        SLOKind.LATENCY, {"milliseconds": "ms", "millisecond": "ms"}),
    QuantitativeSLORule(_ci(r"(\d+(?:\.\d+)?)\s*(gbps|mbps|kbps)"),
                        SLOKind.THROUGHPUT, {}),
    QuantitativeSLORule(_ci(r"(\d+(?:\.\d+)?)\s*%\s*(?:availability|available)|availability of\s+(\d+(?:\.\d+)?)\s*%"),
                        SLOKind.AVAILABILITY, {}),
]
