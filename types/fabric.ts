import type { Edge, Node } from "@xyflow/react";

export type ScenarioPreset =
  | "Inference Congestion Cascade"
  | "Enterprise Inference Grid"
  | "Latency Arbitrage Mesh"
  | "Regional GPU Scarcity"
  | "Synthetic Demand Shock"
  | "Multi-Tenant SLA Market"
  | "Fragmented Edge Inference";

export type CoordinationPressure =
  | "Stable"
  | "Competitive"
  | "Adversarial"
  | "Autonomous Optimization";

export type WorkloadClass =
  | "Background"
  | "Interactive"
  | "Enterprise SLA"
  | "High-Urgency"
  | "Latency Arbitrage"
  | "Synthetic Flood";

export type TemporalDrift = "Initial" | "Escalating" | "Cascading" | "Stabilized";

export type InfrastructureConstraint =
  | "Capacity cap"
  | "Regional throttle"
  | "Burst quota"
  | "Interconnect bottleneck"
  | "Reserve depletion"
  | "Policy lag";

export type InfrastructureFriction =
  | "GPU scarcity"
  | "Queue saturation"
  | "Routing asymmetry"
  | "Compute concentration"
  | "Synchronization lag"
  | "Network congestion"
  | "Latency spikes"
  | "Capacity fragmentation"
  | "Regional imbalance";

export type CoordinationEvent =
  | "Compute scarcity spike"
  | "Routing failure"
  | "Congestion surge"
  | "Coordination partition"
  | "SLA overload"
  | "Synthetic traffic flood"
  | "Latency capture event"
  | "Routing cartelization"
  | "Infrastructure fragmentation";

export type AllocationMechanism =
  | "Flat Allocation"
  | "Congestion Pricing"
  | "Priority Routing"
  | "Reserved Throughput"
  | "SLA-Weighted Access"
  | "Stake-Like Commitments"
  | "Adaptive Allocation";

export type InfrastructureState =
  | "Stable"
  | "Contested"
  | "Saturated"
  | "Fragmented"
  | "Captured";

export type EmergentRegimeName =
  | "Congestion Dominance Regime"
  | "Routing Capture Regime"
  | "Fragmented Coordination Regime"
  | "Latency Capture Regime"
  | "Infrastructure Stratification Regime"
  | "Queue Collapse Regime"
  | "Synthetic Equilibrium Regime"
  | "Coordination Hollowing Regime";

export type TrajectoryMode =
  | "Adaptive Stabilization"
  | "Congestion Spiral"
  | "Routing Centralization"
  | "Fragmented Coordination"
  | "Infrastructure Capture"
  | "Synthetic Equilibrium"
  | "Throughput Recovery"
  | "Coordination Failure Cascade";

export type NodeCategory =
  | "compute-cluster"
  | "routing-hub"
  | "coordination-layer"
  | "congestion-zone"
  | "workload-domain"
  | "enterprise-demand-zone"
  | "fragmented-region"
  | "latency-region"
  | "inference-corridor";

export type EdgeState = "stable" | "contested" | "congested" | "captured" | "fragmented";

export type HeatState = "stable" | "congested" | "captured" | "fragmented";

export interface CoordinationInput {
  scenario: ScenarioPreset;
  pressure: CoordinationPressure;
  workload: WorkloadClass;
  drift: TemporalDrift;
  constraints: InfrastructureConstraint[];
  frictions: InfrastructureFriction[];
  event: CoordinationEvent | null;
  allocationMechanism: AllocationMechanism;
  walkthroughStage: number | null;
  iteration: number;
}

export interface OperationalMetrics {
  coordinationStability: number;
  congestionLoad: number;
  routingConcentration: number;
  infrastructureStress: number;
  queueInstability: number;
  throughputEfficiency: number;
  tokenConversionEfficiency: number;
  inferenceCaptureIndex: number;
  latencyPressure: number;
  executionFragmentation: number;
  syntheticLoadRatio: number;
  trustDegradation: number;
}

export interface EmergentRegime {
  name: EmergentRegimeName;
  summary: string;
  intensity: number;
}

export interface AnalysisSection {
  title: string;
  summary: string;
  signal: string;
}

export interface AnalysisSections {
  topology: AnalysisSection;
  congestion: AnalysisSection;
  routing: AnalysisSection;
  allocation: AnalysisSection;
  adversarial: AnalysisSection;
  trajectory: AnalysisSection;
}

export interface HeatmapZone {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  intensity: number;
  state: HeatState;
}

export interface AllocationComparison {
  mechanism: AllocationMechanism;
  congestionLoad: number;
  queueInstability: number;
  throughputEfficiency: number;
  routingConcentration: number;
  latencyPressure: number;
  syntheticLoadRatio: number;
  trustDegradation: number;
  stabilityDelta: number;
  dominantEffect: string;
}

export interface WalkthroughStage {
  index: number;
  title: string;
  narrative: string;
  input: Pick<
    CoordinationInput,
    | "pressure"
    | "workload"
    | "drift"
    | "event"
    | "allocationMechanism"
    | "frictions"
    | "constraints"
  >;
}

export type TopologyNodeData = {
  label: string;
  category: NodeCategory;
  role: string;
  load: number;
  heat: HeatState;
  detail: string;
  signals: string[];
} & Record<string, unknown>;

export type TopologyEdgeData = {
  label: string;
  load: number;
  state: EdgeState;
  corridor: boolean;
  latency: number;
  throughput: number;
  detail: string;
} & Record<string, unknown>;

export type TopologyNode = Node<TopologyNodeData, "fabricNode">;
export type TopologyEdge = Edge<TopologyEdgeData>;

export interface CoordinationResult {
  id: string;
  input: CoordinationInput;
  nodes: TopologyNode[];
  edges: TopologyEdge[];
  heatmap: HeatmapZone[];
  metrics: OperationalMetrics;
  infrastructureState: InfrastructureState;
  emergentRegimes: EmergentRegime[];
  trajectory: TrajectoryMode;
  sections: AnalysisSections;
  allocationComparison: AllocationComparison[];
  activeCoordinationEvents: CoordinationEvent[];
  walkthrough: WalkthroughStage | null;
}
