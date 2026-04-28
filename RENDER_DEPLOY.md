## Render Deployment

This project is configured for one-service deployment on Render using `render.yaml`.

### 1) Create a new Web Service
- In Render, choose **New +** -> **Blueprint**.
- Connect this repository and deploy.
- Render will read `render.yaml` automatically.

### 2) Required Environment Variables
Set these in Render before first successful boot:
- `MONGO_URI`
- `SECRET`
- `CORS_ORIGIN` (your frontend URL, e.g. `https://your-app.onrender.com`)

### 3) What is already configured
- Frontend builds during deploy (`frontend/build`).
- Backend starts as the web process.
- Backend serves frontend static build for SPA routes.
- `/uploads` is persisted to a Render disk.
- Health check endpoint: `/health`.

### 4) Notes
- `PORT` is set by Render and already configured in `render.yaml`.
- For local development, keep using separate `frontend` + `backend` commands.

