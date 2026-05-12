import api from "@/lib/api";
import { Supplier, Purchase, PaginatedResponse, ApiResponse } from "@/types";

export interface SupplierFilters {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PurchaseFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: Purchase["status"];
  supplierId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const purchasesService = {
  async getSuppliers(filters?: SupplierFilters): Promise<PaginatedResponse<Supplier>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.search) params.append("search", filters.search);
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.sortOrder) params.append("sortOrder", filters.sortOrder);

    const response = await api.get<any>(
      `/suppliers?${params.toString()}`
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

  async getSupplier(id: string): Promise<Supplier> {
    const response = await api.get<ApiResponse<Supplier>>(`/suppliers/${id}`);
    return response.data.data!;
  },

  async createSupplier(data: Partial<Supplier>): Promise<Supplier> {
    const response = await api.post<ApiResponse<Supplier>>("/suppliers", data);
    return response.data.data!;
  },

  async updateSupplier(id: string, data: Partial<Supplier>): Promise<Supplier> {
    const response = await api.put<ApiResponse<Supplier>>(`/suppliers/${id}`, data);
    return response.data.data!;
  },

  async deleteSupplier(id: string): Promise<void> {
    await api.delete(`/suppliers/${id}`);
  },

  async getPurchases(filters?: PurchaseFilters): Promise<PaginatedResponse<Purchase>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.search) params.append("search", filters.search);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.supplierId) params.append("supplierId", filters.supplierId);
    if (filters?.dateFrom) params.append("dateFrom", filters.dateFrom);
    if (filters?.dateTo) params.append("dateTo", filters.dateTo);
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.sortOrder) params.append("sortOrder", filters.sortOrder);

    const response = await api.get<any>(
      `/purchases?${params.toString()}`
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

  async getPurchase(id: string): Promise<Purchase> {
    const response = await api.get<ApiResponse<Purchase>>(`/purchases/${id}`);
    return response.data.data!;
  },

  async createPurchase(data: Partial<Purchase> & { lineItems: any[] }): Promise<Purchase> {
    const response = await api.post<ApiResponse<Purchase>>("/purchases", data);
    return response.data.data!;
  },

  async updatePurchase(id: string, data: Partial<Purchase>): Promise<Purchase> {
    const response = await api.put<ApiResponse<Purchase>>(`/purchases/${id}`, data);
    return response.data.data!;
  },

  async deletePurchase(id: string): Promise<void> {
    await api.delete(`/purchases/${id}`);
  },

  async updatePurchaseStatus(id: string, status: Purchase["status"]): Promise<Purchase> {
    const response = await api.put<ApiResponse<Purchase>>(`/purchases/${id}/status`, { status });
    return response.data.data!;
  },
};
