from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.infrastructure.database import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Casino ERP API",
    version="0.2.0",
    description="Backend modular para operaciones de casino y control financiero",
    lifespan=lifespan,
)

# En desarrollo o CORS_ORIGINS=* : cualquier origen (útil al conectar Vercel por primera vez).
_raw_cors = settings.cors_origins.strip()
if settings.environment == "development" or _raw_cors == "*":
    _cors_origins = ["*"]
    _cors_credentials = False
else:
    _cors_origins = settings.cors_origin_list or ["*"]
    _cors_credentials = True

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=_cors_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "environment": settings.environment}
