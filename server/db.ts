import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { bloodRequests, bloodStock, donorRegistrations, InsertUser, successStories, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); }
    catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
  values.lastSignedIn ??= new Date();
  if (!Object.keys(updateSet).length) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listBloodRequests() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(bloodRequests).orderBy(desc(bloodRequests.createdAt));
}

export async function createBloodRequest(input: typeof bloodRequests.$inferInsert) {
  const db = await getDb(); if (!db) throw new Error("Database is not configured");
  await db.insert(bloodRequests).values(input);
  const rows = await db.select().from(bloodRequests).where(eq(bloodRequests.reference, input.reference)).limit(1);
  return rows[0];
}

export async function updateBloodRequestStatus(reference: string, status: typeof bloodRequests.$inferInsert.status) {
  const db = await getDb(); if (!db) throw new Error("Database is not configured");
  await db.update(bloodRequests).set({ status, resolvedAt: status === "Resolved" || status === "Fulfilled" ? new Date() : null }).where(eq(bloodRequests.reference, reference));
  const rows = await db.select().from(bloodRequests).where(eq(bloodRequests.reference, reference)).limit(1);
  return rows[0];
}

export async function upsertDonor(input: typeof donorRegistrations.$inferInsert) {
  const db = await getDb(); if (!db) throw new Error("Database is not configured");
  await db.insert(donorRegistrations).values(input).onDuplicateKeyUpdate({ set: { name: input.name, bloodGroup: input.bloodGroup, locality: input.locality, lastDonation: input.lastDonation, availability: input.availability, consent: input.consent, updatedAt: new Date() } });
  return (await db.select().from(donorRegistrations).where(eq(donorRegistrations.phone, input.phone)).limit(1))[0];
}

export async function listBloodStock() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(bloodStock).orderBy(desc(bloodStock.updatedAt));
}

export async function saveBloodStock(input: typeof bloodStock.$inferInsert) {
  const db = await getDb(); if (!db) throw new Error("Database is not configured");
  if (input.id) await db.update(bloodStock).set({ units: input.units, bloodGroup: input.bloodGroup, hospitalId: input.hospitalId, updatedBy: input.updatedBy }).where(eq(bloodStock.id, input.id));
  else await db.insert(bloodStock).values(input);
  return listBloodStock();
}

export async function createSuccessStory(input: typeof successStories.$inferInsert) {
  const db = await getDb(); if (!db) throw new Error("Database is not configured");
  await db.insert(successStories).values(input);
  return (await db.select().from(successStories).where(and(eq(successStories.reference, input.reference), eq(successStories.story, input.story))).orderBy(desc(successStories.createdAt)).limit(1))[0];
}

export async function listApprovedStories() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(successStories).where(eq(successStories.approved, 1)).orderBy(desc(successStories.createdAt));
}
