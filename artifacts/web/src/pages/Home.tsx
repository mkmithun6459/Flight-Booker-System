import { useState } from "react";
import { useLocation } from "wouter";
import { Plane, Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const popularRoutes = [
  { from: "JFK", to: "LAX", label: "New York → Los Angeles", price: 189 },
  { from: "ORD", to: "MIA", label: "Chicago → Miami", price: 149 },
  { from: "SFO", to: "SEA", label: "San Francisco → Seattle", price: 99 },
  { from: "BOS", to: "LAS", label: "Boston → Las Vegas", price: 219 },
  { from: "DFW", to: "DEN", label: "Dallas → Denver", price: 129 },
  { from: "ATL", to: "JFK", label: "Atlanta → New York", price: 159 },
];

export default function Home() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ origin: "", destination: "", date: "" });

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (form.origin) params.set("origin", form.origin.toUpperCase());
    if (form.destination) params.set("destination", form.destination.toUpperCase());
    if (form.date) params.set("date", form.date);
    navigate(`/search?${params.toString()}`);
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary via-blue-600 to-blue-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.04%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Plane className="w-4 h-4" />
              Book smarter. Fly better.
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold mb-6 tracking-tight">
              Your Journey<br />Starts Here
            </h1>
            <p className="text-xl text-blue-100 max-w-xl mx-auto">
              Search thousands of flights and book your perfect trip with confidence.
            </p>
          </div>

          {/* Search form */}
          <form
            onSubmit={handleSearch}
            className="bg-white/95 dark:bg-card backdrop-blur rounded-2xl p-6 shadow-2xl max-w-2xl mx-auto"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div className="space-y-1.5">
                <Label className="text-foreground text-xs font-semibold uppercase tracking-wide">From</Label>
                <Input
                  placeholder="JFK"
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                  className="uppercase placeholder:normal-case"
                  maxLength={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-foreground text-xs font-semibold uppercase tracking-wide">To</Label>
                <Input
                  placeholder="LAX"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  className="uppercase placeholder:normal-case"
                  maxLength={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-foreground text-xs font-semibold uppercase tracking-wide">Date</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>
            <Button type="submit" className="w-full gap-2" size="lg">
              <Search className="w-4 h-4" />
              Search Flights
            </Button>
          </form>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Popular Routes</h2>
          <p className="text-muted-foreground">Discover our most-booked destinations</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {popularRoutes.map((route) => (
            <button
              key={`${route.from}-${route.to}`}
              onClick={() => navigate(`/search?origin=${route.from}&destination=${route.to}`)}
              className="group text-left bg-card border border-card-border rounded-xl p-5 hover:border-primary hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">{route.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-3xl font-bold text-primary">${route.price}</span>
                  <span className="text-sm text-muted-foreground ml-1">/ person</span>
                </div>
                <div className="text-sm font-medium text-primary group-hover:underline">
                  Search &rarr;
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/50 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            {[
              { title: "Best Price Guarantee", desc: "Find the lowest fares with real-time pricing" },
              { title: "Instant Booking", desc: "Secure your seat in seconds with e-tickets" },
              { title: "24/7 Support", desc: "Our team is always here to help you fly" },
            ].map((f) => (
              <div key={f.title} className="space-y-2">
                <h3 className="font-semibold text-lg">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
