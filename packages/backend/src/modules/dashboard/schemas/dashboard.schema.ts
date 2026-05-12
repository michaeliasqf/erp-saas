export interface DashboardSummary {
  totalSales: {
    count: number;
    total: number;
  };
  totalPurchases: {
    count: number;
    total: number;
  };
  topProducts: Array<{
    id: string;
    name: string;
    sku: string;
    totalSold: number;
    totalRevenue: number;
  }>;
  recentInvoices: Array<{
    id: string;
    number: string;
    customerName: string;
    total: number;
    status: string;
    createdAt: Date;
  }>;
  lowStockAlerts: Array<{
    id: string;
    name: string;
    sku: string;
    currentStock: number;
    minStock: number;
  }>;
  customerCount: number;
  supplierCount: number;
  productCount: number;
}
