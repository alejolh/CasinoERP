from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.domains.auth.dependencies import require_roles
from app.domains.operations import service as ops
from app.domains.operations.schemas import InventoryItemRequest
from app.domains.users.models import User
from app.infrastructure.database import get_db

router = APIRouter()


@router.get("/items")
def list_items(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("cashier", "admin"))],
) -> list[dict[str, Any]]:
    return ops.list_inventory(db)


@router.post("/items")
def create_item(
    payload: InventoryItemRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier", "admin"))],
) -> dict[str, Any]:
    try:
        return ops.upsert_inventory_item(db, user, payload)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.put("/items/{item_id}")
def update_item(
    item_id: int,
    payload: InventoryItemRequest,
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(require_roles("cashier", "admin"))],
) -> dict[str, Any]:
    try:
        return ops.upsert_inventory_item(db, user, payload, item_id=item_id)
    except ops.OperationsError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/summary")
def inventory_summary(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("cashier", "admin"))],
) -> dict[str, Any]:
    items = ops.list_inventory(db)
    low = sum(1 for i in items if i["final"] < i["initial"] * 0.3)
    return {"items": len(items), "low_stock_items": low}
