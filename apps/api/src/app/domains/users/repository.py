from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.domains.users.models import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain_password: str) -> str:
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    try:
        return pwd_context.verify(plain_password, password_hash)
    except Exception:
        return False


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        *,
        username: str,
        email: str,
        password: str,
        role: str,
        name: str | None = None,
    ) -> User:
        user = User(
            username=username.strip().lower(),
            email=email.strip().lower(),
            password_hash=hash_password(password),
            role=role,
            name=(name or username).strip(),
            status="active",
            is_active=True,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def get_by_username(self, username: str) -> User | None:
        return self.db.query(User).filter(User.username == username.strip().lower()).first()

    def get_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == email.strip().lower()).first()

    def get_by_id(self, user_id: int) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def list_all(self) -> list[User]:
        return self.db.query(User).order_by(User.id.asc()).all()

    def list_by_role(self, role: str) -> list[User]:
        return self.db.query(User).filter(User.role == role).order_by(User.id.asc()).all()
