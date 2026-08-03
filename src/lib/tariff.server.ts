// Time-of-use tariff engine.
//
// A tariff owns 48 half-hour segments per day, each assigned to one of four
// tiers (sharp / peak / standard / valley). Each tier has an energy rate and a
// service rate in RWF per kWh. Cost is ALWAYS computed here on the backend from
// the meter stream — never trusted from the charger.

import type { SupabaseClient } from "@supabase/supabase-js";

export type Tier = "sharp" | "peak" | "standard" | "valley";

export type TariffModel = {
  id: string;
  name: string;
  currency: string;
  lossRatioPct: number;
  /** index 0..47 -> tier */
  segments: Tier[];
  rates: Record<Tier, { energy: number; service: number }>;
};

export type TierLine = {
  tier: Tier;
  kwh: number;
  energyRwf: number;
  serviceRwf: number;
  totalRwf: number;
};

export type CostBreakdown = {
  billedKwh: number;
  meteredKwh: number;
  lines: TierLine[];
  energyRwf: number;
  serviceRwf: number;
  totalRwf: number;
  currency: string;
};

const DEFAULT_RATES: Record<Tier, { energy: number; service: number }> = {
  sharp: { energy: 290, service: 60 },
  peak: { energy: 250, service: 55 },
  standard: { energy: 210, service: 45 },
  valley: { energy: 150, service: 35 },
};

/** Which half-hour slot (0..47) a moment falls into, in Rwanda time (UTC+2). */
export function halfHourIndex(at: Date): number {
  const kigali = new Date(at.getTime() + 2 * 60 * 60 * 1000);
  return kigali.getUTCHours() * 2 + (kigali.getUTCMinutes() >= 30 ? 1 : 0);
}

export async function loadTariff(
  db: SupabaseClient<any, any, any>,
  tariffId: string | null | undefined,
): Promise<TariffModel | null> {
  if (!tariffId) return null;

  const [{ data: tariff }, { data: segs }, { data: rates }] = await Promise.all([
    db.from("tariffs").select("id,name,currency,loss_ratio_pct").eq("id", tariffId).maybeSingle(),
    db.from("tariff_segments").select("half_hour_index,tier").eq("tariff_id", tariffId),
    db.from("tariff_rates").select("tier,energy_rwf_per_kwh,service_rwf_per_kwh").eq("tariff_id", tariffId),
  ]);

  if (!tariff) return null;

  const segments: Tier[] = Array.from({ length: 48 }, () => "standard" as Tier);
  for (const s of segs ?? []) segments[s.half_hour_index as number] = s.tier as Tier;

  const rateMap = { ...DEFAULT_RATES };
  for (const r of rates ?? []) {
    rateMap[r.tier as Tier] = {
      energy: Number(r.energy_rwf_per_kwh),
      service: Number(r.service_rwf_per_kwh),
    };
  }

  return {
    id: tariff.id,
    name: tariff.name,
    currency: tariff.currency ?? "RWF",
    lossRatioPct: Number(tariff.loss_ratio_pct ?? 0),
    segments,
    rates: rateMap,
  };
}

/**
 * Split a session's energy across the tiers its minutes actually fell into.
 *
 * Energy is apportioned by time-in-slot. That is an approximation when power
 * varies a lot within a slot; once real OCPP MeterValues land we switch to
 * per-sample deltas, which is why `costFromSamples` exists below.
 */
export function computeCost(
  tariff: TariffModel | null,
  startedAt: Date,
  endedAt: Date,
  meteredKwh: number,
): CostBreakdown {
  const currency = tariff?.currency ?? "RWF";
  const rates = tariff?.rates ?? DEFAULT_RATES;
  const segments = tariff?.segments ?? Array.from({ length: 48 }, () => "standard" as Tier);
  const loss = tariff?.lossRatioPct ?? 0;

  const billedKwh = round3(meteredKwh * (1 + loss / 100));
  const totalMs = Math.max(endedAt.getTime() - startedAt.getTime(), 1);

  const minutesByTier: Record<Tier, number> = { sharp: 0, peak: 0, standard: 0, valley: 0 };

  // Walk the session minute by minute — cheap, exact, and easy to reason about.
  const totalMinutes = Math.max(Math.round(totalMs / 60000), 1);
  for (let m = 0; m < totalMinutes; m++) {
    const at = new Date(startedAt.getTime() + m * 60000);
    const tier = segments[halfHourIndex(at)] ?? "standard";
    minutesByTier[tier] += 1;
  }

  const lines: TierLine[] = [];
  let energyRwf = 0;
  let serviceRwf = 0;

  for (const tier of ["sharp", "peak", "standard", "valley"] as Tier[]) {
    const minutes = minutesByTier[tier];
    if (!minutes) continue;
    const kwh = round3((billedKwh * minutes) / totalMinutes);
    const rate = rates[tier];
    const e = round2(kwh * rate.energy);
    const s = round2(kwh * rate.service);
    energyRwf += e;
    serviceRwf += s;
    lines.push({ tier, kwh, energyRwf: e, serviceRwf: s, totalRwf: round2(e + s) });
  }

  return {
    billedKwh,
    meteredKwh: round3(meteredKwh),
    lines,
    energyRwf: round2(energyRwf),
    serviceRwf: round2(serviceRwf),
    totalRwf: round2(energyRwf + serviceRwf),
    currency,
  };
}

/**
 * Exact cost from the telemetry stream: each sample's energy delta is priced at
 * the tier active when that energy was delivered. This is the authoritative
 * path once a session has meter values.
 */
export function costFromSamples(
  tariff: TariffModel | null,
  samples: { ts: string; kwh: number | null }[],
  startKwh = 0,
): CostBreakdown {
  const rates = tariff?.rates ?? DEFAULT_RATES;
  const segments = tariff?.segments ?? Array.from({ length: 48 }, () => "standard" as Tier);
  const loss = tariff?.lossRatioPct ?? 0;

  const byTier: Record<Tier, number> = { sharp: 0, peak: 0, standard: 0, valley: 0 };
  let previous = startKwh;
  let metered = 0;

  for (const sample of samples) {
    const reading = Number(sample.kwh ?? previous);
    const delta = Math.max(reading - previous, 0);
    previous = reading;
    metered += delta;
    const tier = segments[halfHourIndex(new Date(sample.ts))] ?? "standard";
    byTier[tier] += delta;
  }

  const lines: TierLine[] = [];
  let energyRwf = 0;
  let serviceRwf = 0;

  for (const tier of ["sharp", "peak", "standard", "valley"] as Tier[]) {
    if (byTier[tier] <= 0) continue;
    const kwh = round3(byTier[tier] * (1 + loss / 100));
    const rate = rates[tier];
    const e = round2(kwh * rate.energy);
    const s = round2(kwh * rate.service);
    energyRwf += e;
    serviceRwf += s;
    lines.push({ tier, kwh, energyRwf: e, serviceRwf: s, totalRwf: round2(e + s) });
  }

  return {
    billedKwh: round3(metered * (1 + loss / 100)),
    meteredKwh: round3(metered),
    lines,
    energyRwf: round2(energyRwf),
    serviceRwf: round2(serviceRwf),
    totalRwf: round2(energyRwf + serviceRwf),
    currency: tariff?.currency ?? "RWF",
  };
}

/** Current price per kWh, for "what will this cost me right now" display. */
export function currentPrice(tariff: TariffModel | null, at = new Date()) {
  const segments = tariff?.segments ?? Array.from({ length: 48 }, () => "standard" as Tier);
  const tier = segments[halfHourIndex(at)] ?? "standard";
  const rate = (tariff?.rates ?? DEFAULT_RATES)[tier];
  return { tier, energy: rate.energy, service: rate.service, total: rate.energy + rate.service };
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const round3 = (n: number) => Math.round(n * 1000) / 1000;
