from slice_onboarding.catalog.cfs_catalog import SourceDocument
from slice_onboarding.extraction.rule_based import RuleBasedExtractor
from slice_onboarding.models.cfs import SLOKind
from slice_onboarding.models.common import SliceType, ValueStatus, Vertical


def _extract(text: str, title="t"):
    src = SourceDocument(source_id="S1", title=title, text=text)
    return RuleBasedExtractor().extract(src, "CFS_TEST")


def test_qualitative_latency_not_invented():
    offer = _extract("ultra-low latency private 5G with guaranteed bandwidth")
    lat = [s for s in offer.slos if s.kind == SLOKind.LATENCY]
    assert lat and lat[0].field.quantitative_value is None
    assert lat[0].field.status == ValueStatus.EXPLICIT


def test_quantitative_latency_captured():
    offer = _extract("automotive V2X slice with 10 ms latency")
    lat = [s for s in offer.slos if s.kind == SLOKind.LATENCY]
    assert lat and lat[0].field.quantitative_value == 10.0
    assert lat[0].field.unit == "ms"


def test_vertical_explicit():
    offer = _extract("private 5G slice for Industry 4.0 factory automation")
    assert offer.target_vertical.value == Vertical.INDUSTRIAL_AUTOMATION.value
    assert offer.target_vertical.status == ValueStatus.EXPLICIT


def test_slice_type_inferred_from_semantics():
    offer = _extract("mission-critical ultra-reliable connectivity for robotics")
    assert offer.slice_type.value == SliceType.URLLC.value
    assert offer.slice_type.status == ValueStatus.INFERRED
    assert offer.slice_type.inference_strength is not None


def test_explicit_slice_type_preferred_over_inferred():
    offer = _extract("URLLC slice with ultra-reliable mission-critical guarantees")
    assert offer.slice_type.value == SliceType.URLLC.value
    assert offer.slice_type.status == ValueStatus.EXPLICIT


def test_evidence_is_grounded_in_source():
    text = "secure isolation private 5G for manufacturing"
    offer = _extract(text)
    for f in offer.all_fields():
        if f.name == "offer_name":
            continue
        for ev in f.evidence:
            assert ev.snippet.lower() in text.lower()
