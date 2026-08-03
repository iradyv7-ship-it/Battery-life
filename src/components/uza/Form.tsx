import type { ReactNode } from "react";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      <span style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>
        {label}
      </span>
      {children}
    </label>
  );
}

export function Msg({ error, ok }: { error?: string | null | undefined; ok?: string | null | undefined }) {
  if (!error && !ok) return null;
  const tone = error
    ? { background: "var(--danger-bg)", color: "var(--danger-fg)" }
    : { background: "var(--success-bg)", color: "var(--success-fg)" };
  return (
    <p style={{ ...tone, padding: "8px 12px", borderRadius: 10, fontSize: 13, margin: "0 0 12px" }}>
      {error || ok}
    </p>
  );
}

export function PageTitle({
  title,
  intro,
  eyebrow,
  actions,
}: {
  title: string;
  intro?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="uza-pagehead">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) auto",
          alignItems: "flex-start",
          gap: 16,
        }}
      >
        <div style={{ minWidth: 0 }}>
          {eyebrow ? <p className="uza-eyebrow">{eyebrow}</p> : null}
          <h2 style={{ margin: 0 }}>{title}</h2>
          <div className="gold-rule" style={{ margin: "8px 0 0" }} />
        </div>
        {actions ? <div style={{ flexShrink: 0 }}>{actions}</div> : <div />}
      </div>
      {intro ? (
        <p style={{ fontSize: 14, color: "var(--text-secondary)", maxWidth: 720, margin: "12px 0 0" }}>
          {intro}
        </p>
      ) : null}
    </header>
  );
}


export function Note({ children }: { children: ReactNode }) {
  return (
    <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 12 }}>{children}</p>
  );
}
