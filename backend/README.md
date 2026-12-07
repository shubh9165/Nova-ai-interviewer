# Nova AI Interviewer — Backend

The backend is a FastAPI service using SQLAlchemy, MySQL, JWT authentication, and a LangGraph workflow for interview questions, answer evaluation, and reports.

## Requirements

- Python 3.11 (the version used by the backend Docker image)
- MySQL for production
- A Groq API key for AI interview features

## Configuration

Copy the example environment file and edit it for your environment:

```powershell
Copy-Item .env.example .env
```

The settings are:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLAlchemy database URL. Production should use MySQL, for example `mysql+pymysql://user:password@db-host:3306/nova_interviewer`. |
| `SECRET_KEY` | Private key used to sign access tokens. Use a unique, strong value outside local development. |
| `GROQ_API_KEY` | API key used by the interview AI workflow. |
| `FRONTEND_ORIGINS` | Comma-separated browser origins allowed by CORS, including scheme and port where applicable. |

The example URL uses `mysql` as the database hostname, which must resolve from the backend's environment. For local MySQL, replace it with the host and port where MySQL is listening. URL-encode special characters in database credentials.

For local development only, the application falls back to a SQLite file if `DATABASE_URL` is unset. Do not rely on that fallback for production; configure and back up the production MySQL database separately.

## Local development

From the repository root, create a virtual environment and install dependencies:

```powershell
Set-Location backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` with a reachable database, a strong `SECRET_KEY`, your `GROQ_API_KEY`, and the frontend origin. Start the API from the `backend` directory:

```powershell
uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000`. Interactive API documentation is at `http://localhost:8000/docs`.

The service creates its SQLAlchemy tables at startup. The database and user must exist and have permission to create tables.

## API overview

- `POST /api/register` — create an account.
- `POST /api/login` — authenticate and return a bearer token.
- `POST /api/interviews` — create an interview; requires authentication.
- `GET /api/interviews` — list the authenticated user's interviews.
- `GET /api/interviews/{interview_id}` — retrieve an interview and its report.
- `POST /api/interviews/{interview_id}/answers` — submit an answer and receive evaluation and the next question, or the completed report.

Use the token returned by login as `Authorization: Bearer <token>` for protected endpoints.

## Docker

Build the image from the repository root:

```powershell
docker build -t nova-backend ./backend
```

Run it with environment values supplied at runtime:

```powershell
docker run --rm -p 8000:8000 --env-file .\backend\.env nova-backend
```

The database hostname in `DATABASE_URL` must be reachable from the container. For a MySQL container, attach both containers to the same Docker network and use the MySQL container or service name. A host address such as `localhost` inside `DATABASE_URL` points to the backend container itself, not the host machine.

Do not copy production secrets into the image. Keep the real environment file out of source control; `.dockerignore` excludes `.env`. In production, supply configuration through your deployment platform's secret/environment management and keep the MySQL service persistent and backed up.

## AWS deployment workflow

The checked-in deployment workflow builds and pushes the backend image to Amazon ECR, then replaces the `nova-backend` container on a self-hosted runner. It expects GitHub Actions secrets for AWS credentials and region, the ECR repository and registry, and `BACKEND_ENV_FILE` (the path to the runtime environment file on the self-hosted runner).

GitHub Actions only discovers workflow files under the repository-root `.github/workflows/` directory. The checked-in file is currently at `backend/.github/workflows/deploy-backend.yml`; move it to the root workflow directory before expecting GitHub to run it automatically.
