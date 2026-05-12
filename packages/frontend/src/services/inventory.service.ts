import api from "@/lib/api";
import { Product, Category, PaginatedResponse, ApiResponse } from "@/types";

export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface CategoryFilters {
  page?: number;
  limit?: number;
  search?: string;
}

export const inventoryService = {
  async getProducts(filters?: ProductFilters): Promise<PaginatedResponse<Product>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.search) params.append("search", filters.search);
    if (filters?.categoryId) params.append("categoryId", filters.categoryId);
    if (filters?.isActive !== undefined) params.append("isActive", filters.isActive.toString());
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.sortOrder) params.append("sortOrder", filters.sortOrder);

    const response = await api.get<any>(
      `/products?${params.toString()}`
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

  async getProduct(id: string): Promise<Product> {
    const response = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return response.data.data!;
  },

  async createProduct(data: Partial<Product>): Promise<Product> {
    const { quantity, ...rest } = data;
    const response = await api.post<any>("/products", { ...rest, currentStock: quantity });
    return response.data.data!;
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    const { quantity, ...rest } = data;
    const response = await api.put<any>(`/products/${id}`, { ...rest, currentStock: quantity });
    return response.data.data!;
  },

  async deleteProduct(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },

  async getCategories(filters?: CategoryFilters): Promise<PaginatedResponse<Category>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.search) params.append("search", filters.search);

    const response = await api.get<ApiResponse<Category[]>>(
      `/categories?${params.toString()}`
    );
    const items = response.data.data || [];
    const total = items.length;
    const page = filters?.page || 1;
    const limit = filters?.limit || total || 10;
    return { data: items, total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total, hasPrevPage: page > 1 };
  },

  async getAllCategories(): Promise<Category[]> {
    const response = await api.get<ApiResponse<Category[]>>("/categories");
    return response.data.data!;
  },

  async getCategory(id: string): Promise<Category> {
    const response = await api.get<ApiResponse<Category>>(`/categories/${id}`);
    return response.data.data!;
  },

  async createCategory(data: Partial<Category>): Promise<Category> {
    const response = await api.post<ApiResponse<Category>>("/categories", data);
    return response.data.data!;
  },

  async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
    const response = await api.put<ApiResponse<Category>>(`/categories/${id}`, data);
    return response.data.data!;
  },

  async deleteCategory(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};
