import api from "@/lib/api";
import { DashboardMetrics, SalesTrendData, TopProduct, ApiResponse, DashboardSummary } from "@/types";

async function getSummary(): Promise<DashboardSummary> {
  const response = await api.get<ApiResponse<DashboardSummary>>("/dashboard/summary");
  return response.data.data!;
}

export const dashboardService = {
  async getMetrics(): Promise<DashboardMetrics> {
    const summary = await getSummary();
    return {
      totalSales: summary.totalSales.total,
      totalPurchases: summary.totalPurchases.total,
      totalProducts: summary.productCount,
      totalCustomers: summary.customerCount,
      totalSuppliers: summary.supplierCount,
      totalInvoices: summary.totalSales.count,
      totalPurchasesCount: summary.totalPurchases.count,
      salesThisMonth: summary.totalSales.total,
      purchasesThisMonth: summary.totalPurchases.total,
    };
  },

  async getSalesTrend(_months: number = 6): Promise<SalesTrendData[]> {
    // El resumen actual no separa meses todavía. Conservamos el contrato de la
    // gráfica y mostramos el total del período actual en lugar de fallar con 404.
    const summary = await getSummary();
    return [{ month: "Actual", sales: summary.totalSales.total, purchases: summary.totalPurchases.total }];
  },

  async getTopProducts(limit: number = 5): Promise<TopProduct[]> {
    const summary = await getSummary();
    return summary.topProducts.slice(0, limit).map((product) => ({
      id: product.id,
      name: product.name,
      totalSold: product.totalSold,
      revenue: product.totalRevenue,
    }));
  },
};
