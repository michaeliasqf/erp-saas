export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'USER';
  avatar?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string;
  price: number;
  cost: number;
  quantity: number;
  minStock: number;
  categoryId: string;
  category?: Category;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Supplier {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  contactName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceLineItem {
  id: string;
  invoiceId: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customer?: Customer;
  status: "draft" | "issued" | "paid" | "cancelled";
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
  dueDate?: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  lineItems?: InvoiceLineItem[];
}

export interface PurchaseLineItem {
  id: string;
  purchaseId: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Purchase {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplier?: Supplier;
  status: "draft" | "pending" | "received" | "cancelled";
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
  expectedDate?: Date;
  receivedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  lineItems?: PurchaseLineItem[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: { field: string; message: string }[];
}

export interface DashboardMetrics {
  totalSales: number;
  totalPurchases: number;
  totalProducts: number;
  totalCustomers: number;
  totalSuppliers: number;
  totalInvoices: number;
  totalPurchasesCount: number;
  salesThisMonth: number;
  purchasesThisMonth: number;
}

export interface SalesTrendData {
  month: string;
  sales: number;
  purchases: number;
}

export interface TopProduct {
  id: string;
  name: string;
  totalSold: number;
  revenue: number;
}

/** Resumen agregado que entrega el backend para alimentar el panel principal. */
export interface DashboardSummary {
  totalSales: { count: number; total: number };
  totalPurchases: { count: number; total: number };
  topProducts: Array<{ id: string; name: string; sku: string; totalSold: number; totalRevenue: number }>;
  recentInvoices: Array<{ id: string; number: string; customerName: string; total: number; status: string; createdAt: Date }>;
  lowStockAlerts: Array<{ id: string; name: string; sku: string; currentStock: number; minStock: number }>;
  customerCount: number;
  supplierCount: number;
  productCount: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}
