"""Add promoter shift scheduling and paper prize tracking.

Revision ID: 002_promoter_shifts
Revises: 001_initial
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "002_promoter_shifts"
down_revision: Union[str, None] = "001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    shift_columns = {column["name"]: column for column in inspector.get_columns("shifts")}
    award_columns = {column["name"] for column in inspector.get_columns("awards")}

    if "schedule_label" not in shift_columns:
        op.add_column(
            "shifts",
            sa.Column("schedule_label", sa.String(length=50), nullable=False, server_default=""),
        )
    if "paper_checked" not in award_columns:
        op.add_column(
            "awards",
            sa.Column("paper_checked", sa.Boolean(), nullable=False, server_default=sa.false()),
        )
    started_at = shift_columns.get("started_at")
    if started_at and not started_at["nullable"]:
        with op.batch_alter_table("shifts") as batch_op:
            batch_op.alter_column("started_at", existing_type=sa.DateTime(), nullable=True)


def downgrade() -> None:
    op.drop_column("awards", "paper_checked")
    op.drop_column("shifts", "schedule_label")
