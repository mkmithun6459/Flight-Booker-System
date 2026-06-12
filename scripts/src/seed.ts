import { db, usersTable, airportsTable, aircraftTable, flightsTable, seatsTable } from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  // Admin user
  const adminHash = await bcrypt.hash("admin123", 12);
  const [admin] = await db
    .insert(usersTable)
    .values({
      email: "admin@skybook.com",
      passwordHash: adminHash,
      firstName: "Admin",
      lastName: "User",
      role: "admin",
    })
    .onConflictDoNothing()
    .returning();
  console.log("Admin:", admin?.email ?? "already exists");

  // Regular user
  const userHash = await bcrypt.hash("user123", 12);
  const [user] = await db
    .insert(usersTable)
    .values({
      email: "user@skybook.com",
      passwordHash: userHash,
      firstName: "Jane",
      lastName: "Doe",
    })
    .onConflictDoNothing()
    .returning();
  console.log("User:", user?.email ?? "already exists");

  // Airports
  const airports = [
    { iataCode: "JFK", name: "John F. Kennedy International Airport", city: "New York", country: "United States", timezone: "America/New_York" },
    { iataCode: "LAX", name: "Los Angeles International Airport", city: "Los Angeles", country: "United States", timezone: "America/Los_Angeles" },
    { iataCode: "ORD", name: "O'Hare International Airport", city: "Chicago", country: "United States", timezone: "America/Chicago" },
    { iataCode: "MIA", name: "Miami International Airport", city: "Miami", country: "United States", timezone: "America/New_York" },
    { iataCode: "SFO", name: "San Francisco International Airport", city: "San Francisco", country: "United States", timezone: "America/Los_Angeles" },
    { iataCode: "SEA", name: "Seattle-Tacoma International Airport", city: "Seattle", country: "United States", timezone: "America/Los_Angeles" },
    { iataCode: "BOS", name: "Logan International Airport", city: "Boston", country: "United States", timezone: "America/New_York" },
    { iataCode: "LAS", name: "Harry Reid International Airport", city: "Las Vegas", country: "United States", timezone: "America/Los_Angeles" },
    { iataCode: "DFW", name: "Dallas/Fort Worth International Airport", city: "Dallas", country: "United States", timezone: "America/Chicago" },
    { iataCode: "DEN", name: "Denver International Airport", city: "Denver", country: "United States", timezone: "America/Denver" },
    { iataCode: "ATL", name: "Hartsfield-Jackson Atlanta International Airport", city: "Atlanta", country: "United States", timezone: "America/New_York" },
    { iataCode: "LHR", name: "Heathrow Airport", city: "London", country: "United Kingdom", timezone: "Europe/London" },
  ];

  const insertedAirports: Record<string, string> = {};
  for (const a of airports) {
    const [ap] = await db
      .insert(airportsTable)
      .values(a)
      .onConflictDoNothing()
      .returning();
    if (ap) insertedAirports[a.iataCode] = ap.id;
    else {
      const [existing] = await db.select().from(airportsTable);
      // Get all airports and build the map
      const all = await db.select().from(airportsTable);
      for (const ex of all) {
        insertedAirports[ex.iataCode] = ex.id;
      }
    }
  }

  // Re-fetch all airports for the map
  const allAirports = await db.select().from(airportsTable);
  for (const a of allAirports) {
    insertedAirports[a.iataCode] = a.id;
  }

  console.log("Airports seeded:", Object.keys(insertedAirports).length);

  // Aircraft
  const aircraftData = [
    { registration: "N737SB", model: "Boeing 737-800", totalSeats: 162, manufacturer: "Boeing" },
    { registration: "N320SB", model: "Airbus A320", totalSeats: 150, manufacturer: "Airbus" },
    { registration: "N787SB", model: "Boeing 787-9 Dreamliner", totalSeats: 296, manufacturer: "Boeing" },
    { registration: "N350SB", model: "Airbus A350-900", totalSeats: 314, manufacturer: "Airbus" },
    { registration: "N321SB", model: "Airbus A321neo", totalSeats: 180, manufacturer: "Airbus" },
  ];

  const insertedAircraft: string[] = [];
  for (const a of aircraftData) {
    const [ac] = await db
      .insert(aircraftTable)
      .values(a)
      .onConflictDoNothing()
      .returning();
    if (ac) insertedAircraft.push(ac.id);
  }

  // Re-fetch all aircraft
  const allAircraft = await db.select().from(aircraftTable);
  const aircraftIds = allAircraft.map((a) => a.id);
  console.log("Aircraft seeded:", aircraftIds.length);

  if (aircraftIds.length === 0) {
    console.log("No aircraft available, skipping flights");
    process.exit(0);
  }

  // Check if flights already seeded
  const existingFlights = await db.select().from(flightsTable);
  if (existingFlights.length > 0) {
    console.log("Flights already seeded, skipping");
    process.exit(0);
  }

  // Generate flights for the next 30 days
  const flightRoutes = [
    { from: "JFK", to: "LAX", airline: "SkyBook Airlines", price: 189, durationH: 6 },
    { from: "LAX", to: "JFK", airline: "SkyBook Airlines", price: 199, durationH: 5 },
    { from: "ORD", to: "MIA", airline: "AirBlue", price: 149, durationH: 3 },
    { from: "MIA", to: "ORD", airline: "AirBlue", price: 159, durationH: 3 },
    { from: "SFO", to: "SEA", airline: "Pacific Wings", price: 99, durationH: 2 },
    { from: "SEA", to: "SFO", airline: "Pacific Wings", price: 109, durationH: 2 },
    { from: "BOS", to: "LAS", airline: "SkyBook Airlines", price: 219, durationH: 6 },
    { from: "DFW", to: "DEN", airline: "Horizon Air", price: 129, durationH: 2 },
    { from: "DEN", to: "DFW", airline: "Horizon Air", price: 139, durationH: 2 },
    { from: "ATL", to: "JFK", airline: "AirBlue", price: 159, durationH: 2 },
    { from: "JFK", to: "LHR", airline: "SkyBook International", price: 549, durationH: 7 },
  ];

  const departureTimes = [6, 8, 10, 12, 14, 16, 18, 20]; // hours

  let flightCount = 0;
  let flightIndex = 0;

  for (let dayOffset = 1; dayOffset <= 30; dayOffset++) {
    const date = new Date();
    date.setDate(date.getDate() + dayOffset);

    for (const route of flightRoutes) {
      const originId = insertedAirports[route.from];
      const destId = insertedAirports[route.to];
      if (!originId || !destId) continue;

      // 1-2 flights per route per day
      const numFlights = dayOffset % 3 === 0 ? 2 : 1;
      for (let fi = 0; fi < numFlights; fi++) {
        const depHour = departureTimes[(flightIndex + fi) % departureTimes.length];
        const dep = new Date(date);
        dep.setHours(depHour, 0, 0, 0);
        const arr = new Date(dep.getTime() + route.durationH * 3600000);
        const ac = allAircraft[flightCount % allAircraft.length];

        const flightNum = `SB-${String(1000 + flightCount).padStart(4, "0")}`;
        const [flight] = await db
          .insert(flightsTable)
          .values({
            flightNumber: flightNum,
            aircraftId: ac.id,
            originId,
            destinationId: destId,
            departureTime: dep,
            arrivalTime: arr,
            basePrice: String(route.price),
            airline: route.airline,
            status: "scheduled",
          })
          .onConflictDoNothing()
          .returning();

        if (flight) {
          // Generate seats
          const cols = ["A", "B", "C", "D", "E", "F"];
          const rows = Math.ceil(ac.totalSeats / 6);
          const seatValues = [];
          for (let r = 1; r <= rows; r++) {
            for (const col of cols) {
              if (seatValues.length >= ac.totalSeats) break;
              const seatClass = r <= 2 ? "first" : r <= 6 ? "business" : "economy";
              const price = seatClass === "first" ? route.price * 3 : seatClass === "business" ? route.price * 2 : route.price;
              seatValues.push({
                flightId: flight.id,
                seatNumber: `${r}${col}`,
                class: seatClass as "economy" | "business" | "first",
                price: String(price),
              });
            }
          }
          if (seatValues.length > 0) {
            await db.insert(seatsTable).values(seatValues).onConflictDoNothing();
          }
          flightCount++;
        }
      }
      flightIndex++;
    }
  }

  console.log(`Seeded ${flightCount} flights with seats`);
  console.log("\nSeed complete!");
  console.log("Admin login: admin@skybook.com / admin123");
  console.log("User login: user@skybook.com / user123");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
