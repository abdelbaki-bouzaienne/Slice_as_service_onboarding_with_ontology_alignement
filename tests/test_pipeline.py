from slice_onboarding.catalog.cfs_catalog import SAMPLE_SOURCES, SourceDocument
from slice_onboarding.models.common import ValueStatus
from slice_onboarding.pipeline import OnboardingPipeline


def test_end_to_end_manufacturing_offer():
    pipeline = OnboardingPipeline()
    src = SourceDocument(
        source_id="SRC-T1",
        title="Private 5G for manufacturing",
        text=(
            "Private 5G network slicing service for manufacturing, with ultra-reliable "
            "connectivity, deterministic latency, guaranteed bandwidth and secure isolation."
        ),
        origin="brochure",
    )
    res = pipeline.onboard_source(src)
    assert len(res.results) == 1
    r = res.results[0]

    # SHACL conformance + onboarding succeeded.
    assert r.shacl.conforms is True
    assert r.onboarded is True
    assert len(pipeline.cfs_catalog) == 1

    # No hallucinations and full grounding.
    assert r.metrics.hallucination_count == 0
    assert r.metrics.grounded_ratio == 1.0

    # URLLC-family NSTs (private/industrial) should be top candidates.
    nst_ids = [m.nst_id for m in r.offer.candidate_nst]
    assert any(x in nst_ids for x in {"NST-002", "NST-006", "NST-010"})

    # Latency is qualitative (no number given), throughput qualitative too.
    lat = [s for s in r.offer.slos if s.kind.value == "LatencySLO"][0]
    assert lat.field.quantitative_value is None
    assert lat.field.status == ValueStatus.EXPLICIT


def test_sample_sources_all_onboard():
    pipeline = OnboardingPipeline()
    for src in SAMPLE_SOURCES:
        res = pipeline.onboard_source(src)
        for r in res.results:
            assert r.shacl.conforms is True
            assert r.metrics.hallucination_count == 0
    assert len(pipeline.cfs_catalog) == len(SAMPLE_SOURCES)


def test_ttl_is_valid_turtle():
    import rdflib

    pipeline = OnboardingPipeline()
    res = pipeline.onboard_source(SAMPLE_SOURCES[0])
    ttl = res.results[0].ttl
    g = rdflib.Graph().parse(data=ttl, format="turtle")
    assert len(g) > 0
