# Zerodha Clone

This repository contains:

- `backend`: Express + MongoDB API
- `frontend`: React landing/auth app
- `dashboard`: React dashboard app

## Local setup

1. Install dependencies in each app:
   - `cd backend && npm install`
   - `cd frontend && npm install`
   - `cd dashboard && npm install`
2. Copy env examples:
   - `backend/.env.example` to `backend/.env`
   - `frontend/.env.example` to `frontend/.env`
   - `dashboard/.env.example` to `dashboard/.env`
3. Start the apps:
   - `cd backend && npm run dev`
   - `cd frontend && npm start`
   - `cd dashboard && npm start`

## GitHub upload

```powershell
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## Render deployment

This repo includes `render.yaml` for Blueprint deploys.

1. Push the repo to GitHub.
2. In Render, choose `New +` -> `Blueprint`.
3. Select this GitHub repository.
4. Set these environment variables:
   - Backend: `MONGO_URL`, `JWT_SECRET`
   - Frontend: `REACT_APP_API_BASE_URL`
   - Dashboard: `REACT_APP_API_BASE_URL`
5. After Render gives you frontend/dashboard URLs, add them to backend `CLIENT_URLS` as a comma-separated list if you want to restrict CORS more tightly.

Example API URL for both static sites:

```text
https://zerodha-clone-api.onrender.com
```
