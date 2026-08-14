import os
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ..models.schemas import ReportRequest, ReportResponse
from ..services.pdf_generator import PDFGenerator
from ..services.excel_generator import ExcelGenerator

router = APIRouter()
pdf_generator = PDFGenerator()
excel_generator = ExcelGenerator()

REPORTS_STORAGE_PATH = Path(os.getenv("REPORTS_STORAGE_PATH", "./generated"))


@router.post("/generate", response_model=ReportResponse)
async def generate_report(request: ReportRequest):
    report_type = request.type
    filters = request.filters

    try:
        if report_type == "invoice_pdf":
            file_path = pdf_generator.generate_invoice(filters)
        elif report_type == "inventory_pdf":
            file_path = pdf_generator.generate_inventory_report(filters)
        elif report_type == "sales_pdf":
            file_path = pdf_generator.generate_sales_summary(filters)
        elif report_type == "inventory_excel":
            file_path = excel_generator.generate_inventory_report(filters)
        elif report_type == "sales_excel":
            file_path = excel_generator.generate_sales_report(filters)
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported report type: {report_type}",
            )

        relative_path = os.path.relpath(file_path, REPORTS_STORAGE_PATH)
        download_url = f"/api/v1/reports/download/{relative_path.replace(os.sep, '/')}"

        return ReportResponse(
            success=True,
            message=f"Report generated successfully: {report_type}",
            data={"file_path": str(file_path), "report_type": report_type},
            download_url=download_url,
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate report: {str(exc)}",
        )


@router.get("/health")
async def reports_health():
    return {"status": "healthy", "service": "reports"}


@router.get("/download/{filename:path}")
async def download_report(filename: str):
    storage_root = REPORTS_STORAGE_PATH.resolve()
    file_path = (storage_root / filename).resolve()

    # Impide que secuencias como "../" permitan descargar archivos ajenos
    # al directorio administrado por el servicio de reportes.
    if storage_root not in file_path.parents:
        raise HTTPException(status_code=400, detail="Invalid file path")

    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        path=str(file_path),
        filename=file_path.name,
        media_type="application/octet-stream",
    )
