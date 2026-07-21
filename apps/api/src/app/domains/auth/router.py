from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.domains.auth.register_service import register_user
from app.domains.auth.service import authenticate
from app.infrastructure.database import get_db
from app.shared.schemas import LoginRequest, LoginResponse, RegisterResponse, UserCreateRequest

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    try:
        return authenticate(payload, db=db)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@router.post("/register", response_model=RegisterResponse)
def register(payload: UserCreateRequest, db: Annotated[Session, Depends(get_db)]) -> RegisterResponse:
    try:
        result = register_user(payload, db)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"No se pudo crear la cuenta: {exc}") from exc

    return RegisterResponse(**result)
