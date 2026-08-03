import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useEffect, useState } from "react";
import StatusBadge from "../components/uza/StatusBadge";
import { Field, Msg, Note, PageTitle } from "../components/uza/Form";
import { fetchRegistry, registerBattery } from "../lib/uza.functions";

export const Route = createFileRoute("/registry")({
  head: () => ({
    meta: [
      { title: "Battery Registry & Safety Notices | UZA Mobility" },
      {
        name: "description",
        content:
          "Search every battery in the UZA registry by ID, VIN, chemistry or custodian, and see open safety notices and recalls.",
      },
      { property: "og:title", content: "Battery Registry & Safety Notices | UZA Mobility" },
      {
        property: "og:description",
        content: "Every registered battery in Rwanda: chemistry, state of health, custodian and recall status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegistryPage,
});

const empty = {
  vin: "",
  chemistry: "LFP",
  nominalKwh: 40,
  usableKwh: 36,
  soh: 95,
  imbalance: 15,
  grade: "A",
  custodian: "",
  district: "Gasabo",
  status: "in-service",
  importerId: "IMP-004",
  productionYear: 2024,
};

function RegistryPage() {
  const [query, setQuery] = useState("");
  const [batteries, setBatteries] = useState<any[]>([]);
  const [recalls, setRecalls] = useState<any[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState({ ...empty });
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  function load(q = query) {
    fetchRegistry({ data: { query: q } }).then((d) => {
      setBatteries(d.batteries || []);
      setRecalls(d.recalls || []);
    });
  }
  useEffect(() => {
    load("");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    if (!form.vin.trim() || !form.custodian.trim()) {
      setMsg({ error: "VIN and custodian are required." });
      return;
    }
    const b: any = await registerBattery({ data: form });
    setMsg({ ok: "Registered " + b.id + " — passport opened." });
    setForm({ ...empty });
    load("");
  }

  return (
    <div>
      <PageTitle
        title="Battery registry"
        intro="One persistent record per battery: chemistry, capacity, state of health, custodian and every event from import to final treatment."
      />

      {recalls.length > 0 && (
        <div className="card" style={{ marginBottom: 20, borderColor: "var(--danger-fg)" }}>
          <p style={{ fontWeight: 600, margin: "0 0 8px" }}>Open safety notices and recalls</p>
          {recalls.map((r) => (
            <div key={r.id} style={{ fontSize: 13, marginBottom: 6 }}>
              <StatusBadge status={r.severity}>{r.severity}</StatusBadge>{" "}
              <strong>{r.id}</strong> — {r.title} ({r.chemistry}) · {r.affectedVins.length} affected VIN(s) ·
              issued by {r.issuer}
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            value={query}
            placeholder="Search battery ID, VIN, chemistry, custodian, district or status"
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="primary" onClick={() => load()}>
            Search
          </button>
          <button
            onClick={() => {
              setQuery("");
              load("");
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="card" style={{ overflowX: "auto", marginBottom: 24 }}>
        <table className="data">
          <thead>
            <tr>
              <th>Battery ID</th>
              <th>VIN</th>
              <th>Chemistry</th>
              <th>kWh</th>
              <th>SOH</th>
              <th>Grade</th>
              <th>Custodian</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {batteries.map((b) => (
              <Fragment key={b.id}>
                <tr>
                  <td>{b.id}</td>
                  <td>{b.vin}</td>
                  <td>{b.chemistry}</td>
                  <td>{b.nominalKwh}</td>
                  <td>{b.soh}%</td>
                  <td>{b.grade}</td>
                  <td>{b.custodian}</td>
                  <td>
                    <StatusBadge status={b.status}>{b.status}</StatusBadge>
                  </td>
                  <td>
                    <button onClick={() => setOpen(open === b.id ? null : b.id)}>
                      {open === b.id ? "Hide" : "History"}
                    </button>
                  </td>
                </tr>
                {open === b.id && (
                  <tr>
                    <td colSpan={9} style={{ background: "var(--surface-1)" }}>
                      {b.events.length === 0 ? (
                        <span style={{ fontSize: 12 }}>No events recorded yet.</span>
                      ) : (
                        b.events.map((e: any, i: number) => (
                          <div key={i} style={{ fontSize: 12 }}>
                            {new Date(e.at).toLocaleDateString()} — {e.note}
                          </div>
                        ))
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {batteries.length === 0 && (
              <tr>
                <td colSpan={9} style={{ fontSize: 13 }}>
                  No batteries match that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Register a battery</p>
      <form className="card" onSubmit={submit}>
        <Msg error={msg.error} ok={msg.ok} />
        <div className="grid-2">
          <Field label="VIN or pack serial">
            <input value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} />
          </Field>
          <Field label="Chemistry">
            <select
              value={form.chemistry}
              onChange={(e) => setForm({ ...form, chemistry: e.target.value })}
            >
              {["LFP", "NMC", "NCA", "Na-ion"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Custodian / owner">
            <input
              value={form.custodian}
              onChange={(e) => setForm({ ...form, custodian: e.target.value })}
            />
          </Field>
          <Field label="District">
            <select
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
            >
              {["Gasabo", "Kicukiro", "Nyarugenge", "Musanze", "Rubavu", "Huye", "Nyagatare"].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
          <Field label="Nominal capacity (kWh)">
            <input
              type="number"
              value={form.nominalKwh}
              onChange={(e) => setForm({ ...form, nominalKwh: Number(e.target.value) })}
            />
          </Field>
          <Field label="State of health (%)">
            <input
              type="number"
              value={form.soh}
              onChange={(e) => setForm({ ...form, soh: Number(e.target.value) })}
            />
          </Field>
          <Field label="Cell imbalance (mV)">
            <input
              type="number"
              value={form.imbalance}
              onChange={(e) => setForm({ ...form, imbalance: Number(e.target.value) })}
            />
          </Field>
          <Field label="Grade">
            <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>
              {["A", "B", "C", "D", "quarantine"].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </Field>
        </div>
        <button className="primary" type="submit">
          Register battery
        </button>
        <Note>
          Registry entries are the anchor for the passport, EPR take-back obligations and collection
          chain of custody. Grades follow the A/B/C/D + quarantine scale piloted by UZA, pending RSB
          endorsement.
        </Note>
      </form>
    </div>
  );
}
