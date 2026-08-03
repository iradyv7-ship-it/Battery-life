import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useLang } from "../components/uza/LanguageProvider";
import { t } from "../lib/uza-i18n";
import StatusBadge from "../components/uza/StatusBadge";
import { fetchStations } from "../lib/uza.functions";

export const Route = createFileRoute("/operator")({
  head: () => ({
    meta: [
      { title: "Station Owner Dashboard | UZA Mobility" },
      {
        name: "description",
        content:
          "Track uptime, revenue, MoMo settlement and RURA compliance across the charging stations you operate in Rwanda.",
      },
      { property: "og:title", content: "Station Owner Dashboard | UZA Mobility" },
      {
        property: "og:description",
        content: "Uptime, revenue, MoMo settlement and RURA compliance for your charging stations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OperatorPage,
});

function OperatorPage() {
  const { lang } = useLang();
  const [stations, setStations] = useState<any[]>([]);

  useEffect(() => {
    fetchStations().then((d) => setStations(d.stations || []));
  }, []);

  function compliance(s: any) {
    if (s.uptime30 >= 97) return { key: "compliant", label: t(lang, "compliant") };
    if (s.uptime30 >= 93) return { key: "pending", label: t(lang, "belowThreshold") };
    return { key: "breach", label: t(lang, "inBreach") };
  }

  return (
    <div>
      <h2>{t(lang, "myStations")}</h2>
      <div className="gold-rule" />
      <div className="card" style={{ overflowX: "auto" }}>
        <table className="data">
          <thead>
            <tr>
              <th>ID</th>
              <th>Location</th>
              <th>{t(lang, "uptime30")}</th>
              <th>{t(lang, "revenue")}</th>
              <th>{t(lang, "momoSettlement")}</th>
              <th>{t(lang, "compliance")}</th>
            </tr>
          </thead>
          <tbody>
            {stations.map((s) => {
              const c = compliance(s);
              return (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.uptime30}%</td>
                  <td>{s.revenue.toLocaleString()}</td>
                  <td>
                    <StatusBadge status={s.momo}>{t(lang, s.momo)}</StatusBadge>
                  </td>
                  <td>
                    <StatusBadge status={c.key}>{c.label}</StatusBadge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 12 }}>
          Compliance thresholds mirror RURA Regulation No. 011/Energy/RURA/2026: 97% uptime, 24-hour
          repair window.
        </p>
      </div>
    </div>
  );
}
