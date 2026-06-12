import { Router } from "express";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { db, flightsTable, airportsTable, aircraftTable, seatsTable } from "@workspace/db";
import { requireAdmin } from "../middlewares/auth";
import {
  SearchFlightsQueryParams,
  CreateFlightBody,
  GetFlightParams,
  UpdateFlightParams,
  UpdateFlightBody,
  DeleteFlightParams,
  GetFlightSeatsParams,
} from "@workspace/api-zod";

const router = Router();

async function buildFlightDetails(flightId: string) {
  const [flight] = await db
    .select()
    .from(flightsTable)
    .where(eq(flightsTable.id, flightId));
  if (!flight) return null;

  const [origin] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.originId));
  const [destination] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.destinationId));
  const [aircraft] = await db.select().from(aircraftTable).where(eq(aircraftTable.id, flight.aircraftId));
  const allSeats = await db.select().from(seatsTable).where(eq(seatsTable.flightId, flight.id));
  const availableSeats = allSeats.filter((s) => s.isAvailable).length;

  const dep = new Date(flight.departureTime);
  const arr = new Date(flight.arrivalTime);
  const durationMinutes = Math.round((arr.getTime() - dep.getTime()) / 60000);

  return {
    id: flight.id,
    flightNumber: flight.flightNumber,
    airline: flight.airline,
    status: flight.status,
    basePrice: Number(flight.basePrice),
    departureTime: flight.departureTime.toISOString(),
    arrivalTime: flight.arrivalTime.toISOString(),
    origin: origin ? { id: origin.id, iataCode: origin.iataCode, name: origin.name, city: origin.city, country: origin.country, timezone: origin.timezone } : null,
    destination: destination ? { id: destination.id, iataCode: destination.iataCode, name: destination.name, city: destination.city, country: destination.country, timezone: destination.timezone } : null,
    aircraft: aircraft ? { id: aircraft.id, registration: aircraft.registration, model: aircraft.model, totalSeats: aircraft.totalSeats, manufacturer: aircraft.manufacturer } : null,
    availableSeats,
    totalSeats: allSeats.length,
    durationMinutes,
  };
}

router.get("/flights", async (req, res): Promise<void> => {
  const params = SearchFlightsQueryParams.safeParse(req.query);
  const filters = params.success ? params.data : {};

  let query = db.select().from(flightsTable).$dynamic();
  const conditions = [];

  if (filters.origin) {
    const [airport] = await db.select().from(airportsTable).where(eq(airportsTable.iataCode, filters.origin.toUpperCase()));
    if (airport) conditions.push(eq(flightsTable.originId, airport.id));
  }
  if (filters.destination) {
    const [airport] = await db.select().from(airportsTable).where(eq(airportsTable.iataCode, filters.destination.toUpperCase()));
    if (airport) conditions.push(eq(flightsTable.destinationId, airport.id));
  }
  if (filters.date) {
    const date = new Date(filters.date);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    conditions.push(gte(flightsTable.departureTime, date));
    conditions.push(lte(flightsTable.departureTime, nextDay));
  }
  if (filters.minPrice) {
    conditions.push(gte(sql`${flightsTable.basePrice}::numeric`, Number(filters.minPrice)));
  }
  if (filters.maxPrice) {
    conditions.push(lte(sql`${flightsTable.basePrice}::numeric`, Number(filters.maxPrice)));
  }
  if (filters.airline) {
    conditions.push(eq(flightsTable.airline, filters.airline));
  }
  if (filters.status) {
    conditions.push(eq(flightsTable.status, filters.status as "scheduled" | "boarding" | "departed" | "arrived" | "cancelled"));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  const flights = await query;
  const details = await Promise.all(flights.map((f) => buildFlightDetails(f.id)));
  res.json(details.filter(Boolean));
});

router.post("/flights", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateFlightBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { departureTime, arrivalTime, basePrice, status, ...rest } = parsed.data;

  const [flight] = await db
    .insert(flightsTable)
    .values({
      ...rest,
      departureTime: new Date(departureTime),
      arrivalTime: new Date(arrivalTime),
      basePrice: String(basePrice),
      status: (status as "scheduled" | "boarding" | "departed" | "arrived" | "cancelled") ?? "scheduled",
    })
    .returning();

  // Auto-generate seats based on aircraft
  const [aircraft] = await db.select().from(aircraftTable).where(eq(aircraftTable.id, flight.aircraftId));
  if (aircraft) {
    const cols = ["A", "B", "C", "D", "E", "F"];
    const rows = Math.ceil(aircraft.totalSeats / 6);
    const seatValues = [];
    for (let r = 1; r <= rows; r++) {
      for (const col of cols) {
        if (seatValues.length >= aircraft.totalSeats) break;
        const seatClass = r <= 2 ? "first" : r <= 6 ? "business" : "economy";
        const price = seatClass === "first" ? Number(flight.basePrice) * 3 : seatClass === "business" ? Number(flight.basePrice) * 2 : Number(flight.basePrice);
        seatValues.push({ flightId: flight.id, seatNumber: `${r}${col}`, class: seatClass as "economy" | "business" | "first", price: String(price) });
      }
    }
    await db.insert(seatsTable).values(seatValues);
  }

  const details = await buildFlightDetails(flight.id);
  res.status(201).json(details);
});

router.get("/flights/:id", async (req, res): Promise<void> => {
  const params = GetFlightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const details = await buildFlightDetails(params.data.id);
  if (!details) {
    res.status(404).json({ error: "Flight not found" });
    return;
  }
  res.json(details);
});

router.patch("/flights/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateFlightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateFlightBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  const { departureTime, arrivalTime, basePrice, status, ...rest } = body.data;
  Object.assign(updates, rest);
  if (departureTime) updates.departureTime = new Date(departureTime);
  if (arrivalTime) updates.arrivalTime = new Date(arrivalTime);
  if (basePrice != null) updates.basePrice = String(basePrice);
  if (status) updates.status = status;

  const [flight] = await db
    .update(flightsTable)
    .set(updates)
    .where(eq(flightsTable.id, params.data.id))
    .returning();

  if (!flight) {
    res.status(404).json({ error: "Flight not found" });
    return;
  }
  const details = await buildFlightDetails(flight.id);
  res.json(details);
});

router.delete("/flights/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteFlightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(flightsTable).where(eq(flightsTable.id, params.data.id));
  res.sendStatus(204);
});

router.get("/flights/:id/seats", async (req, res): Promise<void> => {
  const params = GetFlightSeatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const seats = await db.select().from(seatsTable).where(eq(seatsTable.flightId, params.data.id));
  res.json(
    seats.map((s) => ({
      id: s.id,
      flightId: s.flightId,
      seatNumber: s.seatNumber,
      class: s.class,
      isAvailable: s.isAvailable,
      price: Number(s.price),
    }))
  );
});

export default router;
