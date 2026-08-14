import api from "@/lib/api";
import { Customer, Invoice, PaginatedResponse, ApiResponse } from "@/types";
import { CreateInvoicePayload } from "./invoice-payload";

function mapInvoice(raw: any): Invoice {
  return {
    ...raw,
    invoiceNumber: raw.number,
    status: String(raw.status).toLowerCase() as Invoice["status"],
    subtotal: Number(raw.subtotal),
    tax: Number(raw.tax),
    discount: Number(raw.discount),
    total: Number(raw.total),
    dueDate: raw.dueDate ? new Date(raw.dueDate) : undefined,
    paidAt: raw.paidAt ? new Date(raw.paidAt) : undefined,
    createdAt: new Date(raw.createdAt),
    updatedAt: new Date(raw.updatedAt),
    lineItems: (raw.items || []).map((item: any) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      total: Number(item.subtotal),
    })),
  };
}

export interface CustomerFilters {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface InvoiceFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: Invoice["status"];
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const salesService = {
  async getCustomers(filters?: CustomerFilters): Promise<PaginatedResponse<Customer>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.search) params.append("search", filters.search);
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.sortOrder) params.append("sortOrder", filters.sortOrder);

    const response = await api.get<any>(
      `/customers?${params.toString()}`
    );
    return {
      data: response.data.data || [],
      total: response.data.pagination?.total || 0,
      page: response.data.pagination?.page || 1,
      limit: response.data.pagination?.limit || 10,
      totalPages: response.data.pagination?.totalPages || 0,
      hasNextPage: (response.data.pagination?.page || 1) < (response.data.pagination?.totalPages || 0),
      hasPrevPage: (response.data.pagination?.page || 1) > 1,
    };
  },

  async getCustomer(id: string): Promise<Customer> {
    const response = await api.get<ApiResponse<Customer>>(`/customers/${id}`);
    return response.data.data!;
  },

  async createCustomer(data: Partial<Customer>): Promise<Customer> {
    const response = await api.post<ApiResponse<Customer>>("/customers", data);
    return response.data.data!;
  },

  async updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
    const response = await api.put<ApiResponse<Customer>>(`/customers/${id}`, data);
    return response.data.data!;
  },

  async deleteCustomer(id: string): Promise<void> {
    await api.delete(`/customers/${id}`);
  },

  async getInvoices(filters?: InvoiceFilters): Promise<PaginatedResponse<Invoice>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.search) params.append("search", filters.search);
    if (filters?.status) params.append("status", filters.status.toUpperCase());
    if (filters?.customerId) params.append("customerId", filters.customerId);
    if (filters?.dateFrom) params.append("dateFrom", filters.dateFrom);
    if (filters?.dateTo) params.append("dateTo", filters.dateTo);
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.sortOrder) params.append("sortOrder", filters.sortOrder);

    const response = await api.get<any>(
      `/invoices?${params.toString()}`
    );
    return {
      data: (response.data.data || []).map(mapInvoice),
      total: response.data.pagination?.total || 0,
      page: response.data.pagination?.page || 1,
      limit: response.data.pagination?.limit || 10,
      totalPages: response.data.pagination?.totalPages || 0,
      hasNextPage: (response.data.pagination?.page || 1) < (response.data.pagination?.totalPages || 0),
      hasPrevPage: (response.data.pagination?.page || 1) > 1,
    };
  },

  async getInvoice(id: string): Promise<Invoice> {
    const response = await api.get<ApiResponse<Invoice>>(`/invoices/${id}`);
    return mapInvoice(response.data.data!);
  },

  async createInvoice(data: CreateInvoicePayload): Promise<Invoice> {
    const response = await api.post<ApiResponse<Invoice>>("/invoices", data);
    return mapInvoice(response.data.data!);
  },

  async updateInvoice(id: string, data: Partial<Invoice>): Promise<Invoice> {
    const response = await api.put<ApiResponse<Invoice>>(`/invoices/${id}`, data);
    return mapInvoice(response.data.data!);
  },

  async deleteInvoice(id: string): Promise<void> {
    await api.delete(`/invoices/${id}`);
  },

  async updateInvoiceStatus(id: string, status: Invoice["status"]): Promise<Invoice> {
    const response = await api.patch<ApiResponse<Invoice>>(`/invoices/${id}/status`, { status: status.toUpperCase() });
    return mapInvoice(response.data.data!);
  },
};
