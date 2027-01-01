import {
  componentsByLayer,
  operationGroups,
  type AreaId,
  type ComponentId,
  type DatacenterId,
  type OperationsGroup,
} from "../../lib/topics";
import type { Point } from "./coordinates";
import { datacenterPositions } from "./datacenter-layout";
import { rackCallouts, rackParts } from "./compute-rack-layout";

export type DetailLayout = {
  rows: readonly (readonly ComponentId[])[];
  positions: Readonly<Partial<Record<ComponentId, Point>>>;
  labelHeights: Readonly<Partial<Record<ComponentId, number>>>;
  bounds: readonly [Point, Point];
  callouts?: "sides";
  colors?: Readonly<Partial<Record<ComponentId, string>>>;
};

const datacenterRows = [
  ["electrical", "racks", "facility", "cooling"],
  ["generator", "security", "monitoring", "ups"],
] as const satisfies readonly (readonly DatacenterId[])[];

const datacenter: DetailLayout = {
  rows: datacenterRows,
  positions: datacenterPositions,
  labelHeights: {
    facility: 0.6,
    racks: 1.04,
    electrical: 0.73,
    ups: 0.53,
    generator: 0.6,
    cooling: 0.69,
    security: 0.59,
    monitoring: 0.43,
  },
  bounds: [
    [-5.21, 0.85, -1.94],
    [4.35, 0, 2.54],
  ],
};

function arrangedLayout(ids: readonly ComponentId[]): DetailLayout {
  const split = Math.ceil(ids.length / 2);
  const rows = [ids.slice(0, split), ids.slice(split)];
  const positions: Partial<Record<ComponentId, Point>> = {};

  rows.forEach((row, rowIndex) => {
    row.forEach((id, index) => {
      const spacing = Math.min(2.1, 6.45 / (row.length - 1));
      positions[id] = [
        (index - (row.length - 1) / 2) * spacing,
        0.09,
        rowIndex === 0 ? -0.85 : 1.2,
      ];
    });
  });

  return {
    rows,
    positions,
    labelHeights: Object.fromEntries(ids.map((id) => [id, 0.75])),
    bounds: [
      [-4.42, 0.67, -2.45],
      [4.47, -0.28, 2.58],
    ],
  };
}

const layerLayouts: Record<Exclude<AreaId, "operations">, DetailLayout> = {
  datacenter,
  network: {
    ...arrangedLayout(componentsByLayer.network),
    labelHeights: {
      switches: 0.92,
      ethernet: 0.34,
      infiniband: 0.45,
      "network-planes": 0.47,
      "shared-storage": 0.92,
      "storage-types": 0.48,
    },
  },
  compute: {
    rows: rackCallouts,
    positions: rackParts,
    labelHeights: {},
    bounds: [
      [2.78, 5.15, -2.51],
      [-1.14, 0, 2.42],
    ],
    callouts: "sides",
    colors: {
      "server-management": "#69d2ed",
      "gpu-server": "#72dda8",
      "rack-power": "#f0b965",
      "gpu-interconnect": "#ad95ff",
      "rack-cooling": "#69d2ed",
    },
  },
  software: arrangedLayout(componentsByLayer.software),
  workloads: {
    ...arrangedLayout(componentsByLayer.workloads),
    rows: [["training", "fine-tuning", "inference"]],
    positions: {
      training: [-2.93, 0.08, 0.45],
      "fine-tuning": [0, 0.08, 0.45],
      inference: [2.93, 0.08, 0.45],
    },
  },
};

const operationLayouts = {
  teams: arrangedLayout(operationGroups.teams),
  processes: arrangedLayout(operationGroups.processes),
  tools: arrangedLayout(operationGroups.tools),
};

export function detailLayout(
  area: AreaId,
  group: OperationsGroup,
): DetailLayout {
  return area === "operations" ? operationLayouts[group] : layerLayouts[area];
}
