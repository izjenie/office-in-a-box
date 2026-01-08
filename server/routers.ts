import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { 
  createOffice, 
  getOfficeByDomain, 
  getOfficesByUserId, 
  updateOffice,
  saveDomainCheck,
  getRecentDomainCheck 
} from "./db";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  domain: router({
    check: publicProcedure
      .input(z.object({
        domain: z.string().min(3).max(255),
      }))
      .mutation(async ({ input }) => {
        const { domain } = input;
        
        // Normalize domain (remove www, protocols, etc.)
        const normalizedDomain = domain.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').trim();
        
        // Check cache first (valid for 1 hour)
        const cached = await getRecentDomainCheck(normalizedDomain);
        if (cached) {
          const cacheAge = Date.now() - cached.checkedAt.getTime();
          if (cacheAge < 3600000) { // 1 hour
            return {
              domain: normalizedDomain,
              available: cached.available,
              cached: true,
            };
          }
        }

        // For MVP, we'll simulate domain availability check
        // In production, this would integrate with Cloudflare Registrar API
        // Most common domains are likely taken, so we'll return false for common patterns
        const commonPatterns = ['google', 'facebook', 'amazon', 'microsoft', 'apple', 'test', 'example'];
        const isCommon = commonPatterns.some(pattern => normalizedDomain.includes(pattern));
        const available = !isCommon && Math.random() > 0.3; // 70% chance available for non-common

        // Save to cache
        await saveDomainCheck({
          domain: normalizedDomain,
          available,
        });

        return {
          domain: normalizedDomain,
          available,
          cached: false,
        };
      }),
  }),

  office: router({
    create: protectedProcedure
      .input(z.object({
        domain: z.string().min(3).max(255),
        websiteType: z.string().optional(),
        businessDescription: z.string().optional(),
        tone: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { domain, websiteType, businessDescription, tone } = input;
        
        // Check if domain already exists
        const existing = await getOfficeByDomain(domain);
        if (existing) {
          throw new Error("Domain already registered");
        }

        // Create office record
        await createOffice({
          userId: ctx.user.id,
          domain,
          websiteType,
          businessDescription,
          tone,
          status: "payment_pending",
          emailStatus: "pending",
          paymentStatus: "pending",
        });

        return {
          success: true,
          domain,
        };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return await getOfficesByUserId(ctx.user.id);
    }),

    getByDomain: protectedProcedure
      .input(z.object({
        domain: z.string(),
      }))
      .query(async ({ input, ctx }) => {
        const office = await getOfficeByDomain(input.domain);
        
        // Only return if user owns this office
        if (office && office.userId === ctx.user.id) {
          return office;
        }
        
        return null;
      }),

    updatePayment: protectedProcedure
      .input(z.object({
        domain: z.string(),
        paymentStatus: z.enum(["pending", "paid", "failed"]),
      }))
      .mutation(async ({ input, ctx }) => {
        const office = await getOfficeByDomain(input.domain);
        
        if (!office || office.userId !== ctx.user.id) {
          throw new Error("Office not found or unauthorized");
        }

        const updates: any = {
          paymentStatus: input.paymentStatus,
        };

        if (input.paymentStatus === "paid") {
          updates.paidAt = new Date();
          updates.status = "active";
          // Set expiry to 1 year from now
          const expiresAt = new Date();
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
          updates.expiresAt = expiresAt;
        }

        await updateOffice(office.id, updates);

        return {
          success: true,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
