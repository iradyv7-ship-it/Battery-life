import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useLang } from "../components/uza/LanguageProvider";
import { t } from "../lib/uza-i18n";
import StatusBadge from "../components/uza/StatusBadge";
import { fetchSites } from "../lib/uza.functions";

export const Route = createFileRoute("/investor")({
  head: () => ({
    meta: [
      { title: "Invest in Charging Sites | UZA Mobility" },
      {
        name: "description",
        content:
          "Master-plan charging sites across Rwanda open for investment, with install cost, projected revenue and investor revenue share.",
      },
      { property: "og:title", content: "Invest in Charging Sites | UZA Mobility" },
      {
        property: "og:description",
        content: "Browse Rwandan charging sites open for investment, with cost and revenue-share detail.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InvestorPage,
});

function InvestorPage() {
  const { lang } = useLang();
  const [sites, setSites] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchSites()
      .then((d) => setSites(d.sites || []))
      .catch(() => {});
  }, []);

  const filtered = sites.filter((s) => filter === "all" || s.status === filter);
  const chips = [
    { key: "all", label: t(lang, "filterAll") },
    { key: "invest", label: t(lang, "filterInvest") },
    { key: "alloc", label: t(lang, "filterAlloc") },
    { key: "construct", label: t(lang, "filterConstruct") },
    { key: "operational", label: t(lang, "filterOperational") },
  ];

  return (
    <div>
      <h2>{t(lang, "invTitle")}</h2>
      <div className="gold-rule" />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {chips.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            style={{
              fontSize: 12,
              padding: "5px 12px",
              background: filter === c.key ? "var(--uza-green)" : "var(--surface-2)",
              color: filter === c.key ? "#fff" : "var(--text-primary)",
              borderColor: filter === c.key ? "var(--uza-green)" : "var(--border)",
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((s) => (
          <div key={s.id} className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 10,
              }}
            >
              <div>
                <p style={{ fontWeight: 600, margin: 0 }}>{s.name}</p>
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "2px 0 0" }}>{s.id}</p>
              </div>
              <StatusBadge status={s.status}>
                {s.status === "invest" && t(lang, "filterInvest")}
                {s.status === "alloc" && t(lang, "filterAlloc")}
                {s.status === "construct" && t(lang, "filterConstruct")}
                {s.status === "operational" && t(lang, "filterOperational")}
              </StatusBadge>
            </div>
            {s.status === "invest" && (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "10px 0 0" }}>
                Install cost {s.cost.toLocaleString()} RWF · projected{" "}
                {s.projectedRevenue.toLocaleString()} RWF/mo · {t(lang, "yourShare")} {s.sharePct}% → ~
                {Math.round((s.projectedRevenue * s.sharePct) / 100).toLocaleString()} RWF/mo
              </p>
            )}
            {s.status === "alloc" && (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "10px 0 0" }}>
                Allocated to {s.allocatedTo}
              </p>
            )}
            {s.status === "construct" && (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "10px 0 0" }}>
                Expected online: {s.expected}
              </p>
            )}
            {s.status === "operational" && (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "10px 0 0" }}>
                {t(lang, "yourShare")}: {s.investorSharePct}% — this month:{" "}
                {s.monthlyPayout.toLocaleString()} RWF paid out
              </p>
            )}
            {s.status === "invest" && (
              <button className="primary" style={{ marginTop: 10, fontSize: 12 }}>
                {t(lang, "investCta")}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
