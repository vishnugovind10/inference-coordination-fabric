import type {
  CoordinationInput,
  EmergentRegime,
  InfrastructureState,
  OperationalMetrics,
  TrajectoryMode,
} from "@/types/fabric";
import { clamp } from "@/lib/coordination-engine/random";

export function resolveInfrastructureState(
  metrics: OperationalMetrics,
  input: CoordinationInput,
): InfrastructureState {
  if (
    input.event === "Routing cartelization" ||
    metrics.inferenceCaptureIndex > 78 ||
    metrics.routingConcentration > 84
  ) {
    return "Captured";
  }

  if (
    input.event === "Infrastructure fragmentation" ||
    input.event === "Coordination partition" ||
    metrics.executionFragmentation > 76
  ) {
    return "Fragmented";
  }

  if (
    metrics.congestionLoad > 80 ||
    metrics.queueInstability > 82 ||
    metrics.infrastructureStress > 85
  ) {
    return "Saturated";
  }

  if (
    metrics.infrastructureStress > 50 ||
    metrics.routingConcentration > 54 ||
    metrics.latencyPressure > 58
  ) {
    return "Contested";
  }

  return "Stable";
}

export function resolveTrajectory(
  metrics: OperationalMetrics,
  input: CoordinationInput,
  state: InfrastructureState,
): TrajectoryMode {
  if (state === "Captured") return "Infrastructure Capture";
  if (state === "Fragmented") return "Fragmented Coordination";
  if (metrics.queueInstability > 86 && metrics.congestionLoad > 78) {
    return "Coordination Failure Cascade";
  }
  if (metrics.syntheticLoadRatio > 72 && input.allocationMechanism !== "Adaptive Allocation") {
    return "Synthetic Equilibrium";
  }
  if (metrics.routingConcentration > 72) return "Routing Centralization";
  if (metrics.congestionLoad > 74) return "Congestion Spiral";
  if (input.allocationMechanism === "Adaptive Allocation" && metrics.throughputEfficiency > 54) {
    return "Throughput Recovery";
  }
  return "Adaptive Stabilization";
}

export function resolveRegimes(
  metrics: OperationalMetrics,
  input: CoordinationInput,
): EmergentRegime[] {
  const regimes: EmergentRegime[] = [];

  if (metrics.congestionLoad > 64) {
    regimes.push({
      name: "Congestion Dominance Regime",
      summary: "Routing decisions are shaped more by saturation than demand class.",
      intensity: metrics.congestionLoad,
    });
  }

  if (metrics.routingConcentration > 66 || input.event === "Routing cartelization") {
    regimes.push({
      name: "Routing Capture Regime",
      summary: "A small set of corridors begins absorbing privileged inference flow.",
      intensity: metrics.routingConcentration,
    });
  }

  if (metrics.executionFragmentation > 62) {
    regimes.push({
      name: "Fragmented Coordination Regime",
      summary: "Coordination domains split into partially synchronized routing surfaces.",
      intensity: metrics.executionFragmentation,
    });
  }

  if (metrics.latencyPressure > 66 || input.event === "Latency capture event") {
    regimes.push({
      name: "Latency Capture Regime",
      summary: "Low-latency paths gain structural advantage over neutral queue access.",
      intensity: metrics.latencyPressure,
    });
  }

  if (metrics.infrastructureStress > 70 && metrics.routingConcentration > 52) {
    regimes.push({
      name: "Infrastructure Stratification Regime",
      summary: "Demand separates into protected corridors and residual capacity.",
      intensity: clamp((metrics.infrastructureStress + metrics.routingConcentration) / 2),
    });
  }

  if (metrics.queueInstability > 78) {
    regimes.push({
      name: "Queue Collapse Regime",
      summary: "Backlog feedback overwhelms normal clearing discipline.",
      intensity: metrics.queueInstability,
    });
  }

  if (metrics.syntheticLoadRatio > 66) {
    regimes.push({
      name: "Synthetic Equilibrium Regime",
      summary: "Synthetic demand becomes a persistent structural load rather than a transient shock.",
      intensity: metrics.syntheticLoadRatio,
    });
  }

  if (metrics.trustDegradation > 58) {
    regimes.push({
      name: "Coordination Hollowing Regime",
      summary: "The fabric continues operating while shared coordination confidence erodes.",
      intensity: metrics.trustDegradation,
    });
  }

  if (regimes.length === 0) {
    regimes.push({
      name: "Congestion Dominance Regime",
      summary: "Local contention remains bounded and congestion does not yet dominate allocation.",
      intensity: clamp(100 - metrics.coordinationStability, 8, 42),
    });
  }

  return regimes.sort((left, right) => right.intensity - left.intensity).slice(0, 4);
}
