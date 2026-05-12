from pydantic import BaseModel
from typing import Any, Optional


class ReportRequest(BaseModel):
    type: str
    filters: dict = {}


class ReportResponse(BaseModel):
    success: bool
    message: str
    data: Any = None
    download_url: Optional[str] = None
