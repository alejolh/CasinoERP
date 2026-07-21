from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Casino ERP"
    environment: str = "development"
    jwt_secret_key: str = "change-me"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60
    postgres_url: str = "postgresql://postgres:postgres@localhost:5432/casino_erp"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    initial_cashier_cash: int = 500_000

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_test(self) -> bool:
        return self.environment.lower() == "test"


settings = Settings()
