import { eq } from "drizzle-orm";
import { db, flightsTable, airportsTable, aircraftTable, seatsTable } from "@workspace/db";

export async function buildFlightDetails(flightId: string) {
  const [flight] = await db.select().from(flightsTable).where(eq(flightsTable.id, flightId));
  if (!flight) return null;

  const [origin] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.originId));
  const [destination] = await db.select().from(airportsTable).where(eq(airportsTable.id, flight.destinationId));
  const [aircraft] = await db.select().from(aircraftTable).where(eq(aircraftTable.id, flight.aircraftId));
  const allSeats = await db.select().from(seatsTable).where(eq(seatsTable.flightId, flight.id));
  const availableSeats = allSeats.filter((s) => s.isAvailable).length;

  const dep = new Date(flight.departureTime);
  const arr = new Date(flight.arrivalTime);
  const durationMinutes = Math.round((arr.getTime() - dep.getTime()) / 60000);

  return {
    id: flight.id,
    flightNumber: flight.flightNumber,
    airline: flight.airline,
    status: flight.status,
    basePrice: Number(flight.basePrice),
    departureTime: flight.departureTime.toISOString(),
    arrivalTime: flight.arrivalTime.toISOString(),
    origin: origin ? { id: origin.id, iataCode: origin.iataCode, name: origin.name, city: origin.city, country: origin.country, timezone: origin.timezone } : null,
    destination: destination ? { id: destination.id, iataCode: destination.iataCode, name: destination.name, city: destination.city, country: destination.country, timezone: destination.timezone } : null,
    aircraft: aircraft ? { id: aircraft.id, registration: aircraft.registration, model: aircraft.model, totalSeats: aircraft.totalSeats, manufacturer: aircraft.manufacturer } : null,
    availableSeats,
    totalSeats: allSeats.length,
    durationMinutes,
  };
}
