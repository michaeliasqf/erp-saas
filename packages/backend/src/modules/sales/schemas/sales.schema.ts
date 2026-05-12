import { z } from "zod";

export const createCustomerSchema = z.object({
  name: z.string().min(1, "Customer name is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  taxId: z.string().optional(),
  address: z.string().optional(),
});

export const updateCustomerSchema = z.object({
  name: z.string().min(1, "Customer name is required").optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  taxId: z.string().optional(),
  address: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const listCustomersSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  sortBy: z.string().optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  search: z.string().optional(),
});

export const createInvoiceSchema = z.object({
  customerId: z.string().uuid("Invalid customer ID"),
  number: z.string().min(1, "Invoice number is required"),
  subtotal: z.coerce.number().min(0, "Subtotal must be non-negative"),
  tax: z.coerce.number().min(0).optional().default(0),
  discount: z.coerce.number().min(0).optional().default(0),
  total: z.coerce.number().min(0, "Total must be non-negative"),
  notes: z.string().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  items: z.array(z.object({
    productId: z.string().uuid("Invalid product ID"),
    quantity: z.coerce.number().int().positive("Quantity must be positive"),
    unitPrice: z.coerce.number().min(0, "Unit price must be non-negative"),
    subtotal: z.coerce.number().min(0, "Subtotal must be non-negative"),
  })).min(1, "At least one item is required"),
}).refine((data) => {
  const calculatedTotal = data.subtotal + (data.tax || 0) - (data.discount || 0);
  return Math.abs(calculatedTotal - data.total) < 0.01;
}, { message: "Total does not match subtotal + tax - discount" });

export const updateInvoiceSchema = z.object({
  subtotal: z.coerce.number().min(0).optional(),
  tax: z.coerce.number().min(0).optional(),
  discount: z.coerce.number().min(0).optional(),
  total: z.coerce.number().min(0).optional(),
  notes: z.string().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  items: z.array(z.object({
    productId: z.string().uuid("Invalid product ID"),
    quantity: z.coerce.number().int().positive("Quantity must be positive"),
    unitPrice: z.coerce.number().min(0, "Unit price must be non-negative"),
    subtotal: z.coerce.number().min(0, "Subtotal must be non-negative"),
  })).min(1).optional(),
});

export const updateInvoiceStatusSchema = z.object({
  status: z.enum(["DRAFT", "ISSUED", "PAID", "CANCELLED"]),
});

export const listInvoicesSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  sortBy: z.string().optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  status: z.enum(["DRAFT", "ISSUED", "PAID", "CANCELLED"]).optional(),
  customerId: z.string().uuid().optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type ListCustomersInput = z.infer<typeof listCustomersSchema>;
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
export type UpdateInvoiceStatusInput = z.infer<typeof updateInvoiceStatusSchema>;
export type ListInvoicesInput = z.infer<typeof listInvoicesSchema>;
