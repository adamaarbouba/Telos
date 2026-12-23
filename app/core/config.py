from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    db_host: str | None = None  # set by Docker Compose
    upload_dir: str = "uploads"  # where proof files are kept
    # no default on purpose: without a secret key the app refuses to start
    jwt_secret_key: str
    jwt_expire_minutes: int = 60
    # empty by default: without a key the app still starts, only the chatbot answers 503
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-20b"
    groq_timeout_seconds: int = 15


settings = Settings()
