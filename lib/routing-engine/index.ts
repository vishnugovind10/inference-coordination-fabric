import { MarkerType } from "@xyflow/react";
import type {
  CoordinationInput,
  EdgeState,
  TopologyEdge,
  TopologyNode,
} from "@/types/fabric";
import { clamp, deterministicSeed, seededRandom } from "@/lib/coordination-engine/random";
import type { PressureProfile } from "@/lib/pressure-engine";

export function buildRoutes(
  input: CoordinationInput,
  profile: PressureProfile,
  nodes: TopologyNode[],
): TopologyEdge[] {
  const random = seededRandom(
    deterministicSeed([
      input.scenario,
      input.pressure,
      input.workload,
      input.drift,
      input.event,
      input.allocationMechanism,
      input.iteration,
      input.frictions,
      input.constraints,
    ]),
  );
  const metrics = profile.metrics;
  const edges: TopologyEdge[] = [];
  const workloads = nodes.filter((node) => node.data.category === "workload-domain");
  const ingressTargets = ["routing-west", "routing-east", "routing-south"];

  workloads.forEach((workload, index) => {
    const target =
      ingressTargets[
        (index + profile.pressureIndex + Math.floor(random() * ingressTargets.length)) %
          ingressTargets.length
      ];

    edges.push(
      edge(
        workload.id,
        target,
        clamp(workload.data.load + profile.workloadIndex * 3 + random() * 10),
        false,
        "workload ingress",
      ),
    );
  });

  edges.push(
    edge("compute-west", "routing-west", metrics.infrastructureStress, false, "compute supply lane"),
    edge("compute-east", "routing-east", metrics.infrastructureStress + 4, false, "compute supply lane"),
    edge("compute-reserve", "routing-south", metrics.throughputEfficiency, false, "reserve recovery lane"),
    edge("routing-west", "corridor-alpha", metrics.routingConcentration, true, "western inference corridor"),
    edge("routing-east", "corridor-beta", metrics.routingConcentration + 6, true, "eastern inference corridor"),
    edge("corridor-alpha", "coordination-core", profile.corridorPrivilege + 4, true, "priority clearing lane"),
    edge("corridor-beta", "coordination-core", profile.corridorPrivilege + 8, true, "latency-sensitive clearing lane"),
    edge("coordination-core", "queue-frontier", metrics.queueInstability, true, "queue clearing boundary"),
    edge("allocation-plane", "coordination-core", metrics.coordinationStability, true, "allocation control signal"),
    edge("enterprise-zone", "routing-east", metrics.infrastructureStress + 8, false, "enterprise SLA ingress"),
    edge("latency-edge", "routing-west", metrics.latencyPressure + 8, true, "latency migration path"),
    edge("routing-south", "corridor-delta", metrics.throughputEfficiency, true, "adaptive recovery corridor"),
    edge("corridor-delta", "queue-frontier", metrics.congestionLoad - 4, true, "throughput recovery path"),
  );

  if (metrics.congestionLoad > 52 || input.event) {
    edges.push(
      edge("congestion-shelf", "coordination-core", metrics.congestionLoad + 10, false, "congestion propagation"),
      edge("congestion-shelf", "corridor-beta", metrics.routingConcentration + 3, true, "corridor displacement"),
      edge("queue-frontier", "routing-south", metrics.queueInstability + 4, false, "queue spillback"),
    );
  }

  if (profile.pressureIndex > 0) {
    edges.push(
      edge("routing-west", "routing-east", metrics.routingConcentration + 7, true, "cross-corridor arbitration"),
      edge("routing-east", "routing-south", metrics.congestionLoad + 4, false, "rerouting spillover"),
    );
  }

  if (nodes.some((node) => node.id === "fragmented-region")) {
    edges.push(
      edge("fragmented-region", "routing-south", metrics.executionFragmentation + 8, false, "partition boundary"),
      edge("fragmented-region", "corridor-delta", metrics.executionFragmentation + 4, true, "delayed recovery path"),
    );
  }

  return edges;
}

function edge(
  source: string,
  target: string,
  rawLoad: number,
  corridor: boolean,
  label: string,
): TopologyEdge {
  const load = clamp(rawLoad);
  const state = stateFromLoad(load, corridor);
  const color = colorForState(state, corridor);
  const width = corridor ? 2.4 + load / 20 : 1.2 + load / 34;

  return {
    id: `${source}-${target}`,
    source,
    target,
    type: "smoothstep",
    animated: load > 34,
    className: `fabric-edge ${state}${corridor ? " corridor" : ""}`,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color,
      width: 16,
      height: 16,
    },
    style: {
      stroke: color,
      strokeWidth: width,
      opacity: corridor ? 0.95 : 0.72,
    },
    data: {
      label,
      load,
      state,
      corridor,
      latency: clamp(100 - load + (corridor ? 12 : 0), 6, 96),
      throughput: clamp(100 - load * 0.55 + (corridor ? 10 : 0), 8, 98),
      detail:
        state === "stable"
          ? "Inference flow remains legible and locally absorbed."
          : state === "contested"
            ? "Inference flow is rerouting through contested capacity."
            : state === "congested"
              ? "Inference flow is amplifying queue pressure across dependent paths."
              : state === "fragmented"
                ? "Inference flow crosses a delayed coordination boundary."
                : "Inference flow is structurally biased toward captured corridors.",
    },
  };
}

function stateFromLoad(load: number, corridor: boolean): EdgeState {
  if (load > 90 && corridor) return "captured";
  if (load > 82) return "congested";
  if (load > 66) return "fragmented";
  if (load > 40) return "contested";
  return "stable";
}

function colorForState(state: EdgeState, corridor: boolean) {
  if (state === "captured") return "#f87171";
  if (state === "fragmented") return "#b7a6ff";
  if (state === "congested") return "#e8c16a";
  if (state === "contested") return corridor ? "#74d8e8" : "#86efac";
  return corridor ? "#9be7c0" : "#a3b18a";
}
