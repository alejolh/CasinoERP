from datetime import datetime

from app.domains.operations.models import UserRequest
from app.domains.users.repository import UserRepository, hash_password
from app.shared.schemas import UserCreateRequest
from sqlalchemy.orm import Session


def register_user(payload: UserCreateRequest, db: Session) -> dict[str, object]:
    if not payload.username or not payload.password or not payload.email:
        raise ValueError("username, email and password son requeridos")
    if len(payload.password) < 8:
        raise ValueError("la contraseña debe tener al menos 8 caracteres")
    if payload.role == "admin":
        raise ValueError("las cuentas administrador solo las puede crear un administrador")

    repo = UserRepository(db)
    if repo.get_by_username(payload.username):
        raise ValueError("el nombre de usuario ya existe")
    if repo.get_by_email(payload.email):
        raise ValueError("el correo ya está registrado")

    # Verificar si ya existe una solicitud pendiente con ese usuario o correo
    existing_req = (
        db.query(UserRequest)
        .filter(
            (UserRequest.username == payload.username.strip().lower())
            | (UserRequest.email == payload.email.strip().lower())
        )
        .first()
    )
    if existing_req:
        raise ValueError("ya existe una solicitud con ese usuario o correo")

    req = UserRequest(
        username=payload.username.strip().lower(),
        email=payload.email.strip().lower(),
        password_hash=hash_password(payload.password),
        role=payload.role or "cashier",
        name=(payload.name or payload.username).strip(),
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return {
        "id": req.id,
        "username": req.username,
        "email": req.email,
        "role": req.role,
        "name": req.name,
        "status": "pending",
        "message": "Solicitud enviada. El administrador la revisará pronto.",
    }
