import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetFlight, useGetFlightSeats } from "@workspace/api-client-react";
import SeatMap from "@/components/SeatMap";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plane, Clock, Calendar, ArrowRight } from "lucide-react";
import { formatTime, formatDuration, formatDate } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import type { Seat } from "@workspace/api-client-react";

export default function FlightDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);

  const { data: flight, isLoading: loadingFlight } = useGetFlight(id!, {
    query: { enabled: !!id } as any,
  });
  const { data: seats, isLoading: loadingSeats } = useGetFlightSeats(id!, {
    query: { enabled: !!id } as any,
  });

  if (loadingFlight) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!flight) return <div className="text-center py-20 text-muted-foreground">Flight not found</div>;

  function handleBook() {
    if (!user) {
      toast.error("Please sign in to book a flight");
      navigate("/login");
      return;
    }
    if (!selectedSeat) {
      toast.error("Please select a seat");
      return;
    }
    navigate(`/book/${flight!.id}/${selectedSeat.id}`);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Flight Header */}
      <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Plane className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-bold text-lg">{flight.airline}</p>
              <p className="text-muted-foreground text-sm">{flight.flightNumber} · {flight.aircraft?.model}</p>
            </div>
          </div>
          <Badge variant="outline" className="capitalize">{flight.status}</Badge>
        </div>

        <div className="flex items-center gap-8 mb-6">
          <div>
            <p className="text-4xl font-bold">{formatTime(flight.departureTime)}</p>
            <p className="text-2xl font-bold text-primary mt-1">{flight.origin?.iataCode}</p>
            <p className="text-muted-foreground text-sm">{flight.origin?.city}, {flight.origin?.country}</p>
          </div>
          <div className="flex-1 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(flight.durationMinutes ?? 0)}
            </div>
            <div className="w-full flex items-center gap-1">
              <div className="h-px bg-border flex-1" />
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">Direct Flight</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold">{formatTime(flight.arrivalTime)}</p>
            <p className="text-2xl font-bold text-primary mt-1">{flight.destination?.iataCode}</p>
            <p className="text-muted-foreground text-sm">{flight.destination?.city}, {flight.destination?.country}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm text-muted-foreground pt-4 border-t border-border">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {formatDate(flight.departureTime)}
          </span>
          <span>{flight.availableSeats} of {flight.totalSeats} seats available</span>
        </div>
      </div>

      {/* Seat Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold text-lg mb-4">Select Your Seat</h2>
          {loadingSeats ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <SeatMap
              seats={seats ?? []}
              selectedSeatId={selectedSeat?.id ?? null}
              onSelect={setSelectedSeat}
            />
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-card-border rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold mb-4">Booking Summary</h3>
            {selectedSeat ? (
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Seat</span>
                  <span className="font-medium">{selectedSeat.seatNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Class</span>
                  <span className="font-medium capitalize">{selectedSeat.class}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary text-lg">${selectedSeat.price}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">Select a seat from the map to continue</p>
            )}
          </div>
          <Button
            className="w-full"
            size="lg"
            disabled={!selectedSeat || flight.status === "cancelled"}
            onClick={handleBook}
          >
            {selectedSeat ? `Book for $${selectedSeat.price}` : "Select a seat"}
          </Button>
        </div>
      </div>
    </div>
  );
}
