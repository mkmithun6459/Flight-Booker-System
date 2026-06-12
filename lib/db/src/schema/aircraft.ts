import { pgTable, text, uuid, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aircraftTable = pgTable("aircraft", {
  id: uuid("id").primaryKey().defaultRandom(),
  registration: text("registration").notNull().unique(),
  model: text("model").notNull(),
  totalSeats: integer("total_seats").notNull(),
  manufacturer: text("manufacturer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAircraftSchema = createInsertSchema(aircraftTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAircraft = z.infer<typeof insertAircraftSchema>;
export type Aircraft = typeof aircraftTable.$inferSelect;
