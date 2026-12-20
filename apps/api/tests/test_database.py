import os
import sys
import unittest
from pathlib import Path

from sqlalchemy import create_engine

os.environ["ENVIRONMENT"] = "test"

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from app.infrastructure.database import _normalize_postgres_url


class PostgresUrlTests(unittest.TestCase):
    def test_psycopg3_url_is_normalized_to_installed_driver(self) -> None:
        url = "postgresql+psycopg://user:pass@db.example/neondb?sslmode=require"

        normalized_url = _normalize_postgres_url(url)
        engine = create_engine(normalized_url)
        try:
            self.assertEqual(
                normalized_url,
                "postgresql+psycopg2://user:pass@db.example/neondb?sslmode=require",
            )
            self.assertEqual(engine.dialect.driver, "psycopg2")
        finally:
            engine.dispose()

    def test_async_psycopg_url_uses_installed_sync_driver(self) -> None:
        url = "postgresql+psycopg_async://user:pass@db.example/neondb"

        self.assertEqual(
            _normalize_postgres_url(url),
            "postgresql+psycopg2://user:pass@db.example/neondb",
        )

    def test_legacy_postgres_scheme_is_normalized(self) -> None:
        url = "postgres://user:pass@db.example/neondb?sslmode=require"

        self.assertEqual(
            _normalize_postgres_url(url),
            "postgresql+psycopg2://user:pass@db.example/neondb?sslmode=require",
        )
