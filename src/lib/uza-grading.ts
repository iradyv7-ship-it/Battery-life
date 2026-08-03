// Battery condition grading — ported directly from the UZA battery-passport
// prototype and the grading scale set out in the original battery strategy
// (Grade A/B/C/D + Quarantine).

export type BatteryInput = {
  soh: number;
  imbalance: number;
  accident?: boolean;
  flood?: boolean;
  fire?: boolean;
  recall?: boolean;
};

export type Grade = { code: string; label: string; path: string; tone: string };

export function gradeBattery({ soh, imbalance, accident, flood, fire, recall }: BatteryInput): Grade {
  const flagged = !!(accident || flood || fire || recall);

  if (flagged) {
    return {
      code: "quarantine",
      label: "Quarantine — unsafe, hold for inspection",
      path: "Do not resell or repurpose",
      tone: "danger",
    };
  }
  if (soh >= 80 && imbalance <= 30) {
    return {
      code: "A",
      label: "Grade A — fit for continued vehicle use",
      path: "Clear for resale as-is",
      tone: "success",
    };
  }
  if (soh >= 60) {
    return {
      code: "B",
      label: "Grade B — usable after repair or module swap",
      path: "Route to repair bay",
      tone: "accent",
    };
  }
  if (soh >= 40) {
    return {
      code: "C",
      label: "Grade C — not fit for traction, second-life storage candidate",
      path: "Route to second-life grading",
      tone: "warning",
    };
  }
  return {
    code: "D",
    label: "Grade D — recycling only",
    path: "Route to material recovery partner (e.g. Enviroserve)",
    tone: "danger",
  };
}
