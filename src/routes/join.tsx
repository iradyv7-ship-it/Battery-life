import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import StatusBadge from "../components/uza/StatusBadge";
import { Field, Msg, Note, PageTitle } from "../components/uza/Form";
import { applyOperator, fetchOperatorApplications } from "../lib/uza.functions";

export const Route = createFileRoute("/join")({
  head: () => ({
    meta: [
      { title: "List Your Charging Station | UZA Mobility" },
      {
        name: "description",
        content:
          "Independent charging operators can list a station free, connect live availability and payments, or hand over full network management to UZA.",
      },
      { property: "og:title", content: "List Your Charging Station | UZA Mobility" },
      {
        property: "og:description",
        content: "Three ways to join Rwanda's interoperable charging network: free listing, connected operator, managed partner.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JoinPage,
});

const TIERS = [
  {
    key: "listing",
    name: "Free listing",
    price: "No fee",
    includes: [
      "Location, charger type, opening hours and contact",
      "Discovery and navigation from the driver app",
      "Appear in the national coverage picture",
    ],
  },
  {
    key: "connected",
    name: "Connected operator",
    price: "Transaction fee per session",
    includes: [
      "Real-time availability and slot reservations",
      "MoMo, card and wallet payment collection with settlement",
      "Uptime, utilisation and revenue analytics",
      "Fault alerts and regulator-ready compliance reports",
    ],
  },
  {
    key: "managed",
    name: "Managed network partner",
    price: "Monthly software + management fee",
    includes: [
      "Everything in Connected operator",
      "Preventive maintenance and technician dispatch",
      "Customer service handled by UZA",
      "Fleet contracts: UZA taxis, corporate and financed EV customers",
      "Verified investor and lender reporting pack",
    ],
  },
];

function JoinPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({
    operator: "",
    stationName: "",
    district: "Gasabo",
    connectors: "",
    tier: "connected" as "listing" | "connected" | "managed",
  });
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  const load = () => fetchOperatorApplications().then((d) => setRows(d.applications || []));
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    const res: any = await applyOperator({ data: form });
    if (res.error) return setMsg({ error: res.error });
    setMsg({ ok: "Application " + res.application.id + " submitted — UZA will confirm within 5 working days." });
    setForm({ ...form, operator: "", stationName: "", connectors: "" });
    load();
  }

  return (
    <div>
      <PageTitle
        title="List your charging station"
        intro="The network is interoperable and joining is voluntary. Independent operators keep ownership of their stations and choose how deeply they integrate."
        actions={
          <Link to="/own-a-station" className="primary" style={{ fontSize: 12, padding: "8px 12px", borderRadius: 10 }}>
            Not licensed yet? Open the ownership guide
          </Link>
        }
      />

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {TIERS.map((t) => (
          <div
            className="card"
            key={t.key}
            style={{ borderColor: form.tier === t.key ? "var(--uza-green)" : undefined }}
          >
            <p style={{ fontWeight: 700, margin: 0 }}>{t.name}</p>
            <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "2px 0 10px" }}>{t.price}</p>
            <ul style={{ fontSize: 13, paddingLeft: 18, margin: "0 0 12px" }}>
              {t.includes.map((i) => (
                <li key={i} style={{ marginBottom: 4 }}>
                  {i}
                </li>
              ))}
            </ul>
            <button onClick={() => setForm({ ...form, tier: t.key as any })}>
              {form.tier === t.key ? "Selected" : "Choose this tier"}
            </button>
          </div>
        ))}
      </div>

      <form className="card" onSubmit={submit} style={{ marginBottom: 24 }}>
        <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Register a station</p>
        <Msg error={msg.error} ok={msg.ok} />
        <div className="grid-2">
          <Field label="Operator / company">
            <input
              value={form.operator}
              onChange={(e) => setForm({ ...form, operator: e.target.value })}
            />
          </Field>
          <Field label="Station name">
            <input
              value={form.stationName}
              onChange={(e) => setForm({ ...form, stationName: e.target.value })}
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
          <Field label="Charge points and connectors">
            <input
              value={form.connectors}
              placeholder="e.g. 2 × CCS2 60 kW, 1 × Type 2 22 kW"
              onChange={(e) => setForm({ ...form, connectors: e.target.value })}
            />
          </Field>
          <Field label="Participation tier">
            <select
              value={form.tier}
              onChange={(e) => setForm({ ...form, tier: e.target.value as any })}
            >
              <option value="listing">Free listing</option>
              <option value="connected">Connected operator</option>
              <option value="managed">Managed network partner</option>
            </select>
          </Field>
        </div>
        <button className="primary" type="submit">
          Submit application
        </button>
        <Note>
          Licensing of public charging stations and battery-swap hubs sits with RURA under Regulation
          No. 011/Energy/RURA/2026. Listing on UZA does not replace that licence.
        </Note>
      </form>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Applications</p>
      <div className="card" style={{ overflowX: "auto" }}>
        <table className="data">
          <thead>
            <tr>
              <th>ID</th>
              <th>Operator</th>
              <th>Station</th>
              <th>District</th>
              <th>Connectors</th>
              <th>Tier</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.operator}</td>
                <td>{a.stationName}</td>
                <td>{a.district}</td>
                <td>{a.connectors}</td>
                <td>{a.tier}</td>
                <td>
                  <StatusBadge status={a.status}>{a.status}</StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
