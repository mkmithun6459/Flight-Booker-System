import { useGetRevenueReport, useGetOccupancyReport, useGetPopularRoutes } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from "recharts";

export default function AdminReports() {
  const { data: revenue, isLoading: loadingRevenue } = useGetRevenueReport({});
  const { data: occupancy, isLoading: loadingOccupancy } = useGetOccupancyReport();
  const { data: routes, isLoading: loadingRoutes } = useGetPopularRoutes();

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Reports</h1>

      {/* Revenue */}
      <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Monthly Revenue</h2>
        {loadingRevenue ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : revenue && revenue.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={revenue}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="period" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6" }} name="Revenue ($)" />
              <Line type="monotone" dataKey="bookings" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e" }} name="Bookings" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-muted-foreground text-sm">No revenue data yet. Process some bookings first.</div>
        )}
      </div>

      {/* Occupancy */}
      <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Flight Occupancy</h2>
        {loadingOccupancy ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : occupancy && occupancy.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={occupancy.slice(0, 15)}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="flightNumber" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} unit="%" />
              <Tooltip formatter={(v: number) => [`${v}%`, "Occupancy"]} />
              <Bar dataKey="occupancyRate" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Occupancy %" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-muted-foreground text-sm">No flights found.</div>
        )}
      </div>

      {/* Popular Routes */}
      <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold mb-4">Popular Routes</h2>
        {loadingRoutes ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : routes && routes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Route</th>
                  <th className="pb-2 font-medium">Bookings</th>
                  <th className="pb-2 font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {routes.map((r, i) => (
                  <tr key={i} className="hover:bg-muted/30 transition-colors">
                    <td className="py-2.5 font-medium">{r.origin} → {r.destination}</td>
                    <td className="py-2.5">{r.bookings}</td>
                    <td className="py-2.5 font-semibold text-primary">${r.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground text-sm">No booking data yet.</div>
        )}
      </div>
    </div>
  );
}
