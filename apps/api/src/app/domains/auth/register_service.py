from sqlalchemy.orm import Session

from app.domains.users.repository import UserRepository
from app.shared.schemas import UserCreateRequest


def register_user(payload: UserCreateRequest, db: Session) -> dict[str, object]:
    if not payload.username or not payload.password or not payload.email:
        raise ValueError("username, email and password are required")

    if len(payload.password) < 8:
        raise ValueError("password must be at least 8 characters")

    repository = UserRepository(db)
    if repository.get_by_username(payload.username):
        raise ValueError("username already exists")
    if repository.get_by_email(payload.email):
        raise ValueError("email already exists")

    user = repository.create(
        username=payload.username,
        email=payload.email,
        password=payload.password,
        role=payload.role,
        name=payload.name or payload.username,
    )
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "name": user.name,
    }
