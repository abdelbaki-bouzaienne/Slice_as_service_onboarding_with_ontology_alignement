"""Source classification + offer segmentation."""

from __future__ import annotations

import re
from dataclasses import dataclass

from slice_onboarding.catalog.cfs_catalog import SourceDocument


@dataclass
class SourceClass:
    category: str  # real_offer | vendor_solution | standard_template | testbed | explanatory
    confidence: float
    rationale: str


class SourceClassificationAgent:
    """Heuristically classifies a source into a coarse category."""

    _OFFER_HINTS = re.compile(r"\bwe offer|service|slice for|connectivity|subscription\b", re.I)
    _STANDARD_HINTS = re.compile(r"\b3gpp|ts \d|gsma|specification|clause\b", re.I)
    _TESTBED_HINTS = re.compile(r"\btestbed|proof of concept|\bpoc\b|pilot\b", re.I)

    def run(self, source: SourceDocument) -> SourceClass:
        text = source.text
        if self._STANDARD_HINTS.search(text):
            return SourceClass("standard_template", 0.7, "Mentions standards bodies/specs.")
        if self._TESTBED_HINTS.search(text):
            return SourceClass("testbed", 0.6, "Mentions testbed/PoC/pilot.")
        if self._OFFER_HINTS.search(text):
            return SourceClass("real_offer", 0.8, "Contains commercial offer language.")
        return SourceClass("explanatory", 0.4, "No strong commercial/standard signals.")
