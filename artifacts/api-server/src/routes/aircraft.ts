import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, aircraftTable } from "@workspace/db";
import { requireAdmin } from "../middlewares/auth";
import {
  CreateAircraftBody,
  GetAircraftParams,
  UpdateAircraftParams,
  UpdateAircraftBody,
  DeleteAircraftParams,
} from "@workspace/api-zod";

const router = Router();

function mapAircraft(a: typeof aircraftTable.$inferSelect) {
  return {
    id: a.id,
    registration: a.registration,
    model: a.model,
    totalSeats: a.totalSeats,
    manufacturer: a.manufacturer,
  };
}

router.get("/aircraft", async (_req, res): Promise<void> => {
  const aircraft = await db.select().from(aircraftTable);
  res.json(aircraft.map(mapAircraft));
});

router.post("/aircraft", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateAircraftBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [a] = await db.insert(aircraftTable).values(parsed.data).returning();
  res.status(201).json(mapAircraft(a));
});

router.get("/aircraft/:id", async (req, res): Promise<void> => {
  const params = GetAircraftParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [a] = await db.select().from(aircraftTable).where(eq(aircraftTable.id, params.data.id));
  if (!a) {
    res.status(404).json({ error: "Aircraft not found" });
    return;
  }
  res.json(mapAircraft(a));
});

router.patch("/aircraft/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateAircraftParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateAircraftBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [a] = await db
    .update(aircraftTable)
    .set(body.data)
    .where(eq(aircraftTable.id, params.data.id))
    .returning();
  if (!a) {
    res.status(404).json({ error: "Aircraft not found" });
    return;
  }
  res.json(mapAircraft(a));
});

router.delete("/aircraft/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteAircraftParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(aircraftTable).where(eq(aircraftTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
