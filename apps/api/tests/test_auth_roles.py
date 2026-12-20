import os
import sys
import unittest
from pathlib import Path

os.environ["ENVIRONMENT"] = "test"

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from fastapi.testclient import TestClient

from app.infrastructure.database import reset_db_for_tests
from app.main import app


class AuthRoleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        reset_db_for_tests()
        cls.client = TestClient(app)

    def setUp(self) -> None:
        reset_db_for_tests()

    def test_protected_route_requires_token(self) -> None:
        response = self.client.get("/api/v1/users/me")
        self.assertEqual(response.status_code, 401)

    def test_login_route_is_public(self) -> None:
        response = self.client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin12345"},
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("access_token", data)
        self.assertEqual(data["role"], "admin")

    def test_me_with_token(self) -> None:
        login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "cashier", "password": "cashier123"},
        )
        token = login.json()["access_token"]
        response = self.client.get(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["role"], "cashier")

    def test_turnos_history_is_admin_only(self) -> None:
        cashier_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "cashier", "password": "cashier123"},
        )
        admin_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin12345"},
        )

        cashier_response = self.client.get(
            "/api/v1/cashier/turnos",
            headers={
                "Authorization": f"Bearer {cashier_login.json()['access_token']}"
            },
        )
        admin_response = self.client.get(
            "/api/v1/cashier/turnos",
            headers={"Authorization": f"Bearer {admin_login.json()['access_token']}"},
        )

        self.assertEqual(cashier_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)

    def test_creating_promoter_accounts_is_admin_only(self) -> None:
        cashier_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "cashier", "password": "cashier123"},
        )
        cashier_response = self.client.post(
            "/api/v1/cashier/promoters",
            headers={
                "Authorization": f"Bearer {cashier_login.json()['access_token']}"
            },
            json={
                "name": "Promotor No Autorizado",
                "username": "promotor-no-autorizado",
            },
        )
        admin_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin12345"},
        )
        admin_response = self.client.post(
            "/api/v1/cashier/promoters",
            headers={"Authorization": f"Bearer {admin_login.json()['access_token']}"},
            json={
                "name": "Promotor Creado por Admin",
                "username": "promotor-creado-admin",
            },
        )

        self.assertEqual(cashier_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)

    def test_business_day_detail_counts_open_and_not_started_shifts(self) -> None:
        cashier_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "cashier", "password": "cashier123"},
        )
        cashier_headers = {
            "Authorization": f"Bearer {cashier_login.json()['access_token']}"
        }
        day = self.client.get("/api/v1/cashier/state", headers=cashier_headers).json()
        admin_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin12345"},
        )
        admin_headers = {
            "Authorization": f"Bearer {admin_login.json()['access_token']}"
        }
        create_promoter_response = self.client.post(
            "/api/v1/cashier/promoters",
            headers=admin_headers,
            json={"name": "Promotor Pendiente", "username": "promotor-pendiente"},
        )
        self.assertEqual(create_promoter_response.status_code, 200)
        self.assertEqual(create_promoter_response.json()["status"], "not_started")
        self.assertEqual(create_promoter_response.json()["startedAt"], "")

        response = self.client.get(
            f"/api/v1/cashier/days/{day['date']}", headers=admin_headers
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["shiftCounts"]["open"], 1)
        self.assertEqual(response.json()["shiftCounts"]["notStarted"], 1)

    def test_audit_events_are_admin_only(self) -> None:
        promoter_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "promoter", "password": "promoter123"},
        )
        admin_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin12345"},
        )

        promoter_response = self.client.get(
            "/api/v1/audit/events",
            headers={
                "Authorization": f"Bearer {promoter_login.json()['access_token']}"
            },
        )
        admin_response = self.client.get(
            "/api/v1/audit/events",
            headers={"Authorization": f"Bearer {admin_login.json()['access_token']}"},
        )

        self.assertEqual(promoter_response.status_code, 403)
        self.assertEqual(admin_response.status_code, 200)

    def test_kitchen_and_door_endpoints_reject_promoters(self) -> None:
        promoter_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "promoter", "password": "promoter123"},
        )
        token = promoter_login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        kitchen_response = self.client.get(
            "/api/v1/kitchen/state", headers=headers
        )
        door_response = self.client.get("/api/v1/door/state", headers=headers)

        self.assertEqual(kitchen_response.status_code, 403)
        self.assertEqual(door_response.status_code, 403)

    def test_admin_can_create_and_deactivate_another_admin(self) -> None:
        admin_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin12345"},
        )
        admin_token = admin_login.json()["access_token"]
        create_response = self.client.post(
            "/api/v1/users/",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "username": "secondary-admin",
                "email": "secondary-admin@example.test",
                "password": "securepass123",
                "role": "admin",
                "name": "Secondary Admin",
            },
        )
        self.assertEqual(create_response.status_code, 200)

        secondary_login = self.client.post(
            "/api/v1/auth/login",
            json={"username": "secondary-admin", "password": "securepass123"},
        )
        secondary_token = secondary_login.json()["access_token"]
        deactivate_response = self.client.patch(
            "/api/v1/users/1/status",
            headers={"Authorization": f"Bearer {secondary_token}"},
            json={"status": "inactive"},
        )
        self.assertEqual(deactivate_response.status_code, 200)

        self_response = self.client.patch(
            f"/api/v1/users/{create_response.json()['id']}/status",
            headers={"Authorization": f"Bearer {secondary_token}"},
            json={"status": "inactive"},
        )
        self.assertEqual(self_response.status_code, 403)


if __name__ == "__main__":
    unittest.main()
