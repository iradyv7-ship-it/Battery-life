import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CheckCircle2, CircleAlert, FileText, Landmark } from "lucide-react";
import { Field, Note, PageTitle } from "../components/uza/Form";
import StatusBadge from "../components/uza/StatusBadge";
import {
  LICENSABLE,
  PROJECT_KINDS,
  indicativeBudget,
  obligationsFor,
  readiness,
  stepsFor,
  type ProjectAnswers,
  type ProjectKind,
} from "../lib/uza-licensing";

export const Route = createFileRoute("/own-a-station")({
  head: () => ({
    meta: [
      { title: "Own a Charging Station in Rwanda | UZA Mobility" },
      {
        name: "description",
        content:
          "Step-by-step RURA-compliant guide to owning an EV charging station or battery swapping station in Rwanda: licences, permits, documents, technical requirements and operating duties.",
      },
      { property: "og:title", content: "Own a Charging Station in Rwanda | UZA Mobility" },
      {
        property: "og:description",
        content:
          "Licensing pathway, required documents and Annex I–III technical checklist under RURA Regulation Nº 011/ENERGY/RURA/2026.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OwnStationPage,
});

const DISTRICTS = ["City of Kigali", "Gasabo", "Kicukiro", "Nyarugenge", "Musanze", "Rubavu", "Huye", "Nyagatare", "Rusizi"];

function OwnStationPage() {
  const [a, setA] = useState<ProjectAnswers>({
    kind: "public_station",
    site: "greenfield",
    commercial: true,
    district: "City of Kigali",
    chargePoints: 2,
    maxKw: 60,
    hasDcFast50: true,
    connectorFamilies: 2,
    atPetrolStation: false,
    swapBays: 5,
  });
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [doneSteps, setDoneSteps] = useState<Record<string, boolean>>({});

  const set = <K extends keyof ProjectAnswers>(k: K, v: ProjectAnswers[K]) => setA((p) => ({ ...p, [k]: v }));

  const steps = useMemo(() => stepsFor(a), [a]);
  const obligations = useMemo(() => obligationsFor(a), [a]);
  const r = useMemo(() => readiness(a, checked), [a, checked]);
  const budget = useMemo(() => indicativeBudget(a), [a]);

  const isSwap = a.kind === "charging_swap" || a.kind === "non_charging_swap";
  const licensable = LICENSABLE.includes(a.kind) && a.commercial;
  const stepsDone = steps.filter((s) => doneSteps[s.id]).length;

  const groups = r.evaluated.reduce<Record<string, typeof r.evaluated>>((acc, req) => {
    (acc[req.category] ||= []).push(req);
    return acc;
  }, {});

  return (
    <div>
      <PageTitle
        eyebrow="Regulated pathway"
        title="Own a charging station"
        intro="Answer a few questions about your project and this guide produces the exact licensing route, the documents each institution asks for, the Annex I–III technical requirements your site must meet, and the service standards you sign up to once you operate. Traced to RURA Regulation Nº 011/ENERGY/RURA/2026 and the national EV Charging Infrastructure Master Plan."
      />

      {/* ---------------- 1. Project profile ---------------- */}
      <section className="card" style={{ marginBottom: 18 }}>
        <p style={{ fontWeight: 700, margin: "0 0 4px" }}>1 · Describe your project</p>
        <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "0 0 14px" }}>
          The classification decides whether you need a licence, a registration, or nothing at all (Articles 4 and 5).
        </p>

        <div className="grid-2" style={{ marginBottom: 4 }}>
          {PROJECT_KINDS.map((k) => {
            const active = a.kind === k.key;
            return (
              <button
                type="button"
                key={k.key}
                onClick={() => set("kind", k.key as ProjectKind)}
                style={{
                  textAlign: "left",
                  padding: 12,
                  marginBottom: 10,
                  borderRadius: 12,
                  border: "1px solid " + (active ? "var(--uza-green)" : "var(--border)"),
                  background: active ? "var(--success-bg)" : "var(--surface-2)",
                }}
              >
                <span style={{ display: "block", fontWeight: 600, fontSize: 13 }}>{k.label}</span>
                <span style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
                  {k.blurb}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid-2">
          <Field label="District / city">
            <select value={a.district} onChange={(e) => set("district", e.target.value)}>
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
          <Field label="Site type">
            <select value={a.site} onChange={(e) => set("site", e.target.value as ProjectAnswers["site"])}>
              <option value="greenfield">New construction on the plot</option>
              <option value="existing_building">Installation in an existing building or parking</option>
            </select>
          </Field>
          <Field label="Will you charge the public a fee?">
            <select value={a.commercial ? "yes" : "no"} onChange={(e) => set("commercial", e.target.value === "yes")}>
              <option value="yes">Yes — paid public service</option>
              <option value="no">No — own vehicles only</option>
            </select>
          </Field>
          <Field label="Number of charge points / swap bays">
            <input
              type="number"
              min={1}
              value={a.chargePoints}
              onChange={(e) => set("chargePoints", Number(e.target.value))}
            />
          </Field>
          <Field label="Highest rated output per gun (kW)">
            <input type="number" min={3} value={a.maxKw} onChange={(e) => set("maxKw", Number(e.target.value))} />
          </Field>
          <Field label="Connector families supported">
            <select
              value={a.connectorFamilies}
              onChange={(e) => set("connectorFamilies", Number(e.target.value))}
            >
              <option value={1}>1 (e.g. Type 2 only)</option>
              <option value={2}>2 (e.g. Type 2 AC + CCS2 DC)</option>
              <option value={3}>3 or more</option>
            </select>
          </Field>
          <Field label="At least one DC gun of 50 kW or more?">
            <select value={a.hasDcFast50 ? "yes" : "no"} onChange={(e) => set("hasDcFast50", e.target.value === "yes")}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </Field>
          <Field label="Located at a petrol service station?">
            <select
              value={a.atPetrolStation ? "yes" : "no"}
              onChange={(e) => set("atPetrolStation", e.target.value === "yes")}
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </Field>
          {isSwap && (
            <Field label="Simultaneous motorcycle swap bays">
              <input type="number" min={1} value={a.swapBays} onChange={(e) => set("swapBays", Number(e.target.value))} />
            </Field>
          )}
        </div>
      </section>

      {/* ---------------- 2. Verdict ---------------- */}
      <section
        className="card"
        style={{ marginBottom: 18, borderLeft: "4px solid " + (licensable ? "var(--uza-green)" : "var(--uza-gold, #c9a227)") }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}>
          <Landmark size={18} />
          <p style={{ fontWeight: 700, margin: 0 }}>
            {licensable ? "Your project requires a RURA operating licence" : "No RURA licence required — registration only"}
          </p>
        </div>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>
          {licensable
            ? "One licence is issued per site, valid five years, with no application or licence fee today. You must hold the construction (or non-objection) permit and the occupation permit from " +
              (a.district === "City of Kigali" ? "the City of Kigali" : a.district + " District") +
              " before RURA will consider the application."
            : a.kind === "non_charging_swap"
              ? "Non-charging swapping stations register with RURA online before starting activities. No licence fee, but Annex III safety requirements still apply in full."
              : "Private-use and home-use charging is exempt from licensing, but you must obtain utility approval and register the installation before use. The moment you charge third parties a fee, the site becomes licensable."}
        </p>
      </section>

      {/* ---------------- 3. Roadmap ---------------- */}
      <section style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <p style={{ fontWeight: 700, margin: 0 }}>2 · Your permitting roadmap</p>
          <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>
            {stepsDone} of {steps.length} steps marked complete
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {steps.map((s, i) => {
            const done = !!doneSteps[s.id];
            return (
              <div key={s.id} className="card" style={{ borderColor: done ? "var(--uza-green)" : undefined }}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span
                    style={{
                      flexShrink: 0,
                      width: 26,
                      height: 26,
                      borderRadius: 999,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      background: done ? "var(--uza-green)" : "var(--surface-2)",
                      color: done ? "#fff" : "var(--text-secondary)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    {i + 1}
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                      <p style={{ fontWeight: 600, margin: 0 }}>{s.title}</p>
                      <StatusBadge status={done ? "compliant" : "pending"}>{s.authority}</StatusBadge>
                      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.article}</span>
                    </div>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "8px 0 0" }}>{s.detail}</p>
                    <ul style={{ fontSize: 13, paddingLeft: 18, margin: "10px 0 0" }}>
                      {s.documents.map((d) => (
                        <li key={d} style={{ marginBottom: 3, display: "flex", gap: 6, alignItems: "flex-start", listStyle: "none", marginLeft: -18 }}>
                          <FileText size={13} style={{ marginTop: 3, flexShrink: 0, color: "var(--text-muted)" }} />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      style={{ marginTop: 10, fontSize: 12 }}
                      onClick={() => setDoneSteps((p) => ({ ...p, [s.id]: !p[s.id] }))}
                    >
                      {done ? "Mark as not done" : "Mark step complete"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- 4. Technical readiness ---------------- */}
      <section style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <p style={{ fontWeight: 700, margin: 0 }}>3 · Site readiness checklist</p>
          <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>
            {r.done}/{r.total} met · {r.pct}% ready
          </p>
        </div>
        <div
          style={{
            height: 6,
            borderRadius: 999,
            background: "var(--surface-2)",
            overflow: "hidden",
            marginBottom: 12,
          }}
        >
          <div style={{ width: r.pct + "%", height: "100%", background: "var(--uza-green)" }} />
        </div>

        {Object.entries(groups).map(([category, items]) => (
          <div className="card" key={category} style={{ marginBottom: 10 }}>
            <p className="uza-eyebrow" style={{ margin: "0 0 8px" }}>{category}</p>
            {items.map((req) => (
              <label
                key={req.id}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  padding: "8px 0",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <input
                  type="checkbox"
                  checked={req.ok}
                  disabled={req.auto ? req.auto(a) !== null : false}
                  onChange={(e) => setChecked((p) => ({ ...p, [req.id]: e.target.checked }))}
                  style={{ marginTop: 3 }}
                />
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: 13 }}>{req.title}</strong>
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{req.annex}</span>
                    {req.autoFailed && (
                      <StatusBadge status="breach">
                        <CircleAlert size={11} style={{ verticalAlign: -1 }} /> Not met by your inputs
                      </StatusBadge>
                    )}
                  </span>
                  <span style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", marginTop: 3 }}>
                    {req.detail}
                  </span>
                </span>
              </label>
            ))}
          </div>
        ))}
        {r.pct === 100 && (
          <p style={{ fontSize: 13, color: "var(--success-fg)", display: "flex", gap: 6, alignItems: "center" }}>
            <CheckCircle2 size={15} /> Every minimum requirement is accounted for — your file is ready to submit.
          </p>
        )}
      </section>

      {/* ---------------- 5. Obligations ---------------- */}
      <section style={{ marginBottom: 18 }}>
        <p style={{ fontWeight: 700, margin: "0 0 10px" }}>4 · What you commit to once you operate</p>
        <div className="card" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Obligation</th>
                <th>Standard</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              {obligations.map((o) => (
                <tr key={o.metric + o.article}>
                  <td style={{ whiteSpace: "nowrap" }}>{o.metric}</td>
                  <td>{o.rule}</td>
                  <td style={{ whiteSpace: "nowrap", color: "var(--text-muted)" }}>{o.article}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Note>
            Non-compliance is sanctioned under Article 30 and the RURA general sanctions regulations; disputes follow
            Article 31. UZA's operator dashboard tracks uptime, repair time and settlement against these same thresholds.
          </Note>
        </div>
      </section>

      {/* ---------------- 6. Indicative budget ---------------- */}
      <section style={{ marginBottom: 8 }}>
        <p style={{ fontWeight: 700, margin: "0 0 10px" }}>5 · Indicative capital envelope</p>
        <div className="card">
          <div className="grid-2">
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>Equipment ({budget.unit.label})</p>
              <p style={{ fontWeight: 700, margin: "2px 0 12px" }}>${budget.hardware.toLocaleString()}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>Civils, paving and signage</p>
              <p style={{ fontWeight: 700, margin: "2px 0 12px" }}>${budget.civils.toLocaleString()}</p>
            </div>
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>Grid connection and protection</p>
              <p style={{ fontWeight: 700, margin: "2px 0 12px" }}>${budget.grid.toLocaleString()}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>Estimated total</p>
              <p style={{ fontWeight: 700, fontSize: 20, margin: "2px 0 0", color: "var(--uza-green)" }}>
                ${budget.total.toLocaleString()}
              </p>
            </div>
          </div>
          <Note>
            Planning-grade figures derived from the national EV Charging Infrastructure Master Plan (October 2024).
            Licence and application fees are currently nil under Article 18(1); the regulatory turnover contribution
            still applies once you operate. Confirm real pricing with your supplier and REG / EUCL quotation.
          </Note>
        </div>
      </section>
    </div>
  );
}
