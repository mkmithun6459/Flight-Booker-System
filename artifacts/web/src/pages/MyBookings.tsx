import { useListBookings, useCancelBooking } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Loader2, Plane, Calendar, TicketCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatTime } from "@/lib/utils";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListBookingsQueryKey } from "@workspace/api-client-react";

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  confirmed: "default",
  cancelled: "destructive",
  completed: "outline",
};

export default function MyBookings() {
  const { data: bookings, isLoading } = useListBookings();
  const cancelMutation = useCancelBooking();
  const queryClient = useQueryClient();

  function handleCancel(id: string) {
    if (!confirm("Cancel this booking? This cannot be undone.")) return;
    cancelMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Booking cancelled");
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.error ?? "Failed to cancel");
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">My Bookings</h1>

      {!bookings || bookings.length === 0 ? (
        <div className="text-center py-20 bg-card border border-card-border rounded-xl">
          <TicketCheck className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium text-muted-foreground">No bookings yet</p>
          <p className="text-sm text-muted-foreground mt-1">Start by searching for a flight</p>
          <Button asChild className="mt-4">
            <Link href="/search">Search Flights</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const passenger = booking.passenger as any;
            return (
              <div key={booking.id} className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">{booking.bookingRef}</p>
                    <p className="font-bold">{booking.flight?.airline} · {booking.flight?.flightNumber}</p>
                  </div>
                  <Badge variant={statusVariant[booking.status] ?? "secondary"} className="capitalize">
                    {booking.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-xl font-bold">{formatTime(booking.flight?.departureTime ?? "")}</p>
                    <p className="font-semibold text-primary">{booking.flight?.origin?.iataCode}</p>
                  </div>
                  <div className="flex-1 flex items-center gap-1">
                    <div className="h-px bg-border flex-1" />
                    <Plane className="w-3.5 h-3.5 text-muted-foreground rotate-90" />
                    <div className="h-px bg-border flex-1" />
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold">{formatTime(booking.flight?.arrivalTime ?? "")}</p>
                    <p className="font-semibold text-primary">{booking.flight?.destination?.iataCode}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(booking.flight?.departureTime ?? "")}
                    </span>
                    <span>Seat {booking.seat?.seatNumber}</span>
                    <span>{passenger?.firstName} {passenger?.lastName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">${booking.totalAmount}</span>
                    {booking.status === "pending" && (
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/payment/${booking.id}`}>Pay Now</Link>
                      </Button>
                    )}
                    {(booking.status === "pending" || booking.status === "confirmed") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancelMutation.isPending}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
