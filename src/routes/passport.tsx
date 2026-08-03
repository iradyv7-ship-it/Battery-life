import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useLang } from "../components/uza/LanguageProvider";
import { t } from "../lib/uza-i18n";
import StatusBadge from "../components/uza/StatusBadge";
import { gradePassport } from "../lib/uza.functions";

export const Route = createFileRoute("/passport")({
  head: () => ({
    meta: [
      { title: "Battery & Used-EV Import Passport | UZA Mobility" },
      {
        name: "description",
        content:
          "Grade used-EV batteries on state of health, cell imbalance and flagged history to get a resale, repair, second-life or recycling path.",
      },
      { property: "og:title", content: "Battery & Used-EV Import Passport | UZA Mobility" },
      {
        property: "og:description",
        content: "Grade A/B/C/D battery passports for used-EV imports into Rwanda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PassportPage,
});

function PassportPage() {
  const { lang } = useLang();
  const [vin, setVin] = useState("RWTZC1EX0S0004821");
  const [model, setModel] = useState("Nissan Leaf (used import)");
  const [chemistry, setChemistry] = useState("NMC");
  const [soh, setSoh] = useState<string | number>(78);
  const [imbalance, setImbalance] = useState<string | number>(18);
  const [cycles, setCycles] = useState<string | number>(410);
  const [accident, setAccident] = useState(false);
  const [flood, setFlood] = useState(false);
  const [fire, setFire] = useState(false);
  const [recall, setRecall] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  async function runGrade() {
    setSaving(true);
    try {
      const data = await gradePassport({
        data: {
          vin,
          model,
          chemistry,
          soh: Number(soh),
          imbalance: Number(imbalance),
          cycles: Number(cycles),
          accident,
          flood,
          fire,
          recall,
        },
      });
      setResult(data.record);
    } finally {
      setSaving(false);
    }
  }

  const toneKey: Record<string, string> = {
    success: "compliant",
    accent: "alloc",
    warning: "pending",
    danger: "breach",
  };
  const labelStyle = { fontSize: 13, color: "var(--text-secondary)" };
  const checkStyle = { display: "flex", gap: 8, fontSize: 14, marginBottom: 4 } as const;

  return (
    <div>
      <h2>{t(lang, "passportTitle")}</h2>
      <div className="gold-rule" />
      <div className="grid-2">
        <div className="card">
          <label style={labelStyle}>{t(lang, "vin")}</label>
          <input value={vin} onChange={(e) => setVin(e.target.value)} style={{ marginBottom: 10 }} />
          <label style={labelStyle}>{t(lang, "model")}</label>
          <input
            value={model}
            onChange={(e) => setModel(e.target.value)}
            style={{ marginBottom: 10 }}
          />
          <label style={labelStyle}>{t(lang, "chemistry")}</label>
          <select
            value={chemistry}
            onChange={(e) => setChemistry(e.target.value)}
            style={{ marginBottom: 10 }}
          >
            <option>LFP</option>
            <option>NMC</option>
            <option>NCA</option>
          </select>
          <label style={labelStyle}>
            {t(lang, "soh")}: {soh}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={soh}
            onChange={(e) => setSoh(e.target.value)}
            style={{ marginBottom: 10 }}
          />
          <label style={labelStyle}>{t(lang, "imbalance")}</label>
          <input
            type="number"
            value={imbalance}
            onChange={(e) => setImbalance(e.target.value)}
            style={{ marginBottom: 10 }}
          />
          <label style={labelStyle}>{t(lang, "cycles")}</label>
          <input
            type="number"
            value={cycles}
            onChange={(e) => setCycles(e.target.value)}
            style={{ marginBottom: 12 }}
          />

          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 6px" }}>
            {t(lang, "flagsTitle")}
          </p>
          <label style={checkStyle}>
            <input
              type="checkbox"
              checked={accident}
              onChange={(e) => setAccident(e.target.checked)}
              style={{ width: "auto" }}
            />{" "}
            {t(lang, "accident")}
          </label>
          <label style={checkStyle}>
            <input
              type="checkbox"
              checked={flood}
              onChange={(e) => setFlood(e.target.checked)}
              style={{ width: "auto" }}
            />{" "}
            {t(lang, "flood")}
          </label>
          <label style={checkStyle}>
            <input
              type="checkbox"
              checked={fire}
              onChange={(e) => setFire(e.target.checked)}
              style={{ width: "auto" }}
            />{" "}
            {t(lang, "fire")}
          </label>
          <label style={{ ...checkStyle, marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={recall}
              onChange={(e) => setRecall(e.target.checked)}
              style={{ width: "auto" }}
            />{" "}
            {t(lang, "recall")}
          </label>

          <button className="primary" onClick={runGrade} disabled={saving}>
            {saving ? "…" : "Generate passport"}
          </button>
        </div>

        <div className="card">
          <p style={{ fontWeight: 600, margin: "0 0 10px" }}>{t(lang, "gradeResult")}</p>
          {!result && (
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
              Fill in the form and generate a passport.
            </p>
          )}
          {result && (
            <>
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "0 0 8px" }}>
                {result.id}
              </p>
              <StatusBadge status={toneKey[result.grade.tone] ?? "alloc"}>
                {result.grade.label}
              </StatusBadge>
              <table className="data" style={{ marginTop: 14 }}>
                <tbody>
                  <tr>
                    <td>{t(lang, "vin")}</td>
                    <td>{result.vin}</td>
                  </tr>
                  <tr>
                    <td>{t(lang, "chemistry")}</td>
                    <td>{result.chemistry}</td>
                  </tr>
                  <tr>
                    <td>{t(lang, "soh")}</td>
                    <td>{result.soh}%</td>
                  </tr>
                  <tr>
                    <td>{t(lang, "imbalance")}</td>
                    <td>{result.imbalance} mV</td>
                  </tr>
                  <tr>
                    <td>{t(lang, "cycles")}</td>
                    <td>{result.cycles}</td>
                  </tr>
                  <tr>
                    <td>Recommended path</td>
                    <td>{result.grade.path}</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
