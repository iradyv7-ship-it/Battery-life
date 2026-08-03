import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useLang } from "../components/uza/LanguageProvider";
import { t } from "../lib/uza-i18n";
import { fetchCircularity } from "../lib/uza.functions";

export const Route = createFileRoute("/government")({
  head: () => ({
    meta: [
      { title: "National Charging Network Dashboard | UZA Mobility" },
      {
        name: "description",
        content:
          "Regulator view of Rwanda's EV charging network: registered stations, uptime, EV-to-charger ratio and master-plan pipeline.",
      },
      { property: "og:title", content: "National Charging Network Dashboard | UZA Mobility" },
      {
        property: "og:description",
        content: "Coverage, uptime and compliance across Rwanda's national EV charging network.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GovernmentPage,
});

const districtData = [
  { district: "Gasabo", stations: 58 },
  { district: "Kicukiro", stations: 41 },
  { district: "Nyarugenge", stations: 37 },
  { district: "Musanze", stations: 19 },
  { district: "Rubavu", stations: 16 },
  { district: "Huye", stations: 14 },
  { district: "Nyagatare", stations: 9 },
];
const maxStations = Math.max(...districtData.map((d) => d.stations));

const pipeline = [
  { label: "Proposed", count: 18, max: 27 },
  { label: "Available for investment", count: 27, max: 27 },
  { label: "Allocated", count: 14, max: 27 },
  { label: "Under construction", count: 9, max: 27 },
  { label: "Operational", count: 201, max: 201 },
];

function GovernmentPage() {
  const { lang } = useLang();
  const [m, setM] = useState<any>(null);

  useEffect(() => {
    fetchCircularity().then((d) => setM(d.metrics));
  }, []);
  const stats = [
    { label: t(lang, "registeredStations"), value: "248" },
    { label: t(lang, "operational"), value: "201" },
    { label: t(lang, "avgUptime"), value: "96.4%" },
    { label: t(lang, "evRatio"), value: "20:1" },
  ];

  return (
    <div>
      <h2>{t(lang, "govTitle")}</h2>
      <div className="gold-rule" />

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {stats.map((s) => (
          <div className="card" key={s.label}>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 4px" }}>
              {s.label}
            </p>
            <p style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>{s.value}</p>
          </div>
        ))}
      </div>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>{t(lang, "pipeline")}</p>
      <div className="card" style={{ marginBottom: 24 }}>
        {pipeline.map((p) => (
          <div
            key={p.label}
            style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}
          >
            <span style={{ fontSize: 12, width: 190, color: "var(--text-secondary)" }}>
              {p.label}
            </span>
            <div style={{ flex: 1, background: "var(--surface-1)", borderRadius: 8, height: 14 }}>
              <div
                style={{
                  width: (p.count / p.max) * 100 + "%",
                  background: "var(--uza-green)",
                  height: "100%",
                  borderRadius: 8,
                }}
              />
            </div>
            <span style={{ fontSize: 12, width: 30, textAlign: "right" }}>{p.count}</span>
          </div>
        ))}
      </div>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Battery stewardship and circularity</p>
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {[
          ["Batteries in registry", m ? `${m.registeredBatteries} (${m.registeredKwh} kWh)` : "—"],
          ["In quarantine", m ? String(m.quarantined) : "—"],
          ["Second-life capacity deployed", m ? `${m.secondLifeKwh} kWh` : "—"],
          ["Material recovered", m ? `${m.recoveredKg} kg` : "—"],
          ["Take-back rate (EPR)", m ? `${m.takeBackRate}%` : "—"],
          ["CO2e avoided (est.)", m ? `${m.co2AvoidedKg.toLocaleString()} kg` : "—"],
          ["Collection requests", m ? String(m.collectionRequests) : "—"],
          ["Open recall actions", m ? String(m.openRecalls) : "—"],
        ].map(([label, value]) => (
          <div className="card" key={label}>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 4px" }}>{label}</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{value}</p>
          </div>
        ))}
      </div>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Regulatory alignment</p>
      <div className="card" style={{ marginBottom: 24, fontSize: 13 }}>
        <p style={{ margin: "0 0 6px" }}>
          <strong>RURA Regulation No. 011/Energy/RURA/2026</strong> — charging and battery-swap
          licensing, 97% uptime, 24-hour repair window, 20-minute maximum swap wait. Tracked per
          station on the operator dashboard.
        </p>
        <p style={{ margin: "0 0 6px" }}>
          <strong>RSB Technical Committee 49</strong> — six draft EV standards under public review,
          including IEEE 3365-2025 on testing on-board lithium batteries. Comment window closes 2
          September 2026.
        </p>
        <p style={{ margin: 0 }}>
          <strong>REMA</strong> — hazardous-waste authorisation required for import or export of
          battery waste; Basel and Bamako Convention controls enforced in the recycler portal.
        </p>
      </div>

      <p style={{ fontWeight: 600, margin: "0 0 10px" }}>Station coverage by district</p>
      <div className="card">
        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 180, padding: "0 4px" }}>
          {districtData.map((d) => (
            <div
              key={d.district}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                height: "100%",
              }}
            >
              <span style={{ fontSize: 12, marginBottom: 4 }}>{d.stations}</span>
              <div
                style={{
                  width: "60%",
                  background: "var(--uza-green)",
                  borderRadius: "4px 4px 0 0",
                  height: (d.stations / maxStations) * 130 + "px",
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  color: "var(--text-secondary)",
                  marginTop: 6,
                  textAlign: "center",
                }}
              >
                {d.district}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
