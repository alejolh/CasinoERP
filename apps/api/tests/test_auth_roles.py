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


if __name__ == "__main__":
    unittest.main()
