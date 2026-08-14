import { describe, expect, it } from "vitest";
import { createProductSchema, createStockMovementSchema, listProductsSchema } from "./inventory.schema.js";

describe("inventory schemas", () => {
  it("coerces numeric product fields", () => {
    const product = createProductSchema.parse({ name: "Notebook", sku: "NB-1", price: "150", cost: "90" });
    expect(product.price).toBe(150);
    expect(product.unit).toBe("unit");
  });

  it("rejects stock movements with zero quantity", () => {
    expect(() => createStockMovementSchema.parse({
      productId: "550e8400-e29b-41d4-a716-446655440000",
      type: "IN",
      quantity: 0,
    })).toThrow();
  });

  it("applies safe pagination defaults", () => {
    expect(listProductsSchema.parse({})).toMatchObject({ page: 1, limit: 10 });
  });
});
