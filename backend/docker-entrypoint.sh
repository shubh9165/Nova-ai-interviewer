#!/bin/sh
set -eu

: "${DATABASE_URL:?DATABASE_URL must be set to a MySQL connection URL}"
case "$DATABASE_URL" in
    mysql+pymysql://*|mysql+mysqlconnector://*) ;;
    *)
        echo "DATABASE_URL must use a MySQL SQLAlchemy driver URL." >&2
        exit 1
        ;;
esac

: "${SECRET_KEY:?SECRET_KEY must be set at runtime}"
: "${FRONTEND_ORIGINS:?FRONTEND_ORIGINS must be set at runtime}"
: "${GROQ_API_KEY:?GROQ_API_KEY must be set at runtime}"

export PYTHONDONTWRITEBYTECODE=1
export PYTHONUNBUFFERED=1

exec uvicorn app.main:app --host 0.0.0.0 --port 8000
