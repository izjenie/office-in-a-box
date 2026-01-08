import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-123",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("office.create", () => {
  it("should create office with authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const uniqueDomain = `testbusiness-${Date.now()}.com`;

    const result = await caller.office.create({
      domain: uniqueDomain,
      websiteType: "company_profile",
      businessDescription: "A test business",
      tone: "professional",
    });

    expect(result.success).toBe(true);
    expect(result.domain).toBe(uniqueDomain);
  });

  it("should reject office creation for unauthenticated user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.office.create({
        domain: "testbusiness.com",
        websiteType: "company_profile",
      })
    ).rejects.toThrow();
  });

  it("should prevent duplicate domain registration", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const uniqueDomain = `duplicate-test-${Date.now()}.com`;

    // First creation should succeed
    await caller.office.create({
      domain: uniqueDomain,
      websiteType: "company_profile",
    });

    // Second creation with same domain should fail
    await expect(
      caller.office.create({
        domain: uniqueDomain,
        websiteType: "company_profile",
      })
    ).rejects.toThrow("Domain already registered");
  });

  it("should create office with minimal required fields", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const uniqueDomain = `minimal-${Date.now()}.com`;

    const result = await caller.office.create({
      domain: uniqueDomain,
    });

    expect(result.success).toBe(true);
    expect(result.domain).toBe(uniqueDomain);
  });
});

describe("office.list", () => {
  it("should list offices for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const offices = await caller.office.list();

    expect(Array.isArray(offices)).toBe(true);
  });

  it("should reject listing for unauthenticated user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.office.list()).rejects.toThrow();
  });
});
