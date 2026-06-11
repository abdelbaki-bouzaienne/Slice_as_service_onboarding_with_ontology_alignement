import pytest

from slice_onboarding.catalog.nst_catalog import NSTCatalog
from slice_onboarding.models.common import (
    IsolationLevel,
    ResourceSharingLevel,
    SliceType,
)
from slice_onboarding.models.nst import (
    NetworkSliceTemplate,
    SliceProfile,
)


def _minimal_profile() -> SliceProfile:
    return SliceProfile(
        isolation_level=IsolationLevel.SHARED,
        resource_sharing=ResourceSharingLevel.SHARED,
    )


def test_v2x_maps_to_sst_4():
    nst = NetworkSliceTemplate(
        nst_id="NST-X", name="x", family="V2X", slice_type=SliceType.V2X,
        slice_profile=_minimal_profile(),
    )
    assert nst.sst == 4


def test_contradictory_sst_rejected():
    with pytest.raises(ValueError):
        NetworkSliceTemplate(
            nst_id="NST-Y", name="y", family="V2X", slice_type=SliceType.V2X, sst=1,
            slice_profile=_minimal_profile(),
        )


def test_s_nssai_composition():
    nst = NetworkSliceTemplate(
        nst_id="NST-Z", name="z", family="URLLC", slice_type=SliceType.URLLC, sd="000010",
        slice_profile=_minimal_profile(),
    )
    assert nst.s_nssai == "2-000010"


def test_reference_catalog_is_consistent():
    catalog = NSTCatalog()
    assert len(catalog) >= 10
    families = {n.family for n in catalog.all()}
    assert {"URLLC", "V2X", "Private Network", "6G-ready"}.issubset(families)
    # All standardized slice types have the correct SST.
    for n in catalog.all():
        if n.slice_type == SliceType.V2X:
            assert n.sst == 4
        if n.slice_type == SliceType.EMBB:
            assert n.sst == 1


def test_catalog_json_roundtrip(tmp_path):
    catalog = NSTCatalog()
    path = tmp_path / "nst.json"
    catalog.to_json(path)
    reloaded = NSTCatalog.from_json(path)
    assert len(reloaded) == len(catalog)
    assert reloaded.get("NST-004").sst == 4
