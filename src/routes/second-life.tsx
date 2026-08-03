import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import StatusBadge from "../components/uza/StatusBadge";
import { Field, Msg, Note, PageTitle } from "../components/uza/Form";
import { buildSecondLife, fetchSecondLife, reserveSecondLife } from "../lib/uza.functions";

export const Route = createFileRoute("/second-life")({
  head: () => ({
    meta: [
      { title: "Second-Life Energy Storage | UZA Mobility" },
      {
        name: "description",
        content:
          "Certified stationary storage built from graded EV packs: usable capacity, power rating, remaining cycles, warranty and take-back obligation.",
      },
      { property: "og:title", content: "Second-Life Energy Storage | UZA Mobility" },
      {
        property: "og:description",
        content: "Engineered second-life storage systems for clinics, mini-grids, SMEs and charging stations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SecondLifePage,
});

const APPLICATIONS = [
  "Solar home / SME storage",
  "Charging-station peak buffer",
  "Health facility backup power",
  "Telecom site backup",
  "School or public building backup",
  "Mini-grid storage",
  "Cold-chain / productive use",
];

function SecondLifePage() {
  const [systems, setSystems] = useState<any[]>([]);
  const [form, setForm] = useState({ batteryId: "", application: APPLICATIONS[0]!, powerKw: 5 });
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  const load = () => fetchSecondLife().then((d) => setSystems(d.systems || []));
  useEffect(() => {
    load();
  }, []);

  async function build(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    const res: any = await buildSecondLife({ data: form });
    if (res.error) return setMsg({ error: res.error });
    setMsg({ ok: "Built " + res.system.id + " — " + res.system.certifiedKwh + " kWh certified." });
    setForm({ ...form, batteryId: "" });
    load();
  }

  async function reserve(id: string) {
    setMsg({});
    const res: any = await reserveSecondLife({ data: { id } });
    if (res.error) return setMsg({ error: res.error });
    setMsg({ ok: id + " reserved — an engineer will confirm siting and installation." });
    load();
  }

  return (
    <div>
      <PageTitle
        title="Second-life energy storage"
        intro="Grade B and C packs are reconfigured into engineered storage systems — never sold as cheap loose batteries. Every unit carries certified usable capacity, a power rating, a remaining-cycle estimate, monitoring, warranty and a final take-back obligation."
      />

      <Msg error={msg.error} ok={msg.ok} />

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {systems.map((s) => (
          <div className="card" key={s.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <strong>{s.name}</strong>
              <StatusBadge status={s.status}>{s.status}</StatusBadge>
            </div>
            <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "4px 0 10px" }}>
              {s.id} · {s.application}
            </p>
            <table className="data">
              <tbody>
                <tr>
                  <td>Certified usable capacity</td>
                  <td>{s.certifiedKwh} kWh</td>
                </tr>
                <tr>
                  <td>Power rating</td>
                  <td>{s.powerKw} kW</td>
                </tr>
                <tr>
                  <td>Remaining cycles (est.)</td>
                  <td>{s.remainingCycles.toLocaleString()}</td>
                </tr>
                <tr>
                  <td>Warranty</td>
                  <td>{s.warrantyMonths} months</td>
                </tr>
                <tr>
                  <td>Price</td>
                  <td>{s.priceRwf.toLocaleString()} RWF</td>
                </tr>
                <tr>
                  <td>Source packs</td>
                  <td>{s.sourceBatteries.join(", ") || "—"}</td>
                </tr>
              </tbody>
            </table>
            <button
              className="primary"
              style={{ marginTop: 10 }}
              disabled={s.status !== "available"}
              onClick={() => reserve(s.id)}
            >
              {s.status === "available" ? "Reserve system" : "Not available"}
            </button>
          </div>
        ))}
      </div>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Build a system from a graded pack</p>
      <form className="card" onSubmit={build}>
        <div className="grid-2">
          <Field label="Battery ID or VIN (Grade B or C)">
            <input
              value={form.batteryId}
              onChange={(e) => setForm({ ...form, batteryId: e.target.value })}
            />
          </Field>
          <Field label="Application">
            <select
              value={form.application}
              onChange={(e) => setForm({ ...form, application: e.target.value })}
            >
              {APPLICATIONS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="Power rating (kW)">
            <input
              type="number"
              value={form.powerKw}
              onChange={(e) => setForm({ ...form, powerKw: Number(e.target.value) })}
            />
          </Field>
        </div>
        <button className="primary" type="submit">
          Build second-life system
        </button>
        <Note>
          Modules are matched on chemistry, voltage, capacity, internal resistance, age and thermal
          behaviour. Grade A packs stay in vehicles; Grade D packs go straight to material recovery.
        </Note>
      </form>
    </div>
  );
}
