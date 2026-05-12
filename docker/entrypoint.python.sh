#!/bin/sh
set -e

# Ensure the generated directory is writable by pythonuser
if [ -d /app/generated ]; then
  chown -R 1001:1001 /app/generated 2>/dev/null || true
fi

exec su -c "uvicorn app.main:app --host 0.0.0.0 --port 8000" pythonuser
