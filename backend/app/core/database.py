from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
import os
from .config import Settings

connect_args = {"check_same_thread": False} if Settings.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(Settings.DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)
session = sessionmaker(autoflush=False, autocommit=False, bind=engine)
Base = declarative_base()


def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()
