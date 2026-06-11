"""Extractor protocol.

The pipeline depends on this abstraction so the deterministic
:class:`RuleBasedExtractor` can be swapped for an LLM-backed extractor without
touching the rest of the system. Crucially, the LLM (when used) only *proposes*
fields -- verification, alignment, SHACL and TTL generation remain deterministic.
"""

from __future__ import annotations

from typing import Protocol

from slice_onboarding.catalog.cfs_catalog import SourceDocument
from slice_onboarding.models.cfs import CFSOffer


class Extractor(Protocol):
    def extract(self, source: SourceDocument, cfs_id: str) -> CFSOffer:
        """Extract a single evidence-grounded CFS offer from a source."""
        ...
