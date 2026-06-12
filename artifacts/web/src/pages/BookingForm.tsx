import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetFlight, useGetFlightSeats, useCreateBooking } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plane } from "lucide-react";
import { formatTime, formatDuration } from "@/lib/utils";
import { toast } from "sonner";

export default function BookingForm() {
  const { flightId, seatId } = useParams<{ flightId: string; seatId: string }>();
  const [, navigate] = useLocation();

  const { data: flight } = useGetFlight(flightId!, { query: { enabled: !!flightId } as any });
  const { data: seats } = useGetFlightSeats(flightId!, { query: { enabled: !!flightId } as any });
  const seat = seats?.find((s) => s.id === seatId);

  const [passenger, setPassenger] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    passportNumber: "",
    nationality: "",
  });

  const mutation = useCreateBooking();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    mutation.mutate(
      {
        data: {
          flightId: flightId!,
          seatId: seatId!,
          passenger: {
            firstName: passenger.firstName,
            lastName: passenger.lastName,
            dateOfBirth: passenger.dateOfBirth || null,
            passportNumber: passenger.passportNumber || null,
            nationality: passenger.nationality || null,
          },
        },
      },
      {
        onSuccess: (booking) => {
          toast.success("Booking created!");
          navigate(`/payment/${booking.id}`);
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.error ?? "Booking failed");
        },
      }
    );
  }

  if (!flight || !seat) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Passenger Details</h1>

      {/* Flight summary */}
      <div className="bg-card border border-card-border rounded-xl p-4 mb-6 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <Plane className="w-4 h-4 text-primary" />
          <span className="font-medium text-sm">{flight.airline} · {flight.flightNumber}</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="font-semibold">{formatTime(flight.departureTime)} {flight.origin?.iataCode}</span>
          <span className="text-muted-foreground">→ {formatDuration(flight.durationMinutes ?? 0)} →</span>
          <span className="font-semibold">{formatTime(flight.arrivalTime)} {flight.destination?.iataCode}</span>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">
          Seat <strong className="text-foreground">{seat.seatNumber}</strong> · <span className="capitalize">{seat.class}</span> · <strong className="text-primary">${seat.price}</strong>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-card-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              value={passenger.firstName}
              onChange={(e) => setPassenger({ ...passenger, firstName: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={passenger.lastName}
              onChange={(e) => setPassenger({ ...passenger, lastName: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dob">Date of Birth</Label>
          <Input
            id="dob"
            type="date"
            value={passenger.dateOfBirth}
            onChange={(e) => setPassenger({ ...passenger, dateOfBirth: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="passport">Passport Number</Label>
          <Input
            id="passport"
            placeholder="AB123456"
            value={passenger.passportNumber}
            onChange={(e) => setPassenger({ ...passenger, passportNumber: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="nationality">Nationality</Label>
          <Input
            id="nationality"
            placeholder="United States"
            value={passenger.nationality}
            onChange={(e) => setPassenger({ ...passenger, nationality: e.target.value })}
          />
        </div>

        <div className="pt-2 border-t border-border flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Total Amount</p>
            <p className="text-2xl font-bold text-primary">${seat.price}</p>
          </div>
          <Button type="submit" disabled={mutation.isPending} size="lg">
            {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Continue to Payment
          </Button>
        </div>
      </form>
    </div>
  );
}
