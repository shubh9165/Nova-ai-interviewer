# Nova AI Interviewer — Frontend

The frontend is a React single-page application built with Vite. It provides registration and login, interview practice, AI-assisted interview sessions, and interview history.

## Requirements

- Node.js 22 or later
- The Nova FastAPI backend, available to the browser

## Local development

From the repository root, install dependencies and create the frontend environment file:

```powershell
Set-Location frontend
npm ci
Copy-Item .env.example .env
```

Set `VITE_API_URL` in `.env` to the backend's browser-accessible URL. The example uses `http://localhost:8000`.

Start the Vite development server:

```powershell
npm run dev
```

Open the URL Vite prints (normally `http://localhost:5173`). Configure the backend's `FRONTEND_ORIGINS` to include this exact origin.

## Production build

Build static assets with:

```powershell
npm run build
```

Vite writes the output to `dist/`. `VITE_API_URL` is embedded in the built client, so set it before building if the API is hosted somewhere other than `http://localhost:8000`.

## Docker

Build from the repository root, setting the URL that users' browsers can reach:

```powershell
docker build --build-arg VITE_API_URL=https://api.example.com -t nova-frontend ./frontend
docker run --rm -p 8080:80 nova-frontend
```

The application is then available at `http://localhost:8080`. Set the backend's `FRONTEND_ORIGINS` to the frontend's deployed origin (for this local example, `http://localhost:8080`). The image serves the production build through Nginx and falls back to `index.html` for client-side routes.

`VITE_API_URL` is public client configuration, not a place for secrets. Changing it requires rebuilding the frontend image.

## Browser features

Interview prompts use browser speech synthesis. Voice input uses browser speech recognition when supported; text entry remains available as a fallback.
