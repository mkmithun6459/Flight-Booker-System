import { pgTable, text, uuid, numeric, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { airportsTable } from "./airports";
import { aircraftTable } from "./aircraft";

export const flightStatusEnum = pgEnum("flight_status", [
  "scheduled",
  "boarding",
  "departed",
  "arrived",
  "cancelled",
]);

export const flightsTable = pgTable("flights", {
  id: uuid("id").primaryKey().defaultRandom(),
  flightNumber: text("flight_number").notNull().unique(),
  aircraftId: uuid("aircraft_id").notNull().references(() => aircraftTable.id),
  originId: uuid("origin_id").notNull().references(() => airportsTable.id),
  destinationId: uuid("destination_id").notNull().references(() => airportsTable.id),
  departureTime: timestamp("departure_time", { withTimezone: true }).notNull(),
  arrivalTime: timestamp("arrival_time", { withTimezone: true }).notNull(),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  airline: text("airline").notNull(),
  status: flightStatusEnum("status").notNull().default("scheduled"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFlightSchema = createInsertSchema(flightsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFlight = z.infer<typeof insertFlightSchema>;
export type Flight = typeof flightsTable.$inferSelect;
