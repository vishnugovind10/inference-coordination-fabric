import type {
  AllocationMechanism,
  CoordinationEvent,
  CoordinationPressure,
  InfrastructureConstraint,
  InfrastructureFriction,
  ScenarioPreset,
  TemporalDrift,
  WalkthroughStage,
  WorkloadClass,
} from "@/types/fabric";

export const SCENARIO_PRESETS = [
  "Inference Congestion Cascade",
  "Enterprise Inference Grid",
  "Latency Arbitrage Mesh",
  "Regional GPU Scarcity",
  "Synthetic Demand Shock",
  "Multi-Tenant SLA Market",
  "Fragmented Edge Inference",
] as const satisfies readonly ScenarioPreset[];

export const COORDINATION_PRESSURES = [
  "Stable",
  "Competitive",
  "Adversarial",
  "Autonomous Optimization",
] as const satisfies readonly CoordinationPressure[];

export const WORKLOAD_CLASSES = [
  "Background",
  "Interactive",
  "Enterprise SLA",
  "High-Urgency",
  "Latency Arbitrage",
  "Synthetic Flood",
] as const satisfies readonly WorkloadClass[];

export const TEMPORAL_DRIFTS = [
  "Initial",
  "Escalating",
  "Cascading",
  "Stabilized",
] as const satisfies readonly TemporalDrift[];

export const INFRASTRUCTURE_CONSTRAINTS = [
  "Capacity cap",
  "Regional throttle",
  "Burst quota",
  "Interconnect bottleneck",
  "Reserve depletion",
  "Policy lag",
] as const satisfies readonly InfrastructureConstraint[];

export const INFRASTRUCTURE_FRICTIONS = [
  "GPU scarcity",
  "Queue saturation",
  "Routing asymmetry",
  "Compute concentration",
  "Synchronization lag",
  "Network congestion",
  "Latency spikes",
  "Capacity fragmentation",
  "Regional imbalance",
] as const satisfies readonly InfrastructureFriction[];

export const COORDINATION_EVENTS = [
  "Compute scarcity spike",
  "Routing failure",
  "Congestion surge",
  "Coordination partition",
  "SLA overload",
  "Synthetic traffic flood",
  "Latency capture event",
  "Routing cartelization",
  "Infrastructure fragmentation",
] as const satisfies readonly CoordinationEvent[];

export const ALLOCATION_MECHANISMS = [
  "Flat Allocation",
  "Congestion Pricing",
  "Priority Routing",
  "Reserved Throughput",
  "SLA-Weighted Access",
  "Stake-Like Commitments",
  "Adaptive Allocation",
] as const satisfies readonly AllocationMechanism[];

export const PRESSURE_DESCRIPTIONS: Record<CoordinationPressure, string> = {
  Stable: "Low contention, legible queues, broad route availability.",
  Competitive:
    "Demand classes begin competing for privileged inference corridors.",
  Adversarial:
    "Synthetic demand and routing pressure distort neutral allocation.",
  "Autonomous Optimization":
    "Local optimization adapts faster than shared coordination context.",
};

export const SCENARIO_SIGNALS: Record<
  ScenarioPreset,
  {
    terrain: string;
    anchor: string;
    workloads: string[];
  }
> = {
  "Inference Congestion Cascade": {
    terrain: "shared GPU corridors, SLA queues, and latency-sensitive spillover",
    anchor: "synthetic demand forcing allocation mechanisms to become market structure",
    workloads: [
      "Batch Flood",
      "Interactive Mesh",
      "SLA Intake",
      "Latency Desk",
      "Recovery Lane",
    ],
  },
  "Enterprise Inference Grid": {
    terrain: "reserved throughput, enterprise priority lanes, and queue clearing",
    anchor: "enterprise demand negotiating shared inference capacity",
    workloads: ["Claims AI", "Support Desk", "Risk Engine", "Search Core", "Audit Lane"],
  },
  "Latency Arbitrage Mesh": {
    terrain: "low-latency corridors, regional hubs, and capture-prone routes",
    anchor: "latency-sensitive workloads migrating toward privileged paths",
    workloads: ["Quote Mesh", "Path Scout", "Edge Bidder", "Fast Lane", "Fallback Cell"],
  },
  "Regional GPU Scarcity": {
    terrain: "regional imbalance, concentrated compute, and delayed clearing",
    anchor: "scarce GPU clusters reshaping inference access",
    workloads: ["West Queue", "East Demand", "North Batch", "South SLA", "Reserve Cell"],
  },
  "Synthetic Demand Shock": {
    terrain: "adversarial bursts, synthetic load, and queue instability",
    anchor: "non-human demand pressure testing allocation resilience",
    workloads: ["Flood Source", "Spam Filter", "Batch Proxy", "Synthetic Relay", "Throttle Cell"],
  },
  "Multi-Tenant SLA Market": {
    terrain: "competing SLA classes, reserved capacity, and price-sensitive deferral",
    anchor: "inference access behaving like scarce economic blockspace",
    workloads: ["Tenant A", "Tenant B", "Critical SLA", "Deferred Batch", "Quota Desk"],
  },
  "Fragmented Edge Inference": {
    terrain: "partitioned regions, synchronization lag, and regional capacity cliffs",
    anchor: "edge inference recovering from fragmented coordination domains",
    workloads: ["Edge North", "Edge South", "Mobile SLA", "Local Cache", "Partition Desk"],
  },
};

export const WALKTHROUGH_STAGES = [
  {
    index: 0,
    title: "Synthetic flood begins",
    narrative: "Synthetic demand enters the shared inference surface before pricing or routing controls respond.",
    input: {
      pressure: "Competitive",
      workload: "Synthetic Flood",
      drift: "Initial",
      event: "Synthetic traffic flood",
      allocationMechanism: "Flat Allocation",
      frictions: ["Queue saturation", "Network congestion"],
      constraints: ["Burst quota"],
    },
  },
  {
    index: 1,
    title: "Queue instability rises",
    narrative: "Backlogs propagate from batch ingress into interactive and enterprise lanes.",
    input: {
      pressure: "Competitive",
      workload: "Synthetic Flood",
      drift: "Escalating",
      event: "Congestion surge",
      allocationMechanism: "Flat Allocation",
      frictions: ["Queue saturation", "Network congestion", "GPU scarcity"],
      constraints: ["Burst quota", "Capacity cap"],
    },
  },
  {
    index: 2,
    title: "Routing concentration emerges",
    narrative: "The topology begins collapsing demand into fewer routing hubs with better clearing probability.",
    input: {
      pressure: "Adversarial",
      workload: "High-Urgency",
      drift: "Escalating",
      event: "Routing cartelization",
      allocationMechanism: "Priority Routing",
      frictions: ["Routing asymmetry", "Compute concentration", "Queue saturation"],
      constraints: ["Interconnect bottleneck", "Capacity cap"],
    },
  },
  {
    index: 3,
    title: "Latency-sensitive workloads migrate",
    narrative: "Interactive and arbitrage workloads abandon neutral paths and crowd low-latency corridors.",
    input: {
      pressure: "Adversarial",
      workload: "Latency Arbitrage",
      drift: "Cascading",
      event: "Latency capture event",
      allocationMechanism: "Priority Routing",
      frictions: ["Latency spikes", "Routing asymmetry", "Regional imbalance"],
      constraints: ["Interconnect bottleneck", "Regional throttle"],
    },
  },
  {
    index: 4,
    title: "Congestion pricing activates",
    narrative: "Price-sensitive deferral absorbs part of the flood and makes scarcity visible to demand classes.",
    input: {
      pressure: "Autonomous Optimization",
      workload: "Enterprise SLA",
      drift: "Cascading",
      event: "SLA overload",
      allocationMechanism: "Congestion Pricing",
      frictions: ["GPU scarcity", "Queue saturation", "Latency spikes"],
      constraints: ["Reserve depletion", "Capacity cap"],
    },
  },
  {
    index: 5,
    title: "Fragmented coordination regime appears",
    narrative: "Regional partitions and delayed synchronization split the inference fabric into partially coherent domains.",
    input: {
      pressure: "Adversarial",
      workload: "Enterprise SLA",
      drift: "Cascading",
      event: "Infrastructure fragmentation",
      allocationMechanism: "SLA-Weighted Access",
      frictions: ["Capacity fragmentation", "Synchronization lag", "Regional imbalance"],
      constraints: ["Regional throttle", "Policy lag"],
    },
  },
  {
    index: 6,
    title: "Infrastructure stabilizes under adaptive allocation",
    narrative: "Adaptive allocation redistributes load across corridors and recovers partial throughput efficiency.",
    input: {
      pressure: "Autonomous Optimization",
      workload: "Interactive",
      drift: "Stabilized",
      event: null,
      allocationMechanism: "Adaptive Allocation",
      frictions: ["Synchronization lag", "Regional imbalance"],
      constraints: ["Policy lag"],
    },
  },
] as const satisfies readonly WalkthroughStage[];
