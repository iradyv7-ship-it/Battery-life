import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang } from "../components/uza/LanguageProvider";
import { t } from "../lib/uza-i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UZA Mobility — EV Charging, Battery & Investment Platform" },
      {
        name: "description",
        content:
          "Rwanda's charging-network, battery-passport and investment platform for drivers, station owners, regulators and investors.",
      },
      { property: "og:title", content: "UZA Mobility — Charging, Battery & Investment" },
      {
        property: "og:description",
        content:
          "Find and book EV charging in Rwanda, monitor station uptime, grade used-EV batteries and invest in master-plan sites.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { lang } = useLang();
  const roles = [
    { href: "/client", label: t(lang, "roleClient"), desc: "Find, book and pay for a charging slot." },
    { href: "/operator", label: t(lang, "roleOperator"), desc: "Monitor uptime, revenue and MoMo settlement." },
    { href: "/join", label: "Independent station owner", desc: "List, connect or hand over management of your station." },
    { href: "/investor", label: t(lang, "roleInvestor"), desc: "Browse master-plan sites open for investment." },
    { href: "/government", label: t(lang, "roleGovernment"), desc: "National coverage, compliance and circularity view." },
  ] as const;

  const modules = [
    { href: "/imports", label: "Import inspection", desc: "Four-stage used-EV quality passport before a vehicle lands." },
    { href: "/passport", label: "Battery passport", desc: "Grade a pack A/B/C/D or quarantine from live readings." },
    { href: "/registry", label: "Battery registry", desc: "Every battery, chemistry, custodian and safety notice." },
    { href: "/collection", label: "Collection network", desc: "Pickup requests, quarantine capacity, chain of custody." },
    { href: "/second-life", label: "Second-life storage", desc: "Certified stationary systems built from graded packs." },
    { href: "/recycling", label: "Recycler portal", desc: "Consignments, Basel controls and recovery certificates." },
    { href: "/epr", label: "Producer responsibility", desc: "Declarations, stewardship fees and take-back rates." },
  ] as const;

  return (
    <div>
      <h1 style={{ color: "var(--uza-navy)", marginBottom: 4 }}>{t(lang, "appName")}</h1>
      <div className="gold-rule" />
      <p style={{ color: "var(--text-secondary)", maxWidth: 560, marginBottom: 28 }}>
        {t(lang, "tagline")}
      </p>

      <p style={{ fontWeight: 600, marginBottom: 12 }}>{t(lang, "pickRole")}</p>
      <div className="grid-2">
        {roles.map((r) => (
          <Link key={r.href} to={r.href} style={{ textDecoration: "none" }}>
            <div className="card" style={{ height: "100%" }}>
              <p style={{ fontWeight: 600, margin: "0 0 6px", color: "var(--text-primary)" }}>
                {r.label}
              </p>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>{r.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      <p style={{ fontWeight: 600, margin: "28px 0 12px" }}>
        Battery stewardship — import to final treatment
      </p>
      <div className="grid-2">
        {modules.map((r) => (
          <Link key={r.href} to={r.href} style={{ textDecoration: "none" }}>
            <div className="card" style={{ height: "100%" }}>
              <p style={{ fontWeight: 600, margin: "0 0 6px", color: "var(--text-primary)" }}>
                {r.label}
              </p>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>{r.desc}</p>
            </div>
          </Link>
        ))}
      </div>


      <div
        className="card"
        style={{ marginTop: 24, background: "var(--surface-1)", border: "none" }}
      >
        <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>
          {t(lang, "footerNote")}
        </p>
      </div>
    </div>
  );
}
