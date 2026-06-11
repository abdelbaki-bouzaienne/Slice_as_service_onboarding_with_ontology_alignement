"""Agent pipeline for CFS onboarding.

Mix of LLM-capable agents (extraction, alignment proposals) and strictly
deterministic agents (verification, NST matching, TTL generation, SHACL
validation, onboarding). The default build is fully deterministic so it runs and
is testable without any external LLM.
"""

from slice_onboarding.agents.alignment import OntologyAlignmentAgent
from slice_onboarding.agents.classification import SourceClassificationAgent
from slice_onboarding.agents.evaluation import EvaluationAgent
from slice_onboarding.agents.matching import NSTMatchingAgent
from slice_onboarding.agents.review import HumanReviewAgent
from slice_onboarding.agents.segmentation import OfferSegmentationAgent
from slice_onboarding.agents.verification import RepairAgent, VerificationAgent

__all__ = [
    "SourceClassificationAgent",
    "OfferSegmentationAgent",
    "VerificationAgent",
    "RepairAgent",
    "OntologyAlignmentAgent",
    "NSTMatchingAgent",
    "HumanReviewAgent",
    "EvaluationAgent",
]
