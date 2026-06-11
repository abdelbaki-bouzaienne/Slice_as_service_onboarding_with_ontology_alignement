"""Controlled vocabularies shared by the NST/CFS catalogs and the ontology.

These enumerations implement *Layer 3* of the ontology (controlled vocabularies)
and are reused everywhere so that the catalogs, the extraction rules and the
generated RDF all speak the same language.
"""

from __future__ import annotations

from enum import Enum


class SliceType(str, Enum):
    """3GPP Slice/Service Type (SST) families.

    SST numeric values follow 3GPP TS 23.501: eMBB=1, URLLC=2, MIoT=3, V2X=4.
    This intentionally fixes the V2X inconsistency flagged in review: V2X maps to
    SST=4, never SST=1.
    """

    EMBB = "eMBB"
    URLLC = "URLLC"
    MIOT = "MIoT"
    V2X = "V2X"
    HMTC = "HMTC"
    OPERATOR_SPECIFIC = "OperatorSpecific"


#: Standardized SST numeric code per slice type (3GPP TS 23.501 Table 5.15.2.2-1).
SST_BY_SLICE_TYPE: dict[SliceType, int] = {
    SliceType.EMBB: 1,
    SliceType.URLLC: 2,
    SliceType.MIOT: 3,
    SliceType.V2X: 4,
    SliceType.HMTC: 5,
    # OperatorSpecific SSTs live in the 128-255 range; the concrete value is
    # template-defined, so it is not fixed here.
}


class IsolationLevel(str, Enum):
    SHARED = "SHARED"
    PARTIAL = "PARTIAL"
    DEDICATED = "DEDICATED"
    FULL = "FULL"


class ResourceSharingLevel(str, Enum):
    SHARED = "SHARED"
    NON_SHARED = "NON_SHARED"


class DeploymentModel(str, Enum):
    PUBLIC_NETWORK = "PublicNetwork"
    PRIVATE_NETWORK = "PrivateNetwork"
    HYBRID = "Hybrid"
    EDGE_HOSTED = "EdgeHosted"


class Vertical(str, Enum):
    INDUSTRIAL_AUTOMATION = "IndustrialAutomation"
    HEALTHCARE = "Healthcare"
    AUTOMOTIVE = "Automotive"
    MEDIA = "Media"
    GAMING = "Gaming"
    SMART_CITY = "SmartCity"
    ENERGY = "Energy"
    PUBLIC_SAFETY = "PublicSafety"
    GENERIC = "Generic"


class LifecycleStatus(str, Enum):
    DRAFT = "Draft"
    VALIDATED = "Validated"
    ACTIVE = "Active"
    DEPRECATED = "Deprecated"
    RETIRED = "Retired"


class ValueStatus(str, Enum):
    """Provenance status for every extracted field (evidence grounding)."""

    EXPLICIT = "Explicit"
    INFERRED = "Inferred"
    NOT_SPECIFIED = "NotSpecified"


class InferenceStrength(str, Enum):
    STRONG = "Strong"
    PLAUSIBLE = "Plausible"
    SPECULATIVE = "Speculative"
