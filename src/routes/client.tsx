import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../components/uza/LanguageProvider";
import { t } from "../lib/uza-i18n";
import StatusBadge from "../components/uza/StatusBadge";
import { fetchStations, bookSlot, confirmSlot, cancelSlot, askStations } from "../lib/uza.functions";

export const Route = createFileRoute("/client")({
  head: () => ({
    meta: [
      { title: "Find an EV Charging Station | UZA Mobility" },
      {
        name: "description",
        content:
          "Live availability for EV charging and moto battery-swap stations across Rwanda. Hold a slot and confirm with MoMo.",
      },
      { property: "og:title", content: "Find an EV Charging Station | UZA Mobility" },
      {
        property: "og:description",
        content: "Live charging availability across Rwanda with slot booking and MoMo confirmation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClientPage,
});

function ClientPage() {
  const { lang } = useLang();
  const [stations, setStations] = useState<any[]>([]);
  const [booking, setBooking] = useState<any>(null);
  const [remaining, setRemaining] = useState(0);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const tickRef = useRef<any>(null);

  async function loadStations() {
    const data = await fetchStations();
    setStations(data.stations || []);
  }

  useEffect(() => {
    loadStations();
  }, []);

  useEffect(() => {
    if (!booking || booking.status !== "held") return;
    clearInterval(tickRef.current);
    tickRef.current = setInterval(() => {
      const left = booking.expiresAt - Date.now();
      if (left <= 0) {
        setRemaining(0);
        clearInterval(tickRef.current);
        loadStations();
      } else {
        setRemaining(left);
      }
    }, 1000);
    return () => clearInterval(tickRef.current);
  }, [booking]);

  async function book(stationId: string) {
    const data: any = await bookSlot({ data: { stationId } });
    if (data.booking) {
      setBooking(data.booking);
      setRemaining(data.booking.expiresAt - Date.now());
    }
    loadStations();
  }

  async function confirm() {
    const data: any = await confirmSlot({ data: { bookingId: booking.id } });
    if (data.booking) setBooking(data.booking);
  }

  async function cancel() {
    await cancelSlot({ data: { bookingId: booking.id } });
    setBooking(null);
    loadStations();
  }

  async function ask() {
    if (!question.trim()) return;
    setAsking(true);
    setAnswer("");
    try {
      const data = await askStations({ data: { question } });
      setAnswer(data.answer);
    } finally {
      setAsking(false);
    }
  }

  function fmt(ms: number) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  return (
    <div>
      <h2>{t(lang, "stations")}</h2>
      <div className="gold-rule" />

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
        {stations.map((s) => (
          <div
            key={s.id}
            className="card"
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
          >
            <div>
              <p style={{ fontWeight: 600, margin: 0 }}>{s.name}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "2px 0 0" }}>
                {s.id} · {s.type} · {s.tariff} RWF/kWh
              </p>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "2px 0 0" }}>{s.bays}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <StatusBadge status={s.status}>{t(lang, s.status) || s.status}</StatusBadge>
              <div style={{ display: "flex", gap: 6 }}>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 12,
                    textDecoration: "none",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    padding: "6px 10px",
                  }}
                >
                  {t(lang, "getDirections")}
                </a>
                {s.status === "available" && (
                  <button className="primary" style={{ fontSize: 12 }} onClick={() => book(s.id)}>
                    {t(lang, "bookSlot")}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {booking && (
        <div className="card" style={{ background: "var(--accent-bg)", marginBottom: 20 }}>
          {booking.status === "held" && (
            <>
              <p style={{ fontWeight: 600, margin: "0 0 6px" }}>
                {t(lang, "holdExpires")} {fmt(remaining)}
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="primary" onClick={confirm}>
                  {t(lang, "confirmMomo")}
                </button>
                <button onClick={cancel}>{t(lang, "cancel")}</button>
              </div>
            </>
          )}
          {booking.status === "confirmed" && (
            <p style={{ margin: 0, fontWeight: 600 }}>Confirmed — booking {booking.id}</p>
          )}
        </div>
      )}

      <div className="card">
        <p style={{ fontWeight: 600, margin: "0 0 10px" }}>{t(lang, "askTitle")}</p>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t(lang, "askPlaceholder")}
            onKeyDown={(e) => e.key === "Enter" && ask()}
          />
          <button
            className="primary"
            onClick={ask}
            disabled={asking}
            style={{ whiteSpace: "nowrap" }}
          >
            {asking ? "…" : t(lang, "ask")}
          </button>
        </div>
        {answer && (
          <p style={{ fontSize: 13, marginTop: 10, color: "var(--text-secondary)" }}>{answer}</p>
        )}
      </div>
    </div>
  );
}
