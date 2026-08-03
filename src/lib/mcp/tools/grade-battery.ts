import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

export default defineTool({
  name: "grade_battery",
  title: "Grade a battery pack",
  description:
    "Grade an EV battery pack from its state-of-health, cell imbalance and incident history, returning the UZA grade and recommended lifecycle path (reuse, second life, recycle).",
  inputSchema: {
    soh: z.number().describe("State of health, percent (0-100)."),
    imbalance: z.number().describe("Cell imbalance in millivolts."),
    accident: z.boolean().default(false).describe("Pack was in a vehicle accident."),
    flood: z.boolean().default(false).describe("Pack was flood exposed."),
    fire: z.boolean().default(false).describe("Pack shows thermal or fire damage."),
    recall: z.boolean().default(false).describe("Pack is covered by an open recall."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (input) => {
    const { gradeBattery } = await import("../../uza-grading");
    const grade = gradeBattery(input as never);
    return {
      content: [{ type: "text", text: JSON.stringify(grade, null, 2) }],
      structuredContent: { grade },
    };
  },
});
