from typing import Annotated, Any

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.domains.auth.dependencies import get_current_user
from app.domains.operations import service as ops
from app.domains.users.models import User
from app.infrastructure.database import get_db

router = APIRouter()


@router.get("/events")
def audit_events(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(get_current_user)],
    limit: int = 100,
) -> list[dict[str, Any]]:
    return ops.list_audit_events(db, limit=min(limit, 500))
