from collections.abc import Generator
from pathlib import Path

from app.core.config import settings
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session, declarative_base, sessionmaker

Base = declarative_base()
engine = None
SessionLocal = None


def _sqlite_url_for_tests() -> str:
    db_path = Path(__file__).resolve().parents[3] / ".test.db"
    if db_path.exists():
        db_path.unlink()
    return f"sqlite:///{db_path.as_posix()}"


def _sqlite_url_for_dev() -> str:
    db_path = Path(__file__).resolve().parents[3] / ".dev.db"
    return f"sqlite:///{db_path.as_posix()}"


def _normalize_postgres_url(url: str) -> str:
    if url.lower().startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]

    parsed_url = make_url(url)
    if parsed_url.drivername.split("+", 1)[0].lower() == "postgresql":
        return parsed_url.set(drivername="postgresql+psycopg2").render_as_string(
            hide_password=False
        )

    return url


def _build_engine():
    if settings.is_test:
        return create_engine(
            _sqlite_url_for_tests(),
            future=True,
            connect_args={"check_same_thread": False},
        )

    url = settings.postgres_url.strip()

    # ── Modo SQLite para desarrollo local sin Docker ──────────────────────────
    # Activa con: POSTGRES_URL=sqlite en .env  (o cualquier valor que empiece con sqlite://)
    if url == "sqlite" or url.startswith("sqlite://"):
        sqlite_url = _sqlite_url_for_dev() if url == "sqlite" else url
        print(f"[DB] Modo SQLite (sin Docker): {sqlite_url}")
        return create_engine(
            sqlite_url,
            future=True,
            connect_args={"check_same_thread": False},
        )
    # ─────────────────────────────────────────────────────────────────────────

    # Use psycopg2, the PostgreSQL driver installed by the API image.
    url = _normalize_postgres_url(url)

    if not url.startswith("postgresql"):
        raise RuntimeError(
            "POSTGRES_URL debe apuntar a PostgreSQL o a SQLite.\n"
            "  → Para correr SIN Docker agrega al .env: POSTGRES_URL=sqlite\n"
            "  → Para Docker local:  POSTGRES_URL=postgresql://postgres:postgres@localhost:5432/casino_erp\n"
            "  → Para Neon (nube):   POSTGRES_URL=postgresql://user:pass@host/db?sslmode=require"
        )

    try:
        import psycopg2  # noqa: F401
    except ModuleNotFoundError as exc:
        raise RuntimeError(
            "Falta psycopg2. Instala dependencias con: "
            "pip install -r apps/api/requirements.txt"
        ) from exc

    # Neon y la mayoría de Postgres cloud exigen SSL
    connect_args = {}
    if "sslmode=" not in url and (
        "neon.tech" in url or "supabase" in url or settings.environment == "production"
    ):
        connect_args["sslmode"] = "require"

    return create_engine(
        url, future=True, pool_pre_ping=True, connect_args=connect_args
    )


def _seed_users(db: Session) -> None:
    if settings.environment.lower() == "production":
        return

    from app.domains.users.repository import UserRepository

    repository = UserRepository(db)
    seeds = [
        ("admin", "admin@casino.local", "admin12345", "admin", "Administrador"),
        ("cashier", "cashier@casino.local", "cashier123", "cashier", "Cajera"),
        ("promoter", "promoter@casino.local", "promoter123", "promoter", "Promotor"),
    ]
    for username, email, password, role, name in seeds:
        if repository.get_by_username(username) is None:
            repository.create(
                username=username,
                email=email,
                password=password,
                role=role,
                name=name,
            )


def init_db() -> None:
    global engine, SessionLocal
    if engine is not None:
        return

    engine = _build_engine()
    SessionLocal = sessionmaker(
        bind=engine, autoflush=False, autocommit=False, future=True
    )

    # Import models so metadata is registered
    from app.domains.operations import models as _ops  # noqa: F401
    from app.domains.users import models as _users  # noqa: F401

    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        _seed_users(db)


def get_db() -> Generator[Session, None, None]:
    init_db()
    assert SessionLocal is not None
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def reset_db_for_tests() -> None:
    """Drop and recreate schema — only for ENVIRONMENT=test."""
    global engine, SessionLocal
    if not settings.is_test:
        raise RuntimeError("reset_db_for_tests solo permitido en ENVIRONMENT=test")
    if engine is not None:
        engine.dispose()
        engine = None
        SessionLocal = None
    init_db()
