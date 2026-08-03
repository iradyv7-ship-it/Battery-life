import { createServerFn } from "@tanstack/react-start";

export const fetchStations = createServerFn({ method: "GET" }).handler(async () => {
  const { getStations } = await import("./uza-store.server");
  return { stations: getStations() };
});

export const fetchSites = createServerFn({ method: "GET" }).handler(async () => {
  const { getSites } = await import("./uza-store.server");
  return { sites: getSites() };
});

export const bookSlot = createServerFn({ method: "POST" })
  .inputValidator((data: { stationId: string }) => data)
  .handler(async ({ data }) => {
    const { createBooking } = await import("./uza-store.server");
    return createBooking(data.stationId);
  });

export const confirmSlot = createServerFn({ method: "POST" })
  .inputValidator((data: { bookingId: string }) => data)
  .handler(async ({ data }) => {
    const { confirmBooking } = await import("./uza-store.server");
    return confirmBooking(data.bookingId);
  });

export const cancelSlot = createServerFn({ method: "POST" })
  .inputValidator((data: { bookingId: string }) => data)
  .handler(async ({ data }) => {
    const { cancelBooking } = await import("./uza-store.server");
    return cancelBooking(data.bookingId);
  });

export const gradePassport = createServerFn({ method: "POST" })
  .inputValidator((data: Record<string, any>) => data)
  .handler(async ({ data }) => {
    const { createPassport } = await import("./uza-store.server");
    const { gradeBattery } = await import("./uza-grading");
    const grade = gradeBattery(data as any);
    return { record: createPassport({ ...data, grade }) };
  });

export const askStations = createServerFn({ method: "POST" })
  .inputValidator((data: { question: string }) => data)
  .handler(async ({ data }) => {
    const { answerQuestion } = await import("./uza-ask.server");
    return answerQuestion(data.question);
  });

/* ---------------- battery stewardship ---------------- */

const bat = () => import("./uza-battery.server");

export const fetchRegistry = createServerFn({ method: "POST" })
  .inputValidator((data: { query?: string }) => data)
  .handler(async ({ data }) => {
    const m = await bat();
    return { batteries: m.listBatteries(data.query), recalls: m.listRecalls() };
  });

export const registerBattery = createServerFn({ method: "POST" })
  .inputValidator((data: Record<string, any>) => data)
  .handler(async ({ data }) => (await bat()).registerBattery(data as any));

export const fetchCollection = createServerFn({ method: "GET" }).handler(async () =>
  (await bat()).listCollection(),
);

export const requestCollection = createServerFn({ method: "POST" })
  .inputValidator((data: { batteryId: string; point: string; requestedBy: string; hazardClass: "standard" | "damaged" }) => data)
  .handler(async ({ data }) => (await bat()).requestCollection(data));

export const advanceCollection = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => (await bat()).advanceCollection(data.id));

export const fetchSecondLife = createServerFn({ method: "GET" }).handler(async () => ({
  systems: (await bat()).listSecondLife(),
}));

export const reserveSecondLife = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => (await bat()).reserveSecondLife(data.id));

export const buildSecondLife = createServerFn({ method: "POST" })
  .inputValidator((data: { batteryId: string; application: string; powerKw: number }) => data)
  .handler(async ({ data }) => (await bat()).buildSecondLife(data));

export const fetchConsignments = createServerFn({ method: "GET" }).handler(async () => ({
  consignments: (await bat()).listConsignments(),
}));

export const createConsignment = createServerFn({ method: "POST" })
  .inputValidator((data: { recycler: string; batteryIds: string; grossKg: number; crossBorder: boolean }) => data)
  .handler(async ({ data }) => (await bat()).createConsignment(data));

export const processConsignment = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => (await bat()).processConsignment(data.id));

export const authoriseBasel = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => (await bat()).authoriseBasel(data.id));

export const fetchEpr = createServerFn({ method: "GET" }).handler(async () => (await bat()).listEpr());

export const declareEpr = createServerFn({ method: "POST" })
  .inputValidator((data: { importer: string; period: string; unitsPlaced: number; kwhPlaced: number; unitsTakenBack: number }) => data)
  .handler(async ({ data }) => (await bat()).declareEpr(data));

export const verifyEpr = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => (await bat()).verifyEpr(data.id));

export const fetchInspections = createServerFn({ method: "GET" }).handler(async () => ({
  inspections: (await bat()).listInspections(),
}));

export const createInspection = createServerFn({ method: "POST" })
  .inputValidator((data: { vin: string; model: string; importer: string; chemistry: string }) => data)
  .handler(async ({ data }) => (await bat()).createInspection(data));

export const setInspectionStage = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; stage: string; result: "pass" | "fail"; soh?: number; imbalance?: number }) => data)
  .handler(async ({ data }) => (await bat()).setStage(data));

export const issueRecall = createServerFn({ method: "POST" })
  .inputValidator((data: { title: string; chemistry: string; vins: string; severity: "advisory" | "urgent"; issuer: string }) => data)
  .handler(async ({ data }) => (await bat()).issueRecall(data));

export const fetchOperatorApplications = createServerFn({ method: "GET" }).handler(async () => ({
  applications: (await bat()).listOperatorApplications(),
}));

export const applyOperator = createServerFn({ method: "POST" })
  .inputValidator((data: { operator: string; stationName: string; district: string; connectors: string; tier: "listing" | "connected" | "managed" }) => data)
  .handler(async ({ data }) => (await bat()).applyOperator(data));

export const fetchCircularity = createServerFn({ method: "GET" }).handler(async () => ({
  metrics: (await bat()).circularity(),
}));
