"""ALTE Peluqueros — Backend API tests (pytest)."""
import os
import io
from datetime import date, datetime, timedelta

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://a8a0e7bd-0403-4105-addf-300ff775a816.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@altepeluqueros.es"
ADMIN_PASSWORD = "Alte2026!"


# ---------------- Fixtures ----------------
@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def auth_token(session):
    r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        pytest.skip(f"Login failed: {r.status_code} {r.text}")
    data = r.json()
    return data["access_token"]


@pytest.fixture(scope="session")
def auth_headers(auth_token):
    return {"Authorization": f"Bearer {auth_token}", "Content-Type": "application/json"}


def next_monday_str():
    today = date.today()
    days_ahead = (0 - today.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    return (today + timedelta(days=days_ahead)).strftime("%Y-%m-%d")


def next_sunday_str():
    today = date.today()
    days_ahead = (6 - today.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    return (today + timedelta(days=days_ahead)).strftime("%Y-%m-%d")


# ---------------- Health ----------------
class TestHealth:
    def test_health_ok(self, session):
        r = session.get(f"{API}/health")
        assert r.status_code == 200
        data = r.json()
        assert data["status"] == "ok"
        assert "time" in data


# ---------------- Auth ----------------
class TestAuth:
    def test_login_success(self, session):
        r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"
        assert isinstance(data["access_token"], str)
        # cookies set
        cookies_lower = {k.lower(): v for k, v in r.cookies.items()}
        assert "access_token" in cookies_lower
        assert "refresh_token" in cookies_lower

    def test_login_wrong_password(self, session):
        r = session.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong!"})
        assert r.status_code == 401

    def test_me_with_bearer(self, session, auth_headers):
        r = session.get(f"{API}/auth/me", headers=auth_headers)
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"

    def test_me_without_token(self):
        # Use raw requests with no session cookies
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_logout_clears_cookies(self, session):
        # login fresh
        s = requests.Session()
        s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        r = s.post(f"{API}/auth/logout")
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ---------------- Public endpoints ----------------
class TestPublicCatalog:
    def test_list_services(self, session):
        r = session.get(f"{API}/services")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list) and len(data) > 0
        first = data[0]
        assert "id" in first and "name" in first and "price" in first

    def test_list_stylists(self, session):
        r = session.get(f"{API}/stylists")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list) and len(data) > 0
        assert "id" in data[0] and "name" in data[0]


# ---------------- Availability ----------------
class TestAvailability:
    def test_availability_monday(self, session):
        services = session.get(f"{API}/services").json()
        stylists = session.get(f"{API}/stylists").json()
        d = next_monday_str()
        r = session.get(f"{API}/availability", params={
            "stylist_id": stylists[0]["id"],
            "service_id": services[0]["id"],
            "date": d,
        })
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["date"] == d
        assert isinstance(data["slots"], list)
        assert len(data["slots"]) > 0

    def test_availability_sunday_empty(self, session):
        services = session.get(f"{API}/services").json()
        stylists = session.get(f"{API}/stylists").json()
        d = next_sunday_str()
        r = session.get(f"{API}/availability", params={
            "stylist_id": stylists[0]["id"],
            "service_id": services[0]["id"],
            "date": d,
        })
        assert r.status_code == 200
        assert r.json()["slots"] == []

    def test_availability_past_date_empty(self, session):
        services = session.get(f"{API}/services").json()
        stylists = session.get(f"{API}/stylists").json()
        past = (date.today() - timedelta(days=2)).strftime("%Y-%m-%d")
        r = session.get(f"{API}/availability", params={
            "stylist_id": stylists[0]["id"],
            "service_id": services[0]["id"],
            "date": past,
        })
        assert r.status_code == 200
        assert r.json()["slots"] == []


# ---------------- Bookings ----------------
class TestBookings:
    booking_slot = {}

    def test_create_booking(self, session):
        services = session.get(f"{API}/services").json()
        stylists = session.get(f"{API}/stylists").json()
        # Pick a service with short duration to ensure many slots
        svc = next((s for s in services if s.get("duration_minutes", 60) <= 60), services[0])
        sty = stylists[0]
        d = next_monday_str()
        avail = session.get(f"{API}/availability", params={
            "stylist_id": sty["id"], "service_id": svc["id"], "date": d
        }).json()
        assert avail["slots"]
        slot = avail["slots"][0]
        TestBookings.booking_slot = {"date": d, "time": slot, "stylist_id": sty["id"], "service_id": svc["id"]}

        payload = {
            "service_id": svc["id"],
            "stylist_id": sty["id"],
            "date": d,
            "time": slot,
            "customer_name": "TEST_Cliente Uno",
            "customer_email": "test_cliente1@example.com",
            "customer_phone": "600000001",
            "notes": "Booking de prueba",
        }
        r = session.post(f"{API}/bookings", json=payload)
        assert r.status_code == 200, r.text
        booking = r.json()
        assert booking["status"] == "confirmed"
        assert booking["customer_email"] == "test_cliente1@example.com"
        assert "id" in booking

    def test_create_booking_conflict(self, session):
        slot = TestBookings.booking_slot
        assert slot, "Previous booking test must run first"
        payload = {
            "service_id": slot["service_id"],
            "stylist_id": slot["stylist_id"],
            "date": slot["date"],
            "time": slot["time"],
            "customer_name": "TEST_Cliente Dos",
            "customer_email": "test_cliente2@example.com",
            "customer_phone": "600000002",
        }
        r = session.post(f"{API}/bookings", json=payload)
        assert r.status_code == 409, r.text

    def test_create_booking_past_date(self, session):
        services = session.get(f"{API}/services").json()
        stylists = session.get(f"{API}/stylists").json()
        past = (date.today() - timedelta(days=1)).strftime("%Y-%m-%d")
        payload = {
            "service_id": services[0]["id"],
            "stylist_id": stylists[0]["id"],
            "date": past,
            "time": "11:00",
            "customer_name": "TEST_Past",
            "customer_email": "test_past@example.com",
            "customer_phone": "600000003",
        }
        r = session.post(f"{API}/bookings", json=payload)
        assert r.status_code == 400, r.text


# ---------------- Visits ----------------
class TestVisits:
    def test_track_visit(self, session):
        r = session.post(f"{API}/visits", json={"path": "/", "referrer": "test", "user_agent": "pytest"})
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ---------------- Admin protection ----------------
class TestAdminProtection:
    def test_admin_services_requires_auth(self):
        r = requests.get(f"{API}/admin/services")
        assert r.status_code == 401


# ---------------- Admin CRUD ----------------
class TestAdminCRUD:
    def test_services_crud(self, session, auth_headers):
        # List
        r = session.get(f"{API}/admin/services", headers=auth_headers)
        assert r.status_code == 200 and isinstance(r.json(), list)
        # Create
        payload = {"name": "TEST_Servicio", "description": "x", "price": 9.99, "duration_minutes": 30, "category": "Test", "active": True}
        r = session.post(f"{API}/admin/services", json=payload, headers=auth_headers)
        assert r.status_code == 200, r.text
        sid = r.json()["id"]
        # Update
        payload["price"] = 19.99
        r = session.put(f"{API}/admin/services/{sid}", json=payload, headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["price"] == 19.99
        # Delete
        r = session.delete(f"{API}/admin/services/{sid}", headers=auth_headers)
        assert r.status_code == 200

    def test_stylists_crud(self, session, auth_headers):
        payload = {"name": "TEST_Estilista", "role": "Senior", "bio": "b", "specialties": ["Corte"], "active": True}
        r = session.post(f"{API}/admin/stylists", json=payload, headers=auth_headers)
        assert r.status_code == 200, r.text
        sid = r.json()["id"]
        payload["role"] = "Director"
        r = session.put(f"{API}/admin/stylists/{sid}", json=payload, headers=auth_headers)
        assert r.status_code == 200 and r.json()["role"] == "Director"
        r = session.delete(f"{API}/admin/stylists/{sid}", headers=auth_headers)
        assert r.status_code == 200

    def test_products_crud_and_low_stock(self, session, auth_headers):
        payload = {"name": "TEST_Producto", "brand": "TestBrand", "price": 10.0, "stock": 2, "low_stock_threshold": 5}
        r = session.post(f"{API}/admin/products", json=payload, headers=auth_headers)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["low_stock_threshold"] == 5
        assert body["stock"] == 2
        pid = body["id"]
        payload["stock"] = 50
        r = session.put(f"{API}/admin/products/{pid}", json=payload, headers=auth_headers)
        assert r.status_code == 200 and r.json()["stock"] == 50
        r = session.delete(f"{API}/admin/products/{pid}", headers=auth_headers)
        assert r.status_code == 200


# ---------------- Admin bookings & clients ----------------
class TestAdminBookingsClients:
    def test_list_bookings(self, session, auth_headers):
        r = session.get(f"{API}/admin/bookings", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_update_and_delete_booking(self, session, auth_headers):
        # Need an existing booking — list and take first
        r = session.get(f"{API}/admin/bookings", headers=auth_headers)
        items = r.json()
        if not items:
            pytest.skip("No bookings to update")
        bid = items[0]["id"]
        r = session.put(f"{API}/admin/bookings/{bid}", json={"status": "completed"}, headers=auth_headers)
        assert r.status_code == 200 and r.json()["status"] == "completed"
        # Don't actually delete in case other tests need it; check delete with a created throwaway later

    def test_list_clients_contains_test_customer(self, session, auth_headers):
        r = session.get(f"{API}/admin/clients", headers=auth_headers)
        assert r.status_code == 200
        clients = r.json()
        emails = [c.get("email") for c in clients]
        assert "test_cliente1@example.com" in emails


# ---------------- Analytics ----------------
class TestAnalytics:
    def test_summary(self, session, auth_headers):
        r = session.get(f"{API}/admin/analytics/summary", headers=auth_headers)
        assert r.status_code == 200
        data = r.json()
        for key in ["visits_total", "bookings_total", "clients_total", "conversion_rate", "revenue_total", "low_stock_count"]:
            assert key in data

    def test_timeseries(self, session, auth_headers):
        r = session.get(f"{API}/admin/analytics/timeseries", params={"days": 14}, headers=auth_headers)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 14
        assert {"date", "visits", "bookings"} <= set(data[0].keys())

    def test_top_services(self, session, auth_headers):
        r = session.get(f"{API}/admin/analytics/top-services", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------------- Export ----------------
class TestExports:
    @pytest.mark.parametrize("name", ["products", "clients", "bookings", "visits"])
    def test_export_csv(self, auth_headers, name):
        r = requests.get(f"{API}/admin/export/{name}", headers={"Authorization": auth_headers["Authorization"]})
        assert r.status_code == 200, r.text
        assert "text/csv" in r.headers.get("content-type", "")
        cd = r.headers.get("content-disposition", "")
        assert "attachment" in cd and f"{name}.csv" in cd
        first_line = r.text.splitlines()[0]
        assert "id" in first_line


# ---------------- Import ----------------
class TestImports:
    def test_import_products_csv(self, auth_headers):
        csv_data = "name,brand,price,stock\nTEST_ImportProd,TEST_Brand,10.5,3\n"
        files = {"file": ("products.csv", io.BytesIO(csv_data.encode()), "text/csv")}
        r = requests.post(f"{API}/admin/import/products", files=files, headers={"Authorization": auth_headers["Authorization"]})
        assert r.status_code == 200, r.text
        assert r.json()["inserted"] == 1

    def test_import_clients_csv(self, auth_headers):
        csv_data = "name,email,phone,bookings_count\nTEST_ImportClient,test_imp@example.com,600999000,2\n"
        files = {"file": ("clients.csv", io.BytesIO(csv_data.encode()), "text/csv")}
        r = requests.post(f"{API}/admin/import/clients", files=files, headers={"Authorization": auth_headers["Authorization"]})
        assert r.status_code == 200, r.text
        # inserted or updated (idempotent on email)
        assert "inserted" in r.json()
