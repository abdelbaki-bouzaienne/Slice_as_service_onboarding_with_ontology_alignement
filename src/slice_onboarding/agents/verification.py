"""Verification + repair agents (deterministic, evidence-grounded)."""

from __future__ import annotations

from dataclasses import dataclass, field

from slice_onboarding.catalog.cfs_catalog import SourceDocument
from slice_onboarding.models.cfs import CFSOffer, ExtractedField
from slice_onboarding.models.common import ValueStatus


@dataclass
class VerificationIssue:
    field_name: str
    problem: str


@dataclass
class VerificationReport:
    issues: list[VerificationIssue] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.issues


class VerificationAgent:
    """Checks that every explicit field's evidence is present in the source text.

    Inferred fields are allowed without verbatim evidence but must carry an
    inference strength. NotSpecified fields are ignored.
    """

    def run(self, offer: CFSOffer, source: SourceDocument) -> VerificationReport:
        report = VerificationReport()
        haystack = source.text.lower()
        for f in offer.all_fields():
            self._check_field(f, haystack, report)
        return report

    def _check_field(self, f: ExtractedField, haystack: str, report: VerificationReport) -> None:
        if f.status == ValueStatus.EXPLICIT:
            if not f.evidence:
                report.issues.append(VerificationIssue(f.name, "explicit field has no evidence"))
                return
            for ev in f.evidence:
                # Title-based evidence (offer_name) may not appear in the body.
                if f.name == "offer_name":
                    continue
                if ev.snippet.lower() not in haystack:
                    report.issues.append(
                        VerificationIssue(f.name, f"evidence not found in source: {ev.snippet!r}")
                    )
        elif f.status == ValueStatus.INFERRED:
            if f.inference_strength is None:
                report.issues.append(
                    VerificationIssue(f.name, "inferred field missing inference strength")
                )


class RepairAgent:
    """Repairs an offer flagged by verification.

    Unsupported explicit fields are demoted to NotSpecified (we never keep an
    unverifiable value as if it were stated by the source).
    """

    def run(self, offer: CFSOffer, report: VerificationReport, source: SourceDocument) -> CFSOffer:
        if report.ok:
            return offer
        bad = {i.field_name for i in report.issues if "evidence not found" in i.problem}
        haystack = source.text.lower()
        for f in offer.all_fields():
            if f.name in bad and f.status == ValueStatus.EXPLICIT:
                kept = [ev for ev in f.evidence if ev.snippet.lower() in haystack]
                if not kept:
                    f.status = ValueStatus.NOT_SPECIFIED
                    f.evidence = []
                else:
                    f.evidence = kept
        return offer
