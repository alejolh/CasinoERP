from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.domains.auth.dependencies import get_current_user, require_roles
from app.domains.operations import service as ops
from app.domains.operations.schemas import DoorActionRequest, KitchenSaveRequest
from app.domains.users.models import User
from app.domains.users.repository import UserRepository
from app.infrastructure.database import get_db
from app.shared.schemas import UserCreateRequest, UserResponse

router = APIRouter()


@router.post("/", response_model=UserResponse)
def create_user(
    payload: UserCreateRequest,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("admin"))],
) -> UserResponse:
    repository = UserRepository(db)
    if repository.get_by_username(payload.username):
        raise HTTPException(status_code=400, detail="username already exists")
    user = repository.create(
        username=payload.username,
        email=payload.email,
        password=payload.password,
        role=payload.role,
        name=payload.name or payload.username,
    )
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
    user: Annotated[User, Depends(get_current_user)],
) -> dict[str, Any]:
    return ops.get_kitchen(db, user)


@kitchen_router.post("/state")
def kitchen_save(
    payload: KitchenSaveRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> dict[str, Any]:
    return ops.save_kitchen(db, user, payload)


@door_router.get("/state")
def door_state(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> dict[str, Any]:
    return ops.get_door_state(db, user)


@door_router.post("/action")
def door_act(
    payload: DoorActionRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
) -> dict[str, Any]:
    try:
        return ops.door_action(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
