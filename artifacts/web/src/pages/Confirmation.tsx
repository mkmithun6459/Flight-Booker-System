import { useParams, useLocation } from "wouter";
import { useGetBooking, useGetTicket } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { CheckCircle, Plane, Loader2, Download, Calendar, MapPin } from "lucide-react";
import { formatTime, formatDate } from "@/lib/utils";
import { Link } from "wouter";

export default function Confirmation() {
  const { bookingId } = useParams<{ bookingId: string }>();

  const { data: booking, isLoading: loadingBooking } = useGetBooking(bookingId!, {
    query: { enabled: !!bookingId } as any,
  });
  const { data: ticket } = useGetTicket(bookingId!, {
    query: { enabled: !!bookingId } as any,
  });

  if (loadingBooking) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!booking) return <div className="text-center py-20 text-muted-foreground">Booking not found</div>;

  const passenger = booking.passenger as any;

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8">
      {/* Success header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
          <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>
        <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
        <p className="text-muted-foreground mt-1">Your booking reference is</p>
        <p className="text-3xl font-mono font-bold text-primary mt-1">{booking.bookingRef}</p>
      </div>

      {/* Ticket */}
      <div className="bg-card border border-card-border rounded-2xl shadow-md overflow-hidden mb-6">
        {/* Ticket top */}
        <div className="bg-gradient-to-r from-primary to-blue-700 text-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Plane className="w-5 h-5" />
              <span className="font-bold">{booking.flight?.airline}</span>
            </div>
            <span className="text-sm font-mono opacity-80">{booking.flight?.flightNumber}</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold">{booking.flight?.origin?.iataCode}</p>
              <p className="text-sm opacity-75">{booking.flight?.origin?.city}</p>
              <p className="text-lg font-semibold mt-1">{formatTime(booking.flight?.departureTime ?? "")}</p>
            </div>
            <div className="flex-1 px-4">
              <div className="flex items-center gap-1">
                <div className="h-px bg-white/40 flex-1" />
                <Plane className="w-4 h-4 opacity-60 rotate-90" />
                <div className="h-px bg-white/40 flex-1" />
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">{booking.flight?.destination?.iataCode}</p>
              <p className="text-sm opacity-75">{booking.flight?.destination?.city}</p>
              <p className="text-lg font-semibold mt-1">{formatTime(booking.flight?.arrivalTime ?? "")}</p>
            </div>
          </div>
        </div>

        {/* Dashed separator */}
        <div className="relative border-y border-dashed border-border px-5 py-3 flex items-center justify-between bg-muted/30">
          <span className="absolute -left-3 w-6 h-6 rounded-full bg-background border border-border" />
          <span className="absolute -right-3 w-6 h-6 rounded-full bg-background border border-border" />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(booking.flight?.departureTime ?? "")}
          </div>
          <div className="text-xs font-mono text-muted-foreground">
            Seat {booking.seat?.seatNumber} · {booking.seat?.class}
          </div>
        </div>

        {/* Ticket bottom */}
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Passenger</p>
              <p className="font-medium">{passenger?.firstName} {passenger?.lastName}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Ticket No.</p>
              <p className="font-mono text-xs font-medium">{ticket?.ticketNumber ?? "Pending"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Amount Paid</p>
              <p className="font-bold text-primary">${booking.totalAmount}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <p className="font-medium capitalize text-green-600 dark:text-green-400">{booking.status}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button className="flex-1" variant="outline" asChild>
          <Link href="/my-bookings">My Bookings</Link>
        </Button>
        <Button className="flex-1" asChild>
          <Link href="/">Search More</Link>
        </Button>
      </div>
    </div>
  );
}
