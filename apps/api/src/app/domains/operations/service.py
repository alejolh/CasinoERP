from __future__ import annotations

from datetime import date, datetime
from typing import Any

from app.core.config import settings
from app.domains.operations.models import (
    AuditEvent,
    Award,
    BaseDelivery,
    BusinessDay,
    CashMovement,
    DoorkeeperLog,
    InventoryItem,
    KitchenCount,
    MachineReading,
    Sale,
    Shift,
    ShiftClosing,
    Vale,
)
from app.domains.operations.schemas import (
    AwardPaperCheckRequest,
    CloseShiftRequest,
    CreatePromoterRequest,
    DeliverBaseRequest,
    DoorActionRequest,
    InventoryItemRequest,
    KitchenSaveRequest,
    MachineReadingRequest,
    ManualBaseRequest,
    RegisterAwardRequest,
    RegisterBonusRequest,
    RenamePromoterRequest,
    SaleRequest,
    StartPromoterShiftRequest,
    business_datetime_label,
    business_today,
    time_now_label,
)
from app.domains.users.models import User
from app.domains.users.repository import UserRepository
from sqlalchemy.orm import Session, joinedload


class OperationsError(ValueError):
    pass


def _audit(
    db: Session,
    *,
    actor: User | None,
    action: str,
    entity: str,
    entity_id: int | None = None,
    payload: dict[str, Any] | None = None,
) -> None:
    db.add(
        AuditEvent(
            actor_id=actor.id if actor else None,
            actor_username=actor.username if actor else None,
            action=action,
            entity=entity,
            entity_id=entity_id,
            payload=payload or {},
        )
    )


def get_actor(db: Session, username: str) -> User:
    user = UserRepository(db).get_by_username(username)
    if user is None or not user.is_active or user.status != "active":
        raise OperationsError("usuario no encontrado o inactivo")
    return user


def get_or_create_business_day(db: Session, actor: User | None = None) -> BusinessDay:
    today = business_today()
    day = db.query(BusinessDay).filter(BusinessDay.day_date == today).first()
    if day is None:
        day = BusinessDay(
            day_date=today, status="open", opened_by_id=actor.id if actor else None
        )
        db.add(day)
        db.flush()
        opening = CashMovement(
            business_day_id=day.id,
            movement_type="OPENING",
            amount=float(settings.initial_cashier_cash),
            balance_after=float(settings.initial_cashier_cash),
            description="Apertura de caja del día",
            actor_id=actor.id if actor else None,
            time_label=time_now_label(),
        )
        db.add(opening)
        _audit(
            db,
            actor=actor,
            action="business_day.open",
            entity="business_day",
            entity_id=day.id,
        )
        db.commit()
        db.refresh(day)
    return day


def get_cash_balance(db: Session, day: BusinessDay) -> float:
    last = (
        db.query(CashMovement)
        .filter(CashMovement.business_day_id == day.id)
        .order_by(CashMovement.id.desc())
        .first()
    )
    if last is None:
        return float(settings.initial_cashier_cash)
    return float(last.balance_after)


def _add_cash_movement(
    db: Session,
    *,
    day: BusinessDay,
    movement_type: str,
    amount: float,
    description: str,
    actor: User | None,
    ref_entity: str | None = None,
    ref_id: int | None = None,
) -> CashMovement:
    balance = get_cash_balance(db, day) + amount
    if balance < -0.01 and movement_type in {"BASE", "BONO"}:
        raise OperationsError("saldo de caja insuficiente")
    movement = CashMovement(
        business_day_id=day.id,
        movement_type=movement_type,
        amount=amount,
        balance_after=balance,
        description=description,
        ref_entity=ref_entity,
        ref_id=ref_id,
        actor_id=actor.id if actor else None,
        time_label=time_now_label(),
    )
    db.add(movement)
    db.flush()
    return movement


def get_or_create_shift(
    db: Session, *, day: BusinessDay, user: User, role: str | None = None
) -> Shift:
    shift_role = role or user.role
    shift = (
        db.query(Shift)
        .filter(
            Shift.business_day_id == day.id,
            Shift.user_id == user.id,
            Shift.role == shift_role,
            Shift.status == "open",
        )
        .first()
    )
    if shift is None:
        # Reuse closed shift same day only if still open — otherwise create new open shift
        shift = Shift(
            business_day_id=day.id,
            user_id=user.id,
            role=shift_role,
            status="open",
            started_at=datetime.utcnow(),
            display_name=user.name or user.username,
        )
        db.add(shift)
        db.flush()
        _audit(
            db,
            actor=user,
            action="shift.open",
            entity="shift",
            entity_id=shift.id,
            payload={"role": shift_role},
        )
    return shift


def _serialize_vale(vale: Vale | None) -> dict[str, Any] | None:
    if vale is None:
        return None
    return {
        "type": vale.vale_type,
        "value": vale.value,
        "observations": vale.observations or "",
        "signature": vale.signature or "",
        "closingSignature": vale.closing_signature or "",
        "date": vale.date_label or "",
        "time": vale.time_label or "",
    }


def _serialize_closing(closing: ShiftClosing | None) -> dict[str, Any] | None:
    if closing is None:
        return None
    return {
        "deliveredAmount": closing.delivered_amount,
        "expectedAmount": closing.expected_amount,
        "difference": closing.difference,
        "closedAt": business_datetime_label(closing.closed_at),
        "vale": _serialize_vale(closing.vale),
    }


def serialize_promoter_shift(shift: Shift) -> dict[str, Any]:
    bases = [
        {
            "id": b.id,
            "amount": b.amount,
            "time": b.time_label,
            "accepted": bool(b.accepted),
            "signature": b.signature or "",
        }
        for b in sorted(shift.bases, key=lambda x: x.id)
    ]
    awards = [
        {
            "id": a.id,
            "time": a.time_label,
            "machine": a.machine_no,
            "amount": a.amount,
            "paidAmount": int(a.amount // 1000) * 1000,
            "retainedAmount": a.amount - int(a.amount // 1000) * 1000,
            "paperChecked": bool(a.paper_checked),
        }
        for a in sorted(shift.awards, key=lambda x: x.id)
    ]
    return {
        "id": shift.id,
        "userId": shift.user_id,
        "username": shift.user.username if shift.user else "",
        "name": shift.display_name or (shift.user.name if shift.user else ""),
        "role": shift.role,
        "status": shift.status,
        "date": shift.business_day.day_date.isoformat() if shift.business_day else "",
        "startedAt": business_datetime_label(shift.started_at),
        "endedAt": business_datetime_label(shift.ended_at),
        "scheduleLabel": shift.schedule_label or "",
        "bases": bases,
        "awards": awards,
        "closing": _serialize_closing(shift.closing),
    }


def list_promoter_shifts(db: Session, day: BusinessDay) -> list[dict[str, Any]]:
    shifts = (
        db.query(Shift)
        .options(
            joinedload(Shift.user),
            joinedload(Shift.bases),
            joinedload(Shift.awards),
            joinedload(Shift.closing).joinedload(ShiftClosing.vale),
        )
        .filter(
            Shift.business_day_id == day.id,
            Shift.role.in_(["promoter", "jefe-de-sala"]),
        )
        .order_by(Shift.id.asc())
        .all()
    )
    return [serialize_promoter_shift(s) for s in shifts]


def get_cashier_state(db: Session, actor: User) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    get_or_create_shift(
        db,
        day=day,
        user=actor,
        role="cashier" if actor.role == "cashier" else actor.role,
    )
    db.commit()
    return {
        "businessDayId": day.id,
        "date": day.day_date.isoformat(),
        "cashBalance": get_cash_balance(db, day),
        "promoters": list_promoter_shifts(db, day),
    }


def create_promoter(
    db: Session, actor: User, payload: CreatePromoterRequest
) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    repo = UserRepository(db)
    username = (payload.username or payload.name).strip().lower().replace(" ", "")
    if repo.get_by_username(username):
        raise OperationsError("el usuario del promotor ya existe")
    user = repo.create(
        username=username,
        email=f"{username}@casino.local",
        password=payload.password,
        role="promoter",
        name=payload.name.strip(),
    )
    shift = Shift(
        business_day_id=day.id,
        user_id=user.id,
        role="promoter",
        status="not_started",
        started_at=None,
        schedule_label="",
        display_name=user.name or user.username,
    )
    db.add(shift)
    db.flush()
    _audit(
        db,
        actor=actor,
        action="promoter.create",
        entity="user",
        entity_id=user.id,
        payload={"shift_id": shift.id},
    )
    db.commit()
    shift = (
        db.query(Shift)
        .options(
            joinedload(Shift.user),
            joinedload(Shift.bases),
            joinedload(Shift.awards),
            joinedload(Shift.closing).joinedload(ShiftClosing.vale),
        )
        .filter(Shift.id == shift.id)
        .one()
    )
    return serialize_promoter_shift(shift)


def _resolve_promoter_shift(
    db: Session, day: BusinessDay, payload: DeliverBaseRequest
) -> Shift:
    shift = None
    if payload.promoter_shift_id:
        shift = (
            db.query(Shift)
            .filter(
                Shift.id == payload.promoter_shift_id, Shift.business_day_id == day.id
            )
            .first()
        )
    elif payload.promoter_user_id:
        user = UserRepository(db).get_by_id(payload.promoter_user_id)
        if user:
            shift = (
                db.query(Shift)
                .filter(
                    Shift.business_day_id == day.id,
                    Shift.user_id == user.id,
                    Shift.role == "promoter",
                    Shift.status == "open",
                )
                .order_by(Shift.id.desc())
                .first()
            )
    elif payload.promoter_username:
        user = UserRepository(db).get_by_username(payload.promoter_username)
        if user:
            shift = (
                db.query(Shift)
                .filter(
                    Shift.business_day_id == day.id,
                    Shift.user_id == user.id,
                    Shift.role == "promoter",
                    Shift.status == "open",
                )
                .order_by(Shift.id.desc())
                .first()
            )
    if shift is None:
        raise OperationsError("promotor no encontrado")
    if shift.status != "open":
        raise OperationsError("el turno del promotor ya está cerrado")
    return shift


def deliver_base(
    db: Session, actor: User, payload: DeliverBaseRequest
) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    shift = _resolve_promoter_shift(db, day, payload)
    base = BaseDelivery(
        shift_id=shift.id,
        amount=payload.amount,
        signature=payload.signature,
        delivered_by_id=actor.id,
        accepted=1,
        time_label=time_now_label(),
    )
    db.add(base)
    db.flush()
    _add_cash_movement(
        db,
        day=day,
        movement_type="BASE",
        amount=-float(payload.amount),
        description=f"Base a {shift.display_name}",
        actor=actor,
        ref_entity="base_delivery",
        ref_id=base.id,
    )
    _audit(
        db,
        actor=actor,
        action="base.deliver",
        entity="base_delivery",
        entity_id=base.id,
        payload={"amount": payload.amount, "shift_id": shift.id},
    )
    db.commit()
    return get_cashier_state(db, actor)


def register_bonus(
    db: Session, actor: User, payload: RegisterBonusRequest
) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    movement = _add_cash_movement(
        db,
        day=day,
        movement_type="BONO",
        amount=-float(payload.amount),
        description=payload.description or "Bono",
        actor=actor,
    )
    _audit(
        db,
        actor=actor,
        action="bonus.register",
        entity="cash_movement",
        entity_id=movement.id,
        payload={"amount": payload.amount, "description": payload.description},
    )
    db.commit()
    return get_cashier_state(db, actor)


def rename_promoter(
    db: Session, actor: User, shift_id: int, payload: RenamePromoterRequest
) -> dict[str, Any]:
    shift = (
        db.query(Shift)
        .options(joinedload(Shift.user))
        .filter(Shift.id == shift_id)
        .first()
    )
    if shift is None:
        raise OperationsError("turno no encontrado")
    shift.display_name = payload.name.strip()
    if shift.user:
        shift.user.name = payload.name.strip()
    _audit(
        db,
        actor=actor,
        action="promoter.rename",
        entity="shift",
        entity_id=shift.id,
        payload={"name": payload.name},
    )
    db.commit()
    return get_cashier_state(db, actor)


def get_my_promoter_state(db: Session, actor: User) -> dict[str, Any]:
    role = actor.role if actor.role in {"promoter", "jefe-de-sala"} else "promoter"
    open_shift = (
        db.query(Shift)
        .filter(
            Shift.user_id == actor.id,
            Shift.role == role,
            Shift.status == "open",
        )
        .order_by(Shift.id.desc())
        .first()
    )
    day = open_shift.business_day if open_shift else get_or_create_business_day(db, actor)
    shift = open_shift or (
        db.query(Shift)
        .filter(
            Shift.business_day_id == day.id,
            Shift.user_id == actor.id,
            Shift.role == role,
        )
        .order_by(Shift.id.desc())
        .first()
    )
    db.commit()
    if shift is None:
        return {
            "businessDayId": day.id,
            "date": day.day_date.isoformat(),
            "promoter": {
                "id": 0,
                "userId": actor.id,
                "username": actor.username,
                "name": actor.name or actor.username,
                "role": role,
                "status": "not_started",
                "date": day.day_date.isoformat(),
                "startedAt": "",
                "endedAt": "",
                "scheduleLabel": "",
                "bases": [],
                "awards": [],
                "closing": None,
            },
            "machineCounters": [],
        }
    shift = (
        db.query(Shift)
        .options(
            joinedload(Shift.user),
            joinedload(Shift.bases),
            joinedload(Shift.awards),
            joinedload(Shift.closing).joinedload(ShiftClosing.vale),
        )
        .filter(Shift.id == shift.id)
        .one()
    )
    day = shift.business_day
    readings = (
        db.query(MachineReading)
        .filter(MachineReading.business_day_id == day.id)
        .order_by(MachineReading.machine_no.asc())
        .all()
    )
    return {
        "businessDayId": day.id,
        "date": day.day_date.isoformat(),
        "promoter": serialize_promoter_shift(shift),
        "machineCounters": [
            {
                "id": r.id,
                "machineNumber": r.machine_no,
                "time": r.time_label,
                "totalIn": r.total_in,
                "totalOut": r.total_out,
                "observation": r.observation or "",
            }
            for r in readings
        ],
    }


def start_promoter_shift(
    db: Session, actor: User, payload: StartPromoterShiftRequest
) -> dict[str, Any]:
    role = actor.role if actor.role in {"promoter", "jefe-de-sala"} else "promoter"
    db.query(User.id).filter(User.id == actor.id).with_for_update().one()
    open_shift = (
        db.query(Shift)
        .filter(Shift.user_id == actor.id, Shift.role == role, Shift.status == "open")
        .order_by(Shift.id.desc())
        .with_for_update()
        .first()
    )
    if open_shift is not None:
        return get_my_promoter_state(db, actor)

    day = get_or_create_business_day(db, actor)
    shift = (
        db.query(Shift)
        .filter(
            Shift.business_day_id == day.id,
            Shift.user_id == actor.id,
            Shift.role == role,
            Shift.status == "not_started",
        )
        .order_by(Shift.id.desc())
        .first()
    )
    if shift is None:
        shift = Shift(
            business_day_id=day.id,
            user_id=actor.id,
            role=role,
            display_name=actor.name or actor.username,
        )
        db.add(shift)

    shift.status = "open"
    shift.started_at = datetime.utcnow()
    shift.schedule_label = payload.schedule_label
    _audit(
        db,
        actor=actor,
        action="shift.open",
        entity="shift",
        entity_id=shift.id,
        payload={"schedule": payload.schedule_label},
    )
    db.commit()
    return get_my_promoter_state(db, actor)


def set_award_paper_checked(
    db: Session, actor: User, award_id: int, payload: AwardPaperCheckRequest
) -> dict[str, Any]:
    award = (
        db.query(Award)
        .join(Shift, Shift.id == Award.shift_id)
        .filter(Award.id == award_id, Shift.user_id == actor.id)
        .first()
    )
    if award is None:
        raise OperationsError("premio no encontrado")
    award.paper_checked = payload.checked
    _audit(
        db,
        actor=actor,
        action="award.paper_check",
        entity="award",
        entity_id=award.id,
        payload={"checked": payload.checked},
    )
    db.commit()
    return get_my_promoter_state(db, actor)


def register_award(
    db: Session, actor: User, payload: RegisterAwardRequest
) -> dict[str, Any]:
    role = actor.role if actor.role in {"promoter", "jefe-de-sala"} else "promoter"
    shift = (
        db.query(Shift)
        .filter(
            Shift.user_id == actor.id,
            Shift.role == role,
            Shift.status == "open",
        )
        .order_by(Shift.id.desc())
        .first()
    )
    if shift is None:
        raise OperationsError("inicia un turno antes de registrar premios")

    if payload.award_id:
        award = (
            db.query(Award)
            .filter(Award.id == payload.award_id, Award.shift_id == shift.id)
            .first()
        )
        if award is None:
            raise OperationsError("premio no encontrado")
        award.machine_no = payload.machine
        award.amount = payload.amount
        if payload.time:
            award.time_label = payload.time
        award.paper_checked = False
        _audit(
            db, actor=actor, action="award.update", entity="award", entity_id=award.id
        )
    else:
        award = Award(
            shift_id=shift.id,
            machine_no=payload.machine,
            amount=payload.amount,
            time_label=payload.time or time_now_label(),
            created_by_id=actor.id,
        )
        db.add(award)
        db.flush()
        _audit(
            db, actor=actor, action="award.create", entity="award", entity_id=award.id
        )

    db.commit()
    return get_my_promoter_state(db, actor)


def register_manual_base(
    db: Session, actor: User, payload: ManualBaseRequest
) -> dict[str, Any]:
    role = actor.role if actor.role in {"promoter", "jefe-de-sala"} else "promoter"
    shift = (
        db.query(Shift)
        .filter(
            Shift.user_id == actor.id,
            Shift.role == role,
            Shift.status == "open",
        )
        .order_by(Shift.id.desc())
        .first()
    )
    if shift is None:
        raise OperationsError("inicia un turno antes de registrar bases")

    if payload.base_id:
        base = (
            db.query(BaseDelivery)
            .filter(
                BaseDelivery.id == payload.base_id, BaseDelivery.shift_id == shift.id
            )
            .first()
        )
        if base is None:
            raise OperationsError("base no encontrada")
        base.amount = payload.amount
        if payload.time:
            base.time_label = payload.time
        _audit(
            db,
            actor=actor,
            action="base.update",
            entity="base_delivery",
            entity_id=base.id,
        )
    else:
        base = BaseDelivery(
            shift_id=shift.id,
            amount=payload.amount,
            signature="manual",
            delivered_by_id=actor.id,
            accepted=1,
            time_label=payload.time or time_now_label(),
        )
        db.add(base)
        db.flush()
        _audit(
            db,
            actor=actor,
            action="base.manual",
            entity="base_delivery",
            entity_id=base.id,
        )

    db.commit()
    return get_my_promoter_state(db, actor)


def close_shift(db: Session, actor: User, payload: CloseShiftRequest) -> dict[str, Any]:
    role = actor.role if actor.role in {"promoter", "jefe-de-sala"} else "promoter"
    db.query(User.id).filter(User.id == actor.id).with_for_update().one()
    shift = (
        db.query(Shift)
        .options(
            joinedload(Shift.bases), joinedload(Shift.awards), joinedload(Shift.closing)
        )
        .filter(
            Shift.user_id == actor.id,
            Shift.role == role,
            Shift.status == "open",
        )
        .order_by(Shift.id.desc())
        .with_for_update()
        .first()
    )
    if shift is None:
        raise OperationsError("no hay turno abierto")
    if shift.closing is not None:
        raise OperationsError("el turno ya tiene cierre registrado")
    day = shift.business_day

    total_bases = sum(b.amount for b in shift.bases)
    total_awards = sum(a.amount for a in shift.awards)
    paid_awards = sum(int(a.amount // 1000) * 1000 for a in shift.awards)
    retained_amount = total_awards - paid_awards
    expected = total_bases - paid_awards - retained_amount
    actual_difference = expected - payload.delivered_amount
    has_difference = abs(actual_difference) >= 1
    closing_signature = payload.closing_signature or (
        payload.vale.closingSignature if payload.vale else ""
    )

    if not closing_signature:
        raise OperationsError("la firma de cierre es obligatoria")
    if has_difference:
        if (
            payload.vale is None
            or not payload.vale.observations.strip()
            or not payload.vale.signature
        ):
            raise OperationsError(
                "el descuadre requiere observaciones y las dos firmas"
            )
    elif payload.vale is not None:
        raise OperationsError("no se requiere vale cuando el cuadre está completo")

    closing = ShiftClosing(
        shift_id=shift.id,
        expected_amount=expected,
        delivered_amount=payload.delivered_amount,
        difference=actual_difference,
        total_bases=total_bases,
        total_awards=total_awards,
        time_label=time_now_label(),
    )
    db.add(closing)
    db.flush()

    if payload.vale is not None:
        vale = Vale(
            closing_id=closing.id,
            vale_type="FALTANTE" if actual_difference > 0 else "SOBRANTE",
            value=abs(actual_difference),
            observations=payload.vale.observations,
            signature=payload.vale.signature,
            closing_signature=closing_signature,
            date_label=payload.vale.date or business_today().isoformat(),
            time_label=payload.vale.time or time_now_label(),
        )
        db.add(vale)

    shift.status = "closed"
    shift.ended_at = datetime.utcnow()
    _audit(
        db,
        actor=actor,
        action="shift.close",
        entity="shift",
        entity_id=shift.id,
        payload={
            "expected": expected,
            "delivered": payload.delivered_amount,
            "difference": actual_difference,
            "has_vale": payload.vale is not None,
            "closing_signature": closing_signature,
        },
    )
    db.commit()

    shift = (
        db.query(Shift)
        .options(
            joinedload(Shift.user),
            joinedload(Shift.bases),
            joinedload(Shift.awards),
            joinedload(Shift.closing).joinedload(ShiftClosing.vale),
        )
        .filter(Shift.id == shift.id)
        .one()
    )
    readings = (
        db.query(MachineReading)
        .filter(MachineReading.business_day_id == day.id)
        .order_by(MachineReading.machine_no.asc())
        .all()
    )
    return {
        "businessDayId": day.id,
        "date": day.day_date.isoformat(),
        "promoter": serialize_promoter_shift(shift),
        "machineCounters": [
            {
                "id": r.id,
                "machineNumber": r.machine_no,
                "time": r.time_label,
                "totalIn": r.total_in,
                "totalOut": r.total_out,
                "observation": r.observation or "",
            }
            for r in readings
        ],
    }


def upsert_machine_reading(
    db: Session, actor: User, payload: MachineReadingRequest
) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    reading = (
        db.query(MachineReading)
        .filter(
            MachineReading.business_day_id == day.id,
            MachineReading.machine_no == payload.machine_number,
        )
        .first()
    )
    if reading is None:
        reading = MachineReading(
            business_day_id=day.id,
            machine_no=payload.machine_number,
            total_in=payload.total_in,
            total_out=payload.total_out,
            observation=payload.observation,
            read_by_id=actor.id,
            time_label=time_now_label(),
        )
        db.add(reading)
        db.flush()
        action = "machine.create"
    else:
        reading.total_in = payload.total_in
        reading.total_out = payload.total_out
        reading.observation = payload.observation
        reading.read_by_id = actor.id
        reading.time_label = time_now_label()
        reading.updated_at = datetime.utcnow()
        action = "machine.update"

    _audit(
        db, actor=actor, action=action, entity="machine_reading", entity_id=reading.id
    )
    db.commit()
    return get_my_promoter_state(db, actor)


def list_turnos(db: Session) -> list[dict[str, Any]]:
    closings = (
        db.query(ShiftClosing)
        .options(
            joinedload(ShiftClosing.shift).joinedload(Shift.user),
            joinedload(ShiftClosing.shift).joinedload(Shift.business_day),
            joinedload(ShiftClosing.shift).joinedload(Shift.bases),
            joinedload(ShiftClosing.shift).joinedload(Shift.awards),
            joinedload(ShiftClosing.vale),
        )
        .order_by(ShiftClosing.id.desc())
        .all()
    )
    result = []
    for c in closings:
        shift = c.shift
        result.append(
            {
                "id": c.id,
                "user": shift.display_name,
                "role": shift.role,
                "date": shift.business_day.day_date.isoformat()
                if shift.business_day
                else "",
                "start": business_datetime_label(shift.started_at),
                "end": business_datetime_label(c.closed_at),
                "diff": c.difference,
                "totalBases": c.total_bases,
                "totalAwards": c.total_awards,
                "paidAwards": sum(int(a.amount // 1000) * 1000 for a in shift.awards),
                "retainedAmount": c.total_awards
                - sum(int(a.amount // 1000) * 1000 for a in shift.awards),
                "scheduleLabel": shift.schedule_label or "",
                "expectedReturn": c.expected_amount,
                "deliveredAmount": c.delivered_amount,
                "bases": [
                    {
                        "id": b.id,
                        "amount": b.amount,
                        "time": b.time_label,
                        "accepted": bool(b.accepted),
                    }
                    for b in shift.bases
                ],
                "awards": [
                    {
                        "id": a.id,
                        "time": a.time_label,
                        "machine": a.machine_no,
                        "amount": a.amount,
                        "paidAmount": int(a.amount // 1000) * 1000,
                        "retainedAmount": a.amount - int(a.amount // 1000) * 1000,
                        "paperChecked": bool(a.paper_checked),
                    }
                    for a in shift.awards
                ],
                "vale": _serialize_vale(c.vale),
            }
        )
    return result


def list_turnos_for_day(db: Session, business_day_id: int) -> list[dict[str, Any]]:
    """Igual que list_turnos pero filtrado por business_day_id."""
    closings = (
        db.query(ShiftClosing)
        .options(
            joinedload(ShiftClosing.shift).joinedload(Shift.user),
            joinedload(ShiftClosing.shift).joinedload(Shift.business_day),
            joinedload(ShiftClosing.shift).joinedload(Shift.bases),
            joinedload(ShiftClosing.shift).joinedload(Shift.awards),
            joinedload(ShiftClosing.vale),
        )
        .join(Shift, Shift.id == ShiftClosing.shift_id)
        .filter(Shift.business_day_id == business_day_id)
        .order_by(ShiftClosing.id.asc())
        .all()
    )
    result = []
    for c in closings:
        shift = c.shift
        result.append(
            {
                "id": c.id,
                "user": shift.display_name,
                "role": shift.role,
                "date": shift.business_day.day_date.isoformat()
                if shift.business_day
                else "",
                "start": business_datetime_label(shift.started_at),
                "end": business_datetime_label(c.closed_at),
                "diff": c.difference,
                "totalBases": c.total_bases,
                "totalAwards": c.total_awards,
                "paidAwards": sum(int(a.amount // 1000) * 1000 for a in shift.awards),
                "retainedAmount": c.total_awards
                - sum(int(a.amount // 1000) * 1000 for a in shift.awards),
                "scheduleLabel": shift.schedule_label or "",
                "expectedReturn": c.expected_amount,
                "deliveredAmount": c.delivered_amount,
                "bases": [
                    {"id": b.id, "amount": b.amount, "time": b.time_label}
                    for b in shift.bases
                ],
                "awards": [
                    {
                        "id": a.id,
                        "time": a.time_label,
                        "machine": a.machine_no,
                        "amount": a.amount,
                        "paidAmount": int(a.amount // 1000) * 1000,
                        "retainedAmount": a.amount - int(a.amount // 1000) * 1000,
                        "paperChecked": bool(a.paper_checked),
                    }
                    for a in shift.awards
                ],
                "vale": _serialize_vale(c.vale),
            }
        )
    return result


def add_sale(db: Session, actor: User, payload: SaleRequest) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    total = payload.quantity * payload.unit_price
    sale = Sale(
        business_day_id=day.id,
        product=payload.product,
        quantity=payload.quantity,
        unit_price=payload.unit_price,
        total=total,
        actor_id=actor.id,
        time_label=time_now_label(),
    )
    db.add(sale)
    db.flush()
    _add_cash_movement(
        db,
        day=day,
        movement_type="SALE",
        amount=float(total),
        description=f"Venta {payload.product}",
        actor=actor,
        ref_entity="sale",
        ref_id=sale.id,
    )
    _audit(db, actor=actor, action="sale.create", entity="sale", entity_id=sale.id)
    db.commit()
    return {"sale": _serialize_sale(sale), "cashBalance": get_cash_balance(db, day)}


def list_sales(db: Session, actor: User) -> list[dict[str, Any]]:
    day = get_or_create_business_day(db, actor)
    db.commit()
    sales = (
        db.query(Sale)
        .filter(Sale.business_day_id == day.id)
        .order_by(Sale.id.asc())
        .all()
    )
    return [_serialize_sale(s) for s in sales]


def _serialize_sale(sale: Sale) -> dict[str, Any]:
    return {
        "id": sale.id,
        "product": sale.product,
        "quantity": sale.quantity,
        "unitPrice": sale.unit_price,
        "total": sale.total,
        "time": sale.time_label,
    }


def list_inventory(db: Session) -> list[dict[str, Any]]:
    items = db.query(InventoryItem).order_by(InventoryItem.id.asc()).all()
    if not items:
        defaults = [
            ("Vasos plásticos", "Descartables", 500, 320),
            ("Servilletas", "Descartables", 200, 150),
            ("Gaseosa personal", "Bebidas", 100, 45),
            ("Agua", "Bebidas", 80, 30),
        ]
        for product, category, initial, final in defaults:
            db.add(
                InventoryItem(
                    product=product, category=category, initial=initial, final=final
                )
            )
        db.commit()
        items = db.query(InventoryItem).order_by(InventoryItem.id.asc()).all()
    return [
        {
            "id": i.id,
            "product": i.product,
            "category": i.category,
            "initial": i.initial,
            "final": i.final,
        }
        for i in items
    ]


def upsert_inventory_item(
    db: Session, actor: User, payload: InventoryItemRequest, item_id: int | None = None
) -> dict:
    if item_id:
        item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
        if item is None:
            raise OperationsError("ítem no encontrado")
        item.product = payload.product
        item.category = payload.category
        item.initial = payload.initial
        item.final = payload.final
    else:
        item = InventoryItem(
            product=payload.product,
            category=payload.category,
            initial=payload.initial,
            final=payload.final,
        )
        db.add(item)
        db.flush()
    _audit(
        db,
        actor=actor,
        action="inventory.upsert",
        entity="inventory_item",
        entity_id=item.id,
    )
    db.commit()
    return {
        "id": item.id,
        "product": item.product,
        "category": item.category,
        "initial": item.initial,
        "final": item.final,
    }


def get_kitchen(db: Session, actor: User) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    db.commit()
    row = db.query(KitchenCount).filter(KitchenCount.business_day_id == day.id).first()
    if row is None:
        return {"nevera": [], "congelador": [], "lastUpdated": None, "updatedBy": None}
    return {
        "nevera": row.nevera or [],
        "congelador": row.congelador or [],
        "lastUpdated": row.updated_at.isoformat() if row.updated_at else None,
        "updatedBy": row.updated_by,
    }


def save_kitchen(
    db: Session, actor: User, payload: KitchenSaveRequest
) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    row = db.query(KitchenCount).filter(KitchenCount.business_day_id == day.id).first()
    if row is None:
        row = KitchenCount(
            business_day_id=day.id,
            nevera=payload.nevera,
            congelador=payload.congelador,
            updated_by=actor.username,
        )
        db.add(row)
    else:
        row.nevera = payload.nevera
        row.congelador = payload.congelador
        row.updated_by = actor.username
        row.updated_at = datetime.utcnow()
    _audit(
        db, actor=actor, action="kitchen.save", entity="kitchen_count", entity_id=day.id
    )
    db.commit()
    return get_kitchen(db, actor)


def get_door_state(db: Session, actor: User) -> dict[str, Any]:
    day = get_or_create_business_day(db, actor)
    db.commit()
    logs = (
        db.query(DoorkeeperLog)
        .filter(DoorkeeperLog.business_day_id == day.id)
        .order_by(DoorkeeperLog.id.asc())
        .all()
    )
    count = logs[-1].current_count if logs else 0
    return {
        "currentCount": count,
        "logs": [
            {
                "id": l.id,
                "time": l.time_label,
                "action": l.action,
                "currentCount": l.current_count,
            }
            for l in logs
        ],
    }


def door_action(db: Session, actor: User, payload: DoorActionRequest) -> dict[str, Any]:
    if payload.action not in {"IN", "OUT"}:
        raise OperationsError("acción inválida")
    day = get_or_create_business_day(db, actor)
    state = get_door_state(db, actor)
    current = state["currentCount"]
    if payload.action == "IN":
        current += 1
    else:
        current = max(0, current - 1)
    log = DoorkeeperLog(
        business_day_id=day.id,
        action=payload.action,
        current_count=current,
        actor_id=actor.id,
        time_label=time_now_label(),
    )
    db.add(log)
    db.flush()
    _audit(
        db, actor=actor, action="door.action", entity="doorkeeper_log", entity_id=log.id
    )
    db.commit()
    return get_door_state(db, actor)


def list_machine_readings_today(db: Session) -> list[dict[str, Any]]:
    """Retorna los contadores de máquinas registrados hoy (solo lectura, sin crear día)."""
    today = business_today()
    day = db.query(BusinessDay).filter(BusinessDay.day_date == today).first()
    if not day:
        return []
    readings = (
        db.query(MachineReading)
        .filter(MachineReading.business_day_id == day.id)
        .order_by(MachineReading.machine_no)
        .all()
    )
    return [
        {
            "id": r.id,
            "machineNumber": r.machine_no,
            "totalIn": r.total_in,
            "totalOut": r.total_out,
            "observation": r.observation or "",
            "time": r.time_label,
        }
        for r in readings
    ]


def get_admin_monitor(db: Session) -> dict[str, Any]:
    """Estado de caja del día para el administrador (sin crear turno ni día)."""
    today = business_today()
    day = db.query(BusinessDay).filter(BusinessDay.day_date == today).first()
    if not day:
        return {
            "businessDayId": None,
            "date": today.isoformat(),
            "cashBalance": 0,
            "promoters": [],
        }
    return {
        "businessDayId": day.id,
        "date": day.day_date.isoformat(),
        "cashBalance": get_cash_balance(db, day),
        "promoters": list_promoter_shifts(db, day),
    }


def list_audit_events(db: Session, limit: int = 100) -> list[dict[str, Any]]:
    events = db.query(AuditEvent).order_by(AuditEvent.id.desc()).limit(limit).all()
    return [
        {
            "id": e.id,
            "actor": e.actor_username,
            "action": e.action,
            "entity": e.entity,
            "entityId": e.entity_id,
            "payload": e.payload,
            "createdAt": e.created_at.isoformat() if e.created_at else None,
        }
        for e in events
    ]


def list_users_admin(db: Session) -> list[dict[str, Any]]:
    users = UserRepository(db).list_all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "username": u.username,
            "role": u.role,
            "status": u.status,
        }
        for u in users
    ]
