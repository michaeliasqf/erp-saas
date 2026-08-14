import { describe, expect, it } from "vitest";
import { calculateTotalPages } from "./index";

describe("calculateTotalPages", () => {
  it("rounds partial pages up", () => {
    expect(calculateTotalPages(21, 10)).toBe(3);
  });

  it("returns zero for an empty collection", () => {
    expect(calculateTotalPages(0, 10)).toBe(0);
  });

  it("rejects invalid limits", () => {
    expect(() => calculateTotalPages(10, 0)).toThrow(RangeError);
  });
});
