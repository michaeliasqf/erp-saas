import { z } from "zod";

export const createSupplierSchema = z.object({
  name: z.string().min(1, "Supplier name is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  taxId: z.string().optional(),
  address: z.string().optional(),
});

export const updateSupplierSchema = z.object({
  name: z.string().min(1, "Supplier name is required").optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  taxId: z.string().optional(),
  address: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const listSuppliersSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  sortBy: z.string().optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  search: z.string().optional(),
});

export const createPurchaseSchema = z.object({
  supplierId: z.string().uuid("Invalid supplier ID"),
  number: z.string().min(1, "Purchase number is required"),
  subtotal: z.coerce.number().min(0, "Subtotal must be non-negative"),
  tax: z.coerce.number().min(0).optional().default(0),
  total: z.coerce.number().min(0, "Total must be non-negative"),
  notes: z.string().optional().nullable(),
  items: z.array(z.object({
    productId: z.string().uuid("Invalid product ID"),
    quantity: z.coerce.number().int().positive("Quantity must be positive"),
    unitPrice: z.coerce.number().min(0, "Unit price must be non-negative"),
    subtotal: z.coerce.number().min(0, "Subtotal must be non-negative"),
  })).min(1, "At least one item is required"),
}).refine((data) => {
  const calculatedTotal = data.subtotal + (data.tax || 0);
  return Math.abs(calculatedTotal - data.total) < 0.01;
}, { message: "Total does not match subtotal + tax" });

export const updatePurchaseSchema = z.object({
  subtotal: z.coerce.number().min(0).optional(),
  tax: z.coerce.number().min(0).optional(),
  total: z.coerce.number().min(0).optional(),
  notes: z.string().optional().nullable(),
  items: z.array(z.object({
    productId: z.string().uuid("Invalid product ID"),
    quantity: z.coerce.number().int().positive("Quantity must be positive"),
    unitPrice: z.coerce.number().min(0, "Unit price must be non-negative"),
    subtotal: z.coerce.number().min(0, "Subtotal must be non-negative"),
  })).min(1).optional(),
});

export const updatePurchaseStatusSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "RECEIVED", "CANCELLED"]),
});

export const listPurchasesSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  sortBy: z.string().optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  status: z.enum(["PENDING", "APPROVED", "RECEIVED", "CANCELLED"]).optional(),
  supplierId: z.string().uuid().optional(),
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
export type ListSuppliersInput = z.infer<typeof listSuppliersSchema>;
export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
export type UpdatePurchaseInput = z.infer<typeof updatePurchaseSchema>;
export type UpdatePurchaseStatusInput = z.infer<typeof updatePurchaseStatusSchema>;
export type ListPurchasesInput = z.infer<typeof listPurchasesSchema>;
