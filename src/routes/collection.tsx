import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import StatusBadge from "../components/uza/StatusBadge";
import { Field, Msg, Note, PageTitle } from "../components/uza/Form";
import { advanceCollection, fetchCollection, requestCollection } from "../lib/uza.functions";

export const Route = createFileRoute("/collection")({
  head: () => ({
    meta: [
      { title: "Battery Collection Network | UZA Mobility" },
      {
        name: "description",
        content:
          "Request a battery pickup, see approved collection points and quarantine capacity, and follow the chain of custody to final treatment.",
      },
      { property: "og:title", content: "Battery Collection Network | UZA Mobility" },
      {
        property: "og:description",
        content: "Approved collection points, pickup requests and chain-of-custody tracking for end-of-life batteries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CollectionPage,
});

function CollectionPage() {
  const [points, setPoints] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [form, setForm] = useState({
    batteryId: "",
    point: "",
    requestedBy: "",
    hazardClass: "standard" as "standard" | "damaged",
  });
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  const load = () =>
    fetchCollection().then((d) => {
      setPoints(d.points || []);
      setRequests(d.requests || []);
      const first = d.points?.[0];
      if (!form.point && first) setForm((f) => ({ ...f, point: first.id }));
    });
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    const res: any = await requestCollection({ data: form });
    if (res.error) return setMsg({ error: res.error });
    setMsg({ ok: "Pickup " + res.request.id + " requested — chain of custody opened." });
    setForm({ ...form, batteryId: "" });
    load();
  }

  return (
    <div>
      <PageTitle
        title="Collection network"
        intro="Registered collection points, pickup requests and chain-of-custody records. Damaged packs may only be routed to points with a fire-separated quarantine bay."
      />

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {points.map((p) => (
          <div className="card" key={p.id}>
            <p style={{ margin: 0, fontWeight: 600 }}>{p.name}</p>
            <p style={{ margin: "2px 0 8px", fontSize: 12, color: "var(--text-secondary)" }}>
              {p.district} · {p.id}
            </p>
            <div style={{ background: "var(--surface-1)", borderRadius: 8, height: 10 }}>
              <div
                style={{
                  width: Math.min(100, (p.heldUnits / p.capacityUnits) * 100) + "%",
                  height: "100%",
                  borderRadius: 8,
                  background: p.heldUnits / p.capacityUnits > 0.8 ? "var(--danger-fg)" : "var(--uza-green)",
                }}
              />
            </div>
            <p style={{ fontSize: 12, marginTop: 6 }}>
              {p.heldUnits} of {p.capacityUnits} units held ·{" "}
              {p.quarantineBay ? "quarantine bay available" : "no quarantine bay"}
            </p>
          </div>
        ))}
      </div>

      <form className="card" onSubmit={submit} style={{ marginBottom: 24 }}>
        <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Request a pickup</p>
        <Msg error={msg.error} ok={msg.ok} />
        <div className="grid-2">
          <Field label="Battery ID or VIN (must be in the registry)">
            <input
              value={form.batteryId}
              onChange={(e) => setForm({ ...form, batteryId: e.target.value })}
            />
          </Field>
          <Field label="Collection point">
            <select value={form.point} onChange={(e) => setForm({ ...form, point: e.target.value })}>
              {points.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Requested by">
            <input
              value={form.requestedBy}
              onChange={(e) => setForm({ ...form, requestedBy: e.target.value })}
            />
          </Field>
          <Field label="Condition">
            <select
              value={form.hazardClass}
              onChange={(e) => setForm({ ...form, hazardClass: e.target.value as any })}
            >
              <option value="standard">Standard — intact pack</option>
              <option value="damaged">Damaged / swollen / flooded / burnt</option>
            </select>
          </Field>
        </div>
        <button className="primary" type="submit">
          Request pickup
        </button>
        <Note>
          Damaged packs must never be stored with healthy packs. Transport follows documented
          hazardous-goods handling procedures.
        </Note>
      </form>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Pickup requests and chain of custody</p>
      {requests.length === 0 && <div className="card">No pickup requests yet.</div>}
      {requests.map((r) => (
        <div className="card" key={r.id} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <div>
              <strong>{r.id}</strong> · {r.batteryId} → {r.point} · {r.hazardClass}
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                requested by {r.requestedBy}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <StatusBadge status={r.status}>{r.status}</StatusBadge>
              {r.status !== "delivered" && (
                <button onClick={() => advanceCollection({ data: { id: r.id } }).then(() => load())}>
                  Advance
                </button>
              )}
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            {r.custody.map((c: any, i: number) => (
              <div key={i} style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {new Date(c.at).toLocaleString()} — {c.note}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
