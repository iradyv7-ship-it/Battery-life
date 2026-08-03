import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

export default defineTool({
  name: "list_charging_stations",
  title: "List charging stations",
  description:
    "List UZA charging and battery-swapping stations in Rwanda with live availability, tariff, uptime and district. Optionally filter by district or status.",
  inputSchema: {
    district: z.string().optional().describe("Filter by district, e.g. Gasabo, Kicukiro, Nyarugenge."),
    status: z
      .enum(["available", "occupied", "maintenance"])
      .optional()
      .describe("Filter by current station status."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ district, status }) => {
    const { getStations } = await import("../../uza-store.server");
    const stations = getStations().filter(
      (s) =>
        (!district || s.district.toLowerCase() === district.toLowerCase()) &&
        (!status || s.status === status),
    );
    return {
      content: [{ type: "text", text: JSON.stringify(stations, null, 2) }],
      structuredContent: { stations },
    };
  },
});
