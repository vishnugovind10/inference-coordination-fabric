import type {
  CoordinationInput,
  HeatmapZone,
  HeatState,
  NodeCategory,
  TopologyNode,
} from "@/types/fabric";
import { buildCongestionHeatmap, heatFromLoad } from "@/lib/congestion-engine";
import { SCENARIO_SIGNALS } from "@/lib/coordination-engine/catalog";
import { boundedJitter, clamp, deterministicSeed } from "@/lib/coordination-engine/random";
import type { PressureProfile } from "@/lib/pressure-engine";

const categoryRole: Record<NodeCategory, string> = {
  "compute-cluster": "Compute supply cluster",
  "routing-hub": "Inference routing exchange",
  "coordination-layer": "Allocation clearing layer",
  "congestion-zone": "Pressure accumulation zone",
  "workload-domain": "Demand workload domain",
  "enterprise-demand-zone": "Enterprise demand surface",
  "fragmented-region": "Partially synchronized region",
  "latency-region": "Latency-sensitive region",
  "inference-corridor": "Inference corridor",
};

export function buildTopology(
  input: CoordinationInput,
  profile: PressureProfile,
): { nodes: TopologyNode[]; heatmap: HeatmapZone[] } {
  const scenario = SCENARIO_SIGNALS[input.scenario];
  const seed = deterministicSeed([
    input.scenario,
    input.pressure,
    input.workload,
    input.drift,
    input.iteration,
    input.event,
    input.allocationMechanism,
  ]);
  const metrics = profile.metrics;
  const workloadCount = 5 + Math.min(2, profile.pressureIndex + Math.max(0, profile.driftIndex - 1));
  const workloads = [...scenario.workloads];

  while (workloads.length < workloadCount) {
    workloads.push(`Demand Cell ${workloads.length + 1}`);
  }

  const nodes: TopologyNode[] = [
    node("coordination-core", "Coordination Core", "coordination-layer", 520, 322, metrics.coordinationStability),
    node("allocation-plane", input.allocationMechanism, "coordination-layer", 520, 120, profile.corridorPrivilege),
    node("queue-frontier", "Queue Frontier", "congestion-zone", 520, 520, metrics.queueInstability),
    node("routing-west", "Route Hub W", "routing-hub", 235, 235, metrics.routingConcentration),
    node("routing-east", "Route Hub E", "routing-hub", 805, 235, metrics.routingConcentration + 4),
    node("routing-south", "Route Hub S", "routing-hub", 680, 450, metrics.congestionLoad),
    node("compute-west", "GPU Cluster W", "compute-cluster", 110, 105, metrics.infrastructureStress),
    node("compute-east", "GPU Cluster E", "compute-cluster", 930, 105, metrics.infrastructureStress + 5),
    node("compute-reserve", "Reserve Compute", "compute-cluster", 910, 505, metrics.throughputEfficiency),
    node("corridor-alpha", "Corridor Alpha", "inference-corridor", 350, 170, profile.corridorPrivilege),
    node("corridor-beta", "Corridor Beta", "inference-corridor", 690, 170, profile.corridorPrivilege + 5),
    node("corridor-delta", "Recovery Corridor", "inference-corridor", 720, 610, metrics.throughputEfficiency),
    node("latency-edge", "Latency Edge", "latency-region", 155, 545, metrics.latencyPressure),
    node("enterprise-zone", "Enterprise SLA Zone", "enterprise-demand-zone", 900, 330, metrics.infrastructureStress),
  ];

  if (metrics.congestionLoad > 54 || input.event) {
    nodes.push(
      node("congestion-shelf", "Congestion Shelf", "congestion-zone", 520, 220, metrics.congestionLoad),
    );
  }

  if (metrics.executionFragmentation > 58 || input.event === "Infrastructure fragmentation") {
    nodes.push(
      node("fragmented-region", "Fragmented Region", "fragmented-region", 310, 510, metrics.executionFragmentation),
    );
  }

  workloads.slice(0, workloadCount).forEach((workload, index) => {
    const angle = (Math.PI * 2 * index) / workloadCount - Math.PI / 2;
    const radiusX = 430 + profile.pressureIndex * 18;
    const radiusY = 285 + profile.driftIndex * 10;
    const x =
      520 +
      Math.cos(angle) * radiusX +
      boundedJitter(seed + index * 53, 24 + profile.instability / 5);
    const y =
      330 +
      Math.sin(angle) * radiusY +
      boundedJitter(seed + index * 79, 20 + profile.instability / 5);
    const load = clamp(
      25 +
        profile.pressureIndex * 11 +
        profile.workloadIndex * 6 +
        index * 4 +
        metrics.syntheticLoadRatio * 0.12,
    );

    nodes.push(node(`workload-${index}`, workload, "workload-domain", x, y, load));
  });

  return {
    nodes,
    heatmap: buildCongestionHeatmap(input, profile),
  };
}

function node(
  id: string,
  label: string,
  category: NodeCategory,
  x: number,
  y: number,
  load: number,
): TopologyNode {
  const heat = heatForNode(category, load);

  return {
    id,
    type: "fabricNode",
    position: { x, y },
    data: {
      label,
      category,
      role: categoryRole[category],
      load: clamp(load),
      heat,
      detail: detailFor(category, heat),
      signals: signalsFor(category, heat),
    },
  };
}

function heatForNode(category: NodeCategory, load: number): HeatState {
  if (category === "fragmented-region") return "fragmented";
  if (category === "routing-hub" && load > 78) return "captured";
  return heatFromLoad(load);
}

function detailFor(category: NodeCategory, heat: HeatState) {
  const state =
    heat === "stable"
      ? "absorbing local pressure"
      : heat === "congested"
        ? "propagating queue pressure"
        : heat === "captured"
          ? "concentrating privileged routing"
          : "operating with delayed synchronization";

  return `${categoryRole[category]} ${state}.`;
}

function signalsFor(category: NodeCategory, heat: HeatState) {
  if (category === "inference-corridor") {
    return ["throughput lane", "latency coloration", "adaptive rerouting"];
  }

  if (category === "fragmented-region") {
    return ["partition boundary", "regional imbalance", "coordination lag"];
  }

  if (heat === "captured") {
    return ["routing capture", "privileged clearing", "market structure"];
  }

  if (heat === "congested") {
    return ["queue spillover", "load propagation", "capacity scarcity"];
  }

  return ["local clearing", "bounded contention", "legible coordination"];
}
