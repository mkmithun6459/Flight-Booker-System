import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, bookingsTable, seatsTable, flightsTable, airportsTable, aircraftTable, paymentsTable, ticketsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { CreateBookingBody, GetBookingParams, CancelBookingParams } from "@workspace/api-zod";

const router = Router();

function generateBookingRef(): string {
  return "BKG-" + Math.random().toString(36).toUpperCase().slice(2, 9);
}

async function buildBookingDetails(bookingId: string) {
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId));
  if (!booking) return null;

  const [flight] = await db.select().from(flightsTable).where(eq(flightsTable.id, booking.flightId));
  const [seat] = await db.select().from(seatsTable).where(eq(seatsTable.id, booking.seatId));
  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.bookingId, booking.id));
  const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.bookingId, booking.id));

  let flightDetails = null;
  if (flight) {
    const [origin] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.originId));
    const [destination] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.destinationId));
    const [aircraft] = await db.select().from(aircraftTable).where(eq(aircraftTable.id, flight.aircraftId));
    const allSeats = await db.select().from(seatsTable).where(eq(seatsTable.flightId, flight.id));
    const availableSeats = allSeats.filter((s) => s.isAvailable).length;
    const durationMinutes = Math.round((new Date(flight.arrivalTime).getTime() - new Date(flight.departureTime).getTime()) / 60000);

    flightDetails = {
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

  return {
    id: booking.id,
    bookingRef: booking.bookingRef,
    status: booking.status,
    totalAmount: Number(booking.totalAmount),
    createdAt: booking.createdAt.toISOString(),
    flight: flightDetails,
    seat: seat ? { id: seat.id, flightId: seat.flightId, seatNumber: seat.seatNumber, class: seat.class, isAvailable: seat.isAvailable, price: Number(seat.price) } : null,
    passenger: booking.passenger,
    payment: payment
      ? {
          id: payment.id,
          bookingId: payment.bookingId,
          amount: Number(payment.amount),
          currency: payment.currency,
          status: payment.status,
          method: payment.method,
          transactionRef: payment.transactionRef,
          paidAt: payment.paidAt?.toISOString() ?? null,
        }
      : null,
    ticket: ticket
      ? { id: ticket.id, bookingId: ticket.bookingId, ticketNumber: ticket.ticketNumber, qrCode: ticket.qrCode, issuedAt: ticket.issuedAt.toISOString() }
      : null,
  };
}

router.get("/bookings", requireAuth, async (req, res): Promise<void> => {
  let bookings;
  if (req.userRole === "admin") {
    bookings = await db.select().from(bookingsTable).orderBy(bookingsTable.createdAt);
  } else {
    bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.userId, req.userId!)).orderBy(bookingsTable.createdAt);
  }
  const details = await Promise.all(bookings.map((b) => buildBookingDetails(b.id)));
  res.json(details.filter(Boolean));
});

router.post("/bookings", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { flightId, seatId, passenger } = parsed.data;

  // Check seat availability
  const [seat] = await db.select().from(seatsTable).where(and(eq(seatsTable.id, seatId), eq(seatsTable.flightId, flightId)));
  if (!seat) {
    res.status(404).json({ error: "Seat not found" });
    return;
  }
  if (!seat.isAvailable) {
    res.status(409).json({ error: "Seat is already booked" });
    return;
  }

  // Lock seat
  await db.update(seatsTable).set({ isAvailable: false }).where(eq(seatsTable.id, seatId));

  const bookingRef = generateBookingRef();
  const [booking] = await db
    .insert(bookingsTable)
    .values({
      bookingRef,
      userId: req.userId!,
      flightId,
      seatId,
      status: "pending",
      passenger,
      totalAmount: seat.price,
    })
    .returning();

  const details = await buildBookingDetails(booking.id);
  res.status(201).json(details);
});

router.get("/bookings/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  if (booking.userId !== req.userId && req.userRole !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const details = await buildBookingDetails(booking.id);
  res.json(details);
});

router.post("/bookings/:id/cancel", requireAuth, async (req, res): Promise<void> => {
  const params = CancelBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  if (booking.userId !== req.userId && req.userRole !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  if (booking.status === "cancelled") {
    res.status(400).json({ error: "Booking is already cancelled" });
    return;
  }
  if (booking.status === "completed") {
    res.status(400).json({ error: "Cannot cancel a completed booking" });
    return;
  }

  const [updated] = await db
    .update(bookingsTable)
    .set({ status: "cancelled" })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();

  // Free up the seat
  await db.update(seatsTable).set({ isAvailable: true }).where(eq(seatsTable.id, booking.seatId));

  // Refund payment if exists
  await db.update(paymentsTable).set({ status: "refunded" }).where(eq(paymentsTable.bookingId, booking.id));

  const details = await buildBookingDetails(updated.id);
  res.json(details);
});

export { buildBookingDetails };
export default router;
