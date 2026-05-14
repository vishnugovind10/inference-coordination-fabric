import type {
  AnalysisSections,
  CoordinationInput,
  CoordinationResult,
} from "@/types/fabric";
import { compareAllocationMechanisms } from "@/lib/allocation-engine";
import { buildAdversarialProfile } from "@/lib/adversarial-engine";
import { deterministicSeed } from "@/lib/coordination-engine/random";
import { buildPressureProfile } from "@/lib/pressure-engine";
import { buildRoutes } from "@/lib/routing-engine";
import { buildTopology } from "@/lib/topology-engine";
import {
  resolveInfrastructureState,
  resolveRegimes,
  resolveTrajectory,
} from "@/lib/trajectory-engine";
import { SCENARIO_SIGNALS, WALKTHROUGH_STAGES } from "./catalog";
import { coordinationInputSchema } from "./schemas";

export function runCoordinationEngine(input: CoordinationInput): CoordinationResult {
  const parsed = coordinationInputSchema.parse(input);
  const adversarial = buildAdversarialProfile(parsed);
  const baseProfile = buildPressureProfile(
    {
      ...parsed,
      allocationMechanism: "Flat Allocation",
    },
    adversarial,
  );
  const profile = buildPressureProfile(parsed, adversarial);
  const topology = buildTopology(parsed, profile);
  const edges = buildRoutes(parsed, profile, topology.nodes);
  const infrastructureState = resolveInfrastructureState(profile.metrics, parsed);
  const trajectory = resolveTrajectory(profile.metrics, parsed, infrastructureState);
  const emergentRegimes = resolveRegimes(profile.metrics, parsed);
  const id = deterministicSeed([
    parsed.scenario,
    parsed.pressure,
    parsed.workload,
    parsed.drift,
    parsed.constraints,
    parsed.frictions,
    parsed.event,
    parsed.allocationMechanism,
    parsed.walkthroughStage,
    parsed.iteration,
  ]).toString(16);

  return {
    id,
    input: parsed,
    nodes: topology.nodes,
    edges,
    heatmap: topology.heatmap,
    metrics: profile.metrics,
    infrastructureState,
    emergentRegimes,
    trajectory,
    sections: buildSections(parsed, profile, topology.nodes.length, edges.length),
    allocationComparison: compareAllocationMechanisms(baseProfile.metrics, parsed),
    activeCoordinationEvents: parsed.event ? [parsed.event] : [],
    walkthrough:
      parsed.walkthroughStage === null
        ? null
        : WALKTHROUGH_STAGES[parsed.walkthroughStage] ?? null,
  };
}

function buildSections(
  input: CoordinationInput,
  profile: ReturnType<typeof buildPressureProfile>,
  nodeCount: number,
  edgeCount: number,
): AnalysisSections {
  const scenario = SCENARIO_SIGNALS[input.scenario];
  const eventPhrase = input.event
    ? ` The active coordination event is ${input.event.toLowerCase()}.`
    : "";
  const stagePhrase =
    input.walkthroughStage === null
      ? ""
      : ` Walkthrough stage ${input.walkthroughStage + 1} anchors the demo sequence.`;

  return {
    topology: {
      title: "Topology",
      summary: `${nodeCount} infrastructure surfaces form around ${scenario.terrain}.${stagePhrase}`,
      signal: `${input.scenario}: ${scenario.anchor}.`,
    },
    congestion: {
      title: "Congestion",
      summary:
        profile.metrics.congestionLoad > 70
          ? "Congestion is shaping routing behavior before demand can clear normally."
          : "Congestion remains bounded enough for local clearing to stay legible.",
      signal: `Congestion load ${profile.metrics.congestionLoad}/100, queue instability ${profile.metrics.queueInstability}/100.`,
    },
    routing: {
      title: "Routing",
      summary: `${edgeCount} corridors and fallback paths negotiate demand priority.${eventPhrase}`,
      signal: `Routing concentration reads ${profile.metrics.routingConcentration}/100 under ${input.workload.toLowerCase()} workload.`,
    },
    allocation: {
      title: "Allocation",
      summary: `${input.allocationMechanism} determines which demand classes absorb scarcity and which corridors retain clearing priority.`,
      signal: `Throughput efficiency ${profile.metrics.throughputEfficiency}/100; token conversion efficiency ${profile.metrics.tokenConversionEfficiency}/100.`,
    },
    adversarial: {
      title: "Adversarial Demand",
      summary:
        profile.metrics.syntheticLoadRatio > 62
          ? "Synthetic demand is no longer a transient spike; it is part of the operating surface."
          : "Synthetic demand remains visible but not yet structurally dominant.",
      signal: `Synthetic load ratio ${profile.metrics.syntheticLoadRatio}/100; trust degradation ${profile.metrics.trustDegradation}/100.`,
    },
    trajectory: {
      title: "Trajectory",
      summary: `${input.allocationMechanism} projects toward ${resolveTrajectory(
        profile.metrics,
        input,
        resolveInfrastructureState(profile.metrics, input),
      ).toLowerCase()}.`,
      signal: `Temporal drift is ${input.drift.toLowerCase()} with ${input.frictions.length} active frictions.`,
    },
  };
}
