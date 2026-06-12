import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, ticketsTable, bookingsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { GetTicketParams } from "@workspace/api-zod";

const router = Router();

router.get("/tickets/:bookingId", requireAuth, async (req, res): Promise<void> => {
  const params = GetTicketParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.bookingId));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  if (booking.userId !== req.userId && req.userRole !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.bookingId, params.data.bookingId));
  if (!ticket) {
    res.status(404).json({ error: "Ticket not found. Payment may not be complete." });
    return;
  }

  res.json({
    id: ticket.id,
    bookingId: ticket.bookingId,
    ticketNumber: ticket.ticketNumber,
    qrCode: ticket.qrCode,
    issuedAt: ticket.issuedAt.toISOString(),
  });
});

export default router;
