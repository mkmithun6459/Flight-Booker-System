import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { useSearchFlights } from "@workspace/api-client-react";
import FlightCard from "@/components/FlightCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Loader2, SlidersHorizontal } from "lucide-react";

export default function Search() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);

  const [filters, setFilters] = useState({
    origin: params.get("origin") ?? "",
    destination: params.get("destination") ?? "",
    date: params.get("date") ?? "",
    airline: "",
    maxPrice: 2000,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [query, setQuery] = useState(filters);

  const { data: flights, isLoading } = useSearchFlights({
    origin: query.origin || undefined,
    destination: query.destination || undefined,
    date: query.date || undefined,
    airline: query.airline || undefined,
    maxPrice: query.maxPrice < 2000 ? query.maxPrice : undefined,
  });

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setQuery({ ...filters });
  }

  const airlines = [...new Set((flights ?? []).map((f) => f.airline))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Search Results</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {flights ? `${flights.length} flights found` : "Searching..."}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter panel */}
        <div className={`lg:block ${showFilters ? "block" : "hidden"} space-y-5`}>
          <form onSubmit={handleSearch} className="bg-card border border-card-border rounded-xl p-4 space-y-4">
            <h2 className="font-semibold text-sm">Search & Filter</h2>
            <div className="space-y-1.5">
              <Label className="text-xs">From (IATA)</Label>
              <Input
                placeholder="JFK"
                value={filters.origin}
                onChange={(e) => setFilters({ ...filters, origin: e.target.value.toUpperCase() })}
                maxLength={3}
                className="uppercase"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">To (IATA)</Label>
              <Input
                placeholder="LAX"
                value={filters.destination}
                onChange={(e) => setFilters({ ...filters, destination: e.target.value.toUpperCase() })}
                maxLength={3}
                className="uppercase"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Date</Label>
              <Input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Max Price: ${filters.maxPrice}</Label>
              <Slider
                min={50}
                max={2000}
                step={50}
                value={[filters.maxPrice]}
                onValueChange={([v]) => setFilters({ ...filters, maxPrice: v })}
              />
            </div>
            {airlines.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs">Airline</Label>
                <select
                  value={filters.airline}
                  onChange={(e) => setFilters({ ...filters, airline: e.target.value })}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">All Airlines</option>
                  {airlines.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            )}
            <Button type="submit" size="sm" className="w-full">Apply Filters</Button>
          </form>
        </div>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : flights && flights.length > 0 ? (
            flights.map((flight) => <FlightCard key={flight.id} flight={flight} />)
          ) : (
            <div className="text-center py-20 bg-card border border-card-border rounded-xl">
              <p className="text-muted-foreground font-medium">No flights found</p>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting your search criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
