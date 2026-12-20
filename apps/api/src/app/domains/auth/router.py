from datetime import datetime
from typing import Annotated

from app.domains.auth.dependencies import require_roles
from app.domains.auth.register_service import register_user
from app.domains.auth.service import authenticate
from app.domains.operations.models import UserRequest
from app.domains.users.models import User as UserModel
from app.infrastructure.database import get_db
from app.shared.schemas import (
    LoginRequest,
    LoginResponse,
    RegisterResponse,
    UserCreateRequest,
)
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(
    payload: LoginRequest, db: Annotated[Session, Depends(get_db)]
) -> LoginResponse:
    try:
        return authenticate(payload, db=db)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@router.post("/register", response_model=RegisterResponse)
def register(
    payload: UserCreateRequest, db: Annotated[Session, Depends(get_db)]
) -> RegisterResponse:
    try:
        result = register_user(payload, db)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail=f"No se pudo crear la cuenta: {exc}"
        ) from exc

    return RegisterResponse(**result)


@router.get("/register-requests")
def list_register_requests(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[UserModel, Depends(require_roles("admin"))],
):
    """Lista todas las solicitudes de registro (admin only)."""
    requests = db.query(UserRequest).order_by(UserRequest.requested_at.desc()).all()
    return [
        {
            "id": r.id,
            "username": r.username,
            "email": r.email,
            "role": r.role,
            "name": r.name,
            "status": r.status,
            "requestedAt": r.requested_at.isoformat() if r.requested_at else None,
            "reviewedAt": r.reviewed_at.isoformat() if r.reviewed_at else None,
            "rejectionReason": r.rejection_reason,
        }
        for r in requests
    ]


@router.post("/register-requests/{request_id}/approve")
def approve_register_request(
    request_id: int,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[UserModel, Depends(require_roles("admin"))],
):
    """Aprobar una solicitud: crea el usuario activo."""
    req = db.query(UserRequest).filter(UserRequest.id == request_id).first()
    if req is None:
        raise HTTPException(status_code=404, detail="solicitud no encontrada")
    if req.status != "pending":
        raise HTTPException(status_code=400, detail=f"la solicitud ya fue {req.status}")
    if req.role == "admin":
        raise HTTPException(
            status_code=400,
            detail="las cuentas administrador se crean desde Gestión de Usuarios",
        )

    from app.domains.users.repository import UserRepository

    repo = UserRepository(db)
    if repo.get_by_username(req.username):
        raise HTTPException(status_code=400, detail="el usuario ya existe")

    new_user = UserModel(
        username=req.username,
        email=req.email,
        password_hash=req.password_hash,
        role=req.role,
        name=req.name,
        status="active",
        is_active=True,
    )
    db.add(new_user)

    req.status = "approved"
    req.reviewed_at = datetime.utcnow()
    req.reviewed_by_id = admin.id

    db.commit()
    return {
        "message": f"Usuario '{req.username}' aprobado y activado.",
        "username": req.username,
    }


class RejectRequest(BaseModel):
    reason: str = ""


@router.post("/register-requests/{request_id}/reject")
def reject_register_request(
    request_id: int,
    payload: RejectRequest,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[UserModel, Depends(require_roles("admin"))],
):
    """Rechazar una solicitud de registro."""
    req = db.query(UserRequest).filter(UserRequest.id == request_id).first()
    if req is None:
        raise HTTPException(status_code=404, detail="solicitud no encontrada")
    if req.status != "pending":
        raise HTTPException(status_code=400, detail=f"la solicitud ya fue {req.status}")

    req.status = "rejected"
    req.reviewed_at = datetime.utcnow()
    req.reviewed_by_id = admin.id
    req.rejection_reason = payload.reason
    db.commit()
    return {"message": f"Solicitud de '{req.username}' rechazada."}
