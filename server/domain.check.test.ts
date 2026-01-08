import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createMockContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("domain.check", () => {
  let ctx: TrpcContext;

  beforeEach(() => {
    ctx = createMockContext();
  });

  it("should check domain availability successfully", async () => {
    const caller = appRouter.createCaller(ctx);

    const result = await caller.domain.check({
      domain: "mytestbusiness123.com",
    });

    expect(result).toHaveProperty("domain");
    expect(result).toHaveProperty("available");
    expect(typeof result.available).toBe("boolean");
    expect(result.domain).toBe("mytestbusiness123.com");
  });

  it("should normalize domain by removing protocols and www", async () => {
    const caller = appRouter.createCaller(ctx);

    const result = await caller.domain.check({
      domain: "https://www.mytestbusiness.com",
    });

    expect(result.domain).toBe("mytestbusiness.com");
  });

  it("should handle common domain patterns", async () => {
    const caller = appRouter.createCaller(ctx);

    const result = await caller.domain.check({
      domain: "google.com",
    });

    // Common domains like google should be marked as unavailable
    expect(result.available).toBe(false);
  });

  it("should reject invalid domain input", async () => {
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.domain.check({
        domain: "ab", // Too short
      })
    ).rejects.toThrow();
  });

  it("should return cached results for repeated checks", async () => {
    const caller = appRouter.createCaller(ctx);

    const firstCheck = await caller.domain.check({
      domain: "cachedtest123.com",
    });

    const secondCheck = await caller.domain.check({
      domain: "cachedtest123.com",
    });

    // Second check should indicate it's cached
    expect(secondCheck.cached).toBe(true);
    expect(secondCheck.available).toBe(firstCheck.available);
  });
});
