import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth.schema.js";

describe("auth schemas", () => {
  it("accepts valid login credentials", () => {
    expect(loginSchema.parse({ email: "admin@erp.com", password: "Admin123!" })).toEqual({
      email: "admin@erp.com",
      password: "Admin123!",
    });
  });

  it("rejects malformed email addresses", () => {
    expect(() => loginSchema.parse({ email: "invalid", password: "Admin123!" })).toThrow();
  });

  it("rejects weak registration passwords", () => {
    expect(() => registerSchema.parse({
      email: "user@erp.com",
      password: "123",
      firstName: "ERP",
      lastName: "User",
    })).toThrow();
  });
});
