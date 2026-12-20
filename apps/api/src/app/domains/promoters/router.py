from typing import Annotated, Any

from app.domains.auth.dependencies import require_roles
from app.domains.operations import service as ops
from app.domains.operations.schemas import (
    CloseShiftRequest,
    MachineReadingRequest,
    ManualBaseRequest,
    RegisterAwardRequest,
    AwardPaperCheckRequest,
    StartPromoterShiftRequest,
)
from app.domains.users.models import User
from app.infrastructure.database import get_db
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("/state")
def promoter_state(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("promoter", "jefe-de-sala"))],
) -> dict[str, Any]:
    return ops.get_my_promoter_state(db, user)


@router.post("/start")
def start_promoter_shift(
    payload: StartPromoterShiftRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("promoter", "jefe-de-sala"))],
) -> dict[str, Any]:
    try:
        return ops.start_promoter_shift(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/summary")
def promoters_summary(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[
        User, Depends(require_roles("promoter", "jefe-de-sala", "cashier"))
    ],
) -> dict[str, Any]:
    day = ops.get_or_create_business_day(db, user)
    promoters = ops.list_promoter_shifts(db, day)
    return {
        "active_promoters": sum(1 for p in promoters if p["status"] == "open"),
        "pending_closures": sum(1 for p in promoters if p["status"] == "open"),
    }


@router.post("/awards")
def register_award(
    payload: RegisterAwardRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("promoter", "jefe-de-sala"))],
) -> dict[str, Any]:
    try:
        return ops.register_award(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.patch("/awards/{award_id}/paper-check")
def update_paper_check(
    award_id: int,
    payload: AwardPaperCheckRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("promoter", "jefe-de-sala"))],
) -> dict[str, Any]:
    try:
        return ops.set_award_paper_checked(db, user, award_id, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/bases")
def register_base(
    payload: ManualBaseRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("promoter", "jefe-de-sala"))],
) -> dict[str, Any]:
    try:
        return ops.register_manual_base(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/close")
def close_my_shift(
    payload: CloseShiftRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("promoter", "jefe-de-sala"))],
) -> dict[str, Any]:
    try:
        return ops.close_shift(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/machine-readings")
def list_machine_readings(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[
        User, Depends(require_roles("promoter", "jefe-de-sala", "admin", "cashier"))
    ],
) -> list[dict[str, Any]]:
    """Contadores de máquinas del día actual (lectura para admin/cajera)."""
    return ops.list_machine_readings_today(db)


@router.post("/machine-readings")
def machine_reading(
    payload: MachineReadingRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("promoter", "jefe-de-sala"))],
) -> dict[str, Any]:
    try:
        return ops.upsert_machine_reading(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
