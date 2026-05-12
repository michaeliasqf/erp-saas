import os
from datetime import datetime
from pathlib import Path
from weasyprint import HTML


STORAGE_PATH = Path(os.getenv("REPORTS_STORAGE_PATH", "./generated")) / "pdfs"


class PDFGenerator:
    def __init__(self):
        STORAGE_PATH.mkdir(parents=True, exist_ok=True)

    def _save_html_as_pdf(self, html_content: str, filename: str) -> str:
        file_path = STORAGE_PATH / filename
        HTML(string=html_content).write_pdf(target=str(file_path))
        return str(file_path)

    def generate_invoice(self, filters: dict) -> str:
        invoice_id = filters.get("id", "N/A")
        customer = filters.get("customer", "Unknown")
        date = filters.get("date", datetime.now().strftime("%Y-%m-%d"))
        items = filters.get("items", [])
        total = filters.get("total", 0)

        items_rows = ""
        for item in items:
            items_rows += f"""
            <tr>
                <td>{item.get('name', '')}</td>
                <td>{item.get('quantity', 0)}</td>
                <td>${item.get('unit_price', 0):.2f}</td>
                <td>${item.get('total', 0):.2f}</td>
            </tr>"""

        html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 40px; }}
                .header {{ text-align: center; margin-bottom: 30px; }}
                .header h1 {{ color: #1a56db; }}
                .details {{ margin-bottom: 20px; }}
                table {{ width: 100%; border-collapse: collapse; }}
                th, td {{ padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }}
                th {{ background-color: #f3f4f6; }}
                .total {{ text-align: right; font-size: 1.2em; font-weight: bold; margin-top: 20px; }}
                .footer {{ text-align: center; margin-top: 40px; color: #6b7280; font-size: 0.9em; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>ERP SAAS - INVOICE</h1>
                <p>Invoice #{invoice_id}</p>
            </div>
            <div class="details">
                <p><strong>Customer:</strong> {customer}</p>
                <p><strong>Date:</strong> {date}</p>
            </div>
            <table>
                <thead>
                    <tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr>
                </thead>
                <tbody>
                    {items_rows}
                </tbody>
            </table>
            <div class="total">Total: ${total:.2f}</div>
            <div class="footer">
                <p>ERP SaaS - Generated on {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}</p>
            </div>
        </body>
        </html>
        """
        return self._save_html_as_pdf(html, f"invoice_{invoice_id}_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf")

    def generate_inventory_report(self, filters: dict) -> str:
        items = filters.get("items", [])
        date = filters.get("date", datetime.now().strftime("%Y-%m-%d"))

        items_rows = ""
        for item in items:
            items_rows += f"""
            <tr>
                <td>{item.get('sku', '')}</td>
                <td>{item.get('name', '')}</td>
                <td>{item.get('category', '')}</td>
                <td>{item.get('quantity', 0)}</td>
                <td>${item.get('unit_price', 0):.2f}</td>
            </tr>"""

        html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 40px; }}
                .header {{ text-align: center; margin-bottom: 30px; }}
                table {{ width: 100%; border-collapse: collapse; }}
                th, td {{ padding: 8px; text-align: left; border: 1px solid #ddd; }}
                th {{ background-color: #1a56db; color: white; }}
                tr:nth-child(even) {{ background-color: #f9fafb; }}
                .summary {{ margin-top: 20px; }}
                .footer {{ text-align: center; margin-top: 40px; color: #6b7280; font-size: 0.9em; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>ERP SAAS - INVENTORY REPORT</h1>
                <p>Date: {date}</p>
            </div>
            <table>
                <thead>
                    <tr><th>SKU</th><th>Name</th><th>Category</th><th>Quantity</th><th>Unit Price</th></tr>
                </thead>
                <tbody>
                    {items_rows}
                </tbody>
            </table>
            <div class="summary">
                <p><strong>Total Items:</strong> {len(items)}</p>
                <p><strong>Total Value:</strong> ${sum(item.get('quantity', 0) * item.get('unit_price', 0) for item in items):.2f}</p>
            </div>
            <div class="footer">
                <p>ERP SaaS - Generated on {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}</p>
            </div>
        </body>
        </html>
        """
        return self._save_html_as_pdf(html, f"inventory_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf")

    def generate_sales_summary(self, filters: dict) -> str:
        period = filters.get("period", "unknown")
        date = filters.get("date", datetime.now().strftime("%Y-%m-%d"))
        total_sales = filters.get("total_sales", 0)
        total_orders = filters.get("total_orders", 0)
        average_order = filters.get("average_order", 0)
        top_products = filters.get("top_products", [])

        products_rows = ""
        for product in top_products:
            products_rows += f"""
            <tr>
                <td>{product.get('name', '')}</td>
                <td>{product.get('quantity', 0)}</td>
                <td>${product.get('revenue', 0):.2f}</td>
            </tr>"""

        html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 40px; }}
                .header {{ text-align: center; margin-bottom: 30px; }}
                .stats {{ display: flex; justify-content: space-around; margin-bottom: 30px; }}
                .stat-card {{ background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; min-width: 150px; }}
                .stat-card h3 {{ margin: 0; color: #1a56db; }}
                .stat-card p {{ font-size: 1.5em; font-weight: bold; margin: 10px 0 0; }}
                table {{ width: 100%; border-collapse: collapse; }}
                th, td {{ padding: 8px; text-align: left; border: 1px solid #ddd; }}
                th {{ background-color: #1a56db; color: white; }}
                .footer {{ text-align: center; margin-top: 40px; color: #6b7280; font-size: 0.9em; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>ERP SAAS - SALES SUMMARY</h1>
                <p>Period: {period} | Date: {date}</p>
            </div>
            <div class="stats">
                <div class="stat-card">
                    <h3>Total Sales</h3>
                    <p>${total_sales:.2f}</p>
                </div>
                <div class="stat-card">
                    <h3>Total Orders</h3>
                    <p>{total_orders}</p>
                </div>
                <div class="stat-card">
                    <h3>Avg Order Value</h3>
                    <p>${average_order:.2f}</p>
                </div>
            </div>
            <h2>Top Products</h2>
            <table>
                <thead>
                    <tr><th>Product</th><th>Quantity Sold</th><th>Revenue</th></tr>
                </thead>
                <tbody>
                    {products_rows}
                </tbody>
            </table>
            <div class="footer">
                <p>ERP SaaS - Generated on {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}</p>
            </div>
        </body>
        </html>
        """
        return self._save_html_as_pdf(html, f"sales_summary_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf")
