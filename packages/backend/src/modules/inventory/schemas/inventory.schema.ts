import { z } from "zod";

export const createProductSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  name: z.string().min(1, "Product name is required"),
  sku: z.string().min(1, "SKU is required"),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive("Price must be positive"),
  cost: z.coerce.number().min(0, "Cost must be non-negative"),
  unit: z.string().optional().default("unit"),
  minStock: z.coerce.number().int().min(0).optional().default(0),
  currentStock: z.coerce.number().int().min(0).optional().default(0),
  companyId: z.string().uuid("Invalid company ID"),
});

export const updateProductSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  name: z.string().min(1, "Product name is required").optional(),
  sku: z.string().min(1, "SKU is required").optional(),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive("Price must be positive").optional(),
  cost: z.coerce.number().min(0, "Cost must be non-negative").optional(),
  unit: z.string().optional(),
  minStock: z.coerce.number().int().min(0).optional(),
  currentStock: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const listProductsSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  sortBy: z.string().optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  search: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  lowStock: z.coerce.boolean().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  parentId: z.string().uuid().optional().nullable(),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").optional(),
  parentId: z.string().uuid().optional().nullable(),
});

export const createStockMovementSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
  type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
  quantity: z.coerce.number().int().positive("Quantity must be positive"),
  reference: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const listStockMovementsSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  productId: z.string().uuid().optional(),
  type: z.enum(["IN", "OUT", "ADJUSTMENT"]).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsInput = z.infer<typeof listProductsSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateStockMovementInput = z.infer<typeof createStockMovementSchema>;
export type ListStockMovementsInput = z.infer<typeof listStockMovementsSchema>;
