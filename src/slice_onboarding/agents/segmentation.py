"""Offer segmentation: split a source that contains multiple offers."""

from __future__ import annotations

import re

from slice_onboarding.catalog.cfs_catalog import SourceDocument

# Naive but deterministic: split on explicit offer separators / bullet markers.
_SPLIT = re.compile(r"\n\s*(?:[-*]|\d+\.)\s+|\bOffer\s+\d+:|\n\s*\n")


class OfferSegmentationAgent:
    def run(self, source: SourceDocument) -> list[SourceDocument]:
        parts = [p.strip() for p in _SPLIT.split(source.text) if p and p.strip()]
        if len(parts) <= 1:
            return [source]
        segments: list[SourceDocument] = []
        for i, part in enumerate(parts, start=1):
            segments.append(
                SourceDocument(
                    source_id=f"{source.source_id}#seg{i}",
                    title=f"{source.title} (segment {i})",
                    text=part,
                    origin=source.origin,
                )
            )
        return segments
