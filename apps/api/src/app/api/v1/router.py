from fastapi import APIRouter

from app.domains.audit.router import router as audit_router
from app.domains.auth.router import router as auth_router
from app.domains.cashier.router import router as cashier_router
from app.domains.inventory.router import router as inventory_router
from app.domains.promoters.router import router as promoters_router
from app.domains.users.router import door_router, kitchen_router
from app.domains.users.router import router as users_router

api_router = APIRouter()

api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(cashier_router, prefix="/cashier", tags=["cashier"])
api_router.include_router(promoters_router, prefix="/promoters", tags=["promoters"])
api_router.include_router(inventory_router, prefix="/inventory", tags=["inventory"])
api_router.include_router(audit_router, prefix="/audit", tags=["audit"])
api_router.include_router(users_router, prefix="/users", tags=["users"])
api_router.include_router(kitchen_router, prefix="/kitchen", tags=["kitchen"])
api_router.include_router(door_router, prefix="/door", tags=["door"])
