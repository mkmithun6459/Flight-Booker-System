import { useState } from "react";
import { useListAirports, useCreateAirport, getListAirportsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminAirports() {
  const { data: airports, isLoading } = useListAirports({});
  const createMutation = useCreateAirport();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ iataCode: "", name: "", city: "", country: "", timezone: "" });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate(
      { data: form },
      {
        onSuccess: () => {
          toast.success("Airport added");
          queryClient.invalidateQueries({ queryKey: getListAirportsQueryKey({}) });
          setShowForm(false);
          setForm({ iataCode: "", name: "", city: "", country: "", timezone: "" });
        },
        onError: (err: any) => toast.error(err?.response?.data?.error ?? "Failed"),
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Airports</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Airport
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
          <h2 className="font-semibold mb-4">New Airport</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
            <div className="space-y-1.5">
              <Label className="text-xs">IATA Code</Label>
              <Input placeholder="JFK" value={form.iataCode} onChange={(e) => setForm({ ...form, iataCode: e.target.value.toUpperCase() })} maxLength={3} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Name</Label>
              <Input placeholder="John F Kennedy Intl" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">City</Label>
              <Input placeholder="New York" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Country</Label>
              <Input placeholder="United States" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Timezone</Label>
              <Input placeholder="America/New_York" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
              Save
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">IATA</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">City</th>
                <th className="px-4 py-3 font-medium">Country</th>
                <th className="px-4 py-3 font-medium">Timezone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {airports?.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-primary">{a.iataCode}</td>
                  <td className="px-4 py-3 font-medium">{a.name}</td>
                  <td className="px-4 py-3">{a.city}</td>
                  <td className="px-4 py-3 text-muted-foreground">{a.country}</td>
                  <td className="px-4 py-3 text-muted-foreground">{a.timezone ?? "—"}</td>
                </tr>
              ))}
              {(!airports || airports.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">No airports yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
