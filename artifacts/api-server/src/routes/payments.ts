import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, paymentsTable, bookingsTable, ticketsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { ProcessPaymentBody, GetPaymentParams } from "@workspace/api-zod";

const router = Router();

function generateTransactionRef(): string {
  return "TXN-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
}

function generateTicketNumber(): string {
  return "TKT-" + Math.random().toString(36).toUpperCase().slice(2, 12);
}

router.post("/payments", requireAuth, async (req, res): Promise<void> => {
  const parsed = ProcessPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { bookingId, amount, method } = parsed.data;

  // Validate booking belongs to user
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  if (booking.userId !== req.userId && req.userRole !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  // Mock payment processing - always succeeds
  const transactionRef = generateTransactionRef();

  const [payment] = await db
    .insert(paymentsTable)
    .values({
      bookingId,
      amount: String(amount),
      currency: "USD",
      status: "success",
      method,
      transactionRef,
      paidAt: new Date(),
    })
    .returning();

  // Update booking to confirmed
  await db.update(bookingsTable).set({ status: "confirmed" }).where(eq(bookingsTable.id, bookingId));

  // Generate ticket
  const ticketNumber = generateTicketNumber();
  const qrCode = JSON.stringify({ ticketNumber, bookingId, transactionRef });
  await db.insert(ticketsTable).values({
    bookingId,
    ticketNumber,
    qrCode,
    issuedAt: new Date(),
  });

  res.json({
    id: payment.id,
    bookingId: payment.bookingId,
    amount: Number(payment.amount),
    currency: payment.currency,
    status: payment.status,
    method: payment.method,
    transactionRef: payment.transactionRef,
    paidAt: payment.paidAt?.toISOString() ?? null,
  });
});

router.get("/payments/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetPaymentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, params.data.id));
  if (!payment) {
    res.status(404).json({ error: "Payment not found" });
    return;
  }
  res.json({
    id: payment.id,
    bookingId: payment.bookingId,
    amount: Number(payment.amount),
    currency: payment.currency,
    status: payment.status,
    method: payment.method,
    transactionRef: payment.transactionRef,
    paidAt: payment.paidAt?.toISOString() ?? null,
  });
});

export default router;
