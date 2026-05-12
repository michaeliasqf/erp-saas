from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes.reports import router as reports_router

app = FastAPI(
    title="ERP Reports Service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(reports_router, prefix="/api/v1/reports")


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "erp-reports-service"}
