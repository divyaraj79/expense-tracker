from dotenv import load_dotenv
from pydantic_settings import BaseSettings
import os

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60



class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./expense_tracker.db"
    JWT_SECRET: str = "supersecretkey"

    class Config:
        env_file = ".env"


settings = Settings()