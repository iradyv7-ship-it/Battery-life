import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import StatusBadge from "../components/uza/StatusBadge";
import { Field, Msg, Note, PageTitle } from "../components/uza/Form";
import { declareEpr, fetchEpr, verifyEpr } from "../lib/uza.functions";

export const Route = createFileRoute("/epr")({
  head: () => ({
    meta: [
      { title: "Producer Responsibility Portal | UZA Mobility" },
      {
        name: "description",
        content:
          "Importers declare batteries placed on the Rwandan market, calculate stewardship contributions and record take-back performance.",
      },
      { property: "og:title", content: "Producer Responsibility Portal | UZA Mobility" },
      {
        property: "og:description",
        content: "Battery declarations, stewardship fees and take-back rates for EV-battery importers in Rwanda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EprPage,
});

function EprPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [feePerKwh, setFee] = useState(0);
  const [form, setForm] = useState({
    importer: "",
    period: "2026-Q3",
    unitsPlaced: 0,
    kwhPlaced: 0,
    unitsTakenBack: 0,
  });
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  const load = () =>
    fetchEpr().then((d) => {
      setRows(d.declarations || []);
      setFee(d.feePerKwh || 0);
    });
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    const res: any = await declareEpr({ data: form });
    if (res.error) return setMsg({ error: res.error });
    setMsg({
      ok:
        "Declaration " +
        res.declaration.id +
        " submitted — contribution " +
        res.declaration.feeRwf.toLocaleString() +
        " RWF.",
    });
    setForm({ ...form, importer: "", unitsPlaced: 0, kwhPlaced: 0, unitsTakenBack: 0 });
    load();
  }

  return (
    <div>
      <PageTitle
        title="Extended producer responsibility"
        intro="Importers register the batteries they place on the market, pay a stewardship contribution and remain accountable for take-back. UZA operates the digital infrastructure and pilots the process — it is not the regulator, and the rates below are pilot figures, not a gazetted tariff."
      />

      <form className="card" onSubmit={submit} style={{ marginBottom: 24 }}>
        <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Submit a declaration</p>
        <Msg error={msg.error} ok={msg.ok} />
        <div className="grid-2">
          <Field label="Importer / producer">
            <input
              value={form.importer}
              onChange={(e) => setForm({ ...form, importer: e.target.value })}
            />
          </Field>
          <Field label="Reporting period">
            <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}>
              {["2026-Q1", "2026-Q2", "2026-Q3", "2026-Q4"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
          <Field label="Battery units placed on market">
            <input
              type="number"
              value={form.unitsPlaced}
              onChange={(e) => setForm({ ...form, unitsPlaced: Number(e.target.value) })}
            />
          </Field>
          <Field label="Total kWh placed on market">
            <input
              type="number"
              value={form.kwhPlaced}
              onChange={(e) => setForm({ ...form, kwhPlaced: Number(e.target.value) })}
            />
          </Field>
          <Field label="Units taken back this period">
            <input
              type="number"
              value={form.unitsTakenBack}
              onChange={(e) => setForm({ ...form, unitsTakenBack: Number(e.target.value) })}
            />
          </Field>
        </div>
        <p style={{ fontSize: 13, margin: "0 0 10px" }}>
          Calculated contribution:{" "}
          <strong>{(form.kwhPlaced * feePerKwh).toLocaleString()} RWF</strong> ({feePerKwh.toLocaleString()}{" "}
          RWF per kWh)
        </p>
        <button className="primary" type="submit">
          Submit declaration
        </button>
        <Note>
          Duplicate-certificate and fraud controls, consumer deposit refunds and recycler verification
          are handled through the collection and recycler modules.
        </Note>
      </form>

      <div className="card" style={{ overflowX: "auto" }}>
        <table className="data">
          <thead>
            <tr>
              <th>ID</th>
              <th>Importer</th>
              <th>Period</th>
              <th>Units</th>
              <th>kWh</th>
              <th>Contribution (RWF)</th>
              <th>Taken back</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td>{d.id}</td>
                <td>{d.importer}</td>
                <td>{d.period}</td>
                <td>{d.unitsPlaced}</td>
                <td>{d.kwhPlaced}</td>
                <td>{d.feeRwf.toLocaleString()}</td>
                <td>
                  {d.unitsTakenBack} (
                  {d.unitsPlaced ? Math.round((d.unitsTakenBack / d.unitsPlaced) * 100) : 0}%)
                </td>
                <td>
                  <StatusBadge status={d.status}>{d.status}</StatusBadge>
                </td>
                <td>
                  {d.status !== "verified" && (
                    <button onClick={() => verifyEpr({ data: { id: d.id } }).then(() => load())}>
                      Verify
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
