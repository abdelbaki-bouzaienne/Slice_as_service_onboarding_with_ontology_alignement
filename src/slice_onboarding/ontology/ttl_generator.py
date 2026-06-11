"""Deterministic TTL/RDF generation.

The LLM never writes the final TTL. This generator builds an rdflib graph from
validated :class:`CFSOffer` / :class:`NetworkSliceTemplate` objects using a fixed
template, guaranteeing correct syntax, namespaces and structure.
"""

from __future__ import annotations

import re

from rdflib import RDF, RDFS, XSD, Graph, Literal, Namespace, URIRef

from slice_onboarding.models.cfs import CFSOffer, ServiceLevelObjective
from slice_onboarding.models.nst import NetworkSliceTemplate

SLAAS = Namespace("https://example.org/slaas#")

_SLO_CLASS = {
    "LatencySLO": SLAAS.LatencySLO,
    "ThroughputSLO": SLAAS.ThroughputSLO,
    "AvailabilitySLO": SLAAS.AvailabilitySLO,
    "ReliabilitySLO": SLAAS.ReliabilitySLO,
    "JitterSLO": SLAAS.JitterSLO,
    "UEDensitySLO": SLAAS.UEDensitySLO,
}


def _safe(local: str) -> str:
    """Make a string safe for use as a URI local name."""
    return re.sub(r"[^A-Za-z0-9_]", "_", local)


class TTLGenerator:
    def __init__(self) -> None:
        self.graph = Graph()
        self.graph.bind("slaas", SLAAS)

    def _new_graph(self) -> Graph:
        g = Graph()
        g.bind("slaas", SLAAS)
        return g

    def offer_uri(self, offer: CFSOffer) -> URIRef:
        return SLAAS[_safe(offer.cfs_id)]

    def nst_uri(self, nst: NetworkSliceTemplate | str) -> URIRef:
        nst_id = nst if isinstance(nst, str) else nst.nst_id
        return SLAAS[_safe(nst_id)]

    def add_offer(self, offer: CFSOffer, graph: Graph | None = None) -> Graph:
        g = graph if graph is not None else self.graph
        cfs = self.offer_uri(offer)
        g.add((cfs, RDF.type, SLAAS.ConcreteCFSS))
        g.add((cfs, RDFS.label, Literal(offer.name.value or offer.cfs_id)))
        g.add((cfs, SLAAS.validationStatus, Literal(offer.validation_status)))

        if offer.source_id:
            src = SLAAS[_safe(f"src_{offer.source_id}")]
            g.add((src, RDF.type, SLAAS.SourceRecord))
            g.add((cfs, SLAAS.fromSource, src))

        # Service characteristics.
        if offer.target_vertical and offer.target_vertical.value:
            self._add_characteristic(
                g, cfs, "vertical", SLAAS.TargetVerticalCharacteristic, offer.target_vertical
            )
        if offer.isolation and offer.isolation.value:
            self._add_characteristic(
                g, cfs, "isolation", SLAAS.IsolationCharacteristic, offer.isolation
            )
        if offer.slice_type and offer.slice_type.value:
            self._add_characteristic(
                g, cfs, "slicetype", SLAAS.SliceTypeCharacteristic, offer.slice_type
            )
        for i, char in enumerate(offer.service_characteristics):
            self._add_characteristic(
                g, cfs, f"char{i}", SLAAS.ServiceCharacteristic, char
            )

        # SLS + SLOs.
        if offer.slos:
            sls = SLAAS[_safe(f"{offer.cfs_id}_SLS")]
            g.add((sls, RDF.type, SLAAS.ServiceLevelSpecification))
            g.add((cfs, SLAAS.hasServiceLevelSpecification, sls))
            for i, slo in enumerate(offer.slos):
                self._add_slo(g, sls, offer.cfs_id, i, slo)

        # Candidate NST mappings.
        for match in offer.candidate_nst:
            g.add((cfs, SLAAS.mappedToCandidateNST, self.nst_uri(match.nst_id)))

        return g

    def _add_characteristic(self, g, cfs, suffix, cls, field) -> None:
        node = SLAAS[_safe(f"{cfs.split('#')[-1]}_{suffix}")]
        g.add((node, RDF.type, cls))
        g.add((node, SLAAS.hasValue, Literal(field.value)))
        g.add((node, SLAAS.valueStatus, Literal(field.status.value)))
        if field.inference_strength:
            g.add((node, SLAAS.inferenceStrength, Literal(field.inference_strength.value)))
        for ev in field.evidence:
            ev_node = SLAAS[_safe(f"{node.split('#')[-1]}_ev_{ev.source_id}")]
            g.add((ev_node, RDF.type, SLAAS.Evidence))
            g.add((ev_node, SLAAS.snippet, Literal(ev.snippet)))
            g.add((node, SLAAS.supportedByEvidence, ev_node))
        g.add((cfs, SLAAS.hasServiceCharacteristic, node))

    def _add_slo(self, g, sls, cfs_id, idx, slo: ServiceLevelObjective) -> None:
        node = SLAAS[_safe(f"{cfs_id}_SLO_{idx}")]
        g.add((node, RDF.type, _SLO_CLASS.get(slo.kind.value, SLAAS.ServiceLevelObjective)))
        g.add((sls, SLAAS.hasSLO, node))
        f = slo.field
        if f.value:
            g.add((node, SLAAS.hasValue, Literal(f.value)))
        g.add((node, SLAAS.valueStatus, Literal(f.status.value)))
        if f.quantitative_value is not None:
            g.add((node, SLAAS.quantitativeValue, Literal(f.quantitative_value, datatype=XSD.decimal)))
            if f.unit:
                g.add((node, SLAAS.unit, Literal(f.unit)))
        if f.inference_strength:
            g.add((node, SLAAS.inferenceStrength, Literal(f.inference_strength.value)))
        for ev in f.evidence:
            ev_node = SLAAS[_safe(f"{node.split('#')[-1]}_ev_{ev.source_id}")]
            g.add((ev_node, RDF.type, SLAAS.Evidence))
            g.add((ev_node, SLAAS.snippet, Literal(ev.snippet)))
            g.add((node, SLAAS.supportedByEvidence, ev_node))

    def add_nst(self, nst: NetworkSliceTemplate, graph: Graph | None = None) -> Graph:
        g = graph if graph is not None else self.graph
        node = self.nst_uri(nst)
        g.add((node, RDF.type, SLAAS.NetworkSliceTemplate))
        g.add((node, RDFS.label, Literal(nst.name)))
        g.add((node, SLAAS.nstId, Literal(nst.nst_id)))
        g.add((node, SLAAS.sNssai, Literal(nst.s_nssai)))
        return g

    def offer_to_ttl(
        self, offer: CFSOffer, candidate_nsts: list[NetworkSliceTemplate] | None = None
    ) -> str:
        g = self._new_graph()
        self.add_offer(offer, g)
        # Include minimal identifiers for referenced NSTs so the offer graph is
        # self-consistent under RDFS inference (range of mappedToCandidateNST).
        for nst in candidate_nsts or []:
            self.add_nst(nst, g)
        return g.serialize(format="turtle")

    def serialize(self, fmt: str = "turtle") -> str:
        return self.graph.serialize(format=fmt)
