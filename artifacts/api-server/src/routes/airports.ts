import { Router } from "express";
import { eq, ilike, or } from "drizzle-orm";
import { db, airportsTable } from "@workspace/db";
import { requireAdmin } from "../middlewares/auth";
import { CreateAirportBody, GetAirportParams, ListAirportsQueryParams } from "@workspace/api-zod";

const router = Router();

function mapAirport(a: typeof airportsTable.$inferSelect) {
  return {
    id: a.id,
    iataCode: a.iataCode,
    name: a.name,
    city: a.city,
    country: a.country,
    timezone: a.timezone,
  };
}

router.get("/airports", async (req, res): Promise<void> => {
  const params = ListAirportsQueryParams.safeParse(req.query);
  let airports;
  if (params.success && params.data.search) {
    const s = `%${params.data.search}%`;
    airports = await db
      .select()
      .from(airportsTable)
      .where(or(ilike(airportsTable.name, s), ilike(airportsTable.city, s), ilike(airportsTable.iataCode, s)));
  } else {
    airports = await db.select().from(airportsTable);
  }
  res.json(airports.map(mapAirport));
});

router.post("/airports", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateAirportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [airport] = await db.insert(airportsTable).values(parsed.data).returning();
  res.status(201).json(mapAirport(airport));
});

router.get("/airports/:id", async (req, res): Promise<void> => {
  const params = GetAirportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [airport] = await db.select().from(airportsTable).where(eq(airportsTable.id, params.data.id));
  if (!airport) {
    res.status(404).json({ error: "Airport not found" });
    return;
  }
  res.json(mapAirport(airport));
});

export default router;
