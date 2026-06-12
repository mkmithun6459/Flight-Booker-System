import { pgTable, text, uuid, numeric, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { flightsTable } from "./flights";

export const seatClassEnum = pgEnum("seat_class", ["economy", "business", "first"]);

export const seatsTable = pgTable("seats", {
  id: uuid("id").primaryKey().defaultRandom(),
  flightId: uuid("flight_id").notNull().references(() => flightsTable.id, { onDelete: "cascade" }),
  seatNumber: text("seat_number").notNull(),
  class: seatClassEnum("class").notNull().default("economy"),
  isAvailable: boolean("is_available").notNull().default(true),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSeatSchema = createInsertSchema(seatsTable).omit({ id: true, createdAt: true });
export type InsertSeat = z.infer<typeof insertSeatSchema>;
export type Seat = typeof seatsTable.$inferSelect;
