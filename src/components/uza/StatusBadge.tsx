import type { ReactNode } from "react";

const success = { background: "var(--success-bg)", color: "var(--success-fg)" };
const warning = { background: "var(--warning-bg)", color: "var(--warning-fg)" };
const accent = { background: "var(--accent-bg)", color: "var(--accent-fg)" };
const danger = { background: "var(--danger-bg)", color: "var(--danger-fg)" };

const styles: Record<string, { background: string; color: string }> = {
  available: success,
  operational: success,
  settled: success,
  compliant: success,
  cleared: success,
  verified: success,
  pass: success,
  processed: success,
  authorised: success,
  "in-service": success,
  delivered: success,
  occupied: warning,
  pending: warning,
  construct: warning,
  reserved: warning,
  submitted: warning,
  "in-progress": warning,
  requested: warning,
  scheduled: warning,
  repair: warning,
  advisory: warning,
  alloc: accent,
  invest: accent,
  installed: accent,
  collected: accent,
  "second-life": accent,
  "under-review": accent,
  prepared: accent,
  recycled: accent,
  maintenance: danger,
  breach: danger,
  rejected: danger,
  fail: danger,
  quarantine: danger,
  urgent: danger,
};

export default function StatusBadge({
  status,
  children,
}: {
  status: string;
  children: ReactNode;
}) {
  const style = styles[status] || { background: "#eee", color: "#333" };
  return (
    <span className="badge" style={style}>
      {children}
    </span>
  );
}
