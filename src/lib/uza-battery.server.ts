// Battery stewardship domain — registry, collection network, second-life,
// recycler portal, EPR, import inspections, recalls and circularity metrics.
// In-memory pilot store (same lifecycle caveat as uza-store.server.ts): swap for
// a real database before commercial transactions run through it. Function
// signatures are written so that swap does not touch page code.

export type BatteryStatus =
  | "in-service"
  | "repair"
  | "quarantine"
  | "collected"
  | "second-life"
  | "recycled";

export type Battery = {
  id: string;
  vin: string;
  chemistry: "LFP" | "NMC" | "NCA" | "Na-ion";
  nominalKwh: number;
  usableKwh: number;
  soh: number;
  imbalance: number;
  grade: string;
  custodian: string;
  district: string;
  status: BatteryStatus;
  importerId: string;
  productionYear: number;
  events: { at: number; note: string }[];
};

export type CollectionPoint = {
  id: string;
  name: string;
  district: string;
  capacityUnits: number;
  heldUnits: number;
  quarantineBay: boolean;
};

export type CollectionRequest = {
  id: string;
  batteryId: string;
  point: string;
  requestedBy: string;
  hazardClass: "standard" | "damaged";
  status: "requested" | "scheduled" | "collected" | "delivered";
  createdAt: number;
  custody: { at: number; note: string }[];
};

export type SecondLifeSystem = {
  id: string;
  name: string;
  application: string;
  sourceBatteries: string[];
  certifiedKwh: number;
  powerKw: number;
  remainingCycles: number;
  warrantyMonths: number;
  priceRwf: number;
  status: "available" | "reserved" | "installed";
};

export type Consignment = {
  id: string;
  recycler: string;
  batteryIds: string[];
  grossKg: number;
  status: "prepared" | "in-transit" | "received" | "processed";
  basel: "not-required" | "pending" | "authorised";
  recovery?: { copperKg: number; aluminiumKg: number; plasticsKg: number; blackMassKg: number };
  certificateId?: string;
};

export type EprDeclaration = {
  id: string;
  importer: string;
  period: string;
  unitsPlaced: number;
  kwhPlaced: number;
  feeRwf: number;
  unitsTakenBack: number;
  status: "draft" | "submitted" | "verified";
};

export type ImportInspection = {
  id: string;
  vin: string;
  model: string;
  importer: string;
  chemistry: string;
  stages: Record<string, "pending" | "pass" | "fail">;
  soh?: number;
  imbalance?: number;
  decision: "in-progress" | "cleared" | "rejected";
  createdAt: number;
};

export type Recall = {
  id: string;
  issuer: string;
  title: string;
  chemistry: string;
  affectedVins: string[];
  severity: "advisory" | "urgent";
  issuedAt: number;
  openActions: number;
};

export type OperatorApplication = {
  id: string;
  operator: string;
  stationName: string;
  district: string;
  connectors: string;
  tier: "listing" | "connected" | "managed";
  status: "submitted" | "under-review" | "approved";
  createdAt: number;
};

const EPR_FEE_PER_KWH = 1800; // RWF per kWh placed on market — pilot rate, not a gazetted tariff.

let batteries: Battery[] = [
  {
    id: "UZA-BAT-00114",
    vin: "LSGH52E38MP014772",
    chemistry: "LFP",
    nominalKwh: 42,
    usableKwh: 38.1,
    soh: 91,
    imbalance: 18,
    grade: "A",
    custodian: "Kigali Taxi Coop",
    district: "Gasabo",
    status: "in-service",
    importerId: "IMP-004",
    productionYear: 2022,
    events: [{ at: Date.now() - 86400000 * 210, note: "Import inspection cleared" }],
  },
  {
    id: "UZA-BAT-00215",
    vin: "JN1AZ0CP7CT018844",
    chemistry: "NMC",
    nominalKwh: 24,
    usableKwh: 13.9,
    soh: 58,
    imbalance: 74,
    grade: "C",
    custodian: "UZA diagnostics centre",
    district: "Kicukiro",
    status: "collected",
    importerId: "IMP-001",
    productionYear: 2015,
    events: [
      { at: Date.now() - 86400000 * 40, note: "SOH 58% — not fit for traction" },
      { at: Date.now() - 86400000 * 12, note: "Collected from Remera workshop" },
    ],
  },
  {
    id: "UZA-BAT-00301",
    vin: "WVWZZZAUZJW905123",
    chemistry: "NMC",
    nominalKwh: 36,
    usableKwh: 26.6,
    soh: 74,
    imbalance: 41,
    grade: "B",
    custodian: "Rwanda Green Fleet Ltd",
    district: "Nyarugenge",
    status: "repair",
    importerId: "IMP-002",
    productionYear: 2018,
    events: [{ at: Date.now() - 86400000 * 6, note: "Module 4 imbalance — repair bay" }],
  },
  {
    id: "UZA-BAT-00344",
    vin: "MOTO-SWAP-RW-0344",
    chemistry: "LFP",
    nominalKwh: 3.2,
    usableKwh: 3.0,
    soh: 94,
    imbalance: 11,
    grade: "A",
    custodian: "Nyamirambo swap hub",
    district: "Nyarugenge",
    status: "in-service",
    importerId: "IMP-003",
    productionYear: 2024,
    events: [],
  },
  {
    id: "UZA-BAT-00410",
    vin: "KMHC75LH7KU019233",
    chemistry: "NMC",
    nominalKwh: 28,
    usableKwh: 9.8,
    soh: 35,
    imbalance: 120,
    grade: "D",
    custodian: "UZA quarantine store",
    district: "Kicukiro",
    status: "quarantine",
    importerId: "IMP-001",
    productionYear: 2014,
    events: [{ at: Date.now() - 86400000 * 3, note: "Swollen module — quarantine bay 2" }],
  },
];

let collectionPoints: CollectionPoint[] = [
  { id: "CP-GAS-01", name: "Kacyiru service centre", district: "Gasabo", capacityUnits: 40, heldUnits: 12, quarantineBay: true },
  { id: "CP-KIC-01", name: "Remera workshop", district: "Kicukiro", capacityUnits: 25, heldUnits: 19, quarantineBay: false },
  { id: "CP-NYA-01", name: "Nyamirambo swap hub", district: "Nyarugenge", capacityUnits: 30, heldUnits: 4, quarantineBay: true },
  { id: "CP-MUS-01", name: "Musanze collection point", district: "Musanze", capacityUnits: 15, heldUnits: 2, quarantineBay: false },
];

let collectionRequests: CollectionRequest[] = [
  {
    id: "CR-00021",
    batteryId: "UZA-BAT-00410",
    point: "CP-KIC-01",
    requestedBy: "Remera workshop",
    hazardClass: "damaged",
    status: "collected",
    createdAt: Date.now() - 86400000 * 3,
    custody: [
      { at: Date.now() - 86400000 * 3, note: "Requested — swollen module reported" },
      { at: Date.now() - 86400000 * 2, note: "Collected in fire-rated container" },
    ],
  },
];

let secondLife: SecondLifeSystem[] = [
  {
    id: "SL-0007",
    name: "UZA Store 10 — clinic backup",
    application: "Health facility backup power",
    sourceBatteries: ["UZA-BAT-00215"],
    certifiedKwh: 10.4,
    powerKw: 5,
    remainingCycles: 1800,
    warrantyMonths: 24,
    priceRwf: 4200000,
    status: "available",
  },
  {
    id: "SL-0008",
    name: "UZA Store 25 — station buffer",
    application: "Charging-station peak buffer",
    sourceBatteries: ["UZA-BAT-00215"],
    certifiedKwh: 25,
    powerKw: 12,
    remainingCycles: 1500,
    warrantyMonths: 24,
    priceRwf: 9600000,
    status: "reserved",
  },
  {
    id: "SL-0009",
    name: "UZA Store 5 — solar home",
    application: "Solar home / SME storage",
    sourceBatteries: [],
    certifiedKwh: 5.2,
    powerKw: 3,
    remainingCycles: 2100,
    warrantyMonths: 18,
    priceRwf: 2350000,
    status: "available",
  },
];

let consignments: Consignment[] = [
  {
    id: "CN-0031",
    recycler: "Enviroserve Rwanda",
    batteryIds: ["UZA-BAT-00410"],
    grossKg: 186,
    status: "received",
    basel: "not-required",
    recovery: { copperKg: 21.4, aluminiumKg: 33.8, plasticsKg: 12.1, blackMassKg: 74.5 },
    certificateId: "REC-2026-0031",
  },
];

let eprDeclarations: EprDeclaration[] = [
  { id: "EPR-0011", importer: "IMP-001 — Kigali Auto Imports", period: "2026-Q2", unitsPlaced: 34, kwhPlaced: 812, feeRwf: 812 * EPR_FEE_PER_KWH, unitsTakenBack: 6, status: "verified" },
  { id: "EPR-0012", importer: "IMP-003 — Volt Moto Rwanda", period: "2026-Q2", unitsPlaced: 220, kwhPlaced: 704, feeRwf: 704 * EPR_FEE_PER_KWH, unitsTakenBack: 51, status: "submitted" },
];

let inspections: ImportInspection[] = [
  {
    id: "INS-0044",
    vin: "JN1AZ0CP7CT018844",
    model: "Nissan Leaf 2015",
    importer: "IMP-001 — Kigali Auto Imports",
    chemistry: "NMC",
    stages: { supplier: "pass", origin: "pass", battery: "fail", arrival: "pending" },
    soh: 58,
    imbalance: 74,
    decision: "rejected",
    createdAt: Date.now() - 86400000 * 20,
  },
];

let recalls: Recall[] = [
  {
    id: "RC-0003",
    issuer: "Manufacturer notice via UZA",
    title: "Contactor weld risk on 2018–2019 NMC packs",
    chemistry: "NMC",
    affectedVins: ["WVWZZZAUZJW905123"],
    severity: "urgent",
    issuedAt: Date.now() - 86400000 * 9,
    openActions: 1,
  },
];

let operatorApplications: OperatorApplication[] = [
  {
    id: "OP-0006",
    operator: "Kivu Power Stations Ltd",
    stationName: "Rubavu lakeside",
    district: "Rubavu",
    connectors: "2 × CCS2 60 kW",
    tier: "connected",
    status: "under-review",
    createdAt: Date.now() - 86400000 * 5,
  },
];

let seq = { cr: 22, sl: 10, cn: 32, epr: 13, ins: 45, op: 7, bat: 500 };
const pad = (n: number, w = 5) => String(n).padStart(w, "0");

/* ---------------- registry ---------------- */

export function listBatteries(query?: string) {
  if (!query) return batteries;
  const q = query.trim().toLowerCase();
  return batteries.filter((b) =>
    [b.id, b.vin, b.custodian, b.chemistry, b.district, b.status].some((f) =>
      String(f).toLowerCase().includes(q),
    ),
  );
}

export function getBattery(id: string) {
  return batteries.find((b) => b.id === id || b.vin === id) || null;
}

export function registerBattery(input: Omit<Battery, "id" | "events">) {
  const b: Battery = { ...input, id: "UZA-BAT-" + pad(seq.bat++), events: [{ at: Date.now(), note: "Registered in UZA battery registry" }] };
  batteries.push(b);
  return b;
}

export function setBatteryStatus(id: string, status: BatteryStatus, note: string) {
  const b = getBattery(id);
  if (!b) return { error: "battery not found" };
  b.status = status;
  b.events.push({ at: Date.now(), note });
  return { battery: b };
}

/* ---------------- collection network ---------------- */

export function listCollection() {
  return { points: collectionPoints, requests: collectionRequests };
}

export function requestCollection(input: {
  batteryId: string;
  point: string;
  requestedBy: string;
  hazardClass: "standard" | "damaged";
}) {
  const battery = getBattery(input.batteryId);
  if (!battery) return { error: "Unknown battery ID — register it first." };
  const point = collectionPoints.find((p) => p.id === input.point);
  if (!point) return { error: "Unknown collection point." };
  if (input.hazardClass === "damaged" && !point.quarantineBay)
    return { error: "That point has no fire-separated quarantine bay — choose a point that does." };
  if (point.heldUnits >= point.capacityUnits) return { error: "Collection point is at capacity." };

  const req: CollectionRequest = {
    id: "CR-" + pad(seq.cr++),
    batteryId: input.batteryId,
    point: input.point,
    requestedBy: input.requestedBy || "Unnamed holder",
    hazardClass: input.hazardClass,
    status: "requested",
    createdAt: Date.now(),
    custody: [{ at: Date.now(), note: "Pickup requested (" + input.hazardClass + ")" }],
  };
  collectionRequests.unshift(req);
  battery.events.push({ at: Date.now(), note: "Collection requested → " + point.name });
  return { request: req };
}

export function advanceCollection(id: string) {
  const r = collectionRequests.find((x) => x.id === id);
  if (!r) return { error: "request not found" };
  const order: CollectionRequest["status"][] = ["requested", "scheduled", "collected", "delivered"];
  const next = order[Math.min(order.indexOf(r.status) + 1, order.length - 1)] ?? r.status;
  if (next === r.status) return { request: r };
  r.status = next;
  r.custody.push({ at: Date.now(), note: "Chain of custody → " + next });
  if (next === "delivered") {
    const point = collectionPoints.find((p) => p.id === r.point);
    if (point) point.heldUnits += 1;
    setBatteryStatus(r.batteryId, "collected", "Delivered to " + r.point);
  }
  return { request: r };
}

/* ---------------- second life ---------------- */

export function listSecondLife() {
  return secondLife;
}

export function reserveSecondLife(id: string) {
  const s = secondLife.find((x) => x.id === id);
  if (!s) return { error: "system not found" };
  if (s.status !== "available") return { error: "system is " + s.status };
  s.status = "reserved";
  return { system: s };
}

export function buildSecondLife(input: { batteryId: string; application: string; powerKw: number }) {
  const b = getBattery(input.batteryId);
  if (!b) return { error: "Unknown battery ID." };
  if (!["C", "B"].includes(b.grade))
    return { error: "Only Grade B/C packs are eligible for second life. This pack is Grade " + b.grade + "." };
  const certifiedKwh = Math.round(b.nominalKwh * (b.soh / 100) * 10) / 10;
  const sys: SecondLifeSystem = {
    id: "SL-" + pad(seq.sl++, 4),
    name: "UZA Store " + Math.round(certifiedKwh) + " — " + input.application,
    application: input.application,
    sourceBatteries: [b.id],
    certifiedKwh,
    powerKw: input.powerKw,
    remainingCycles: Math.max(500, Math.round(b.soh * 30)),
    warrantyMonths: b.soh >= 60 ? 24 : 18,
    priceRwf: Math.round(certifiedKwh * 390000),
    status: "available",
  };
  secondLife.unshift(sys);
  setBatteryStatus(b.id, "second-life", "Reconfigured into " + sys.id);
  return { system: sys };
}

/* ---------------- recycler portal ---------------- */

export function listConsignments() {
  return consignments;
}

export function createConsignment(input: { recycler: string; batteryIds: string; grossKg: number; crossBorder: boolean }) {
  const ids = input.batteryIds.split(",").map((s) => s.trim()).filter(Boolean);
  if (!ids.length) return { error: "List at least one battery ID." };
  const missing = ids.filter((id) => !getBattery(id));
  if (missing.length) return { error: "Not in registry: " + missing.join(", ") };
  const c: Consignment = {
    id: "CN-" + pad(seq.cn++, 4),
    recycler: input.recycler,
    batteryIds: ids,
    grossKg: input.grossKg,
    status: "prepared",
    basel: input.crossBorder ? "pending" : "not-required",
  };
  consignments.unshift(c);
  ids.forEach((id) => setBatteryStatus(id, "collected", "Added to consignment " + c.id));
  return { consignment: c };
}

export function processConsignment(id: string) {
  const c = consignments.find((x) => x.id === id);
  if (!c) return { error: "consignment not found" };
  if (c.basel === "pending")
    return { error: "Cross-border movement needs REMA authorisation and prior informed consent before processing." };
  c.status = "processed";
  c.recovery = {
    copperKg: Math.round(c.grossKg * 0.115 * 10) / 10,
    aluminiumKg: Math.round(c.grossKg * 0.182 * 10) / 10,
    plasticsKg: Math.round(c.grossKg * 0.065 * 10) / 10,
    blackMassKg: Math.round(c.grossKg * 0.4 * 10) / 10,
  };
  c.certificateId = "REC-2026-" + c.id.replace("CN-", "");
  c.batteryIds.forEach((b) => setBatteryStatus(b, "recycled", "Recovered under certificate " + c.certificateId));
  return { consignment: c };
}

export function authoriseBasel(id: string) {
  const c = consignments.find((x) => x.id === id);
  if (!c) return { error: "consignment not found" };
  c.basel = "authorised";
  return { consignment: c };
}

/* ---------------- EPR ---------------- */

export function listEpr() {
  return { declarations: eprDeclarations, feePerKwh: EPR_FEE_PER_KWH };
}

export function declareEpr(input: { importer: string; period: string; unitsPlaced: number; kwhPlaced: number; unitsTakenBack: number }) {
  if (!input.importer.trim()) return { error: "Importer name is required." };
  const d: EprDeclaration = {
    id: "EPR-" + pad(seq.epr++, 4),
    importer: input.importer,
    period: input.period,
    unitsPlaced: input.unitsPlaced,
    kwhPlaced: input.kwhPlaced,
    feeRwf: Math.round(input.kwhPlaced * EPR_FEE_PER_KWH),
    unitsTakenBack: input.unitsTakenBack,
    status: "submitted",
  };
  eprDeclarations.unshift(d);
  return { declaration: d };
}

export function verifyEpr(id: string) {
  const d = eprDeclarations.find((x) => x.id === id);
  if (!d) return { error: "declaration not found" };
  d.status = "verified";
  return { declaration: d };
}

/* ---------------- import inspections ---------------- */

export const INSPECTION_STAGES = [
  { key: "supplier", label: "Supplier pre-screening (documents, history)" },
  { key: "origin", label: "Independent origin inspection" },
  { key: "battery", label: "Battery assessment (BMS scan, SOH, cell balance)" },
  { key: "arrival", label: "Arrival inspection — matches approved report" },
];

export function listInspections() {
  return inspections;
}

export function createInspection(input: { vin: string; model: string; importer: string; chemistry: string }) {
  if (!input.vin.trim()) return { error: "VIN is required." };
  const ins: ImportInspection = {
    id: "INS-" + pad(seq.ins++, 4),
    vin: input.vin.trim().toUpperCase(),
    model: input.model,
    importer: input.importer,
    chemistry: input.chemistry,
    stages: { supplier: "pending", origin: "pending", battery: "pending", arrival: "pending" },
    decision: "in-progress",
    createdAt: Date.now(),
  };
  inspections.unshift(ins);
  return { inspection: ins };
}

export function setStage(input: { id: string; stage: string; result: "pass" | "fail"; soh?: number; imbalance?: number }) {
  const ins = inspections.find((x) => x.id === input.id);
  if (!ins) return { error: "inspection not found" };
  ins.stages[input.stage] = input.result;
  if (input.stage === "battery") {
    if (typeof input.soh === "number") ins.soh = input.soh;
    if (typeof input.imbalance === "number") ins.imbalance = input.imbalance;
  }
  const values = Object.values(ins.stages);
  if (values.includes("fail")) ins.decision = "rejected";
  else if (values.every((v) => v === "pass")) ins.decision = "cleared";
  else ins.decision = "in-progress";
  return { inspection: ins };
}

/* ---------------- recalls ---------------- */

export function listRecalls() {
  return recalls;
}

export function issueRecall(input: { title: string; chemistry: string; vins: string; severity: "advisory" | "urgent"; issuer: string }) {
  if (!input.title.trim()) return { error: "Notice title is required." };
  const vins = input.vins.split(",").map((v) => v.trim().toUpperCase()).filter(Boolean);
  const r: Recall = {
    id: "RC-" + pad(recalls.length + 4, 4),
    issuer: input.issuer || "UZA safety desk",
    title: input.title,
    chemistry: input.chemistry,
    affectedVins: vins,
    severity: input.severity,
    issuedAt: Date.now(),
    openActions: vins.length,
  };
  recalls.unshift(r);
  vins.forEach((v) => {
    const b = getBattery(v);
    if (b) b.events.push({ at: Date.now(), note: "Safety notice " + r.id + ": " + r.title });
  });
  return { recall: r };
}

/* ---------------- operator onboarding ---------------- */

export function listOperatorApplications() {
  return operatorApplications;
}

export function applyOperator(input: { operator: string; stationName: string; district: string; connectors: string; tier: OperatorApplication["tier"] }) {
  if (!input.operator.trim() || !input.stationName.trim())
    return { error: "Operator and station name are required." };
  const a: OperatorApplication = {
    id: "OP-" + pad(seq.op++, 4),
    ...input,
    status: "submitted",
    createdAt: Date.now(),
  };
  operatorApplications.unshift(a);
  return { application: a };
}

/* ---------------- circularity metrics ---------------- */

export function circularity() {
  const totalKwh = batteries.reduce((s, b) => s + b.nominalKwh, 0);
  const recycled = consignments.filter((c) => c.status === "processed");
  const recoveredKg = recycled.reduce(
    (s, c) =>
      s +
      (c.recovery ? c.recovery.copperKg + c.recovery.aluminiumKg + c.recovery.plasticsKg + c.recovery.blackMassKg : 0),
    0,
  );
  const secondLifeKwh = secondLife.reduce((s, x) => s + x.certifiedKwh, 0);
  const collected = collectionRequests.length;
  const takeBackRate = eprDeclarations.length
    ? Math.round(
        (eprDeclarations.reduce((s, d) => s + d.unitsTakenBack, 0) /
          Math.max(1, eprDeclarations.reduce((s, d) => s + d.unitsPlaced, 0))) *
          100,
      )
    : 0;
  return {
    registeredBatteries: batteries.length,
    registeredKwh: Math.round(totalKwh * 10) / 10,
    quarantined: batteries.filter((b) => b.status === "quarantine").length,
    secondLifeKwh: Math.round(secondLifeKwh * 10) / 10,
    recoveredKg: Math.round(recoveredKg * 10) / 10,
    collectionRequests: collected,
    takeBackRate,
    // ~0.65 kg CO2e avoided per kWh of storage kept out of new manufacture (pilot factor).
    co2AvoidedKg: Math.round(secondLifeKwh * 650),
    openRecalls: recalls.reduce((s, r) => s + r.openActions, 0),
  };
}
