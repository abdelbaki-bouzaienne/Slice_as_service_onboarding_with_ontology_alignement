"""SHACL conformance validation (deterministic gate before catalog onboarding)."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from pyshacl import validate
from rdflib import Graph


@dataclass
class ValidationResult:
    conforms: bool
    report_text: str


class ShaclValidator:
    def __init__(self, shapes_path: str | Path | None = None,
                 ontology_path: str | Path | None = None) -> None:
        from slice_onboarding.ontology import ONTOLOGY_TTL, SHAPES_TTL

        self.shapes_graph = Graph().parse(
            str(shapes_path or SHAPES_TTL), format="turtle"
        )
        self.ontology_graph = Graph().parse(
            str(ontology_path or ONTOLOGY_TTL), format="turtle"
        )

    def validate_graph(self, data: Graph) -> ValidationResult:
        conforms, _report_graph, report_text = validate(
            data_graph=data,
            shacl_graph=self.shapes_graph,
            ont_graph=self.ontology_graph,
            inference="rdfs",
            advanced=True,
        )
        return ValidationResult(conforms=conforms, report_text=report_text)

    def validate_ttl(self, ttl: str) -> ValidationResult:
        data = Graph().parse(data=ttl, format="turtle")
        return self.validate_graph(data)
