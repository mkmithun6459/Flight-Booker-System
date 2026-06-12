import { useGetDashboardStats, useGetRevenueReport } from "@workspace/api-client-react";
import { Loader2, Users, Plane, TicketCheck, DollarSign } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6"];

function KpiCard({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub?: string }) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
      </div>
      <p className="text-3xl font-bold">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();
  const { data: revenue } = useGetRevenueReport({});

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard icon={TicketCheck} label="Total Bookings" value={String(stats?.totalBookings ?? 0)} />
        <KpiCard icon={DollarSign} label="Total Revenue" value={`$${(stats?.totalRevenue ?? 0).toLocaleString()}`} />
        <KpiCard icon={Plane} label="Total Flights" value={String(stats?.totalFlights ?? 0)} />
        <KpiCard icon={Users} label="Total Users" value={String(stats?.totalUsers ?? 0)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-card border border-card-border rounded-xl p-5 shadow-sm">
          <h2 className="font-semibold mb-4">Revenue Trend</h2>
          {revenue && revenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenue}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]} />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No revenue data yet</div>
          )}
        </div>

        {/* Booking status pie */}
        <div className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
          <h2 className="font-semibold mb-4">Bookings by Status</h2>
          {stats?.bookingsByStatus && stats.bookingsByStatus.some((s) => s.count > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats.bookingsByStatus.filter((s) => s.count > 0)}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ status }) => status}
                  labelLine={false}
                >
                  {stats.bookingsByStatus.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No bookings yet</div>
          )}
        </div>
      </div>

      {/* Upcoming flights */}
      {stats?.upcomingFlights && stats.upcomingFlights.length > 0 && (
        <div className="bg-card border border-card-border rounded-xl p-5 shadow-sm">
          <h2 className="font-semibold mb-4">Upcoming Flights</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Flight</th>
                  <th className="pb-2 font-medium">Route</th>
                  <th className="pb-2 font-medium">Departure</th>
                  <th className="pb-2 font-medium">Available</th>
                  <th className="pb-2 font-medium">Base Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.upcomingFlights.map((f) => (
                  <tr key={f.id} className="py-2">
                    <td className="py-2 font-medium">{f.flightNumber}</td>
                    <td className="py-2 text-muted-foreground">{f.origin?.iataCode} → {f.destination?.iataCode}</td>
                    <td className="py-2">{new Date(f.departureTime).toLocaleDateString()}</td>
                    <td className="py-2">{f.availableSeats}/{f.totalSeats}</td>
                    <td className="py-2 font-semibold text-primary">${f.basePrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
