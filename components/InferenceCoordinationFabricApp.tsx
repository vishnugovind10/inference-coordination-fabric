"use client";

import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Cable,
  Download,
  Gauge,
  GitCompare,
  Network,
  Play,
  RadioTower,
  Route,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useRef, useState, type ComponentType } from "react";
import { runCoordinationEngine } from "@/lib/coordination-engine";
import {
  ALLOCATION_MECHANISMS,
  COORDINATION_EVENTS,
  COORDINATION_PRESSURES,
  INFRASTRUCTURE_CONSTRAINTS,
  INFRASTRUCTURE_FRICTIONS,
  PRESSURE_DESCRIPTIONS,
  SCENARIO_PRESETS,
  TEMPORAL_DRIFTS,
  WALKTHROUGH_STAGES,
  WORKLOAD_CLASSES,
} from "@/lib/coordination-engine/catalog";
import { DEFAULT_COORDINATION_INPUT } from "@/simulation/defaults";
import type {
  AllocationMechanism,
  CoordinationEvent,
  CoordinationInput,
  CoordinationPressure,
  InfrastructureConstraint,
  InfrastructureFriction,
  OperationalMetrics,
  ScenarioPreset,
  TemporalDrift,
  WalkthroughStage,
  WorkloadClass,
} from "@/types/fabric";
import { type InspectPayload, TopologyMap } from "./TopologyMap";

const metricRows: Array<{
  key: keyof OperationalMetrics;
  label: string;
  invert?: boolean;
}> = [
  { key: "coordinationStability", label: "Coordination Stability", invert: true },
  { key: "congestionLoad", label: "Congestion Load" },
  { key: "routingConcentration", label: "Routing Concentration" },
  { key: "infrastructureStress", label: "Infrastructure Stress" },
  { key: "queueInstability", label: "Queue Instability" },
  { key: "throughputEfficiency", label: "Throughput Efficiency", invert: true },
  { key: "tokenConversionEfficiency", label: "Token Conversion Efficiency", invert: true },
  { key: "inferenceCaptureIndex", label: "Inference Capture Index" },
  { key: "latencyPressure", label: "Latency Pressure" },
  { key: "executionFragmentation", label: "Execution Fragmentation" },
  { key: "syntheticLoadRatio", label: "Synthetic Load Ratio" },
  { key: "trustDegradation", label: "Trust Degradation" },
];

const stateTone = {
  Stable: "text-emerald-100 border-emerald-300/30 bg-emerald-300/10",
  Contested: "text-cyan-100 border-cyan-300/30 bg-cyan-300/10",
  Saturated: "text-amber-100 border-amber-300/30 bg-amber-300/10",
  Fragmented: "text-violet-100 border-violet-300/30 bg-violet-300/10",
  Captured: "text-red-100 border-red-300/30 bg-red-300/10",
};

export function InferenceCoordinationFabricApp() {
  const [input, setInput] = useState<CoordinationInput>(DEFAULT_COORDINATION_INPUT);
  const [eventCursor, setEventCursor] = useState(0);
  const [inspect, setInspect] = useState<InspectPayload | null>(null);
  const [exporting, setExporting] = useState(false);
  const [showComparison, setShowComparison] = useState(true);
  const graphRef = useRef<HTMLDivElement | null>(null);
  const result = useMemo(() => runCoordinationEngine(input), [input]);

  function updateInput(patch: Partial<CoordinationInput>) {
    setInput((current) => ({
      ...current,
      ...patch,
      event: patch.event === undefined ? current.event : patch.event,
      walkthroughStage:
        patch.walkthroughStage === undefined
          ? patch.scenario || patch.pressure || patch.workload || patch.drift
            ? null
            : current.walkthroughStage
          : patch.walkthroughStage,
    }));
  }

  function simulate() {
    setInput((current) => ({
      ...current,
      iteration: current.iteration + 1,
    }));
  }

  function triggerEvent() {
    const nextEvent =
      COORDINATION_EVENTS[
        (eventCursor +
          COORDINATION_PRESSURES.indexOf(input.pressure) +
          WORKLOAD_CLASSES.indexOf(input.workload)) %
          COORDINATION_EVENTS.length
      ];
    setEventCursor((current) => current + 1);
    setInput((current) => ({
      ...current,
      event: nextEvent,
      walkthroughStage: null,
      iteration: current.iteration + 1,
    }));
  }

  function applyWalkthroughStage(stage: WalkthroughStage) {
    setInput((current) => ({
      ...current,
      scenario: "Inference Congestion Cascade",
      ...stage.input,
      walkthroughStage: stage.index,
      iteration: current.iteration + 1,
    }));
  }

  async function exportSnapshot() {
    if (!graphRef.current) return;

    setExporting(true);

    try {
      const { toPng } = await import("html-to-image");
      const png = await toPng(graphRef.current, {
        backgroundColor: "#040504",
        cacheBust: true,
        pixelRatio: 2,
      });

      downloadUrl(png, `inference-coordination-fabric-${result.id}.png`);
      const json = JSON.stringify(
        {
          deterministicState: result.id,
          activeInputs: result.input,
          infrastructureMetrics: result.metrics,
          activeConstraints: result.input.constraints,
          activeFrictions: result.input.frictions,
          emergentRegimes: result.emergentRegimes,
          projectedTrajectory: result.trajectory,
          activeCoordinationEvents: result.activeCoordinationEvents,
          topology: {
            nodes: result.nodes,
            edges: result.edges,
            heatmap: result.heatmap,
          },
          allocationComparison: result.allocationComparison,
          walkthroughStage: result.walkthrough,
        },
        null,
        2,
      );
      const blob = new Blob([json], { type: "application/json" });
      downloadUrl(URL.createObjectURL(blob), `inference-coordination-fabric-${result.id}.json`, true);
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden px-4 py-5 text-stone-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1840px] flex-col gap-4">
        <header className="grid gap-4 border-b border-white/10 pb-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] uppercase text-stone-500">
              <span>Inference Coordination Fabric</span>
              <span className="h-px w-8 bg-stone-700" />
              <span>Deterministic research observatory</span>
            </div>
            <h1 className="max-w-5xl text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
              Scarce inference capacity increasingly behaves like economic blockspace.
            </h1>
            <p className="mt-3 max-w-4xl text-sm leading-6 text-stone-400">
              A local topology interface for exploring congestion, routing pressure,
              adversarial demand, latency competition, and allocation mechanisms under infrastructure stress.
            </p>
          </div>
          <div
            className={`w-full border px-4 py-3 lg:w-[340px] ${stateTone[result.infrastructureState]}`}
          >
            <div className="text-[10px] uppercase opacity-80">
              Infrastructure State
            </div>
            <div className="mt-1 flex items-center justify-between gap-3">
              <strong className="text-2xl font-semibold">{result.infrastructureState}</strong>
              <RadioTower size={24} />
            </div>
            <div className="mt-2 text-xs opacity-80">{result.trajectory}</div>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-[330px_minmax(0,1fr)_360px]">
          <aside className="control-surface">
            <PanelHeading icon={SlidersHorizontal} label="Scenario Preset" />
            <div className="mt-3 grid gap-2">
              {SCENARIO_PRESETS.map((scenario) => (
                <button
                  key={scenario}
                  className={`selection-row ${
                    input.scenario === scenario ? "selection-row-active" : ""
                  }`}
                  onClick={() => updateInput({ scenario: scenario as ScenarioPreset })}
                  type="button"
                >
                  <span>{scenario}</span>
                  <ArrowRight size={14} />
                </button>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Play} label="Canonical Walkthrough" />
            <div className="mt-3 grid gap-2">
              {WALKTHROUGH_STAGES.map((stage) => (
                <button
                  key={stage.index}
                  className={`walkthrough-row ${
                    input.walkthroughStage === stage.index ? "walkthrough-row-active" : ""
                  }`}
                  onClick={() => applyWalkthroughStage(stage)}
                  type="button"
                >
                  <span className="walkthrough-index">{stage.index + 1}</span>
                  <span>
                    <strong>{stage.title}</strong>
                    <em>{stage.narrative}</em>
                  </span>
                </button>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Gauge} label="Coordination Pressure" />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {COORDINATION_PRESSURES.map((pressure) => (
                <button
                  key={pressure}
                  className={`segment-button ${
                    input.pressure === pressure ? "segment-button-active" : ""
                  }`}
                  title={PRESSURE_DESCRIPTIONS[pressure]}
                  onClick={() =>
                    updateInput({ pressure: pressure as CoordinationPressure })
                  }
                  type="button"
                >
                  {pressure}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-400">
              {PRESSURE_DESCRIPTIONS[input.pressure]}
            </p>

            <div className="control-divider" />

            <PanelHeading icon={Activity} label="Workload Class" />
            <div className="mt-3 grid gap-2">
              {WORKLOAD_CLASSES.map((workload) => (
                <button
                  key={workload}
                  className={`compact-row ${
                    input.workload === workload ? "compact-row-active" : ""
                  }`}
                  onClick={() => updateInput({ workload: workload as WorkloadClass })}
                  type="button"
                >
                  {workload}
                </button>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Cable} label="Temporal Drift" />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {TEMPORAL_DRIFTS.map((drift) => (
                <button
                  key={drift}
                  className={`segment-button ${
                    input.drift === drift ? "segment-button-active" : ""
                  }`}
                  onClick={() => updateInput({ drift: drift as TemporalDrift })}
                  type="button"
                >
                  {drift}
                </button>
              ))}
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-4">
            <section className="grid gap-3 border border-white/10 bg-white/[0.035] p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div>
                <div className="text-[10px] uppercase text-stone-500">
                  Coordination Thesis
                </div>
                <div className="mt-2 grid gap-1 text-sm leading-6 text-stone-300">
                  <p>Machine-native economies increasingly compete on coordination efficiency rather than raw intelligence alone.</p>
                  <p>Under infrastructure pressure, routing and allocation mechanisms become market structure.</p>
                  <p>Scarce inference capacity increasingly behaves like economic blockspace.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                <ActionButton icon={Play} label="Simulate Coordination" onClick={simulate} />
                <ActionButton icon={ShieldAlert} label="Trigger Coordination Event" onClick={triggerEvent} tone="amber" />
                <ActionButton
                  icon={GitCompare}
                  label="Compare Allocation Mechanisms"
                  onClick={() => setShowComparison((current) => !current)}
                  tone="violet"
                />
                <ActionButton
                  icon={Download}
                  label={exporting ? "Exporting" : "Export Snapshot"}
                  onClick={exportSnapshot}
                  tone="ghost"
                />
              </div>
            </section>

            <TopologyMap result={result} graphRef={graphRef} onInspect={setInspect} />

            <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Object.values(result.sections).map((section) => (
                <motion.article
                  key={section.title}
                  className="analysis-panel"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24 }}
                >
                  <div className="text-[10px] uppercase text-stone-500">
                    {section.title}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-stone-200">{section.summary}</p>
                  <p className="mt-3 border-t border-white/10 pt-3 text-xs leading-5 text-stone-500">
                    {section.signal}
                  </p>
                </motion.article>
              ))}
            </section>
          </div>

          <aside className="control-surface">
            <PanelHeading icon={BarChart3} label="Operational Metrics" />
            <div className="mt-4 grid gap-4">
              {metricRows.map((metric) => (
                <MetricBar
                  key={metric.key}
                  label={metric.label}
                  value={result.metrics[metric.key]}
                  invert={metric.invert}
                />
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Route} label="Allocation Mechanism" />
            <div className="mt-3 grid gap-2">
              {ALLOCATION_MECHANISMS.map((mechanism) => (
                <button
                  key={mechanism}
                  className={`compact-row ${
                    input.allocationMechanism === mechanism ? "compact-row-active" : ""
                  }`}
                  onClick={() =>
                    updateInput({
                      allocationMechanism: mechanism as AllocationMechanism,
                      walkthroughStage: null,
                    })
                  }
                  type="button"
                >
                  {mechanism}
                </button>
              ))}
            </div>

            {showComparison ? (
              <>
                <div className="control-divider" />
                <PanelHeading icon={GitCompare} label="Mechanism Comparison" />
                <div className="mt-3 grid gap-2">
                  {result.allocationComparison.map((comparison) => (
                    <div key={comparison.mechanism} className="comparison-row">
                      <div className="flex items-center justify-between gap-3">
                        <strong>{comparison.mechanism}</strong>
                        <span>{comparison.throughputEfficiency}</span>
                      </div>
                      <div className="comparison-grid">
                        <span>Congestion {comparison.congestionLoad}</span>
                        <span>Queue {comparison.queueInstability}</span>
                        <span>Routing {comparison.routingConcentration}</span>
                        <span>Latency {comparison.latencyPressure}</span>
                      </div>
                      <p>{comparison.dominantEffect}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            <div className="control-divider" />

            <PanelHeading icon={ShieldAlert} label="Triggered Event" />
            <div className="mt-3 grid gap-2">
              <button
                className={`compact-row ${input.event === null ? "compact-row-active" : ""}`}
                onClick={() => updateInput({ event: null, walkthroughStage: null })}
                type="button"
              >
                No active event
              </button>
              {COORDINATION_EVENTS.map((event) => (
                <button
                  key={event}
                  className={`compact-row ${input.event === event ? "compact-row-active" : ""}`}
                  onClick={() =>
                    updateInput({
                      event: event as CoordinationEvent,
                      walkthroughStage: null,
                    })
                  }
                  type="button"
                >
                  {event}
                </button>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={Network} label="Constraints" />
            <ToggleGrid
              values={INFRASTRUCTURE_CONSTRAINTS}
              selected={input.constraints}
              onToggle={(value) =>
                updateInput({
                  constraints: toggleValue(input.constraints, value),
                  walkthroughStage: null,
                })
              }
            />

            <div className="control-divider" />

            <PanelHeading icon={Gauge} label="Frictions" />
            <ToggleGrid
              values={INFRASTRUCTURE_FRICTIONS}
              selected={input.frictions}
              onToggle={(value) =>
                updateInput({
                  frictions: toggleValue(input.frictions, value),
                  walkthroughStage: null,
                })
              }
            />

            <div className="control-divider" />

            <PanelHeading icon={Activity} label="Emergent Regimes" />
            <div className="mt-3 grid gap-2">
              {result.emergentRegimes.map((regime) => (
                <div key={regime.name} className="regime-row">
                  <div className="flex items-center justify-between gap-3">
                    <strong>{regime.name}</strong>
                    <span>{regime.intensity}</span>
                  </div>
                  <p>{regime.summary}</p>
                </div>
              ))}
            </div>

            <div className="control-divider" />

            <PanelHeading icon={RadioTower} label="Inspector" />
            <div className="mt-3 border border-white/10 bg-black/30 p-3">
              <div className="text-sm uppercase text-stone-500">
                {inspect?.eyebrow ?? "Topology Surface"}
              </div>
              <div className="mt-2 text-lg font-medium text-white">
                {inspect?.title ?? result.trajectory}
              </div>
              <p className="mt-2 text-sm leading-6 text-stone-400">
                {inspect?.detail ??
                  "Hover nodes and corridors to inspect bottlenecks, queue pressure, routing concentration, and delayed coordination boundaries."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(inspect?.signals ?? [
                  result.infrastructureState,
                  result.trajectory,
                  result.emergentRegimes[0].name,
                ]).map((signal) => (
                  <span key={signal} className="signal-pill">
                    {signal}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function PanelHeading({
  icon: Icon,
  label,
}: {
  icon: ComponentType<{ size?: number }>;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase text-stone-500">
      <Icon size={15} />
      <span>{label}</span>
    </div>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  tone = "cyan",
}: {
  icon: ComponentType<{ size?: number }>;
  label: string;
  onClick: () => void;
  tone?: "cyan" | "amber" | "violet" | "ghost";
}) {
  return (
    <button className={`action-button action-button-${tone}`} onClick={onClick} type="button">
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );
}

function ToggleGrid<T extends InfrastructureConstraint | InfrastructureFriction>({
  values,
  selected,
  onToggle,
}: {
  values: readonly T[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <div className="mt-3 grid gap-2">
      {values.map((value) => (
        <label key={value} className="toggle-row">
          <input
            checked={selected.includes(value)}
            onChange={() => onToggle(value)}
            type="checkbox"
          />
          <span>{value}</span>
        </label>
      ))}
    </div>
  );
}

function MetricBar({
  label,
  value,
  invert,
}: {
  label: string;
  value: number;
  invert?: boolean;
}) {
  const hot = invert ? 100 - value : value;
  const tone = hot > 76 ? "hot" : hot > 48 ? "warm" : "cool";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="text-stone-400">{label}</span>
        <strong className="font-medium text-stone-100">{value}</strong>
      </div>
      <div className="metric-track">
        <div className={`metric-fill metric-fill-${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function toggleValue<T>(values: T[], value: T): T[] {
  if (values.includes(value)) {
    return values.filter((item) => item !== value);
  }

  return [...values, value];
}

function downloadUrl(url: string, filename: string, revoke = false) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  if (revoke) {
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }
}
