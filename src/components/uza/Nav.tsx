import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BatteryCharging,
  Building2,
  ClipboardCheck,
  FileBadge,
  Gauge,
  LandPlot,
  Menu,
  PackageSearch,
  Recycle,
  ScrollText,
  ShieldCheck,
  Store,
  Sun,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useLang } from "./LanguageProvider";
import { t } from "../../lib/uza-i18n";
import LanguageSwitcher from "./LanguageSwitcher";

const charging = [
  { to: "/client", key: "nav_client", Icon: Zap },
  { to: "/operator", key: "nav_operator", Icon: Gauge },
  { to: "/own-a-station", key: "nav_own", Icon: ShieldCheck },
  { to: "/join", key: "nav_join", Icon: Store },
  { to: "/investor", key: "nav_investor", Icon: LandPlot },
  { to: "/government", key: "nav_government", Icon: Building2 },
] as const;

const battery = [
  { to: "/imports", key: "nav_imports", Icon: ClipboardCheck },
  { to: "/passport", key: "nav_passport", Icon: FileBadge },
  { to: "/registry", key: "nav_registry", Icon: PackageSearch },
  { to: "/collection", key: "nav_collection", Icon: Truck },
  { to: "/second-life", key: "nav_secondlife", Icon: Sun },
  { to: "/recycling", key: "nav_recycling", Icon: Recycle },
  { to: "/epr", key: "nav_epr", Icon: ScrollText },
] as const;

export default function Nav() {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);

  const item = (l: { to: string; key: string; Icon: typeof Zap }) => (
    <Link
      key={l.to}
      to={l.to}
      preload="intent"
      onClick={() => setOpen(false)}
      className="uza-navlink"
      activeProps={{ className: "uza-navlink is-active" }}
    >
      <l.Icon size={15} strokeWidth={1.9} className="uza-navicon" />
      <span>{t(lang, l.key)}</span>
    </Link>
  );

  return (
    <>
      <div className="uza-topbar">
        <button
          type="button"
          className="uza-iconbtn"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={17} /> : <Menu size={17} />}
        </button>
        <Link to="/" className="uza-wordmark-sm">
          <BatteryCharging size={16} />
          {t(lang, "appName")}
        </Link>
      </div>

      {open && <div className="uza-backdrop" onClick={() => setOpen(false)} />}

      <aside className={`uza-sidebar${open ? " is-open" : ""}`}>
        <Link to="/" onClick={() => setOpen(false)} className="uza-brand">
          <span className="uza-brand-mark">
            <BatteryCharging size={17} strokeWidth={2.1} />
          </span>
          <span className="uza-brand-text">
            <strong>{t(lang, "appName")}</strong>
            <em>Battery value chain</em>
          </span>
        </Link>

        <nav className="uza-nav">
          <p className="uza-navgroup">{t(lang, "nav_charging")}</p>
          {charging.map(item)}
          <p className="uza-navgroup">{t(lang, "nav_batterySection")}</p>
          {battery.map(item)}
        </nav>

        <div className="uza-sidefoot">
          <LanguageSwitcher />
          <p>Rwanda pilot · RURA 011/2026 aligned</p>
        </div>
      </aside>
    </>
  );
}
