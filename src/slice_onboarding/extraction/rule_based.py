"""Deterministic, evidence-grounded extractor.

Applies the mapping rules to a source document. Every produced field carries the
exact matched span as :class:`Evidence`, and quantitative values are populated
*only* when the source literally contains a number+unit -- this is what prevents
hallucinated KPIs like inventing "1 ms" when none was written.
"""

from __future__ import annotations

import re

from slice_onboarding.catalog.cfs_catalog import SourceDocument
from slice_onboarding.extraction import rules as R
from slice_onboarding.models.cfs import (
    CFSOffer,
    Evidence,
    ExtractedField,
    ServiceLevelObjective,
)
from slice_onboarding.models.common import ValueStatus


def _evidence(source: SourceDocument, match: re.Match[str]) -> Evidence:
    return Evidence(
        source_id=source.source_id,
        snippet=match.group(0),
        char_start=match.start(),
        char_end=match.end(),
    )


class RuleBasedExtractor:
    """Default extractor used in local dev/tests (no external LLM needed)."""

    def extract(self, source: SourceDocument, cfs_id: str) -> CFSOffer:
        text = source.text

        name = ExtractedField(
            name="offer_name",
            value=source.title,
            status=ValueStatus.EXPLICIT,
            evidence=[Evidence(source_id=source.source_id, snippet=source.title)],
        )

        target_vertical = self._extract_vertical(source, text)
        slice_type = self._extract_slice_type(source, text)
        isolation = self._extract_isolation(source, text)
        characteristics = self._extract_characteristics(source, text)
        slos = self._extract_slos(source, text)

        return CFSOffer(
            cfs_id=cfs_id,
            name=name,
            target_vertical=target_vertical,
            slice_type=slice_type,
            isolation=isolation,
            service_description=text,
            service_characteristics=characteristics,
            slos=slos,
            source_id=source.source_id,
        )

    def _extract_vertical(self, source: SourceDocument, text: str) -> ExtractedField | None:
        for rule in R.VERTICAL_RULES:
            m = rule.pattern.search(text)
            if m:
                return ExtractedField(
                    name="target_vertical",
                    value=rule.vertical.value,
                    status=rule.status,
                    inference_strength=rule.inference,
                    evidence=[_evidence(source, m)],
                )
        return None

    def _extract_slice_type(self, source: SourceDocument, text: str) -> ExtractedField | None:
        # Prefer explicit matches over inferred ones.
        best: tuple[int, R.SliceTypeRule, re.Match[str]] | None = None
        priority = {ValueStatus.EXPLICIT: 0, ValueStatus.INFERRED: 1, ValueStatus.NOT_SPECIFIED: 2}
        for rule in R.SLICE_TYPE_RULES:
            m = rule.pattern.search(text)
            if m and (best is None or priority[rule.status] < priority[best[1].status]):
                best = (priority[rule.status], rule, m)
        if best is None:
            return None
        _, rule, m = best
        return ExtractedField(
            name="slice_type",
            value=rule.slice_type.value,
            status=rule.status,
            inference_strength=rule.inference,
            evidence=[_evidence(source, m)],
        )

    def _extract_isolation(self, source: SourceDocument, text: str) -> ExtractedField | None:
        for rule in R.ISOLATION_RULES:
            m = rule.pattern.search(text)
            if m:
                return ExtractedField(
                    name="isolation",
                    value=rule.level.value,
                    status=rule.status,
                    evidence=[_evidence(source, m)],
                )
        return None

    def _extract_characteristics(
        self, source: SourceDocument, text: str
    ) -> list[ExtractedField]:
        chars: list[ExtractedField] = []
        if re.search(r"private\s*5g", text, re.IGNORECASE):
            m = re.search(r"private\s*5g", text, re.IGNORECASE)
            assert m
            chars.append(
                ExtractedField(
                    name="characteristic",
                    value="private_5g",
                    status=ValueStatus.EXPLICIT,
                    evidence=[_evidence(source, m)],
                )
            )
        return chars

    def _extract_slos(self, source: SourceDocument, text: str) -> list[ServiceLevelObjective]:
        slos: list[ServiceLevelObjective] = []
        seen_kinds: set[str] = set()

        # Quantitative first (more specific).
        for rule in R.QUANTITATIVE_SLO_RULES:
            for m in rule.pattern.finditer(text):
                number = next((g for g in m.groups() if g and re.match(r"^\d", g)), None)
                if number is None:
                    continue
                unit_raw = next(
                    (g for g in m.groups() if g and not re.match(r"^\d", g)), None
                )
                unit = rule.unit_normalizer.get(unit_raw.lower(), unit_raw) if unit_raw else (
                    "%" if rule.kind.value == "AvailabilitySLO" else None
                )
                field = ExtractedField(
                    name=rule.kind.value,
                    value=m.group(0).strip(),
                    quantitative_value=float(number),
                    unit=unit,
                    status=ValueStatus.EXPLICIT,
                    evidence=[_evidence(source, m)],
                )
                slos.append(ServiceLevelObjective(kind=rule.kind, field=field))
                seen_kinds.add(rule.kind.value)

        # Qualitative, only if no quantitative SLO of that kind already found.
        for rule in R.QUALITATIVE_SLO_RULES:
            if rule.kind.value in seen_kinds:
                continue
            m = rule.pattern.search(text)
            if m:
                field = ExtractedField(
                    name=rule.kind.value,
                    value=m.group(0).strip(),
                    status=ValueStatus.EXPLICIT,
                    evidence=[_evidence(source, m)],
                )
                slos.append(ServiceLevelObjective(kind=rule.kind, field=field))
                seen_kinds.add(rule.kind.value)

        return slos
