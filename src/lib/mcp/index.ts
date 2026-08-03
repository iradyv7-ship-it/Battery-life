import { defineMcp } from "@lovable.dev/mcp-js";

import circularityMetrics from "./tools/circularity-metrics";
import gradeBattery from "./tools/grade-battery";
import listInvestmentSites from "./tools/list-investment-sites";
import listStations from "./tools/list-stations";
import searchBatteryRegistry from "./tools/search-battery-registry";
import stationLicensingGuide from "./tools/station-licensing-guide";

export default defineMcp({
  name: "battery-value-strategy",
  title: "Battery Value Strategy",
  version: "0.1.0",
  instructions:
    "Tools for the UZA Rwanda EV charging and battery value-chain platform. Use `list_charging_stations` for live station availability, `list_investment_sites` for station investment opportunities, `search_battery_registry` for battery records and recalls, `circularity_metrics` for stewardship KPIs, `grade_battery` to grade a pack, and `station_licensing_guide` for RURA licensing and permitting guidance.",
  tools: [
    listStations,
    listInvestmentSites,
    searchBatteryRegistry,
    circularityMetrics,
    gradeBattery,
    stationLicensingGuide,
  ] as never,
});
