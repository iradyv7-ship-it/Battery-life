import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

export default defineTool({
  name: "search_battery_registry",
  title: "Search battery registry",
  description:
    "Search the UZA battery registry by id, chemistry, custodian or status, and return open recall/safety notices.",
  inputSchema: {
    query: z.string().optional().describe("Free-text query matched against registry records."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query }) => {
    const m = await import("../../uza-battery.server");
    const result = { batteries: m.listBatteries(query), recalls: m.listRecalls() };
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      structuredContent: result,
    };
  },
});
