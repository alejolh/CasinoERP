from datetime import date, datetime

from app.infrastructure.database import Base
from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship


def utcnow() -> datetime:
    return datetime.utcnow()


class BusinessDay(Base):
    __tablename__ = "business_days"

    id = Column(Integer, primary_key=True)
    day_date = Column(Date, unique=True, nullable=False, index=True)
    status = Column(String(20), nullable=False, default="open")  # open | closed
    opened_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    closed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=utcnow)

    shifts = relationship("Shift", back_populates="business_day")
    cash_movements = relationship("CashMovement", back_populates="business_day")


class Shift(Base):
    __tablename__ = "shifts"

    id = Column(Integer, primary_key=True)
    business_day_id = Column(
        Integer, ForeignKey("business_days.id"), nullable=False, index=True
    )
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    role = Column(String(50), nullable=False)
    status = Column(String(20), nullable=False, default="open")  # open | closed
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, nullable=True)
    schedule_label = Column(String(50), nullable=False, default="")
    display_name = Column(String(255), nullable=False, default="")

    business_day = relationship("BusinessDay", back_populates="shifts")
    user = relationship("User")
    bases = relationship(
        "BaseDelivery", back_populates="shift", cascade="all, delete-orphan"
    )
    awards = relationship("Award", back_populates="shift", cascade="all, delete-orphan")
    closing = relationship("ShiftClosing", back_populates="shift", uselist=False)


class BaseDelivery(Base):
    __tablename__ = "base_deliveries"

    id = Column(Integer, primary_key=True)
    shift_id = Column(Integer, ForeignKey("shifts.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    signature = Column(Text, nullable=True)
    delivered_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    accepted = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime, nullable=False, default=utcnow)
    time_label = Column(String(20), nullable=False, default="")

    shift = relationship("Shift", back_populates="bases")


class Award(Base):
    __tablename__ = "awards"

    id = Column(Integer, primary_key=True)
    shift_id = Column(Integer, ForeignKey("shifts.id"), nullable=False, index=True)
    machine_no = Column(Integer, nullable=False)
    amount = Column(Float, nullable=False)
    created_at = Column(DateTime, nullable=False, default=utcnow)
    time_label = Column(String(20), nullable=False, default="")
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    paper_checked = Column(Boolean, nullable=False, default=False)

    shift = relationship("Shift", back_populates="awards")


class CashMovement(Base):
    __tablename__ = "cash_movements"

    id = Column(Integer, primary_key=True)
    business_day_id = Column(
        Integer, ForeignKey("business_days.id"), nullable=False, index=True
    )
    movement_type = Column(
        String(30), nullable=False
    )  # BASE | BONO | SALE | ADJUST | OPENING
    amount = Column(Float, nullable=False)  # signed: negative = cash out
    balance_after = Column(Float, nullable=False)
    description = Column(Text, nullable=True)
    ref_entity = Column(String(50), nullable=True)
    ref_id = Column(Integer, nullable=True)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, nullable=False, default=utcnow)
    time_label = Column(String(20), nullable=False, default="")

    business_day = relationship("BusinessDay", back_populates="cash_movements")


class ShiftClosing(Base):
    __tablename__ = "shift_closings"

    id = Column(Integer, primary_key=True)
    shift_id = Column(
        Integer, ForeignKey("shifts.id"), nullable=False, unique=True, index=True
    )
    expected_amount = Column(Float, nullable=False)
    delivered_amount = Column(Float, nullable=False)
    difference = Column(Float, nullable=False)
    total_bases = Column(Float, nullable=False, default=0)
    total_awards = Column(Float, nullable=False, default=0)
    closed_at = Column(DateTime, nullable=False, default=utcnow)
    time_label = Column(String(20), nullable=False, default="")

    shift = relationship("Shift", back_populates="closing")
    vale = relationship("Vale", back_populates="closing", uselist=False)


class Vale(Base):
    __tablename__ = "vales"

    id = Column(Integer, primary_key=True)
    closing_id = Column(
        Integer, ForeignKey("shift_closings.id"), nullable=False, unique=True
    )
    vale_type = Column(String(20), nullable=False)  # FALTANTE | SOBRANTE
    value = Column(Float, nullable=False)
    observations = Column(Text, nullable=True)
    signature = Column(Text, nullable=True)
    closing_signature = Column(Text, nullable=True)
    date_label = Column(String(20), nullable=True)
    time_label = Column(String(20), nullable=True)
    created_at = Column(DateTime, nullable=False, default=utcnow)

    closing = relationship("ShiftClosing", back_populates="vale")


class MachineReading(Base):
    __tablename__ = "machine_readings"
    __table_args__ = (
        UniqueConstraint("business_day_id", "machine_no", name="uq_machine_day"),
    )

    id = Column(Integer, primary_key=True)
    business_day_id = Column(
        Integer, ForeignKey("business_days.id"), nullable=False, index=True
    )
    machine_no = Column(Integer, nullable=False)
    total_in = Column(Float, nullable=False, default=0)
    total_out = Column(Float, nullable=False, default=0)
    observation = Column(Text, nullable=True)
    read_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, nullable=False, default=utcnow)
    updated_at = Column(DateTime, nullable=False, default=utcnow, onupdate=utcnow)
    time_label = Column(String(20), nullable=False, default="")


class InventoryItem(Base):
    __tablename__ = "inventory_items"

    id = Column(Integer, primary_key=True)
    product = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False, default="General")
    initial = Column(Float, nullable=False, default=0)
    final = Column(Float, nullable=False, default=0)
    updated_at = Column(DateTime, nullable=False, default=utcnow, onupdate=utcnow)


class KitchenCount(Base):
    __tablename__ = "kitchen_counts"

    id = Column(Integer, primary_key=True)
    business_day_id = Column(
        Integer, ForeignKey("business_days.id"), nullable=False, unique=True
    )
    nevera = Column(JSON, nullable=False, default=list)
    congelador = Column(JSON, nullable=False, default=list)
    updated_by = Column(String(100), nullable=True)
    updated_at = Column(DateTime, nullable=False, default=utcnow, onupdate=utcnow)


class DoorkeeperLog(Base):
    __tablename__ = "doorkeeper_logs"

    id = Column(Integer, primary_key=True)
    business_day_id = Column(
        Integer, ForeignKey("business_days.id"), nullable=False, index=True
    )
    action = Column(String(10), nullable=False)  # IN | OUT
    current_count = Column(Integer, nullable=False)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, nullable=False, default=utcnow)
    time_label = Column(String(20), nullable=False, default="")


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True)
    business_day_id = Column(
        Integer, ForeignKey("business_days.id"), nullable=False, index=True
    )
    product = Column(String(255), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)
    total = Column(Float, nullable=False)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, nullable=False, default=utcnow)
    time_label = Column(String(20), nullable=False, default="")


class UserRequest(Base):
    __tablename__ = "user_requests"

    id = Column(Integer, primary_key=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="cashier")
    name = Column(String(255), nullable=False, default="")
    status = Column(
        String(20), nullable=False, default="pending"
    )  # pending | approved | rejected
    requested_at = Column(DateTime, nullable=False, default=utcnow)
    reviewed_at = Column(DateTime, nullable=True)
    reviewed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    rejection_reason = Column(Text, nullable=True)


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id = Column(Integer, primary_key=True)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    actor_username = Column(String(100), nullable=True)
    action = Column(String(100), nullable=False)
    entity = Column(String(100), nullable=False)
    entity_id = Column(Integer, nullable=True)
    payload = Column(JSON, nullable=True)
    created_at = Column(DateTime, nullable=False, default=utcnow)


# silence unused import warning for date used in type hints elsewhere
_ = date
