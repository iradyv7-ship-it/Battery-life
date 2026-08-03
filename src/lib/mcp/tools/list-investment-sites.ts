import { defineTool } from "@lovable.dev/mcp-js";

export default defineTool({
  name: "list_investment_sites",
  title: "List investment sites",
  description:
    "List UZA station investment opportunities and their stage: open for investment, allocated, under construction or operational, with cost, projected revenue and investor share.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async () => {
    const { getSites } = await import("../../uza-store.server");
    const sites = getSites();
    return {
      content: [{ type: "text", text: JSON.stringify(sites, null, 2) }],
      structuredContent: { sites },
    };
  },
});
