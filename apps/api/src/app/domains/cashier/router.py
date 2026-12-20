from typing import Annotated, Any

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
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

router = APIRouter()


def _handle(exc: Exception) -> None:
    if isinstance(exc, ops.OperationsError):
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    raise exc


@router.get("/state")
def cashier_state(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier", "admin"))],
) -> dict[str, Any]:
    return ops.get_cashier_state(db, user)


@router.get("/monitor")
def admin_monitor(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("admin"))],
) -> dict[str, Any]:
    """Vista de solo lectura del estado del día para el administrador."""
    return ops.get_admin_monitor(db)


@router.get("/summary")
def cashier_summary(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier"))],
) -> dict[str, Any]:
    state = ops.get_cashier_state(db, user)
    open_sessions = sum(1 for p in state["promoters"] if p["status"] == "open")
    pending = sum(
        1 for p in state["promoters"] if p["status"] == "open" and not p.get("closing")
    )
    return {
        "open_sessions": open_sessions,
        "pending_closures": pending,
        "cash_balance": state["cashBalance"],
    }


@router.post("/promoters")
def create_promoter(
    payload: CreatePromoterRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("admin"))],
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
    raise HTTPException(
        status_code=400, detail="use POST /cashier/promoters/{shift_id}/awards"
    )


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
    ops._audit(
        db, actor=user, action="award.create", entity="award", entity_id=award.id
    )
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
    _: Annotated[User, Depends(require_roles("admin"))],
) -> list[dict[str, Any]]:
    return ops.list_turnos(db)


@router.get("/days")
def list_business_days(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("admin"))],
) -> list[dict[str, Any]]:
    """Lista todos los días operativos con resumen (admin only)."""
    from app.domains.operations.models import BusinessDay, Shift, ShiftClosing

    days = db.query(BusinessDay).order_by(BusinessDay.day_date.desc()).all()
    result = []
    for day in days:
        closings = (
            db.query(ShiftClosing)
            .join(Shift, Shift.id == ShiftClosing.shift_id)
            .filter(Shift.business_day_id == day.id)
            .all()
        )
        all_shifts = db.query(Shift).filter(Shift.business_day_id == day.id).all()
        total_bases = sum(c.total_bases for c in closings)
        total_awards = sum(c.total_awards for c in closings)
        total_vales = sum(1 for c in closings if c.vale)
        result.append(
            {
                "id": day.id,
                "date": day.day_date.isoformat(),
                "status": day.status,
                "cashBalance": ops.get_cash_balance(db, day),
                "totalShifts": len(all_shifts),
                "closedShifts": len(closings),
                "openShifts": sum(1 for shift in all_shifts if shift.status == "open"),
                "notStartedShifts": sum(
                    1 for shift in all_shifts if shift.status == "not_started"
                ),
                "totalBases": total_bases,
                "totalAwards": total_awards,
                "totalVales": total_vales,
            }
        )
    return result


@router.get("/days/{day_date}")
def get_business_day_detail(
    day_date: str,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("admin"))],
) -> dict[str, Any]:
    """Detalle completo de un día operativo (admin only)."""
    from datetime import date as DateType

    from app.domains.operations.models import (
        BusinessDay,
        DoorkeeperLog,
        KitchenCount,
        Shift,
    )

    try:
        parsed_date = DateType.fromisoformat(day_date)
    except ValueError:
        raise HTTPException(
            status_code=400, detail="Formato de fecha inválido. Use YYYY-MM-DD"
        )

    day = db.query(BusinessDay).filter(BusinessDay.day_date == parsed_date).first()
    if day is None:
        raise HTTPException(status_code=404, detail="Día no encontrado")

    turnos = ops.list_turnos_for_day(db, day.id)
    all_shifts = db.query(Shift).filter(Shift.business_day_id == day.id).all()

    door_logs = (
        db.query(DoorkeeperLog).filter(DoorkeeperLog.business_day_id == day.id).all()
    )
    max_count = max((l.current_count for l in door_logs), default=0)

    kitchen = (
        db.query(KitchenCount).filter(KitchenCount.business_day_id == day.id).first()
    )

    return {
        "id": day.id,
        "date": day.day_date.isoformat(),
        "status": day.status,
        "shiftCounts": {
            "closed": len(turnos),
            "open": sum(1 for shift in all_shifts if shift.status == "open"),
            "notStarted": sum(1 for shift in all_shifts if shift.status == "not_started"),
            "total": len(all_shifts),
        },
        "cashBalance": ops.get_cash_balance(db, day),
        "shifts": turnos,
        "doorkeeperMaxCount": max_count,
        "doorkeeperLogs": [
            {
                "id": l.id,
                "time": l.time_label,
                "action": l.action,
                "count": l.current_count,
            }
            for l in door_logs
        ],
        "kitchenCount": {
            "nevera": kitchen.nevera if kitchen else [],
            "congelador": kitchen.congelador if kitchen else [],
            "updatedBy": kitchen.updated_by if kitchen else None,
            "updatedAt": kitchen.updated_at.isoformat()
            if kitchen and kitchen.updated_at
            else None,
        }
        if kitchen
        else None,
    }
