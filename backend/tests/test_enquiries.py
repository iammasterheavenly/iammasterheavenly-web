"""Tests for the /services enquiry form API. Run from backend/: python -m pytest tests"""
import os
import sys
import tempfile
from pathlib import Path

# Fresh SQLite file and a founder password before the app modules load.
_db = Path(tempfile.mkdtemp()) / "test.db"
os.environ["DATABASE_URL"] = f"sqlite:///{_db.as_posix()}"
os.environ["FOUNDER_PASSWORD"] = "test-password"
os.environ["COOKIE_SECURE"] = "false"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest
from fastapi.testclient import TestClient

import enquiries
import main

GOOD = {
    "name": "Thandi M",
    "business": "Thandi's Salon",
    "service": "starter_site",
    "contact": "067 000 0000",
    "area": "Soweto",
    "message": "I need a simple website with prices and a WhatsApp button.",
    "consent": True,
}


@pytest.fixture(scope="module")
def client():
    with TestClient(main.app) as c:
        yield c


@pytest.fixture(autouse=True)
def reset_limit():
    enquiries._hits.clear()


def login(c):
    r = c.post("/api/founder/login", json={"password": "test-password"})
    assert r.status_code == 200, r.text


def test_submit_and_list(client):
    assert client.post("/api/enquiries", json=GOOD).status_code == 201
    assert client.get("/api/founder/enquiries").status_code == 401
    login(client)
    data = client.get("/api/founder/enquiries").json()
    item = next(i for i in data["items"] if i["name"] == "Thandi M")
    assert item["service_label"] == "Starter business website"
    assert item["status"] == "new" and item["consent"] is True
    assert data["counts"]["new"] >= 1


def test_consent_required(client):
    r = client.post("/api/enquiries", json={**GOOD, "consent": False})
    assert r.status_code == 422


def test_contact_must_be_phone_or_email(client):
    assert client.post("/api/enquiries", json={**GOOD, "contact": "call me"}).status_code == 422
    assert client.post("/api/enquiries", json={**GOOD, "contact": "thandi@example.co.za"}).status_code == 201


def test_honeypot_stores_nothing(client):
    login(client)
    before = len(client.get("/api/founder/enquiries").json()["items"])
    assert client.post("/api/enquiries", json={**GOOD, "website": "http://spam"}).status_code == 201
    assert len(client.get("/api/founder/enquiries").json()["items"]) == before


def test_status_update_and_delete(client):
    client.post("/api/enquiries", json={**GOOD, "name": "Delete Me"})
    login(client)
    uid = next(i["uid"] for i in client.get("/api/founder/enquiries").json()["items"] if i["name"] == "Delete Me")
    assert client.patch(f"/api/founder/enquiries/{uid}", json={"status": "contacted"}).status_code == 200
    assert client.patch(f"/api/founder/enquiries/{uid}", json={"status": "bogus"}).status_code == 422
    assert client.delete(f"/api/founder/enquiries/{uid}").status_code == 200
    assert client.delete(f"/api/founder/enquiries/{uid}").status_code == 404


def test_rate_limit(client):
    for _ in range(enquiries.LIMIT):
        assert client.post("/api/enquiries", json=GOOD).status_code == 201
    assert client.post("/api/enquiries", json=GOOD).status_code == 429


def test_enquiry_sent_is_a_tracked_feature(client):
    r = client.post("/api/analytics/track", json={"event": "feature_use", "feature": "enquiry_sent", "path": "/services", "session_id": "abcdefgh123"})
    assert r.status_code == 204
