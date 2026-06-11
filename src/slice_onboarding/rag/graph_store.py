"""Graph store abstraction for NST -> NSI -> NSSI -> NF style relations.

The default :class:`InMemoryGraphStore` keeps a simple labelled directed graph so
relation queries work without Neo4j/GraphDB. A real deployment can implement the
same protocol against Neo4j or an RDF triple store.
"""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class Edge:
    src: str
    relation: str
    dst: str


class GraphStore(Protocol):
    def add_node(self, node_id: str, **attrs: str) -> None: ...
    def add_edge(self, src: str, relation: str, dst: str) -> None: ...
    def neighbors(self, node_id: str, relation: str | None = None) -> list[Edge]: ...


class InMemoryGraphStore:
    def __init__(self) -> None:
        self._nodes: dict[str, dict[str, str]] = {}
        self._out: dict[str, list[Edge]] = defaultdict(list)
        self._in: dict[str, list[Edge]] = defaultdict(list)

    def add_node(self, node_id: str, **attrs: str) -> None:
        self._nodes.setdefault(node_id, {}).update(attrs)

    def add_edge(self, src: str, relation: str, dst: str) -> None:
        self._nodes.setdefault(src, {})
        self._nodes.setdefault(dst, {})
        edge = Edge(src=src, relation=relation, dst=dst)
        self._out[src].append(edge)
        self._in[dst].append(edge)

    def node_attrs(self, node_id: str) -> dict[str, str]:
        return self._nodes.get(node_id, {})

    def neighbors(self, node_id: str, relation: str | None = None) -> list[Edge]:
        edges = self._out.get(node_id, [])
        if relation is None:
            return list(edges)
        return [e for e in edges if e.relation == relation]

    def predecessors(self, node_id: str, relation: str | None = None) -> list[Edge]:
        edges = self._in.get(node_id, [])
        if relation is None:
            return list(edges)
        return [e for e in edges if e.relation == relation]

    def __len__(self) -> int:
        return len(self._nodes)
