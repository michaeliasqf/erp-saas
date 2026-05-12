import api from "@/lib/api";
import { DashboardMetrics, SalesTrendData, TopProduct, ApiResponse } from "@/types";

export const dashboardService = {
  async getMetrics(): Promise<DashboardMetrics> {
    const response = await api.get<ApiResponse<DashboardMetrics>>("/dashboard/metrics");
    return response.data.data!;
  },

  async getSalesTrend(months: number = 6): Promise<SalesTrendData[]> {
    const response = await api.get<ApiResponse<SalesTrendData[]>>(
      `/dashboard/sales-trend?months=${months}`
    );
    return response.data.data!;
  },

  async getTopProducts(limit: number = 5): Promise<TopProduct[]> {
    const response = await api.get<ApiResponse<TopProduct[]>>(
      `/dashboard/top-products?limit=${limit}`
    );
    return response.data.data!;
  },
};
