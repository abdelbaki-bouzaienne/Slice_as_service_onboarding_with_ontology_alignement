"""Evidence-grounded extraction (deterministic by default)."""

from slice_onboarding.extraction.base import Extractor
from slice_onboarding.extraction.rule_based import RuleBasedExtractor

__all__ = ["Extractor", "RuleBasedExtractor"]
