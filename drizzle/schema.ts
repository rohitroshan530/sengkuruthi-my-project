import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const hospitals = mysqlTable("hospitals", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  area: varchar("area", { length: 120 }),
  address: text("address"),
  pincode: varchar("pincode", { length: 12 }),
  phone: varchar("phone", { length: 40 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const bloodRequests = mysqlTable("blood_requests", {
  id: int("id").autoincrement().primaryKey(),
  reference: varchar("reference", { length: 40 }).notNull().unique(),
  bloodGroup: varchar("bloodGroup", { length: 5 }).notNull(),
  urgency: mysqlEnum("urgency", ["Emergency", "Urgent", "Routine"]).default("Urgent").notNull(),
  units: int("units").notNull(),
  locality: varchar("locality", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull(),
  status: mysqlEnum("status", ["Pending", "Matched", "In Progress", "Fulfilled", "Resolved"]).default("Pending").notNull(),
  hospitalId: int("hospitalId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  resolvedAt: timestamp("resolvedAt"),
});

export const bloodStock = mysqlTable("blood_stock", {
  id: int("id").autoincrement().primaryKey(),
  hospitalId: int("hospitalId").notNull(),
  bloodGroup: varchar("bloodGroup", { length: 5 }).notNull(),
  units: int("units").default(0).notNull(),
  updatedBy: int("updatedBy"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const donorRegistrations = mysqlTable("donor_registrations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull().unique(),
  bloodGroup: varchar("bloodGroup", { length: 5 }).notNull(),
  locality: varchar("locality", { length: 160 }).notNull(),
  lastDonation: varchar("lastDonation", { length: 20 }),
  availability: varchar("availability", { length: 160 }),
  consent: int("consent").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const successStories = mysqlTable("success_stories", {
  id: int("id").autoincrement().primaryKey(),
  reference: varchar("reference", { length: 40 }).notNull(),
  bloodGroup: varchar("bloodGroup", { length: 5 }).notNull(),
  locality: varchar("locality", { length: 160 }).notNull(),
  story: text("story").notNull(),
  approved: int("approved").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  action: varchar("action", { length: 80 }).notNull(),
  entityType: varchar("entityType", { length: 80 }).notNull(),
  entityId: int("entityId"),
  details: text("details"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type BloodRequest = typeof bloodRequests.$inferSelect;
export type InsertBloodRequest = typeof bloodRequests.$inferInsert;
export type BloodStock = typeof bloodStock.$inferSelect;
export type InsertBloodStock = typeof bloodStock.$inferInsert;
export type DonorRegistration = typeof donorRegistrations.$inferSelect;
export type InsertDonorRegistration = typeof donorRegistrations.$inferInsert;
export type SuccessStory = typeof successStories.$inferSelect;
export type InsertSuccessStory = typeof successStories.$inferInsert;
