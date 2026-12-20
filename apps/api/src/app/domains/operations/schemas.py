from datetime import date, datetime, timezone
from typing import Any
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
