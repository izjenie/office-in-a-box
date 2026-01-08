import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Office orders table - tracks domain purchases and office setup
 */
export const offices = mysqlTable("offices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  domain: varchar("domain", { length: 255 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "payment_pending", "active", "expired", "cancelled"]).default("pending").notNull(),
  
  // Website details
  websiteType: varchar("websiteType", { length: 100 }),
  businessDescription: text("businessDescription"),
  tone: varchar("tone", { length: 50 }),
  websiteUrl: text("websiteUrl"),
  
  // Email provisioning status
  emailStatus: mysqlEnum("emailStatus", ["pending", "provisioning", "active", "failed"]).default("pending").notNull(),
  emailAccounts: text("emailAccounts"), // JSON array of email addresses
  
  // Payment details
  amount: decimal("amount", { precision: 10, scale: 2 }).default("500000.00").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }).default("qris"),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "failed"]).default("pending").notNull(),
  paidAt: timestamp("paidAt"),
  
  // Timestamps
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Office = typeof offices.$inferSelect;
export type InsertOffice = typeof offices.$inferInsert;

/**
 * Domain availability check cache
 */
export const domainChecks = mysqlTable("domainChecks", {
  id: int("id").autoincrement().primaryKey(),
  domain: varchar("domain", { length: 255 }).notNull(),
  available: boolean("available").notNull(),
  checkedAt: timestamp("checkedAt").defaultNow().notNull(),
});

export type DomainCheck = typeof domainChecks.$inferSelect;
export type InsertDomainCheck = typeof domainChecks.$inferInsert;
