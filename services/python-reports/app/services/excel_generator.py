import os
from datetime import datetime
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side


STORAGE_PATH = Path(os.getenv("REPORTS_STORAGE_PATH", "./generated")) / "excels"


class ExcelGenerator:
    def __init__(self):
        STORAGE_PATH.mkdir(parents=True, exist_ok=True)

    def _style_header(self, ws, row: int, cols: int):
        header_font = Font(bold=True, color="FFFFFF", size=12)
        header_fill = PatternFill(start_color="1A56DB", end_color="1A56DB", fill_type="solid")
        header_alignment = Alignment(horizontal="center", vertical="center")
        thin_border = Border(
            left=Side(style="thin"),
            right=Side(style="thin"),
            top=Side(style="thin"),
            bottom=Side(style="thin"),
        )
        for col in range(1, cols + 1):
            cell = ws.cell(row=row, column=col)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = header_alignment
            cell.border = thin_border

    def _auto_width(self, ws):
        for col in ws.columns:
            max_length = 0
            col_letter = col[0].column_letter
            for cell in col:
                try:
                    max_length = max(max_length, len(str(cell.value)))
                except Exception:
                    pass
            ws.column_dimensions[col_letter].width = min(max_length + 4, 50)

    def generate_inventory_report(self, filters: dict) -> str:
        wb = Workbook()
        ws = wb.active
        ws.title = "Inventory Report"

        headers = ["SKU", "Name", "Category", "Quantity", "Unit Price", "Total Value"]
        ws.append(headers)
        self._style_header(ws, 1, len(headers))

        items = filters.get("items", [])
        for item in items:
            qty = item.get("quantity", 0)
            price = item.get("unit_price", 0)
            ws.append([
                item.get("sku", ""),
                item.get("name", ""),
                item.get("category", ""),
                qty,
                price,
                qty * price,
            ])

        ws.append([])
        ws.append(["Total Items", len(items)])
        ws.append(["Total Value", sum(item.get("quantity", 0) * item.get("unit_price", 0) for item in items)])

        self._auto_width(ws)

        file_path = STORAGE_PATH / f"inventory_report_{datetime.now().strftime('%Y%m%d%H%M%S')}.xlsx"
        wb.save(str(file_path))
        return str(file_path)

    def generate_sales_report(self, filters: dict) -> str:
        wb = Workbook()
        ws = wb.active
        ws.title = "Sales Report"

        ws.append(["Sales Report"])
        ws.merge_cells("A1:C1")
        ws["A1"].font = Font(bold=True, size=14)

        ws.append([])
        ws.append(["Period", filters.get("period", "N/A")])
        ws.append(["Date", filters.get("date", datetime.now().strftime("%Y-%m-%d"))])
        ws.append([])

        headers = ["Product", "Quantity Sold", "Revenue"]
        ws.append(headers)
        self._style_header(ws, ws.max_row, len(headers))

        top_products = filters.get("top_products", [])
        for product in top_products:
            ws.append([
                product.get("name", ""),
                product.get("quantity", 0),
                product.get("revenue", 0),
            ])

        ws.append([])
        ws.append(["Total Sales", "", filters.get("total_sales", 0)])
        ws.append(["Total Orders", "", filters.get("total_orders", 0)])
        ws.append(["Average Order", "", filters.get("average_order", 0)])

        self._auto_width(ws)

        file_path = STORAGE_PATH / f"sales_report_{datetime.now().strftime('%Y%m%d%H%M%S')}.xlsx"
        wb.save(str(file_path))
        return str(file_path)
