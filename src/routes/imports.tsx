import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import StatusBadge from "../components/uza/StatusBadge";
import { Field, Msg, Note, PageTitle } from "../components/uza/Form";
import { createInspection, fetchInspections, setInspectionStage } from "../lib/uza.functions";

export const Route = createFileRoute("/imports")({
  head: () => ({
    meta: [
      { title: "Used-EV Import Quality Passport | UZA Mobility" },
      {
        name: "description",
        content:
          "Four-stage used-EV import inspection: supplier pre-screening, origin inspection, battery assessment and arrival verification.",
      },
      { property: "og:title", content: "Used-EV Import Quality Passport | UZA Mobility" },
      {
        property: "og:description",
        content: "Stop end-of-life batteries at the border with a documented four-stage import inspection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ImportsPage,
});

const STAGES = [
  { key: "supplier", label: "1. Supplier pre-screening — documents and vehicle history before payment" },
  { key: "origin", label: "2. Independent origin inspection — physical exam and diagnostic report" },
  { key: "battery", label: "3. Battery assessment — BMS scan, SOH, cell balance, safety checks" },
  { key: "arrival", label: "4. Arrival inspection — received vehicle matches the approved report" },
];

function ImportsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({ vin: "", model: "", importer: "", chemistry: "NMC" });
  const [battery, setBattery] = useState({ soh: 80, imbalance: 30 });
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  const load = () => fetchInspections().then((d) => setRows(d.inspections || []));
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    const res: any = await createInspection({ data: form });
    if (res.error) return setMsg({ error: res.error });
    setMsg({ ok: "Inspection " + res.inspection.id + " opened for " + res.inspection.vin });
    setForm({ vin: "", model: "", importer: "", chemistry: "NMC" });
    load();
  }

  async function mark(id: string, stage: string, result: "pass" | "fail") {
    const payload: any = { id, stage, result };
    if (stage === "battery") {
      payload.soh = battery.soh;
      payload.imbalance = battery.imbalance;
    }
    await setInspectionStage({ data: payload });
    load();
  }

  return (
    <div>
      <PageTitle
        title="Used-EV import quality passport"
        intro="Every imported used EV is cleared through four documented stages before it reaches a buyer. A pack that fails the battery assessment is rejected at source rather than becoming hazardous waste in Rwanda."
      />

      <form className="card" onSubmit={submit} style={{ marginBottom: 24 }}>
        <Msg error={msg.error} ok={msg.ok} />
        <div className="grid-2">
          <Field label="VIN">
            <input value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} />
          </Field>
          <Field label="Make / model / year">
            <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          </Field>
          <Field label="Importer">
            <input
              value={form.importer}
              onChange={(e) => setForm({ ...form, importer: e.target.value })}
            />
          </Field>
          <Field label="Battery chemistry">
            <select
              value={form.chemistry}
              onChange={(e) => setForm({ ...form, chemistry: e.target.value })}
            >
              {["LFP", "NMC", "NCA", "Na-ion", "Unknown"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        </div>
        <button className="primary" type="submit">
          Open inspection
        </button>
      </form>

      <div className="card" style={{ marginBottom: 24 }}>
        <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Battery assessment readings</p>
        <div className="grid-2">
          <Field label="Measured state of health (%)">
            <input
              type="number"
              value={battery.soh}
              onChange={(e) => setBattery({ ...battery, soh: Number(e.target.value) })}
            />
          </Field>
          <Field label="Cell imbalance (mV)">
            <input
              type="number"
              value={battery.imbalance}
              onChange={(e) => setBattery({ ...battery, imbalance: Number(e.target.value) })}
            />
          </Field>
        </div>
        <Note>
          These readings are attached when you mark stage 3. The minimum acceptable state of health is
          not yet a national threshold — it must be agreed with RSB, REMA, RURA and MININFRA. UZA
          collects the evidence; it does not set the standard.
        </Note>
      </div>

      {rows.map((r) => (
        <div className="card" key={r.id} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <div>
              <strong>{r.id}</strong> · {r.vin} · {r.model || "model not stated"} · {r.chemistry}
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {r.importer || "importer not stated"}
                {typeof r.soh === "number" ? ` · SOH ${r.soh}% · imbalance ${r.imbalance} mV` : ""}
              </div>
            </div>
            <StatusBadge status={r.decision}>{r.decision}</StatusBadge>
          </div>
          <div style={{ marginTop: 12 }}>
            {STAGES.map((s) => (
              <div
                key={s.key}
                style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}
              >
                <StatusBadge status={r.stages[s.key]}>{r.stages[s.key]}</StatusBadge>
                <span style={{ fontSize: 13, flex: 1, minWidth: 240 }}>{s.label}</span>
                <button onClick={() => mark(r.id, s.key, "pass")}>Pass</button>
                <button onClick={() => mark(r.id, s.key, "fail")}>Fail</button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
