import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetFlight,
  useCreateFlight,
  useUpdateFlight,
  useListAirports,
  useListAircraft,
  getSearchFlightsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function FlightForm() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: flight } = useGetFlight(id!, { query: { enabled: isEdit } as any });
  const { data: airports } = useListAirports({});
  const { data: aircraft } = useListAircraft();
  const createMutation = useCreateFlight();
  const updateMutation = useUpdateFlight();

  const [form, setForm] = useState({
    flightNumber: "",
    airline: "",
    aircraftId: "",
    originId: "",
    destinationId: "",
    departureTime: "",
    arrivalTime: "",
    basePrice: "",
    status: "scheduled",
  });

  useEffect(() => {
    if (flight && isEdit) {
      setForm({
        flightNumber: flight.flightNumber,
        airline: flight.airline,
        aircraftId: flight.aircraft?.id ?? "",
        originId: flight.origin?.id ?? "",
        destinationId: flight.destination?.id ?? "",
        departureTime: flight.departureTime.slice(0, 16),
        arrivalTime: flight.arrivalTime.slice(0, 16),
        basePrice: String(flight.basePrice),
        status: flight.status,
      });
    }
  }, [flight, isEdit]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      basePrice: Number(form.basePrice),
    };

    if (isEdit) {
      updateMutation.mutate(
        { id: id!, data: payload },
        {
          onSuccess: () => {
            toast.success("Flight updated");
            queryClient.invalidateQueries({ queryKey: getSearchFlightsQueryKey({}) });
            navigate("/admin/flights");
          },
          onError: (err: any) => toast.error(err?.response?.data?.error ?? "Failed"),
        }
      );
    } else {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            toast.success("Flight created and seats generated");
            queryClient.invalidateQueries({ queryKey: getSearchFlightsQueryKey({}) });
            navigate("/admin/flights");
          },
          onError: (err: any) => toast.error(err?.response?.data?.error ?? "Failed"),
        }
      );
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? "Edit Flight" : "Add Flight"}</h1>

      <form onSubmit={handleSubmit} className="bg-card border border-card-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Flight Number</Label>
            <Input
              placeholder="SB-101"
              value={form.flightNumber}
              onChange={(e) => setForm({ ...form, flightNumber: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Airline</Label>
            <Input
              placeholder="SkyBook Airlines"
              value={form.airline}
              onChange={(e) => setForm({ ...form, airline: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Aircraft</Label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.aircraftId}
            onChange={(e) => setForm({ ...form, aircraftId: e.target.value })}
            required
          >
            <option value="">Select aircraft...</option>
            {aircraft?.map((a) => (
              <option key={a.id} value={a.id}>{a.registration} — {a.model} ({a.totalSeats} seats)</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Origin Airport</Label>
            <select
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.originId}
              onChange={(e) => setForm({ ...form, originId: e.target.value })}
              required
            >
              <option value="">Select origin...</option>
              {airports?.map((a) => (
                <option key={a.id} value={a.id}>{a.iataCode} — {a.city}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Destination Airport</Label>
            <select
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.destinationId}
              onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
              required
            >
              <option value="">Select destination...</option>
              {airports?.map((a) => (
                <option key={a.id} value={a.id}>{a.iataCode} — {a.city}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Departure Time</Label>
            <Input
              type="datetime-local"
              value={form.departureTime}
              onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Arrival Time</Label>
            <Input
              type="datetime-local"
              value={form.arrivalTime}
              onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Base Price (Economy $)</Label>
            <Input
              type="number"
              min={1}
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              required
            />
          </div>
          {isEdit && (
            <div className="space-y-1.5">
              <Label>Status</Label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="scheduled">Scheduled</option>
                <option value="boarding">Boarding</option>
                <option value="departed">Departed</option>
                <option value="arrived">Arrived</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate("/admin/flights")}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {isEdit ? "Save Changes" : "Create Flight"}
          </Button>
        </div>
      </form>
    </div>
  );
}
