"use client";

import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  type EdgeMouseHandler,
  type NodeMouseHandler,
  type NodeTypes,
} from "@xyflow/react";
import { useMemo, type RefObject } from "react";
import { FabricNode } from "@/components/FabricNode";
import type {
  CoordinationResult,
  TopologyEdge,
  TopologyNode,
} from "@/types/fabric";

interface TopologyMapProps {
  result: CoordinationResult;
  graphRef: RefObject<HTMLDivElement | null>;
  onInspect: (payload: InspectPayload | null) => void;
}

export interface InspectPayload {
  title: string;
  eyebrow: string;
  detail: string;
  signals: string[];
}

const nodeTypes: NodeTypes = {
  fabricNode: FabricNode,
};

export function TopologyMap({ result, graphRef, onInspect }: TopologyMapProps) {
  const nodes = useMemo<TopologyNode[]>(() => result.nodes, [result.nodes]);
  const edges = useMemo<TopologyEdge[]>(() => result.edges, [result.edges]);

  const handleNodeEnter: NodeMouseHandler<TopologyNode> = (_, node) => {
    onInspect({
      title: node.data.label,
      eyebrow: node.data.role,
      detail: node.data.detail,
      signals: node.data.signals,
    });
  };

  const handleEdgeEnter: EdgeMouseHandler<TopologyEdge> = (_, edge) => {
    onInspect({
      title: edge.data?.label ?? "Inference corridor",
      eyebrow: edge.data?.corridor ? "Inference corridor" : "Routing edge",
      detail: edge.data?.detail ?? "Local routing state.",
      signals: [
        `${edge.data?.load ?? 0}/100 load`,
        `${edge.data?.latency ?? 0}/100 latency clearance`,
        edge.data?.state ?? "stable",
      ],
    });
  };

  return (
    <section
      ref={graphRef}
      className="relative min-h-[560px] overflow-hidden border border-white/10 bg-[#040504] shadow-2xl shadow-black/40 lg:min-h-[700px]"
      data-testid="topology-map"
    >
      <div className="absolute inset-0 topology-grid" />
      <div className="pointer-events-none absolute inset-0">
        {result.heatmap.map((zone) => (
          <div
            key={zone.id}
            aria-label={zone.label}
            className={`pressure-zone pressure-zone-${zone.state}`}
            style={{
              left: `${zone.x}%`,
              top: `${zone.y}%`,
              width: `${zone.width}%`,
              height: `${zone.height}%`,
              opacity: 0.16 + zone.intensity / 175,
            }}
          />
        ))}
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        fitView
        fitViewOptions={{ padding: 0.22 }}
        minZoom={0.5}
        maxZoom={1.4}
        onNodeMouseEnter={handleNodeEnter}
        onEdgeMouseEnter={handleEdgeEnter}
        onPaneMouseEnter={() => onInspect(null)}
      >
        <Background
          color="rgba(194, 203, 187, 0.18)"
          gap={34}
          size={1}
          variant={BackgroundVariant.Dots}
        />
        <MiniMap
          pannable={false}
          zoomable={false}
          nodeStrokeWidth={2}
          nodeColor={(node) => {
            if (node.data?.heat === "captured") return "#f87171";
            if (node.data?.heat === "fragmented") return "#b7a6ff";
            if (node.data?.heat === "congested") return "#e8c16a";
            return "#86efac";
          }}
          maskColor="rgba(4, 5, 4, 0.82)"
        />
        <Controls showInteractive={false} position="bottom-right" />
      </ReactFlow>
      <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2 text-[10px] uppercase text-stone-300/80">
        <span className="legend-dot legend-stable">Stable</span>
        <span className="legend-dot legend-congested">Congested</span>
        <span className="legend-dot legend-captured">Captured</span>
        <span className="legend-dot legend-fragmented">Fragmented</span>
      </div>
    </section>
  );
}
