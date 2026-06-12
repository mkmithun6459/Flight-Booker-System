import { Plane, Clock, Users } from "lucide-react";
import { Link } from "wouter";
import type { FlightWithDetails } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration, formatTime } from "@/lib/utils";

interface Props {
  flight: FlightWithDetails;
}

const statusColors: Record<string, string> = {
  scheduled: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  boarding: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  departed: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  arrived: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

export default function FlightCard({ flight }: Props) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <Plane className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-sm">{flight.airline}</p>
            <p className="text-xs text-muted-foreground">{flight.flightNumber}</p>
          </div>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[flight.status] ?? ""}`}>
          {flight.status.charAt(0).toUpperCase() + flight.status.slice(1)}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold">{formatTime(flight.departureTime)}</p>
          <p className="text-lg font-semibold text-primary">{flight.origin?.iataCode}</p>
          <p className="text-xs text-muted-foreground">{flight.origin?.city}</p>
        </div>

        <div className="flex-1 flex flex-col items-center gap-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDuration(flight.durationMinutes ?? 0)}
          </p>
          <div className="w-full flex items-center gap-1">
            <div className="h-px bg-border flex-1" />
            <Plane className="w-3.5 h-3.5 text-muted-foreground rotate-90" />
            <div className="h-px bg-border flex-1" />
          </div>
          <p className="text-xs text-muted-foreground">Direct</p>
        </div>

        <div className="text-center">
          <p className="text-2xl font-bold">{formatTime(flight.arrivalTime)}</p>
          <p className="text-lg font-semibold text-primary">{flight.destination?.iataCode}</p>
          <p className="text-xs text-muted-foreground">{flight.destination?.city}</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-xs text-muted-foreground">From</p>
            <p className="text-2xl font-bold text-primary">${flight.basePrice}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="w-3.5 h-3.5" />
            {flight.availableSeats} seats left
          </div>
        </div>
        <Button asChild disabled={flight.availableSeats === 0 || flight.status === "cancelled"}>
          <Link href={`/flights/${flight.id}`}>
            {flight.availableSeats === 0 ? "Sold Out" : "Select"}
          </Link>
        </Button>
      </div>
    </div>
  );
}
