from datetime import date, datetime, timezone
from typing import Any, Literal
from zoneinfo import ZoneInfo

from pydantic import BaseModel, Field

BUSINESS_TIMEZONE = ZoneInfo("America/Bogota")


def business_now(now: datetime | None = None) -> datetime:
    instant = now if now is not None else datetime.now(timezone.utc)
    return instant.astimezone(BUSINESS_TIMEZONE)


def business_today() -> date:
    return business_now().date()


def time_now_label() -> str:
    return business_now().strftime("%H:%M")


def business_datetime_label(value: datetime | None) -> str:
    if value is None:
        return ""
    instant = value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value
    return instant.astimezone(BUSINESS_TIMEZONE).strftime("%Y-%m-%d %H:%M")


PromoterSchedule = Literal[
    "08:00-16:00",
    "08:30-16:00",
    "16:00-23:00",
    "09:30-21:30",
    "16:00-00:00",
    "13:00-20:30",
    "Fuera de horario",
]


class StartPromoterShiftRequest(BaseModel):
    schedule_label: PromoterSchedule


class AwardPaperCheckRequest(BaseModel):
    checked: bool


class ValePayload(BaseModel):
    type: str  # FALTANTE | SOBRANTE
    value: float
    observations: str = ""
    signature: str = ""
    closingSignature: str = ""
    date: str = ""
    time: str = ""


class DeliverBaseRequest(BaseModel):
    promoter_shift_id: int | None = None
    promoter_user_id: int | None = None
    promoter_username: str | None = None
    amount: float = Field(gt=0)
    signature: str = ""


class CreatePromoterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    username: str | None = None
    password: str = Field(default="promoter123", min_length=8)


class RegisterBonusRequest(BaseModel):
    amount: float = Field(gt=0)
    description: str = ""


class RegisterAwardRequest(BaseModel):
    machine: int = Field(gt=0)
    amount: float = Field(gt=0)
    time: str | None = None
    award_id: int | None = None


class ManualBaseRequest(BaseModel):
    amount: float = Field(gt=0)
    time: str | None = None
    base_id: int | None = None


class CloseShiftRequest(BaseModel):
    delivered_amount: float = Field(ge=0)
    difference: float
    closing_signature: str = ""
    vale: ValePayload | None = None


class MachineReadingRequest(BaseModel):
    machine_number: int = Field(gt=0)
    total_in: float = 0
    total_out: float = 0
    observation: str = ""
    reading_id: int | None = None


class SaleRequest(BaseModel):
    product: str = Field(min_length=1)
    quantity: int = Field(gt=0)
    unit_price: float = Field(gt=0)


class InventoryItemRequest(BaseModel):
    product: str
    category: str = "General"
    initial: float = 0
    final: float = 0


class InventoryItemUpdate(BaseModel):
    product: str | None = None
    category: str | None = None
    initial: float | None = None
    final: float | None = None


class KitchenSaveRequest(BaseModel):
    nevera: list[dict[str, Any]]
    congelador: list[dict[str, Any]]


class DoorActionRequest(BaseModel):
    action: str  # IN | OUT


class RenamePromoterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
