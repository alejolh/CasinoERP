from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(default="ok")


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str
    role: str
    name: str = ""


class SummaryResponse(BaseModel):
    active_promoters: int | None = None
    open_sessions: int | None = None
    pending_closures: int | None = None
    items: int | None = None
    low_stock_items: int | None = None


class UserCreateRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5)
    password: str = Field(min_length=8)
    role: str = "cashier"
    name: str | None = None


class RegisterResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    name: str | None = None
    status: str | None = None
    message: str | None = None


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    name: str = ""
    status: str = "active"
