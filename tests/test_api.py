from fastapi.testclient import TestClient

from slice_onboarding.api.app import app

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    assert r.json()["nst_count"] >= 10


def test_index_page():
    r = client.get("/")
    assert r.status_code == 200
    assert "Slice-as-a-Service Onboarding" in r.text


def test_list_nst():
    r = client.get("/api/nst")
    assert r.status_code == 200
    data = r.json()
    v2x = [n for n in data if n["slice_type"] == "V2X"]
    assert v2x and v2x[0]["sst"] == 4


def test_onboard_endpoint():
    r = client.post(
        "/api/onboard",
        json={
            "title": "URLLC for Robotics",
            "text": "URLLC slice for factory automation with ultra-low latency and secure isolation.",
        },
    )
    assert r.status_code == 200
    body = r.json()
    assert body["results"]
    result = body["results"][0]
    assert result["shacl_conforms"] is True
    assert result["metrics"]["hallucination_count"] == 0
    assert result["candidate_nst"]
    assert "ConcreteCFSS" in result["ttl"]
