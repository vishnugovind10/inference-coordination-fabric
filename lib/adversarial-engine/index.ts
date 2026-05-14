import type { CoordinationInput } from "@/types/fabric";
import { clamp } from "@/lib/coordination-engine/random";

export interface AdversarialProfile {
  syntheticDemand: number;
  capturePressure: number;
  partitionPressure: number;
  adversarialLoad: number;
}

export function buildAdversarialProfile(input: CoordinationInput): AdversarialProfile {
  const event = input.event;
  const has = (value: string) =>
    input.frictions.includes(value as never) ||
    input.constraints.includes(value as never);

  const syntheticDemand = clamp(
    (input.workload === "Synthetic Flood" ? 48 : 10) +
      (event === "Synthetic traffic flood" ? 28 : 0) +
      (event === "Congestion surge" ? 8 : 0),
  );

  const capturePressure = clamp(
    (input.pressure === "Adversarial" ? 30 : 0) +
      (input.pressure === "Autonomous Optimization" ? 18 : 0) +
      (input.workload === "Latency Arbitrage" ? 22 : 0) +
      (event === "Routing cartelization" ? 36 : 0) +
      (event === "Latency capture event" ? 25 : 0) +
      (has("Routing asymmetry") ? 10 : 0),
  );

  const partitionPressure = clamp(
    (input.drift === "Cascading" ? 24 : 0) +
      (event === "Coordination partition" ? 34 : 0) +
      (event === "Infrastructure fragmentation" ? 36 : 0) +
      (has("Capacity fragmentation") ? 22 : 0) +
      (has("Regional imbalance") ? 10 : 0),
  );

  return {
    syntheticDemand,
    capturePressure,
    partitionPressure,
    adversarialLoad: clamp((syntheticDemand + capturePressure + partitionPressure) / 3),
  };
}
