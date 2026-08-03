/**
 * Guided compliance engine for owning EV charging infrastructure in Rwanda.
 *
 * Every rule below is traced to Regulations Nº 011/ENERGY/RURA/2026 of
 * 29/06/2026 governing electric vehicle charging infrastructure and battery
 * swapping stations, and to the EU/MININFRA EV Charging Infrastructure Master
 * Plan (SOFRECO – IBC Group, October 2024).
 */

export type ProjectKind =
  | "public_station"
  | "private_property_point"
  | "charging_swap"
  | "non_charging_swap"
  | "private_use"
  | "home_use";

export type SiteKind = "greenfield" | "existing_building";

export interface ProjectAnswers {
  kind: ProjectKind;
  site: SiteKind;
  commercial: boolean;
  district: string;
  chargePoints: number;
  maxKw: number;
  hasDcFast50: boolean;
  connectorFamilies: number;
  atPetrolStation: boolean;
  swapBays: number;
}

export const PROJECT_KINDS: { key: ProjectKind; label: string; blurb: string }[] = [
  {
    key: "public_station",
    label: "Public EV charging station",
    blurb:
      "Charging is the main business — roadside, petrol station, parking, transport hub or tourism site (Art. 2(r), Art. 9).",
  },
  {
    key: "private_property_point",
    label: "Public charging point on private property",
    blurb:
      "A few pay-per-use points at a mall, hotel, office or residential complex where charging is not the main business (Art. 2(s), Art. 11).",
  },
  {
    key: "charging_swap",
    label: "Charging battery swapping station",
    blurb: "Batteries are recharged on site and exchanged with riders (Art. 2(b), Art. 13).",
  },
  {
    key: "non_charging_swap",
    label: "Non-charging swapping station",
    blurb:
      "Charged batteries arrive from elsewhere and are exchanged on site — registration only (Art. 2(o), Art. 16).",
  },
  {
    key: "private_use",
    label: "Private-use charging (fleet / company)",
    blurb: "Internal, non-commercial charging for your own vehicles — registration only (Art. 2(t), Art. 15).",
  },
  {
    key: "home_use",
    label: "Home-use charging",
    blurb: "A wallbox at your house — utility notification and registration only (Art. 17).",
  },
];

export const LICENSABLE: ProjectKind[] = ["public_station", "private_property_point", "charging_swap"];

export type Authority = "CoK / District" | "RURA" | "REG / EUCL" | "RDB" | "RSB" | "REMA";

export interface Step {
  id: string;
  title: string;
  authority: Authority;
  article: string;
  detail: string;
  documents: string[];
}

/** Annex I / II / III minimum requirements, keyed by what applies to each project kind. */
export interface Requirement {
  id: string;
  category: string;
  title: string;
  detail: string;
  annex: string;
  /** auto-evaluated against the answers where possible */
  auto?: (a: ProjectAnswers) => boolean | null;
}

const GRID_REQS: Requirement[] = [
  {
    id: "voltage",
    category: "Electrical & infrastructure",
    title: "Grid-code compatible supply",
    detail:
      "Equipment must support 15 kV or 30 kV MV within ±10 %, 400 V three-phase / 230 V single-phase LV within ±10 %, and 50 Hz within ±1 % (Rwanda Grid Code).",
    annex: "Annex I–III",
  },
  {
    id: "pf",
    category: "Electrical & infrastructure",
    title: "Power factor ≥ 0.9",
    detail:
      "Maintain a power factor of at least 0.9 at the point of connection; install correction equipment where needed.",
    annex: "Annex I–III",
  },
  {
    id: "thd",
    category: "Electrical & infrastructure",
    title: "Total harmonic distortion < 3 %",
    detail: "Harmonic current injection must comply with adopted standards; add mitigation equipment if needed.",
    annex: "Annex I–III",
  },
  {
    id: "utility",
    category: "Electrical & infrastructure",
    title: "Utility grid-connection approval",
    detail: "REG / EUCL must approve the connection (and assess grid impact for swapping stations) before installation.",
    annex: "Annex I–III",
  },
];

const SAFETY_REQS: Requirement[] = [
  {
    id: "earthing",
    category: "Technical & safety",
    title: "Earthing, surge and shock protection",
    detail:
      "Earthing/grounding, shock-current protection, overcurrent protection, lightning and surge protection; earth resistance below 5 ohms.",
    annex: "Annex I–III",
  },
  {
    id: "fire",
    category: "Technical & safety",
    title: "Fire safety and emergency shut-off",
    detail: "Fire equipment, emergency shutoff and ventilation for indoor installations.",
    annex: "Annex I–III",
  },
  {
    id: "waste",
    category: "Environmental",
    title: "Waste management plan",
    detail: "Documented disposal and recycling route for chargers, batteries and e-waste.",
    annex: "Annex I–III",
  },
  {
    id: "esmp",
    category: "Environmental",
    title: "Environmental & social management plan",
    detail: "A plan covering the environmental and social impacts of the site.",
    annex: "Annex I–II",
  },
  {
    id: "meter",
    category: "Metering",
    title: "Class 1 certified metering",
    detail:
      "Billing meters of minimum class 1 (≤ ±1 % error), certified, tamper-proof and recalibrated at least every 5 years.",
    annex: "Annex I–II",
  },
];

export function requirementsFor(a: ProjectAnswers): Requirement[] {
  const list: Requirement[] = [];

  if (a.kind === "public_station") {
    list.push(
      {
        id: "zoning",
        category: "Property & land use",
        title: "Master-plan zoning compliance",
        detail:
          "The site must sit in a designated zone under the EV charging master plan (residential, commercial, industrial, transport, mixed-use, petrol or roadside station).",
        annex: "Annex I",
      },
      {
        id: "space",
        category: "Property & land use",
        title: "Parking bay 2.5 m × 5 m plus amenity space",
        detail:
          "Bay sizing excludes manoeuvring space; sites at petrol stations must respect power-line right-of-way guidelines.",
        annex: "Annex I",
      },
      {
        id: "paving",
        category: "Property & land use",
        title: "Paved surface and accessible amenities",
        detail:
          "Paved bays with office, grab-and-go retail and lavatories for men, women and people with disabilities.",
        annex: "Annex I",
      },
      ...GRID_REQS,
      {
        id: "dc50",
        category: "Charging technology",
        title: "At least one DC fast charger ≥ 50 kW per gun",
        detail:
          "Shared power cabinets are allowed if total capacity supports simultaneous operation and dynamic load management is implemented.",
        annex: "Annex I",
        auto: (x) => x.hasDcFast50 && x.maxKw >= 50,
      },
      {
        id: "twotech",
        category: "Charging technology",
        title: "Support at least two prevalent charging technologies",
        detail: "Connectors, protocols and interoperability must follow the standards adopted by RSB.",
        annex: "Annex I",
        auto: (x) => x.connectorFamilies >= 2,
      },
      {
        id: "smart",
        category: "Charging technology",
        title: "Smart charging capability",
        detail:
          "Load balancing and peak management, remote monitoring and control, and demand response where the utility or RURA requires it (Art. 23).",
        annex: "Art. 23",
      },
      ...SAFETY_REQS,
      {
        id: "ppe",
        category: "Technical & safety",
        title: "First aid, signage, PPE and OHS training",
        detail: "First-aid kits, safety signage, emergency response plan, security measures and trained staff in PPE.",
        annex: "Annex I",
      },
    );
  }

  if (a.kind === "private_property_point") {
    list.push(
      {
        id: "zoning2",
        category: "Property & land use",
        title: "Zoned per CoK / District master plan",
        detail: "Property zoned residential, commercial, industrial or mixed-use.",
        annex: "Annex II",
      },
      {
        id: "space2",
        category: "Property & land use",
        title: "Designated parking with enough space",
        detail: "Points must sit in designated parking with space to avoid congestion and operational disruption.",
        annex: "Annex II",
      },
      ...GRID_REQS,
      ...SAFETY_REQS,
    );
  }

  if (a.kind === "charging_swap" || a.kind === "non_charging_swap") {
    list.push(
      {
        id: "zoning3",
        category: "Land & location",
        title: "Commercial, transport, light-industry or mixed-use zone",
        detail: "Swap stations must be sited per the CoK / District master plan and respect national building-code setbacks.",
        annex: "Annex III",
      },
      {
        id: "bays",
        category: "Land & location",
        title: "Parking for at least 5 simultaneous motorcycle swaps",
        detail: "Parallel swap bays need at least 1.2 m inter-bay clearance for circulation.",
        annex: "Annex III",
        auto: (x) => x.swapBays >= 5,
      },
      ...GRID_REQS,
      {
        id: "petrol10m",
        category: "Technical & safety",
        title: "10 m separation at petrol service stations",
        detail:
          "Chargers must be at least 10 m from the tank farm, dispensers, vent pipes and off-loading point, in a separated ventilated zone with fireproof covers.",
        annex: "Annex III",
        auto: (x) => (x.atPetrolStation ? null : true),
      },
      ...SAFETY_REQS.filter((r) => r.id !== "esmp" && r.id !== "meter"),
      {
        id: "interop",
        category: "Interoperability",
        title: "Interoperable swap system",
        detail:
          "Motorcycles and packs must be technically compatible across licensed operators so riders can switch; two-year transition from entry into force (Art. 22).",
        annex: "Art. 22",
      },
    );
  }

  if (a.kind === "private_use" || a.kind === "home_use") {
    list.push(
      {
        id: "utility_home",
        category: "Electrical & infrastructure",
        title: "Notify the local utility branch before installation",
        detail: "Grid connection approval from your REG / EUCL branch is required before any installation work begins.",
        annex: "Art. 15 / Art. 17",
      },
      {
        id: "earthing_home",
        category: "Technical & safety",
        title: "Certified electrical installation",
        detail: "Earthing, overcurrent, surge and shock protection installed by a qualified electrician.",
        annex: "Annex II",
      },
      {
        id: "register_home",
        category: "Registration",
        title: "Register the installed equipment",
        detail:
          a.kind === "home_use"
            ? "After grid approval and before use, register the installation with your local utility branch (Art. 17(2))."
            : "Private-use infrastructure is registered with the utility; no RURA licence is required (Art. 5, Art. 15).",
        annex: "Art. 15 / 17",
      },
    );
  }

  return list;
}

export function stepsFor(a: ProjectAnswers): Step[] {
  const licensable = LICENSABLE.includes(a.kind) && a.commercial;

  if (!licensable) {
    const steps: Step[] = [
      {
        id: "utility",
        title: "Notify your utility branch and obtain grid connection approval",
        authority: "REG / EUCL",
        article: a.kind === "home_use" ? "Article 17(1)" : "Article 15",
        detail:
          "Contact the REG / EUCL branch serving your area before installation. They confirm capacity at the connection point and that the installation is safe to energise.",
        documents: ["Site address and meter number", "Charger datasheet and rated power", "Single-line diagram of the installation"],
      },
    ];
    if (a.kind === "non_charging_swap") {
      steps.push({
        id: "rura_reg",
        title: "Register the non-charging swapping station with RURA",
        authority: "RURA",
        article: "Article 16",
        detail:
          "Registration is done through the RURA online platform before activities start. No licence and no fee, but Annex III safety requirements still apply.",
        documents: ["Business registration certificate", "Site layout showing battery storage and safety zones", "Waste management plan"],
      });
    } else {
      steps.push({
        id: "register",
        title: "Register the installed infrastructure",
        authority: "REG / EUCL",
        article: a.kind === "home_use" ? "Article 17(2)" : "Article 15",
        detail: "After approval and installation, register the equipment with the local utility branch before operating it.",
        documents: ["Grid connection approval", "Installation completion / electrician certificate"],
      });
    }
    return steps;
  }

  const esia =
    a.site === "greenfield"
      ? ["Environmental and Social Impact Assessment (RDB)"]
      : [];

  return [
    {
      id: "prep",
      title: "Secure land rights and register the business activity",
      authority: "RDB",
      article: "Article 8(3)(a)(b)",
      detail:
        "You need a land title, lease or concession agreement for the site, and a trade registration certificate that explicitly lists EV charging among your authorised activities.",
      documents: ["Land title, lease agreement or land concession agreement", "Trade registration certificate listing EV charging activities"],
    },
    {
      id: "grid",
      title: "Obtain grid connection approval",
      authority: "REG / EUCL",
      article: "Article 2(g), Article 8(3)(e)",
      detail:
        "The distributor confirms the grid has adequate capacity at the connection point and that the project meets technical, safety and operational requirements. For swapping stations they also assess grid impact.",
      documents: ["Load schedule and expected peak demand", "Single-line diagram", "Charger type and rated output"],
    },
    {
      id: "type",
      title: "Get equipment type approval / conformity assessment",
      authority: "RSB",
      article: "Article 8(3)(f), Article 24",
      detail:
        "Rwanda Standards Board issues type approval or conformity assessment for the chargers, connectors and battery systems you intend to deploy — locally made or imported.",
      documents: ["Manufacturer test reports", "Certificates of conformity", "Connector and protocol specifications"],
    },
    {
      id: "permit",
      title:
        a.site === "greenfield"
          ? "Apply for a construction permit"
          : "Apply for a non-objection to install",
      authority: "CoK / District",
      article: a.site === "greenfield" ? "Article 8(1)" : "Article 8(2)",
      detail:
        "The City of Kigali or your District assesses master-plan compliance and the Annex minimum requirements before construction or installation may start.",
      documents: [
        "Land title, lease or concession agreement",
        "Trade registration certificate",
        ...esia,
        "Project design: technology, site layout, access roads, underground features, electrical installation, office and sanitary facilities" +
          (a.kind === "charging_swap"
            ? " — plus battery storage arrangements, safety and circulation zones, fire safety and cooling equipment"
            : ""),
        "Grid connection approval (REG / EUCL)",
        "Equipment type approval / conformity certificate (RSB)",
      ],
    },
    {
      id: "build",
      title: "Build and commission to the Annex minimum requirements",
      authority: "CoK / District",
      article: a.kind === "charging_swap" ? "Annex III" : a.kind === "public_station" ? "Annex I" : "Annex II",
      detail:
        "Construct exactly to the approved design. The readiness checklist below is the same list the District uses when it assesses your file.",
      documents: ["As-built drawings", "Commissioning and electrical test reports", "Earth resistance measurement (< 5 Ω)"],
    },
    {
      id: "occupation",
      title: "Obtain the occupation permit",
      authority: "CoK / District",
      article: "Article 7(2), Article 8(5)",
      detail:
        "After construction is complete and before you apply to RURA, the District issues the occupation permit against its own checklist.",
      documents: ["Completed District / CoK checklist", "Construction permit or non-objection"],
    },
    {
      id: "license",
      title: "Apply to RURA for the operating licence",
      authority: "RURA",
      article:
        a.kind === "public_station"
          ? "Article 10"
          : a.kind === "private_property_point"
            ? "Article 12"
            : "Article 14",
      detail:
        "Submit through the RURA online platform. There is no application or licence fee today (Art. 18). RURA decides within the period set in its service charter. The licence is issued per site — one licence per location.",
      documents: ["Occupation permit from CoK / District", "Business registration certificate (RDB)", "Any further document RURA requests"],
    },
    {
      id: "operate",
      title: "Start operating within six months and stay compliant",
      authority: "RURA",
      article: "Articles 19, 25–28",
      detail:
        "The licence is valid 5 years and lapses if you do not begin operating within 6 months. Renewal must be filed 180 days before expiry with audited financial statements.",
      documents: ["Tariff display at the site", "Complaint-handling procedure and contact channels", "Records of sales, operations and incidents"],
    },
  ];
}

export interface Obligation {
  metric: string;
  rule: string;
  article: string;
}

export function obligationsFor(a: ProjectAnswers): Obligation[] {
  const licensable = LICENSABLE.includes(a.kind) && a.commercial;
  if (!licensable) {
    return [
      {
        metric: "Safety",
        rule: "Keep the installation to the electrical safety requirements; only qualified electricians may modify it.",
        article: "Annex II",
      },
      {
        metric: "Change of use",
        rule: "If you start charging the public for a fee, the site becomes licensable and you must obtain a RURA licence first.",
        article: "Article 4(1)",
      },
    ];
  }
  const base: Obligation[] = [
    { metric: "Charger uptime", rule: "Minimum 97 % around the clock.", article: "Article 26(a)" },
    { metric: "Repair time", rule: "Maximum 24 hours to repair a fault.", article: "Article 26(b)" },
    { metric: "Spare parts", rule: "Replacement spare parts must always be available.", article: "Article 26(e)" },
    {
      metric: "Incident reporting",
      rule: "Flash report to RURA within 1 hour; detailed report within 48 hours where downtime exceeds 1 hour.",
      article: "Article 25(8)",
    },
    { metric: "Complaints", rule: "Resolve customer complaints within 24 hours, or inform the customer of the timeline.", article: "Article 26(g)" },
    {
      metric: "Tariffs",
      rule: "Display tariffs, fees, charging conditions and payment terms clearly at the site; billing must be accurate and disputable.",
      article: "Article 27",
    },
    {
      metric: "Reporting",
      rule: "Submit technical, operational and financial reports to RURA in the prescribed form and frequency; pay the regulatory turnover contribution.",
      article: "Articles 18(2), 25(3)",
    },
    {
      metric: "Licence changes",
      rule: "Prior RURA approval before transferring the licence or materially changing location; utility approval before load expansion.",
      article: "Articles 21, 25(6)(7)",
    },
    { metric: "Renewal", rule: "File renewal 180 days before the 5-year licence expires, with audited financials.", article: "Articles 19, 20" },
  ];
  if (a.kind === "charging_swap") {
    base.splice(3, 0,
      { metric: "Swap waiting time", rule: "Maximum 20 minutes waiting time for service at a swapping station.", article: "Article 26(h)" },
      { metric: "Defective batteries", rule: "Replace a defective battery on handover; never release a defective battery into the supply chain.", article: "Article 26(c)(d)" },
      { metric: "Battery e-waste", rule: "Store, transport and dispose of defective batteries under approved hazardous-waste standards.", article: "Article 26(f)" },
    );
  }
  return base;
}

export function readiness(a: ProjectAnswers, checked: Record<string, boolean>) {
  const reqs = requirementsFor(a);
  const evaluated = reqs.map((r) => {
    const auto = r.auto ? r.auto(a) : undefined;
    const ok = auto === false ? false : auto === true ? true : !!checked[r.id];
    return { ...r, ok, autoFailed: auto === false };
  });
  const done = evaluated.filter((r) => r.ok).length;
  return { evaluated, done, total: evaluated.length, pct: reqs.length ? Math.round((done / reqs.length) * 100) : 0 };
}

/** Indicative capital planning figures from the EVCI Master Plan (Oct 2024) — planning use only. */
export const COST_MODEL = {
  ac22: { label: "AC 22 kW dual outlet", usd: 6500 },
  dc60: { label: "DC fast 60 kW", usd: 42000 },
  dc150: { label: "DC ultra-fast 150 kW", usd: 95000 },
  civilsPerBay: 3500,
  gridConnection: 18000,
};

export function indicativeBudget(a: ProjectAnswers) {
  const unit = a.maxKw >= 120 ? COST_MODEL.dc150 : a.maxKw >= 50 ? COST_MODEL.dc60 : COST_MODEL.ac22;
  const hardware = unit.usd * Math.max(1, a.chargePoints);
  const civils = COST_MODEL.civilsPerBay * Math.max(1, a.chargePoints);
  const grid = LICENSABLE.includes(a.kind) ? COST_MODEL.gridConnection : 2500;
  return { unit, hardware, civils, grid, total: hardware + civils + grid };
}
