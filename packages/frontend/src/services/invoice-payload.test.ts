import { describe, expect, it } from "vitest";
import { buildInvoicePayload } from "./invoice-payload";

describe("buildInvoicePayload", () => {
  it("creates the exact backend invoice contract", () => {
    expect(buildInvoicePayload({
      customerId: "customer-id",
      dueDate: "2026-08-16",
      notes: "Entrega inmediata",
      tax: 86_000,
      discount: 0,
      lineItems: [{ productId: "product-id", quantity: 1, unitPrice: 8_600_000 }],
    }, 12345)).toEqual({
      customerId: "customer-id",
      number: "FAC-12345",
      subtotal: 8_600_000,
      tax: 86_000,
      discount: 0,
      total: 8_686_000,
      notes: "Entrega inmediata",
      dueDate: "2026-08-16T00:00:00.000Z",
      items: [{ productId: "product-id", quantity: 1, unitPrice: 8_600_000, subtotal: 8_600_000 }],
    });
  });
});
