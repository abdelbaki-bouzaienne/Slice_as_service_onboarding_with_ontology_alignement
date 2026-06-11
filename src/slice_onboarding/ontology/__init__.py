"""Ontology assets, deterministic TTL generation and SHACL validation."""

from pathlib import Path

ONTOLOGY_DIR = Path(__file__).parent
ONTOLOGY_TTL = ONTOLOGY_DIR / "ontology.ttl"
SHAPES_TTL = ONTOLOGY_DIR / "shapes.ttl"

SLAAS_NS = "https://example.org/slaas#"

from slice_onboarding.ontology.shacl_validator import ShaclValidator, ValidationResult  # noqa: E402
from slice_onboarding.ontology.ttl_generator import TTLGenerator  # noqa: E402

__all__ = [
    "ONTOLOGY_DIR",
    "ONTOLOGY_TTL",
    "SHAPES_TTL",
    "SLAAS_NS",
    "TTLGenerator",
    "ShaclValidator",
    "ValidationResult",
]
