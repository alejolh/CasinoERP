from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.domains.auth.dependencies import get_current_user, require_roles
from app.domains.operations import service as ops
from app.domains.operations.schemas import (
    CreatePromoterRequest,
    DeliverBaseRequest,
    RegisterAwardRequest,
    RegisterBonusRequest,
    RenamePromoterRequest,
    SaleRequest,
)
from app.domains.users.models import User
from app.infrastructure.database import get_db

router = APIRouter()


def _handle(exc: Exception) -> None:
    if isinstance(exc, ops.OperationsError):
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    raise exc


@router.get("/state")
def cashier_state(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    return ops.get_cashier_state(db, user)


@router.get("/summary")
def cashier_summary(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    state = ops.get_cashier_state(db, user)
    open_sessions = sum(1 for p in state["promoters"] if p["status"] == "open")
    pending = sum(1 for p in state["promoters"] if p["status"] == "open" and not p.get("closing"))
    return {
        "open_sessions": open_sessions,
        "pending_closures": pending,
        "cash_balance": state["cashBalance"],
    }


@router.post("/promoters")
def create_promoter(
    payload: CreatePromoterRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    try:
        return ops.create_promoter(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/deliver-base")
def deliver_base(
    payload: DeliverBaseRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    try:
        return ops.deliver_base(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/bonuses")
def register_bonus(
    payload: RegisterBonusRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    try:
        return ops.register_bonus(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.patch("/promoters/{shift_id}")
def rename_promoter(
    shift_id: int,
    payload: RenamePromoterRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    try:
        return ops.rename_promoter(db, user, shift_id, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/awards")
def cashier_add_award(
    payload: RegisterAwardRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    """Cajera registra premio sobre un turno de promotor (vía shift en body futuro). Por ahora usa su propio turno no aplica.
    Usamos deliver via promoter_shift: extend RegisterAwardRequest — handled in service via separate path.
    """
    # Awards from cashier: attach to promoter by using a temporary approach in deliver — see awards-for-shift
    raise HTTPException(status_code=400, detail="use POST /cashier/promoters/{shift_id}/awards")


@router.post("/promoters/{shift_id}/awards")
def add_award_to_promoter(
    shift_id: int,
    payload: RegisterAwardRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    from app.domains.operations.models import Award, Shift
    from app.domains.operations.schemas import time_now_label

    shift = db.query(Shift).filter(Shift.id == shift_id).first()
    if shift is None:
        raise HTTPException(status_code=404, detail="turno no encontrado")
    if shift.status != "open":
        raise HTTPException(status_code=400, detail="turno cerrado")
    award = Award(
        shift_id=shift.id,
        machine_no=payload.machine,
        amount=payload.amount,
        time_label=payload.time or time_now_label(),
        created_by_id=user.id,
    )
    db.add(award)
    db.flush()
    ops._audit(db, actor=user, action="award.create", entity="award", entity_id=award.id)
    db.commit()
    return ops.get_cashier_state(db, user)


@router.get("/sales")
def get_sales(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> list[dict[str, Any]]:
    return ops.list_sales(db, user)


@router.post("/sales")
def create_sale(
    payload: SaleRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    try:
        return ops.add_sale(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/turnos")
def turnos_historial(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(get_current_user)],
) -> list[dict[str, Any]]:
    return ops.list_turnos(db)
