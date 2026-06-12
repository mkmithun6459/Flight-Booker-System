import { useState } from "react";
import { Link } from "wouter";
import {
  useSearchFlights,
  useDeleteFlight,
  useUpdateFlight,
  getSearchFlightsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { formatTime, formatDate } from "@/lib/utils";

const statusOptions = ["scheduled", "boarding", "departed", "arrived", "cancelled"];

export default function AdminFlights() {
  const { data: flights, isLoading } = useSearchFlights({});
  const deleteMutation = useDeleteFlight();
  const updateMutation = useUpdateFlight();
  const queryClient = useQueryClient();
  const [editingStatus, setEditingStatus] = useState<string | null>(null);

  function handleDelete(id: string) {
    if (!confirm("Delete this flight?")) return;
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Flight deleted");
          queryClient.invalidateQueries({ queryKey: getSearchFlightsQueryKey({}) });
        },
        onError: () => toast.error("Failed to delete"),
      }
    );
  }

  function handleStatusChange(id: string, status: string) {
    updateMutation.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          toast.success("Status updated");
          queryClient.invalidateQueries({ queryKey: getSearchFlightsQueryKey({}) });
          setEditingStatus(null);
        },
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Flights</h1>
        <Button asChild>
          <Link href="/admin/flights/new">
            <Plus className="w-4 h-4 mr-2" />
            Add Flight
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Flight</th>
                  <th className="px-4 py-3 font-medium">Route</th>
                  <th className="px-4 py-3 font-medium">Departure</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Seats</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {flights?.map((f) => (
                  <tr key={f.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{f.flightNumber}</p>
                      <p className="text-xs text-muted-foreground">{f.airline}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {f.origin?.iataCode} → {f.destination?.iataCode}
                    </td>
                    <td className="px-4 py-3">
                      <p>{formatDate(f.departureTime)}</p>
                      <p className="text-xs text-muted-foreground">{formatTime(f.departureTime)}</p>
                    </td>
                    <td className="px-4 py-3">
                      {editingStatus === f.id ? (
                        <select
                          className="text-xs border border-input bg-background rounded px-2 py-1"
                          defaultValue={f.status}
                          onChange={(e) => handleStatusChange(f.id, e.target.value)}
                          onBlur={() => setEditingStatus(null)}
                          autoFocus
                        >
                          {statusOptions.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <button onClick={() => setEditingStatus(f.id)}>
                          <Badge variant="outline" className="capitalize cursor-pointer">{f.status}</Badge>
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {f.availableSeats}/{f.totalSeats}
                    </td>
                    <td className="px-4 py-3 font-semibold text-primary">${f.basePrice}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/flights/${f.id}/edit`}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(f.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!flights || flights.length === 0) && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                      No flights found. Add your first flight.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
