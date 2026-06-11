"""Slice-as-a-Service onboarding with ontology alignment.

This package implements a rigorous methodology to onboard "Slice as a Service"
offers:

* a technical **NST catalog** (network slice templates),
* a client-facing **CFS catalog** (service offers / ConcreteCFSS),
* an **ontology** (TMF/GST/3GPP inspired) that bridges the two,
* an **agent pipeline** that extracts CFS fields from heterogeneous sources with
  evidence grounding, verifies them, aligns them to the ontology, matches them
  to compatible NSTs, prepares a human-review record, and *deterministically*
  generates validated TTL/RDF, and
* a **hybrid RAG** layer (vector + graph) used to ground extraction and reason
  over NST -> NSI -> NSSI -> NF relationships.
"""

__version__ = "0.1.0"
