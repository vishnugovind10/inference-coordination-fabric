import type { CoordinationInput } from "@/types/fabric";

export const DEFAULT_COORDINATION_INPUT: CoordinationInput = {
  scenario: "Inference Congestion Cascade",
  pressure: "Competitive",
  workload: "Synthetic Flood",
  drift: "Initial",
  constraints: ["Burst quota"],
  frictions: ["Queue saturation", "Network congestion"],
  event: "Synthetic traffic flood",
  allocationMechanism: "Flat Allocation",
  walkthroughStage: 0,
  iteration: 0,
};
