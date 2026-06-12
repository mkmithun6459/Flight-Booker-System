import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetBooking, useProcessPayment } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CreditCard, Lock, Plane } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { toast } from "sonner";

export default function Payment() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [, navigate] = useLocation();

  const { data: booking, isLoading } = useGetBooking(bookingId!, { query: { enabled: !!bookingId } as any });
  const mutation = useProcessPayment();

  const [card, setCard] = useState({
    cardNumber: "",
    cardHolder: "",
    expiryDate: "",
    cvv: "",
  });

  function formatCardNumber(val: string) {
    return val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!booking) return;
    mutation.mutate(
      {
        data: {
          bookingId: booking.id,
          amount: booking.totalAmount,
          method: "card",
          cardNumber: card.cardNumber.replace(/\s/g, ""),
          cardHolder: card.cardHolder,
          expiryDate: card.expiryDate,
          cvv: card.cvv,
        },
      },
      {
        onSuccess: () => {
          toast.success("Payment successful!");
          navigate(`/confirmation/${booking.id}`);
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.error ?? "Payment failed");
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!booking) return <div className="text-center py-20 text-muted-foreground">Booking not found</div>;

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Payment</h1>

      {/* Booking summary */}
      <div className="bg-card border border-card-border rounded-xl p-4 mb-6 shadow-sm text-sm">
        <div className="flex items-center gap-2 mb-2">
          <Plane className="w-4 h-4 text-primary" />
          <span className="font-medium">{booking.flight?.airline} · {booking.flight?.flightNumber}</span>
        </div>
        <p className="text-muted-foreground">{booking.flight?.origin?.iataCode} → {booking.flight?.destination?.iataCode}</p>
        <p className="text-muted-foreground">{formatTime(booking.flight?.departureTime ?? "")} · Seat {booking.seat?.seatNumber}</p>
        <div className="mt-3 pt-3 border-t border-border flex justify-between">
          <span className="font-semibold">Total</span>
          <span className="text-xl font-bold text-primary">${booking.totalAmount}</span>
        </div>
      </div>

      {/* Mock Payment Form */}
      <form onSubmit={handleSubmit} className="bg-card border border-card-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <CreditCard className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold">Card Details</span>
          <Lock className="w-3.5 h-3.5 text-green-500 ml-auto" />
          <span className="text-xs text-green-500">Secure</span>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
          This is a mock payment — no real charges will be made.
        </div>

        <div className="space-y-1.5">
          <Label>Card Number</Label>
          <Input
            placeholder="1234 5678 9012 3456"
            value={card.cardNumber}
            onChange={(e) => setCard({ ...card, cardNumber: formatCardNumber(e.target.value) })}
            maxLength={19}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label>Cardholder Name</Label>
          <Input
            placeholder="John Doe"
            value={card.cardHolder}
            onChange={(e) => setCard({ ...card, cardHolder: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Expiry Date</Label>
            <Input
              placeholder="MM/YY"
              value={card.expiryDate}
              onChange={(e) => setCard({ ...card, expiryDate: e.target.value })}
              maxLength={5}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>CVV</Label>
            <Input
              placeholder="123"
              value={card.cvv}
              onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
              maxLength={4}
              required
            />
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
          Pay ${booking.totalAmount}
        </Button>
      </form>
    </div>
  );
}
