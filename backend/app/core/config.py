import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    DATABASE_URL = os.getenv("DATABASE_URL")
    SECRET_KEY = os.getenv("SECRET_KEY", "local-development-key-change-before-deploying")
    JWT_ALGORITHM = "HS256"
    EXPIRES_TOKEN_MINUTES = int(os.getenv("EXPIRES_TOKEN_MINUTES", "600"))
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    FRONTEND_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if origin.strip()
    ]