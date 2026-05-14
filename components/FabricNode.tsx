"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { ComponentType } from "react";
import {
  Activity,
  Boxes,
  Building2,
  Cpu,
  GitBranch,
  Gauge,
  Network,
  RadioTower,
  Workflow,
} from "lucide-react";
import type { NodeCategory, TopologyNode } from "@/types/fabric";

const icons: Record<NodeCategory, ComponentType<{ size?: number }>> = {
  "compute-cluster": Cpu,
  "routing-hub": GitBranch,
  "coordination-layer": Network,
  "congestion-zone": Boxes,
  "workload-domain": Activity,
  "enterprise-demand-zone": Building2,
  "fragmented-region": Workflow,
  "latency-region": Gauge,
  "inference-corridor": RadioTower,
};

export function FabricNode({ data, selected }: NodeProps<TopologyNode>) {
  const Icon = icons[data.category];

  return (
    <div
      className={`fabric-node fabric-node-${data.category} heat-${data.heat} ${
        selected ? "selected" : ""
      }`}
    >
      <Handle className="fabric-handle" position={Position.Left} type="target" />
      <Handle className="fabric-handle" position={Position.Top} type="target" />
      <div className="fabric-node-icon">
        <Icon size={15} />
      </div>
      <div className="min-w-0">
        <div className="fabric-node-label">{data.label}</div>
        <div className="fabric-node-role">{data.role}</div>
      </div>
      <div className="fabric-node-load">{data.load}</div>
      <Handle className="fabric-handle" position={Position.Right} type="source" />
      <Handle className="fabric-handle" position={Position.Bottom} type="source" />
    </div>
  );
}
