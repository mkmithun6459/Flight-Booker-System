import { useState } from "react";
import {
  useListAircraft,
  useCreateAircraft,
  useUpdateAircraft,
  useDeleteAircraft,
  getListAircraftQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminAircraft() {
  const { data: aircraft, isLoading } = useListAircraft();
  const createMutation = useCreateAircraft();
  const updateMutation = useUpdateAircraft();
  const deleteMutation = useDeleteAircraft();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ registration: "", model: "", totalSeats: "", manufacturer: "" });
  const [editForm, setEditForm] = useState({ registration: "", model: "", totalSeats: "", manufacturer: "" });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate(
      { data: { ...form, totalSeats: Number(form.totalSeats) } },
      {
        onSuccess: () => {
          toast.success("Aircraft added");
          queryClient.invalidateQueries({ queryKey: getListAircraftQueryKey() });
          setShowForm(false);
          setForm({ registration: "", model: "", totalSeats: "", manufacturer: "" });
        },
        onError: (err: any) => toast.error(err?.response?.data?.error ?? "Failed"),
      }
    );
  }

  function startEdit(a: any) {
    setEditingId(a.id);
    setEditForm({ registration: a.registration, model: a.model, totalSeats: String(a.totalSeats), manufacturer: a.manufacturer ?? "" });
  }

  function handleUpdate(id: string) {
    updateMutation.mutate(
      { id, data: { ...editForm, totalSeats: Number(editForm.totalSeats) } },
      {
        onSuccess: () => {
          toast.success("Aircraft updated");
          queryClient.invalidateQueries({ queryKey: getListAircraftQueryKey() });
          setEditingId(null);
        },
      }
    );
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this aircraft?")) return;
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Aircraft deleted");
          queryClient.invalidateQueries({ queryKey: getListAircraftQueryKey() });
        },
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Aircraft</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Aircraft
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
          <h2 className="font-semibold mb-4">New Aircraft</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Registration</Label>
              <Input placeholder="N12345" value={form.registration} onChange={(e) => setForm({ ...form, registration: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Model</Label>
              <Input placeholder="Boeing 737" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Total Seats</Label>
              <Input type="number" min={1} value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Manufacturer</Label>
              <Input placeholder="Boeing" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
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
                <th className="px-4 py-3 font-medium">Registration</th>
                <th className="px-4 py-3 font-medium">Model</th>
                <th className="px-4 py-3 font-medium">Manufacturer</th>
                <th className="px-4 py-3 font-medium">Seats</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {aircraft?.map((a) =>
                editingId === a.id ? (
                  <tr key={a.id} className="bg-muted/20">
                    <td className="px-4 py-2"><Input value={editForm.registration} onChange={(e) => setEditForm({ ...editForm, registration: e.target.value })} className="h-7 text-xs" /></td>
                    <td className="px-4 py-2"><Input value={editForm.model} onChange={(e) => setEditForm({ ...editForm, model: e.target.value })} className="h-7 text-xs" /></td>
                    <td className="px-4 py-2"><Input value={editForm.manufacturer} onChange={(e) => setEditForm({ ...editForm, manufacturer: e.target.value })} className="h-7 text-xs" /></td>
                    <td className="px-4 py-2"><Input type="number" value={editForm.totalSeats} onChange={(e) => setEditForm({ ...editForm, totalSeats: e.target.value })} className="h-7 text-xs w-20" /></td>
                    <td className="px-4 py-2">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleUpdate(a.id)}><Check className="w-3.5 h-3.5 text-green-600" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingId(null)}><X className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-medium">{a.registration}</td>
                    <td className="px-4 py-3">{a.model}</td>
                    <td className="px-4 py-3 text-muted-foreground">{a.manufacturer ?? "—"}</td>
                    <td className="px-4 py-3">{a.totalSeats}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(a)}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(a.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                )
              )}
              {(!aircraft || aircraft.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">No aircraft yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
