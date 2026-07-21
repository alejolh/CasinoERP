from sqlalchemy.orm import Session

from app.domains.auth.security import create_access_token
from app.domains.users.repository import UserRepository, verify_password
from app.shared.schemas import LoginRequest, LoginResponse


def authenticate(payload: LoginRequest, db: Session | None = None) -> LoginResponse:
    if not payload.username or not payload.password:
        raise ValueError("username and password are required")

    if db is None:
        raise ValueError("database session is required")

    repository = UserRepository(db)
    user = repository.get_by_username(payload.username)
    if user is None:
        user = repository.get_by_email(payload.username)

    if user is None or not verify_password(payload.password, user.password_hash):
        raise ValueError("invalid credentials")

    if not user.is_active or user.status != "active":
        raise ValueError("account inactive")

    token = create_access_token(user.username, user.role)
    return LoginResponse(
        access_token=token,
        username=user.username,
        role=user.role,
        name=user.name or user.username,
    )
