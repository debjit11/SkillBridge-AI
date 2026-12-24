FROM node:22-bookworm-slim AS ui
WORKDIR /ui
COPY frontend/package*.json frontend/.npmrc ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.13-slim
WORKDIR /srv
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt "psycopg[binary]>=3.2,<4"
COPY backend/app ./backend/app
COPY --from=ui /ui/dist ./frontend/dist
ENV PYTHONDONTWRITEBYTECODE=1
USER 10001
CMD ["sh", "-c", ": ${RENDER_EXTERNAL_HOSTNAME:?Missing Render hostname} && exec python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port ${PORT:-10000} --no-access-log"]
