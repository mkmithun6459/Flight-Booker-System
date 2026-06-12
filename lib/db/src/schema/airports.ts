import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const airportsTable = pgTable("airports", {
  id: uuid("id").primaryKey().defaultRandom(),
  iataCode: text("iata_code").notNull().unique(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  timezone: text("timezone"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAirportSchema = createInsertSchema(airportsTable).omit({ id: true, createdAt: true });
export type InsertAirport = z.infer<typeof insertAirportSchema>;
export type Airport = typeof airportsTable.$inferSelect;
