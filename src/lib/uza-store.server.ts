// In-memory data store — real, shared across all API routes in this process.
// Good enough for a pilot/demo: data persists for as long as the server instance
// stays warm, and resets on cold start or redeploy. Before real transactions run
// through this, swap this module for a real database (Postgres/Supabase/Turso) —
// the function signatures below are written so that swap doesn't touch any page code.

export type Station = { id: string; name: string; district: string; type: string; status: string; bays: string; tariff: number; lat: number; lng: number; uptime30: number; revenue: number; momo: string };

let stations: Station[] = [
  { id: "UZA-CS-GAS-021-C", name: "Kacyiru", district: "Gasabo", type: "Car DC fast", status: "maintenance", bays: "0 of 2 bays free", tariff: 350, lat: -1.9441, lng: 30.0908, uptime30: 88.4, revenue: 213500, momo: "pending" },
  { id: "UZA-CS-GAS-014-C", name: "Kimironko", district: "Gasabo", type: "Car DC fast", status: "available", bays: "2 of 3 bays free", tariff: 350, lat: -1.9439, lng: 30.1103, uptime30: 98.2, revenue: 434000, momo: "settled" },
  { id: "UZA-CS-KIC-011-C", name: "Remera", district: "Kicukiro", type: "Car AC/DC", status: "available", bays: "1 of 2 bays free", tariff: 300, lat: -1.9569, lng: 30.1044, uptime30: 97.6, revenue: 267000, momo: "settled" },
  { id: "UZA-CS-NYA-009-M", name: "Nyamirambo", district: "Nyarugenge", type: "Moto swap", status: "available", bays: "6 of 8 bays free", tariff: 250, lat: -1.9754, lng: 30.0446, uptime30: 99.0, revenue: 850000, momo: "settled" },
  { id: "UZA-CS-KIC-002-D", name: "Kicukiro centre", district: "Kicukiro", type: "Dual car + moto", status: "occupied", bays: "next free in ~18 min", tariff: 320, lat: -1.9878, lng: 30.1119, uptime30: 95.1, revenue: 313600, momo: "pending" },
];

let sites: any[] = [
  { id: "UZA-CS-RUB-003", name: "Rubavu — Lake Kivu corridor", status: "invest", cost: 18000000, projectedRevenue: 620000, sharePct: 30 },
  { id: "UZA-CS-MUS-005", name: "Musanze — Volcanoes route", status: "alloc", allocatedTo: "Investor #A112" },
  { id: "UZA-CS-HUY-002", name: "Huye — Southern corridor", status: "construct", expected: "September 2026" },
  { id: "UZA-CS-GAS-014-C", name: "Kimironko (operational)", status: "operational", investorSharePct: 30, monthlyPayout: 130000 },
  { id: "UZA-CS-NYG-001", name: "Nyagatare — Eastern corridor", status: "invest", cost: 15500000, projectedRevenue: 540000, sharePct: 30 },
];

let bookings: any[] = [];
let passports: any[] = [];
let bookingSeq = 1;
let passportSeq = 482;

const FIVE_MIN_MS = 5 * 60 * 1000;

export function getStations() {
  // expire stale holds on every read, so status is always current
  const now = Date.now();
  for (const b of bookings) {
    if (b.status === "held" && now - b.createdAt > FIVE_MIN_MS) {
      b.status = "expired";
      const st = stations.find((s) => s.id === b.stationId);
      if (st) st.status = "available";
    }
  }
  return stations;
}

export function getSites() {
  return sites;
}

export function createBooking(stationId: string) {
  const station = stations.find((s) => s.id === stationId);
  if (!station) return { error: "station not found" };
  if (station.status !== "available") return { error: "station not available" };
  const booking = {
    id: "BK-" + String(bookingSeq++).padStart(5, "0"),
    stationId,
    status: "held",
    createdAt: Date.now(),
    expiresAt: Date.now() + FIVE_MIN_MS,
  };
  bookings.push(booking);
  station.status = "occupied";
  station.bays = "held for booking " + booking.id;
  return { booking };
}

export function confirmBooking(bookingId: string) {
  const b = bookings.find((x) => x.id === bookingId);
  if (!b) return { error: "booking not found" };
  if (b.status !== "held") return { error: "booking is " + b.status };
  b.status = "confirmed";
  return { booking: b };
}

export function cancelBooking(bookingId: string) {
  const b = bookings.find((x) => x.id === bookingId);
  if (!b) return { error: "booking not found" };
  b.status = "cancelled";
  const st = stations.find((s) => s.id === b.stationId);
  if (st) st.status = "available";
  return { booking: b };
}

export function getBookings() {
  return bookings;
}

export function createPassport(record: any) {
  const id = "UZA-BP-" + String(passportSeq++).padStart(5, "0");
  const entry = { id, createdAt: Date.now(), ...record };
  passports.push(entry);
  return entry;
}

export function getPassports() {
  return passports;
}
