import os
import sys
import unittest
from datetime import date, datetime, timezone
from pathlib import Path
from unittest.mock import patch

from alembic.config import Config
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

os.environ["ENVIRONMENT"] = "test"

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from app.core.config import settings
from app.domains.users.models import User
from app.domains.operations.schemas import business_now, business_today
from app.infrastructure.database import Base, _normalize_postgres_url, _seed_users


class PostgresUrlTests(unittest.TestCase):
    def test_alembic_uses_the_installed_postgres_driver(self) -> None:
        config = Config()
        database_url = _normalize_postgres_url(
            "postgresql://user:pa%40ss@db.example/neondb?sslmode=require"
        )
        config.set_main_option("sqlalchemy.url", database_url.replace("%", "%%"))
        engine = create_engine(config.get_main_option("sqlalchemy.url"))
        try:
            self.assertEqual(engine.dialect.driver, "psycopg2")
            self.assertEqual(
                config.get_main_option("sqlalchemy.url"),
                "postgresql+psycopg2://user:pa%40ss@db.example/neondb?sslmode=require",
            )
        finally:
            engine.dispose()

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

    def test_default_users_are_not_seeded_in_production(self) -> None:
        engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(engine)
        try:
            with Session(engine) as db:
                with patch.object(settings, "environment", "production"):
                    _seed_users(db)
                self.assertEqual(db.query(User).count(), 0)
        finally:
            engine.dispose()

    def test_business_time_uses_colombia_timezone(self) -> None:
        utc_instant = datetime(2026, 12, 20, 2, 0, tzinfo=timezone.utc)

        self.assertEqual(business_now(utc_instant).date(), date(2026, 12, 19))
        self.assertEqual(business_now(utc_instant).strftime("%H:%M"), "21:00")
        self.assertEqual(business_today(), business_now().date())
