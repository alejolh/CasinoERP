from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from app.core.config import settings

Base = declarative_base()
engine = None
SessionLocal = None


def _sqlite_url_for_tests() -> str:
    db_path = Path(__file__).resolve().parents[3] / ".test.db"
    if db_path.exists():
        db_path.unlink()
    return f"sqlite:///{db_path.as_posix()}"


def _build_engine():
    if settings.is_test:
        return create_engine(
            _sqlite_url_for_tests(),
            future=True,
            connect_args={"check_same_thread": False},
        )

    url = settings.postgres_url.strip()
    # Neon / algunos hosts entregan postgres:// — SQLAlchemy 2 espera postgresql://
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]

    if not url.startswith("postgresql"):
        raise RuntimeError(
            "POSTGRES_URL debe apuntar a PostgreSQL "
            "(local Docker, Neon o Supabase). "
            "Ej local: postgresql://postgres:postgres@localhost:5432/casino_erp"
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
    if "sslmode=" not in url and ("neon.tech" in url or "supabase" in url or settings.environment == "production"):
        connect_args["sslmode"] = "require"

    return create_engine(url, future=True, pool_pre_ping=True, connect_args=connect_args)


def _seed_users(db: Session) -> None:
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
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)

    # Import models so metadata is registered
    from app.domains.users import models as _users  # noqa: F401
    from app.domains.operations import models as _ops  # noqa: F401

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
