import { defineTool } from "@lovable.dev/mcp-js";

export default defineTool({
  name: "circularity_metrics",
  title: "Circularity metrics",
  description:
    "Regulator-facing circularity metrics: registered kWh, quarantined packs, second-life capacity deployed, material recovered, take-back rate, CO2e avoided and open recalls.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async () => {
    const { circularity } = await import("../../uza-battery.server");
    const metrics = circularity();
    return {
      content: [{ type: "text", text: JSON.stringify(metrics, null, 2) }],
      structuredContent: { metrics },
    };
  },
});
