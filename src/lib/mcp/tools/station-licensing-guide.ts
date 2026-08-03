import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

export default defineTool({
  name: "station_licensing_guide",
  title: "Charging station licensing guide",
  description:
    "Given a proposed charging or battery-swapping project in Rwanda, return whether a RURA licence is required, the permitting steps by institution, the documents needed, ongoing service obligations and an indicative capital budget (Regulation No 011/ENERGY/RURA/2026).",
  inputSchema: {
    kind: z
      .enum([
        "public_station",
        "private_property_point",
        "charging_swap",
        "non_charging_swap",
        "private_use",
        "home_use",
      ])
      .describe("Type of project."),
    site: z.enum(["greenfield", "existing_building"]).default("greenfield"),
    commercial: z.boolean().default(true).describe("Charging is sold to third parties."),
    district: z.string().default("Gasabo"),
    chargePoints: z.number().default(2),
    maxKw: z.number().default(50),
    hasDcFast50: z.boolean().default(true),
    connectorFamilies: z.number().default(2),
    atPetrolStation: z.boolean().default(false),
    swapBays: z.number().default(0),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (input) => {
    const m = await import("../../uza-licensing");
    const answers = input as never;
    const result = {
      licenceRequired: m.LICENSABLE.includes(input.kind),
      requirements: m.requirementsFor(answers),
      steps: m.stepsFor(answers),
      obligations: m.obligationsFor(answers),
      budget: m.indicativeBudget(answers),
    };
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      structuredContent: result,
    };
  },
});
