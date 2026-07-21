import os
import sys
import unittest
from pathlib import Path

os.environ["ENVIRONMENT"] = "test"

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from app.domains.auth.security import decode_access_token
from app.domains.auth.service import authenticate
from app.infrastructure.database import get_db, reset_db_for_tests
from app.shared.schemas import LoginRequest


class AuthTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        reset_db_for_tests()

    def test_login_returns_token_for_valid_credentials(self) -> None:
        with next(get_db()) as db:
            response = authenticate(LoginRequest(username="admin", password="admin12345"), db=db)
            self.assertEqual(response.token_type, "bearer")
            self.assertTrue(response.access_token)

    def test_decoded_token_contains_role(self) -> None:
        with next(get_db()) as db:
            response = authenticate(LoginRequest(username="cashier", password="cashier123"), db=db)
            payload = decode_access_token(response.access_token)
            self.assertEqual(payload["role"], "cashier")

    def test_invalid_credentials_are_rejected(self) -> None:
        with next(get_db()) as db:
            with self.assertRaises(ValueError):
                authenticate(LoginRequest(username="unknown", password="wrong"), db=db)


if __name__ == "__main__":
    unittest.main()
