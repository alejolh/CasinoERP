import os
import sys
import unittest
from pathlib import Path

os.environ["ENVIRONMENT"] = "test"

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from app.domains.auth.register_service import register_user
from app.infrastructure.database import get_db, reset_db_for_tests
from app.shared.schemas import UserCreateRequest


class RegistrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        reset_db_for_tests()

    def test_register_user_creates_account(self) -> None:
        with next(get_db()) as db:
            unique_username = f"tester_{os.getpid()}"
            payload = UserCreateRequest(
                username=unique_username,
                email=f"{unique_username}@casino.local",
                password="securepass123",
                role="cashier",
            )
            result = register_user(payload, db)
            self.assertEqual(result["username"], unique_username)
            self.assertEqual(result["role"], "cashier")


if __name__ == "__main__":
    unittest.main()
