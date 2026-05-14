import type {
  AllocationComparison,
  AllocationMechanism,
  CoordinationInput,
  OperationalMetrics,
} from "@/types/fabric";
import { ALLOCATION_MECHANISMS } from "@/lib/coordination-engine/catalog";
import { clamp } from "@/lib/coordination-engine/random";

type AllocationEffect = {
  congestion: number;
  queue: number;
  throughput: number;
  routing: number;
  latency: number;
  synthetic: number;
  trust: number;
  stability: number;
  effect: string;
};

const effects: Record<AllocationMechanism, AllocationEffect> = {
  "Flat Allocation": {
    congestion: 8,
    queue: 10,
    throughput: -9,
    routing: -4,
    latency: 8,
    synthetic: 8,
    trust: 2,
    stability: -8,
    effect: "Neutral access preserves fairness but absorbs floods poorly.",
  },
  "Congestion Pricing": {
    congestion: -12,
    queue: -11,
    throughput: 8,
    routing: 6,
    latency: -4,
    synthetic: -16,
    trust: 4,
    stability: 9,
    effect: "Scarcity becomes visible and low-value synthetic load recedes.",
  },
  "Priority Routing": {
    congestion: -3,
    queue: -5,
    throughput: 4,
    routing: 18,
    latency: -12,
    synthetic: 2,
    trust: 7,
    stability: -3,
    effect: "Latency improves for privileged lanes while concentration rises.",
  },
  "Reserved Throughput": {
    congestion: -6,
    queue: -4,
    throughput: 10,
    routing: 9,
    latency: -5,
    synthetic: -3,
    trust: 2,
    stability: 6,
    effect: "Committed capacity protects core workloads at the cost of flexibility.",
  },
  "SLA-Weighted Access": {
    congestion: -5,
    queue: -7,
    throughput: 6,
    routing: 12,
    latency: -7,
    synthetic: -6,
    trust: 5,
    stability: 4,
    effect: "Enterprise demand gets clearer clearing priority under stress.",
  },
  "Stake-Like Commitments": {
    congestion: -8,
    queue: -6,
    throughput: 5,
    routing: 14,
    latency: -2,
    synthetic: -12,
    trust: -4,
    stability: 5,
    effect: "Precommitment dampens spam but increases structural privilege.",
  },
  "Adaptive Allocation": {
    congestion: -15,
    queue: -14,
    throughput: 13,
    routing: -7,
    latency: -9,
    synthetic: -9,
    trust: -3,
    stability: 14,
    effect: "Control loops redistribute load and recover partial coordination.",
  },
};

export function applyAllocationMechanism(
  metrics: OperationalMetrics,
  input: CoordinationInput,
): OperationalMetrics {
  return applyEffect(metrics, input.allocationMechanism, input);
}

export function compareAllocationMechanisms(
  baseMetrics: OperationalMetrics,
  input: CoordinationInput,
): AllocationComparison[] {
  return ALLOCATION_MECHANISMS.map((mechanism) => {
    const projected = applyEffect(baseMetrics, mechanism, input);
    const effect = effects[mechanism];

    return {
      mechanism,
      congestionLoad: projected.congestionLoad,
      queueInstability: projected.queueInstability,
      throughputEfficiency: projected.throughputEfficiency,
      routingConcentration: projected.routingConcentration,
      latencyPressure: projected.latencyPressure,
      syntheticLoadRatio: projected.syntheticLoadRatio,
      trustDegradation: projected.trustDegradation,
      stabilityDelta: clamp(
        projected.coordinationStability - baseMetrics.coordinationStability,
        -100,
        100,
      ),
      dominantEffect: effect.effect,
    };
  }).sort((left, right) => right.throughputEfficiency - left.throughputEfficiency);
}

function applyEffect(
  metrics: OperationalMetrics,
  mechanism: AllocationMechanism,
  input: CoordinationInput,
): OperationalMetrics {
  const effect = effects[mechanism];
  const syntheticAmplifier = input.workload === "Synthetic Flood" ? 1.3 : 1;
  const latencyAmplifier = input.workload === "Latency Arbitrage" ? 1.25 : 1;
  const enterpriseAmplifier = input.workload === "Enterprise SLA" ? 1.18 : 1;

  return {
    coordinationStability: clamp(metrics.coordinationStability + effect.stability),
    congestionLoad: clamp(metrics.congestionLoad + effect.congestion * syntheticAmplifier),
    routingConcentration: clamp(metrics.routingConcentration + effect.routing),
    infrastructureStress: clamp(metrics.infrastructureStress + effect.congestion * 0.3),
    queueInstability: clamp(metrics.queueInstability + effect.queue * syntheticAmplifier),
    throughputEfficiency: clamp(metrics.throughputEfficiency + effect.throughput * enterpriseAmplifier),
    tokenConversionEfficiency: clamp(
      metrics.tokenConversionEfficiency + effect.throughput * 0.6 - effect.latency * 0.2,
    ),
    inferenceCaptureIndex: clamp(metrics.inferenceCaptureIndex + effect.routing * 0.7),
    latencyPressure: clamp(metrics.latencyPressure + effect.latency * latencyAmplifier),
    executionFragmentation: clamp(metrics.executionFragmentation - effect.stability * 0.35),
    syntheticLoadRatio: clamp(metrics.syntheticLoadRatio + effect.synthetic * syntheticAmplifier),
    trustDegradation: clamp(metrics.trustDegradation + effect.trust),
  };
}
