from typing import Annotated, Any

from app.domains.auth.dependencies import get_current_user, require_roles
from app.domains.operations import service as ops
from app.domains.operations.schemas import DoorActionRequest, KitchenSaveRequest
from app.domains.users.models import User
from app.domains.users.repository import UserRepository
from app.infrastructure.database import get_db
from app.shared.schemas import UserCreateRequest, UserResponse
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.domains.operations.models import (
    Award,
    AuditEvent,
    BaseDelivery,
    BusinessDay,
    CashMovement,
    DoorkeeperLog,
    MachineReading,
    Sale,
    Shift,
    UserRequest,
)
from app.domains.users.repository import hash_password

router = APIRouter()


@router.post("/", response_model=UserResponse)
def create_user(
    payload: UserCreateRequest,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_roles("admin"))],
) -> UserResponse:
    repository = UserRepository(db)
    if repository.get_by_username(payload.username):
        raise HTTPException(status_code=400, detail="el usuario ya existe")
    if repository.get_by_email(payload.email):
        raise HTTPException(status_code=400, detail="el correo ya está registrado")
    allowed_roles = {"admin", "cashier", "promoter", "jefe-de-sala", "doorkeeper", "kitchen"}
    if payload.role not in allowed_roles:
        raise HTTPException(status_code=400, detail="rol inválido")
    user = repository.create(
        username=payload.username,
        email=payload.email,
        password=payload.password,
        role=payload.role,
        name=payload.name or payload.username,
    )
    ops._audit(
        db,
        actor=admin,
        action="user.create",
        entity="user",
        entity_id=user.id,
        payload={"username": user.username, "role": user.role},
    )
    db.commit()
    return UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        role=user.role,
        name=user.name,
        status=user.status,
    )


@router.get("/me")
def current_user(user: Annotated[User, Depends(get_current_user)]) -> dict[str, Any]:
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "name": user.name,
        "status": user.status,
    }


@router.get("/")
def list_users(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("admin"))],
) -> list[dict[str, Any]]:
    return ops.list_users_admin(db)


# --- kitchen & door helpers mounted under users for simplicity? Better separate routers ---


kitchen_router = APIRouter()
door_router = APIRouter()


@kitchen_router.get("/state")
def kitchen_state(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("kitchen"))],
) -> dict[str, Any]:
    return ops.get_kitchen(db, user)


@kitchen_router.post("/state")
def kitchen_save(
    payload: KitchenSaveRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("kitchen"))],
) -> dict[str, Any]:
    return ops.save_kitchen(db, user, payload)


@door_router.get("/state")
def door_state(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("doorkeeper"))],
) -> dict[str, Any]:
    return ops.get_door_state(db, user)


@door_router.post("/action")
def door_act(
    payload: DoorActionRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("doorkeeper"))],
) -> dict[str, Any]:
    try:
        return ops.door_action(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


class UpdateStatusRequest(BaseModel):
    status: str  # "active" | "inactive"


class UpdateUserRequest(BaseModel):
    username: str | None = Field(default=None, min_length=3, max_length=100)
    name: str | None = Field(default=None, min_length=2, max_length=255)
    email: str | None = Field(default=None, min_length=5, max_length=255)
    role: str | None = None
    password: str | None = Field(default=None, min_length=8, max_length=128)


@router.patch("/{user_id}/status")
def update_user_status(
    user_id: int,
    payload: UpdateStatusRequest,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_roles("admin"))],
) -> dict:
    """Activar o desactivar una cuenta de usuario."""
    if payload.status not in ("active", "inactive"):
        raise HTTPException(
            status_code=400, detail="status debe ser 'active' o 'inactive'"
        )

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="usuario no encontrado")
    if user.id == admin.id and payload.status == "inactive":
        raise HTTPException(
            status_code=403, detail="no puedes desactivar tu propia cuenta"
        )
    if user.role == "admin" and payload.status == "inactive":
        active_admins = (
            db.query(User)
            .filter(User.role == "admin", User.status == "active", User.is_active.is_(True))
            .count()
        )
        if active_admins <= 1:
            raise HTTPException(
                status_code=403, detail="debe quedar al menos un administrador activo"
            )

    user.status = payload.status
    user.is_active = payload.status == "active"
    ops._audit(
        db,
        actor=admin,
        action="user.status.update",
        entity="user",
        entity_id=user.id,
        payload={"status": payload.status},
    )
    db.commit()
    return {
        "id": user.id,
        "username": user.username,
        "status": user.status,
        "message": f"Usuario {'activado' if payload.status == 'active' else 'desactivado'} correctamente.",
    }


@router.patch("/{user_id}")
def update_user(
    user_id: int,
    payload: UpdateUserRequest,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_roles("admin"))],
) -> dict[str, Any]:
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="usuario no encontrado")

    changes = payload.model_dump(exclude_unset=True)
    allowed_roles = {"admin", "cashier", "promoter", "jefe-de-sala", "doorkeeper", "kitchen"}
    if "role" in changes and changes["role"] not in allowed_roles:
        raise HTTPException(status_code=400, detail="rol inválido")
    if user.id == admin.id and changes.get("role", user.role) != "admin":
        raise HTTPException(status_code=403, detail="no puedes quitarte el rol de administrador")
    if user.role == "admin" and changes.get("role", user.role) != "admin" and user.status == "active":
        active_admins = (
            db.query(User)
            .filter(User.role == "admin", User.status == "active", User.is_active.is_(True))
            .count()
        )
        if active_admins <= 1:
            raise HTTPException(status_code=403, detail="debe quedar al menos un administrador activo")

    normalized_username = changes.get("username")
    if normalized_username is not None:
        normalized_username = normalized_username.strip().lower()
        duplicate = (
            db.query(User)
            .filter(User.username == normalized_username, User.id != user.id)
            .first()
        )
        if duplicate:
            raise HTTPException(status_code=400, detail="el usuario ya existe")
        user.username = normalized_username

    normalized_email = changes.get("email")
    if normalized_email is not None:
        normalized_email = normalized_email.strip().lower()
        duplicate = (
            db.query(User)
            .filter(User.email == normalized_email, User.id != user.id)
            .first()
        )
        if duplicate:
            raise HTTPException(status_code=400, detail="el correo ya está registrado")
        user.email = normalized_email

    if "name" in changes:
        user.name = changes["name"].strip()
    if "role" in changes:
        user.role = changes["role"]
    if changes.get("password"):
        user.password_hash = hash_password(changes["password"])

    ops._audit(
        db,
        actor=admin,
        action="user.update",
        entity="user",
        entity_id=user.id,
        payload={key: value for key, value in changes.items() if key != "password"},
    )
    db.commit()
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "status": user.status,
    }


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_roles("admin"))],
) -> dict[str, Any]:
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="usuario no encontrado")
    if user.id == admin.id:
        raise HTTPException(status_code=403, detail="no puedes eliminar tu propia cuenta")
    if user.role == "admin" and user.status == "active":
        active_admins = (
            db.query(User)
            .filter(User.role == "admin", User.status == "active", User.is_active.is_(True))
            .count()
        )
        if active_admins <= 1:
            raise HTTPException(status_code=403, detail="debe quedar al menos un administrador activo")

    references = (
        (Shift, Shift.user_id),
        (AuditEvent, AuditEvent.actor_id),
        (BusinessDay, BusinessDay.opened_by_id),
        (CashMovement, CashMovement.actor_id),
        (BaseDelivery, BaseDelivery.delivered_by_id),
        (Award, Award.created_by_id),
        (MachineReading, MachineReading.read_by_id),
        (DoorkeeperLog, DoorkeeperLog.actor_id),
        (Sale, Sale.actor_id),
        (UserRequest, UserRequest.reviewed_by_id),
    )
    if any(db.query(model.id).filter(column == user.id).first() for model, column in references):
        raise HTTPException(
            status_code=409,
            detail="esta cuenta tiene actividad o auditoría asociada; desactívala para conservar el historial",
        )

    username = user.username
    db.delete(user)
    ops._audit(
        db,
        actor=admin,
        action="user.delete",
        entity="user",
        entity_id=user_id,
        payload={"username": username},
    )
    db.commit()
    return {"id": user_id, "message": "Usuario eliminado correctamente."}
