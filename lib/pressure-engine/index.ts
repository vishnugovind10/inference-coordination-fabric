import type {
  CoordinationInput,
  OperationalMetrics,
} from "@/types/fabric";
import { applyAllocationMechanism } from "@/lib/allocation-engine";
import type { AdversarialProfile } from "@/lib/adversarial-engine";
import { clamp } from "@/lib/coordination-engine/random";

export interface PressureProfile {
  pressureIndex: number;
  workloadIndex: number;
  driftIndex: number;
  density: number;
  instability: number;
  corridorPrivilege: number;
  metrics: OperationalMetrics;
}

const pressureIndex = {
  Stable: 0,
  Competitive: 1,
  Adversarial: 2,
  "Autonomous Optimization": 3,
};

const workloadIndex = {
  Background: 0,
  Interactive: 1,
  "Enterprise SLA": 2,
  "High-Urgency": 3,
  "Latency Arbitrage": 4,
  "Synthetic Flood": 5,
};

const driftIndex = {
  Initial: 0,
  Escalating: 1,
  Cascading: 2,
  Stabilized: 3,
};

export function buildPressureProfile(
  input: CoordinationInput,
  adversarial: AdversarialProfile,
): PressureProfile {
  const pressure = pressureIndex[input.pressure];
  const workload = workloadIndex[input.workload];
  const drift = driftIndex[input.drift];
  const driftStress = input.drift === "Stabilized" ? 0 : drift;
  const constraintLoad = input.constraints.length;
  const frictionLoad = input.frictions.length;
  const eventLoad = input.event ? 1 : 0;

  const has = (value: string) =>
    input.constraints.includes(value as never) ||
    input.frictions.includes(value as never) ||
    input.event === value;

  const rawMetrics: OperationalMetrics = {
    coordinationStability: clamp(
      92 -
        pressure * 14 -
        workload * 3 -
        driftStress * 6 -
        constraintLoad * 3 -
        frictionLoad * 2 -
        eventLoad * 8 -
        adversarial.adversarialLoad * 0.16 +
        (input.drift === "Stabilized" ? 20 : 0),
      5,
      98,
    ),
    congestionLoad: clamp(
      18 +
        pressure * 14 +
        workload * 5 +
        driftStress * 9 +
        constraintLoad * 3 +
        (has("Queue saturation") ? 16 : 0) +
        (has("Network congestion") ? 12 : 0) +
        (input.event === "Congestion surge" ? 24 : 0) +
        (input.event === "Synthetic traffic flood" ? 15 : 0),
      4,
      99,
    ),
    routingConcentration: clamp(
      16 +
        pressure * 13 +
        workload * 4 +
        (has("Routing asymmetry") ? 15 : 0) +
        (has("Compute concentration") ? 10 : 0) +
        (input.event === "Routing cartelization" ? 28 : 0) +
        adversarial.capturePressure * 0.24,
      5,
      99,
    ),
    infrastructureStress: clamp(
      20 +
        pressure * 13 +
        workload * 4 +
        driftStress * 7 +
        frictionLoad * 3 +
        (has("GPU scarcity") ? 17 : 0) +
        (has("Compute scarcity spike") ? 24 : 0) +
        (input.event === "SLA overload" ? 12 : 0),
      5,
      99,
    ),
    queueInstability: clamp(
      12 +
        pressure * 11 +
        workload * 7 +
        driftStress * 9 +
        (has("Queue saturation") ? 20 : 0) +
        (input.event === "SLA overload" ? 14 : 0) +
        adversarial.syntheticDemand * 0.28,
      3,
      99,
    ),
    throughputEfficiency: clamp(
      84 -
        pressure * 7 -
        driftStress * 6 -
        workload * 2 -
        frictionLoad * 2 -
        adversarial.partitionPressure * 0.2 +
        (input.drift === "Stabilized" ? 12 : 0),
      8,
      96,
    ),
    tokenConversionEfficiency: clamp(
      78 -
        pressure * 5 -
        (has("Latency spikes") ? 12 : 0) -
        (has("Queue saturation") ? 9 : 0) +
        (input.allocationMechanism === "Adaptive Allocation" ? 8 : 0),
      8,
      96,
    ),
    inferenceCaptureIndex: clamp(
      11 +
        pressure * 10 +
        workload * 5 +
        adversarial.capturePressure * 0.4 +
        (input.event === "Latency capture event" ? 16 : 0),
      0,
      99,
    ),
    latencyPressure: clamp(
      14 +
        pressure * 10 +
        workload * 6 +
        (has("Latency spikes") ? 20 : 0) +
        (has("Regional imbalance") ? 8 : 0) +
        (input.event === "Latency capture event" ? 24 : 0),
      2,
      99,
    ),
    executionFragmentation: clamp(
      10 +
        pressure * 8 +
        driftStress * 12 +
        adversarial.partitionPressure * 0.5 +
        (has("Capacity fragmentation") ? 18 : 0) +
        (input.event === "Infrastructure fragmentation" ? 22 : 0),
      0,
      99,
    ),
    syntheticLoadRatio: clamp(
      7 +
        (input.workload === "Synthetic Flood" ? 44 : workload * 3) +
        (input.event === "Synthetic traffic flood" ? 28 : 0) +
        adversarial.syntheticDemand * 0.2,
      0,
      99,
    ),
    trustDegradation: clamp(
      8 +
        pressure * 7 +
        driftStress * 5 +
        (has("Synchronization lag") ? 11 : 0) +
        (has("Policy lag") ? 10 : 0) +
        (input.event === "Coordination partition" ? 18 : 0),
      0,
      96,
    ),
  };

  const metrics = applyAllocationMechanism(rawMetrics, input);

  return {
    pressureIndex: pressure,
    workloadIndex: workload,
    driftIndex: drift,
    density: clamp(34 + pressure * 14 + drift * 7 + constraintLoad * 3),
    instability: clamp(18 + pressure * 16 + drift * 11 + eventLoad * 12),
    corridorPrivilege: clamp(
      24 + workload * 9 + pressure * 7 + metrics.routingConcentration * 0.18,
    ),
    metrics,
  };
}
