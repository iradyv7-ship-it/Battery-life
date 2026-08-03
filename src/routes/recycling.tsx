import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import StatusBadge from "../components/uza/StatusBadge";
import { Field, Msg, Note, PageTitle } from "../components/uza/Form";
import {
  authoriseBasel,
  createConsignment,
  fetchConsignments,
  processConsignment,
} from "../lib/uza.functions";

export const Route = createFileRoute("/recycling")({
  head: () => ({
    meta: [
      { title: "Recycler Portal & Material Recovery | UZA Mobility" },
      {
        name: "description",
        content:
          "Prepare consignments to licensed recyclers, clear cross-border authorisation, and record recovered copper, aluminium, plastics and black mass.",
      },
      { property: "og:title", content: "Recycler Portal & Material Recovery | UZA Mobility" },
      {
        property: "og:description",
        content: "Consignments, Basel authorisation status and recovery certificates for end-of-life batteries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RecyclingPage,
});

function RecyclingPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({
    recycler: "Enviroserve Rwanda",
    batteryIds: "",
    grossKg: 150,
    crossBorder: false,
  });
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  const load = () => fetchConsignments().then((d) => setRows(d.consignments || []));
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    const res: any = await createConsignment({ data: form });
    if (res.error) return setMsg({ error: res.error });
    setMsg({ ok: "Consignment " + res.consignment.id + " prepared." });
    setForm({ ...form, batteryIds: "" });
    load();
  }

  async function act(fn: any, id: string) {
    setMsg({});
    const res: any = await fn({ data: { id } });
    if (res.error) return setMsg({ error: res.error });
    load();
  }

  const totals = rows.reduce(
    (acc, c) => {
      if (!c.recovery) return acc;
      acc.copper += c.recovery.copperKg;
      acc.aluminium += c.recovery.aluminiumKg;
      acc.plastics += c.recovery.plasticsKg;
      acc.blackMass += c.recovery.blackMassKg;
      return acc;
    },
    { copper: 0, aluminium: 0, plastics: 0, blackMass: 0 },
  );

  return (
    <div>
      <PageTitle
        title="Recycler portal and material recovery"
        intro="UZA collects, discharges, diagnoses and dismantles locally, then consigns cell material to qualified processing partners. Black-mass and hydrometallurgical steps stay with partners until regional feedstock justifies local capacity."
      />

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {[
          ["Copper recovered", totals.copper],
          ["Aluminium recovered", totals.aluminium],
          ["Plastics recovered", totals.plastics],
          ["Black mass consigned", totals.blackMass],
        ].map(([label, val]) => (
          <div className="card" key={label as string}>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 4px" }}>{label}</p>
            <p style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>
              {(val as number).toFixed(1)} kg
            </p>
          </div>
        ))}
      </div>

      <form className="card" onSubmit={submit} style={{ marginBottom: 24 }}>
        <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Prepare a consignment</p>
        <Msg error={msg.error} ok={msg.ok} />
        <div className="grid-2">
          <Field label="Processing partner">
            <input
              value={form.recycler}
              onChange={(e) => setForm({ ...form, recycler: e.target.value })}
            />
          </Field>
          <Field label="Battery IDs (comma separated)">
            <input
              value={form.batteryIds}
              placeholder="UZA-BAT-00410, UZA-BAT-00215"
              onChange={(e) => setForm({ ...form, batteryIds: e.target.value })}
            />
          </Field>
          <Field label="Gross weight (kg)">
            <input
              type="number"
              value={form.grossKg}
              onChange={(e) => setForm({ ...form, grossKg: Number(e.target.value) })}
            />
          </Field>
          <Field label="Movement">
            <select
              value={form.crossBorder ? "yes" : "no"}
              onChange={(e) => setForm({ ...form, crossBorder: e.target.value === "yes" })}
            >
              <option value="no">Domestic — Rwanda</option>
              <option value="yes">Cross-border export</option>
            </select>
          </Field>
        </div>
        <button className="primary" type="submit">
          Prepare consignment
        </button>
        <Note>
          Cross-border movement is blocked from processing until REMA authorisation and prior informed
          consent are recorded, per Basel and Bamako Convention controls.
        </Note>
      </form>

      {rows.map((c) => (
        <div className="card" key={c.id} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <div>
              <strong>{c.id}</strong> · {c.recycler} · {c.grossKg} kg · {c.batteryIds.length} pack(s)
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {c.batteryIds.join(", ")}
                {c.certificateId ? " · certificate " + c.certificateId : ""}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <StatusBadge status={c.basel === "authorised" ? "authorised" : c.basel === "pending" ? "pending" : "available"}>
                Basel: {c.basel}
              </StatusBadge>
              <StatusBadge status={c.status}>{c.status}</StatusBadge>
              {c.basel === "pending" && (
                <button onClick={() => act(authoriseBasel, c.id)}>Record REMA authorisation</button>
              )}
              {c.status !== "processed" && (
                <button className="primary" onClick={() => act(processConsignment, c.id)}>
                  Record recovery
                </button>
              )}
            </div>
          </div>
          {c.recovery && (
            <p style={{ fontSize: 13, marginTop: 8 }}>
              Recovered: {c.recovery.copperKg} kg copper · {c.recovery.aluminiumKg} kg aluminium ·{" "}
              {c.recovery.plasticsKg} kg plastics · {c.recovery.blackMassKg} kg black mass
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
