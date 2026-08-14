import { describe, expect, it } from "vitest";
import { cn, formatCurrency, formatDate } from "./utils";

describe("frontend utilities", () => {
  it("merges conflicting Tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("formats Paraguayan currency without decimals", () => {
    expect(formatCurrency(125000)).toContain("125.000");
  });

  it("formats an ISO date", () => {
    expect(formatDate("2026-08-14T12:00:00Z")).toContain("2026");
  });
});
