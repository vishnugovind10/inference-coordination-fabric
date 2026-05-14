import type { CoordinationInput, HeatState, HeatmapZone } from "@/types/fabric";
import type { PressureProfile } from "@/lib/pressure-engine";

export function heatFromLoad(load: number): HeatState {
  if (load > 82) return "captured";
  if (load > 64) return "congested";
  return "stable";
}

export function buildCongestionHeatmap(
  input: CoordinationInput,
  profile: PressureProfile,
): HeatmapZone[] {
  const metrics = profile.metrics;
  const zones: HeatmapZone[] = [
    {
      id: "gpu-scarcity-field",
      label: "GPU scarcity field",
      x: 8,
      y: 12,
      width: 28,
      height: 32,
      intensity: metrics.infrastructureStress,
      state: heatFromLoad(metrics.infrastructureStress),
    },
    {
      id: "queue-saturation-field",
      label: "queue saturation field",
      x: 37,
      y: 42,
      width: 34,
      height: 34,
      intensity: metrics.queueInstability,
      state: heatFromLoad(metrics.queueInstability),
    },
    {
      id: "routing-capture-field",
      label: "captured routing zone",
      x: 58,
      y: 14,
      width: 32,
      height: 30,
      intensity: metrics.routingConcentration,
      state: metrics.routingConcentration > 76 ? "captured" : heatFromLoad(metrics.routingConcentration),
    },
    {
      id: "latency-pressure-field",
      label: "latency pressure zone",
      x: 18,
      y: 62,
      width: 28,
      height: 24,
      intensity: metrics.latencyPressure,
      state: heatFromLoad(metrics.latencyPressure),
    },
  ];

  if (
    input.event === "Infrastructure fragmentation" ||
    input.event === "Coordination partition" ||
    metrics.executionFragmentation > 62
  ) {
    zones.push({
      id: "fragmented-coordination-field",
      label: "fragmented coordination zone",
      x: 55,
      y: 58,
      width: 34,
      height: 28,
      intensity: metrics.executionFragmentation,
      state: "fragmented",
    });
  }

  return zones;
}
