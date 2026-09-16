import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { createBloodRequest, createSuccessStory, listApprovedStories, listBloodRequests, listBloodStock, updateBloodRequestStatus, upsertDonor } from "./db";

const bloodGroups = z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);
const urgency = z.enum(["Emergency", "Urgent", "Routine"]);
const requestStatus = z.enum(["Pending", "Matched", "In Progress", "Fulfilled", "Resolved"]);

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  requests: router({
    list: adminProcedure.query(() => listBloodRequests()),
    getByReference: publicProcedure.input(z.object({ reference: z.string().min(4).max(40) })).query(({ input }) => listBloodRequests().then(rows => rows.find(row => row.reference === input.reference) ?? null)),
    create: publicProcedure.input(z.object({ reference: z.string().min(4).max(40), bloodGroup: bloodGroups, urgency, units: z.number().int().positive().max(100), locality: z.string().min(2).max(160), phone: z.string().min(8).max(40), hospitalId: z.number().int().positive().optional() })).mutation(({ input }) => createBloodRequest(input)),
    updateStatus: adminProcedure.input(z.object({ reference: z.string().min(4).max(40), status: requestStatus })).mutation(({ input }) => updateBloodRequestStatus(input.reference, input.status)),
  }),
  donors: router({
    register: publicProcedure.input(z.object({ name: z.string().min(2).max(160), phone: z.string().min(8).max(40), bloodGroup: bloodGroups, locality: z.string().min(2).max(160), lastDonation: z.string().max(20).optional(), availability: z.string().max(160).optional(), consent: z.literal(1) })).mutation(({ input }) => upsertDonor(input)),
  }),
  stock: router({
    list: publicProcedure.query(() => listBloodStock()),
    save: protectedProcedure.input(z.object({ id: z.number().int().positive().optional(), hospitalId: z.number().int().positive(), bloodGroup: bloodGroups, units: z.number().int().min(0).max(100000) })).mutation(({ input, ctx }) => listBloodStock().then(async () => { const { saveBloodStock } = await import("./db"); return saveBloodStock({ ...input, updatedBy: ctx.user.id }); })),
  }),
  stories: router({
    list: publicProcedure.query(() => listApprovedStories()),
    create: publicProcedure.input(z.object({ reference: z.string().min(4).max(40), bloodGroup: bloodGroups, locality: z.string().min(2).max(160), story: z.string().min(3).max(2000) })).mutation(({ input }) => createSuccessStory({ ...input, approved: 0 })),
    approve: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => { const { getDb } = await import("./db"); const { successStories } = await import("../drizzle/schema"); const { eq } = await import("drizzle-orm"); const db = await getDb(); if (!db) throw new Error("Database is not configured"); await db.update(successStories).set({ approved: 1 }).where(eq(successStories.id, input.id)); return { success: true }; }),
  }),
});

export type AppRouter = typeof appRouter;
