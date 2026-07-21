"""Initial schema for Casino ERP durable operations.

Revision ID: 001_initial
Revises:
Create Date: 2026-07-20
"""

from typing import Sequence, Union

from alembic import op

from app.infrastructure.database import Base
from app.domains.users import models as _users  # noqa: F401
from app.domains.operations import models as _ops  # noqa: F401

revision: str = "001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
