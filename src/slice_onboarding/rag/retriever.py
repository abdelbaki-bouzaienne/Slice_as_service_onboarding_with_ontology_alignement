"""Hybrid retriever combining vector passages and graph relations.

It indexes the NST catalog into both stores so the NST-matching agent can ground
its decisions on (a) semantically similar NST descriptions and (b) the explicit
NST -> SliceProfile -> SubnetSliceProfile relations.
"""

from __future__ import annotations

from dataclasses import dataclass

from slice_onboarding.catalog.nst_catalog import NSTCatalog
from slice_onboarding.rag.graph_store import InMemoryGraphStore
from slice_onboarding.rag.vector_store import InMemoryVectorStore, Passage, ScoredPassage


@dataclass
class HybridResult:
    passages: list[ScoredPassage]
    related_nodes: list[str]


class HybridRetriever:
    def __init__(
        self,
        vector_store: InMemoryVectorStore | None = None,
        graph_store: InMemoryGraphStore | None = None,
    ) -> None:
        self.vector_store = vector_store or InMemoryVectorStore()
        self.graph_store = graph_store or InMemoryGraphStore()

    def index_nst_catalog(self, catalog: NSTCatalog) -> None:
        for nst in catalog.all():
            text = " ".join(
                filter(
                    None,
                    [
                        nst.name,
                        nst.description,
                        nst.slice_type.value,
                        " ".join(v.value for v in nst.target_verticals),
                        " ".join(nst.gst_mapping.values()),
                    ],
                )
            )
            self.vector_store.add(
                Passage(doc_id=nst.nst_id, text=text, metadata={"name": nst.name})
            )
            self.graph_store.add_node(nst.nst_id, name=nst.name, type="NST")
            sp = f"{nst.nst_id}:SliceProfile"
            self.graph_store.add_edge(nst.nst_id, "hasSliceProfile", sp)
            for prof in nst.slice_profile.subnet_profiles:
                nssi = f"{nst.nst_id}:{prof.domain}"
                self.graph_store.add_edge(sp, "decomposedInto", nssi)

    def retrieve(self, query: str, top_k: int = 5) -> HybridResult:
        passages = self.vector_store.search(query, top_k=top_k)
        related: list[str] = []
        for sp in passages:
            for edge in self.graph_store.neighbors(sp.passage.doc_id):
                related.append(edge.dst)
        return HybridResult(passages=passages, related_nodes=related)
