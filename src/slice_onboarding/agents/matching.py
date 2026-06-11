"""NST matching agent: rank compatible NSTs for a CFS offer (deterministic)."""

from __future__ import annotations

from slice_onboarding.catalog.nst_catalog import NSTCatalog
from slice_onboarding.models.cfs import CFSOffer, NSTMatch
from slice_onboarding.models.common import IsolationLevel, SliceType, ValueStatus, Vertical
from slice_onboarding.models.nst import NetworkSliceTemplate
from slice_onboarding.rag.retriever import HybridRetriever


class NSTMatchingAgent:
    """Scores NSTs by combining structured field matches with RAG similarity."""

    def __init__(self, catalog: NSTCatalog, retriever: HybridRetriever | None = None) -> None:
        self.catalog = catalog
        self.retriever = retriever

    def run(self, offer: CFSOffer, top_k: int = 3) -> list[NSTMatch]:
        rag_scores = self._rag_scores(offer)
        matches: list[NSTMatch] = []
        for nst in self.catalog.active():
            score, rationale = self._score(offer, nst, rag_scores.get(nst.nst_id, 0.0))
            if score > 0:
                matches.append(NSTMatch(nst_id=nst.nst_id, score=round(score, 3), rationale=rationale))
        matches.sort(key=lambda m: m.score, reverse=True)
        return matches[:top_k]

    def _rag_scores(self, offer: CFSOffer) -> dict[str, float]:
        if self.retriever is None:
            return {}
        query = offer.service_description or (offer.name.value or "")
        result = self.retriever.retrieve(query, top_k=10)
        return {sp.passage.doc_id: sp.score for sp in result.passages}

    def _score(
        self, offer: CFSOffer, nst: NetworkSliceTemplate, rag_score: float
    ) -> tuple[float, list[str]]:
        score = 0.0
        rationale: list[str] = []

        # Slice type alignment.
        if offer.slice_type and offer.slice_type.value:
            try:
                st = SliceType(offer.slice_type.value)
            except ValueError:
                st = None
            if st is not None and st == nst.slice_type:
                weight = 0.4 if offer.slice_type.status == ValueStatus.EXPLICIT else 0.25
                score += weight
                rationale.append(f"slice_type {st.value} matches ({offer.slice_type.status.value})")

        # Vertical alignment.
        if offer.target_vertical and offer.target_vertical.value:
            try:
                vert = Vertical(offer.target_vertical.value)
            except ValueError:
                vert = None
            if vert is not None and vert in nst.target_verticals:
                score += 0.3
                rationale.append(f"vertical {vert.value} supported by NST")

        # Isolation alignment.
        if offer.isolation and offer.isolation.value:
            try:
                iso = IsolationLevel(offer.isolation.value)
            except ValueError:
                iso = None
            if iso is not None and self._isolation_compatible(iso, nst.slice_profile.isolation_level):
                score += 0.15
                rationale.append(
                    f"isolation {iso.value} compatible with NST {nst.slice_profile.isolation_level.value}"
                )

        # Latency expectation: any latency SLO favors low-latency NSTs.
        if any(s.kind.value == "LatencySLO" for s in offer.slos):
            lat = nst.service_profile.latency.value_ms
            if lat is not None and lat <= 10:
                score += 0.1
                rationale.append(f"NST latency {lat}ms suits latency-sensitive offer")

        # RAG semantic similarity boost.
        if rag_score > 0:
            boost = min(rag_score, 0.5) * 0.2
            score += boost
            rationale.append(f"semantic similarity {rag_score:.2f}")

        return score, rationale

    @staticmethod
    def _isolation_compatible(requested: IsolationLevel, provided: IsolationLevel) -> bool:
        order = [IsolationLevel.SHARED, IsolationLevel.PARTIAL, IsolationLevel.DEDICATED, IsolationLevel.FULL]
        return order.index(provided) >= order.index(requested)
