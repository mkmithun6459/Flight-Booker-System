import { Router } from "express";
import { eq, count, sum } from "drizzle-orm";
import { db, usersTable, flightsTable, bookingsTable, paymentsTable, seatsTable, airportsTable, aircraftTable } from "@workspace/db";
import { requireAdmin } from "../middlewares/auth";
import { AdminListUsersQueryParams, AdminGetUserParams, AdminUpdateUserParams, AdminUpdateUserBody, AdminDeleteUserParams } from "@workspace/api-zod";
import { buildBookingDetails } from "./bookings";
import { ilike, or } from "drizzle-orm";

const router = Router();

// ── Users ──────────────────────────────────────────────────────────────────
router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const params = AdminListUsersQueryParams.safeParse(req.query);
  let users;
  if (params.success && params.data.search) {
    const s = `%${params.data.search}%`;
    users = await db.select().from(usersTable).where(
      or(ilike(usersTable.firstName, s), ilike(usersTable.lastName, s), ilike(usersTable.email, s))
    );
  } else {
    users = await db.select().from(usersTable);
  }
  res.json(
    users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
      avatarUrl: u.avatarUrl,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt.toISOString(),
    }))
  );
});

router.get("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = AdminGetUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  });
});

router.patch("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = AdminUpdateUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = AdminUpdateUserBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (body.data.role != null) updates.role = body.data.role;
  if (body.data.isActive != null) updates.isActive = body.data.isActive;
  if (body.data.firstName != null) updates.firstName = body.data.firstName;
  if (body.data.lastName != null) updates.lastName = body.data.lastName;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, params.data.id)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  });
});

router.delete("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = AdminDeleteUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.update(usersTable).set({ isActive: false }).where(eq(usersTable.id, params.data.id));
  res.json({ message: "User deactivated" });
});

// ── Dashboard ─────────────────────────────────────────────────────────────
router.get("/admin/reports/dashboard", requireAdmin, async (_req, res): Promise<void> => {
  const [totalBookingsRow] = await db.select({ count: count() }).from(bookingsTable);
  const [totalFlightsRow] = await db.select({ count: count() }).from(flightsTable);
  const [totalUsersRow] = await db.select({ count: count() }).from(usersTable);
  const [revenueRow] = await db
    .select({ total: sum(paymentsTable.amount) })
    .from(paymentsTable)
    .where(eq(paymentsTable.status, "success"));

  const recentBookingsRaw = await db
    .select()
    .from(bookingsTable)
    .orderBy(bookingsTable.createdAt)
    .limit(5);
  const recentBookings = await Promise.all(recentBookingsRaw.map((b) => buildBookingDetails(b.id)));

  // Bookings by status
  const statuses = ["pending", "confirmed", "cancelled", "completed"] as const;
  const bookingsByStatus = await Promise.all(
    statuses.map(async (status) => {
      const [row] = await db.select({ count: count() }).from(bookingsTable).where(eq(bookingsTable.status, status));
      return { status, count: Number(row.count) };
    })
  );

  // Upcoming flights
  const upcomingRaw = await db
    .select()
    .from(flightsTable)
    .where(eq(flightsTable.status, "scheduled"))
    .limit(5);

  const { buildFlightDetails } = await import("./flights-helper");
  const upcomingFlights = await Promise.all(upcomingRaw.map((f) => buildFlightDetails(f.id)));

  res.json({
    totalBookings: Number(totalBookingsRow.count),
    totalRevenue: Number(revenueRow.total ?? 0),
    totalFlights: Number(totalFlightsRow.count),
    totalUsers: Number(totalUsersRow.count),
    recentBookings: recentBookings.filter(Boolean),
    bookingsByStatus,
    upcomingFlights: upcomingFlights.filter(Boolean),
  });
});

// ── Revenue ───────────────────────────────────────────────────────────────
router.get("/admin/reports/revenue", requireAdmin, async (req, res): Promise<void> => {
  const allPayments = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.status, "success"));

  const grouped: Record<string, { revenue: number; bookings: number }> = {};
  for (const p of allPayments) {
    const period = p.paidAt ? p.paidAt.toISOString().slice(0, 7) : "unknown";
    if (!grouped[period]) grouped[period] = { revenue: 0, bookings: 0 };
    grouped[period].revenue += Number(p.amount);
    grouped[period].bookings += 1;
  }

  const result = Object.entries(grouped)
    .map(([period, data]) => ({ period, ...data }))
    .sort((a, b) => a.period.localeCompare(b.period));

  res.json(result);
});

// ── Occupancy ─────────────────────────────────────────────────────────────
router.get("/admin/reports/occupancy", requireAdmin, async (_req, res): Promise<void> => {
  const flights = await db.select().from(flightsTable);

  const result = await Promise.all(
    flights.map(async (flight) => {
      const [origin] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.originId));
      const [destination] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.destinationId));
      const allSeats = await db.select().from(seatsTable).where(eq(seatsTable.flightId, flight.id));
      const bookedSeats = allSeats.filter((s) => !s.isAvailable).length;
      const totalSeats = allSeats.length;

      return {
        flightNumber: flight.flightNumber,
        airline: flight.airline,
        route: `${origin?.iataCode ?? "?"} → ${destination?.iataCode ?? "?"}`,
        totalSeats,
        bookedSeats,
        occupancyRate: totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0,
      };
    })
  );

  res.json(result);
});

// ── Popular Routes ────────────────────────────────────────────────────────
router.get("/admin/reports/popular-routes", requireAdmin, async (_req, res): Promise<void> => {
  const bookings = await db.select().from(bookingsTable);
  const flights = await db.select().from(flightsTable);
  const airports = await db.select().from(airportsTable);

  const routeMap: Record<string, { origin: string; destination: string; bookings: number; revenue: number }> = {};

  for (const booking of bookings) {
    const flight = flights.find((f) => f.id === booking.flightId);
    if (!flight) continue;
    const origin = airports.find((a) => a.id === flight.originId);
    const destination = airports.find((a) => a.id === flight.destinationId);
    if (!origin || !destination) continue;
    const key = `${origin.iataCode}-${destination.iataCode}`;
    if (!routeMap[key]) routeMap[key] = { origin: origin.iataCode, destination: destination.iataCode, bookings: 0, revenue: 0 };
    routeMap[key].bookings += 1;
    routeMap[key].revenue += Number(booking.totalAmount);
  }

  const result = Object.values(routeMap).sort((a, b) => b.bookings - a.bookings).slice(0, 10);
  res.json(result);
});

export default router;
