"""Vector store abstraction.

The default :class:`InMemoryVectorStore` uses a dependency-free, deterministic
bag-of-words cosine similarity so the system runs and is testable without Qdrant
or a heavyweight embedding model. A real deployment can drop in a Qdrant-backed
implementation behind the same :class:`VectorStore` protocol.
"""

from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass, field
from typing import Protocol


@dataclass
class Passage:
    doc_id: str
    text: str
    metadata: dict[str, str] = field(default_factory=dict)


@dataclass
class ScoredPassage:
    passage: Passage
    score: float


_TOKEN = re.compile(r"[a-z0-9]+")


def _tokens(text: str) -> list[str]:
    return _TOKEN.findall(text.lower())


def _vec(text: str) -> Counter[str]:
    return Counter(_tokens(text))


def _cosine(a: Counter[str], b: Counter[str]) -> float:
    if not a or not b:
        return 0.0
    common = set(a) & set(b)
    dot = sum(a[t] * b[t] for t in common)
    na = math.sqrt(sum(v * v for v in a.values()))
    nb = math.sqrt(sum(v * v for v in b.values()))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


class VectorStore(Protocol):
    def add(self, passage: Passage) -> None: ...
    def search(self, query: str, top_k: int = 5) -> list[ScoredPassage]: ...


class InMemoryVectorStore:
    def __init__(self) -> None:
        self._passages: list[Passage] = []
        self._vectors: list[Counter[str]] = []

    def add(self, passage: Passage) -> None:
        self._passages.append(passage)
        self._vectors.append(_vec(passage.text))

    def add_many(self, passages: list[Passage]) -> None:
        for p in passages:
            self.add(p)

    def search(self, query: str, top_k: int = 5) -> list[ScoredPassage]:
        qv = _vec(query)
        scored = [
            ScoredPassage(passage=p, score=_cosine(qv, v))
            for p, v in zip(self._passages, self._vectors, strict=True)
        ]
        scored.sort(key=lambda s: s.score, reverse=True)
        return [s for s in scored if s.score > 0][:top_k]

    def __len__(self) -> int:
        return len(self._passages)
