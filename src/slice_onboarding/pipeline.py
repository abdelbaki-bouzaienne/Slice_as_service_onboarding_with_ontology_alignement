"""End-to-end CFS onboarding pipeline.

Orchestrates the agents in order:

1. Source classification
2. Offer segmentation
3. Evidence extraction
4. Verification
5. Repair
6. Ontology alignment
7. NST matching
8. Human-review sheet
9. Deterministic TTL/RDF generation
10. SHACL validation
11. Catalog onboarding (gated on SHACL conformance)
12. Evaluation
"""

from __future__ import annotations

from dataclasses import dataclass, field

from slice_onboarding.agents.alignment import AlignmentRecord, OntologyAlignmentAgent
from slice_onboarding.agents.classification import SourceClass, SourceClassificationAgent
from slice_onboarding.agents.evaluation import EvaluationAgent, EvaluationMetrics
from slice_onboarding.agents.matching import NSTMatchingAgent
from slice_onboarding.agents.review import HumanReviewAgent, ReviewSheet
from slice_onboarding.agents.segmentation import OfferSegmentationAgent
from slice_onboarding.agents.verification import (
    RepairAgent,
    VerificationAgent,
    VerificationReport,
)
from slice_onboarding.catalog.cfs_catalog import CFSCatalog, SourceDocument
from slice_onboarding.catalog.nst_catalog import NSTCatalog
from slice_onboarding.extraction.base import Extractor
from slice_onboarding.extraction.rule_based import RuleBasedExtractor
from slice_onboarding.models.cfs import CFSOffer
from slice_onboarding.ontology.shacl_validator import ShaclValidator, ValidationResult
from slice_onboarding.ontology.ttl_generator import TTLGenerator
from slice_onboarding.rag.retriever import HybridRetriever


@dataclass
class OnboardingResult:
    offer: CFSOffer
    source_class: SourceClass
    verification: VerificationReport
    alignment: AlignmentRecord
    review_sheet: ReviewSheet
    ttl: str
    shacl: ValidationResult
    metrics: EvaluationMetrics
    onboarded: bool


@dataclass
class SegmentedOnboardingResult:
    source_id: str
    source_class: SourceClass
    results: list[OnboardingResult] = field(default_factory=list)


class OnboardingPipeline:
    def __init__(
        self,
        nst_catalog: NSTCatalog | None = None,
        cfs_catalog: CFSCatalog | None = None,
        extractor: Extractor | None = None,
        retriever: HybridRetriever | None = None,
        shacl_validator: ShaclValidator | None = None,
    ) -> None:
        self.nst_catalog = nst_catalog or NSTCatalog()
        self.cfs_catalog = cfs_catalog or CFSCatalog()
        self.extractor = extractor or RuleBasedExtractor()

        self.retriever = retriever or HybridRetriever()
        self.retriever.index_nst_catalog(self.nst_catalog)

        self.classifier = SourceClassificationAgent()
        self.segmenter = OfferSegmentationAgent()
        self.verifier = VerificationAgent()
        self.repairer = RepairAgent()
        self.aligner = OntologyAlignmentAgent()
        self.matcher = NSTMatchingAgent(self.nst_catalog, self.retriever)
        self.reviewer = HumanReviewAgent()
        self.ttl_gen = TTLGenerator()
        self.shacl = shacl_validator or ShaclValidator()
        self.evaluator = EvaluationAgent()

        self._counter = 0

    def _next_cfs_id(self, segment: SourceDocument) -> str:
        self._counter += 1
        return f"CFS_{segment.source_id.replace('#', '_').replace('-', '_')}_{self._counter:03d}"

    def onboard_source(self, source: SourceDocument) -> SegmentedOnboardingResult:
        source_class = self.classifier.run(source)
        segments = self.segmenter.run(source)
        out = SegmentedOnboardingResult(source_id=source.source_id, source_class=source_class)
        for segment in segments:
            out.results.append(self._onboard_segment(segment))
        return out

    def _onboard_segment(self, segment: SourceDocument) -> OnboardingResult:
        cfs_id = self._next_cfs_id(segment)
        offer = self.extractor.extract(segment, cfs_id)

        report = self.verifier.run(offer, segment)
        offer = self.repairer.run(offer, report, segment)
        report = self.verifier.run(offer, segment)  # re-verify after repair

        alignment = self.aligner.run(offer)
        offer.candidate_nst = self.matcher.run(offer)
        review_sheet = self.reviewer.run(offer)

        candidate_nsts = [
            n for m in offer.candidate_nst if (n := self.nst_catalog.get(m.nst_id)) is not None
        ]
        ttl = self.ttl_gen.offer_to_ttl(offer, candidate_nsts)
        shacl_result = self.shacl.validate_ttl(ttl)

        onboarded = shacl_result.conforms and report.ok
        if onboarded:
            self.cfs_catalog.add(offer)

        metrics = self.evaluator.run(offer, segment)

        return OnboardingResult(
            offer=offer,
            source_class=self.classifier.run(segment),
            verification=report,
            alignment=alignment,
            review_sheet=review_sheet,
            ttl=ttl,
            shacl=shacl_result,
            metrics=metrics,
            onboarded=onboarded,
        )
