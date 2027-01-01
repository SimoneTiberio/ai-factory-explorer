import type { componentsByLayer } from "../../lib/topics";
import type { Point } from "./coordinates";

type ComputeId = (typeof componentsByLayer.compute)[number];

export const rackCenter = -1.14;
export const trayTop = 1.66;
export const trayFront = 1.96;

export const rackAssemblies = {
  spine: [0.63, 2.71, -0.61],
  busbar: [1.52, 2.7, -1.27],
  manifolds: [2.15, 2.69, -1.91],
  exchanger: [2.78, 2.72, -2.51],
} satisfies Record<string, Point>;

export const rackParts = {
  "server-management": [rackCenter - 0.64, 4.32, 1.05],
  "gpu-server": [rackCenter - 0.65, 3.57, 1.05],
  "cpu-server": [rackCenter - 0.55, trayTop + 0.17, trayFront - 0.17],
  memory: [rackCenter - 0.2, trayTop + 0.13, trayFront + 0.29],
  accelerators: [rackCenter + 0.51, trayTop + 0.17, trayFront + 0.01],
  "rack-power": [
    rackAssemblies.busbar[0],
    4.05,
    rackAssemblies.busbar[2] + 0.13,
  ],
  "gpu-interconnect": [
    rackAssemblies.spine[0] + 0.25,
    3.11,
    rackAssemblies.spine[2] + 0.21,
  ],
  "rack-cooling": [
    rackAssemblies.manifolds[0] + 0.2,
    2.73,
    rackAssemblies.manifolds[2] + 0.12,
  ],
} satisfies Record<ComputeId, Point>;

export const rackCallouts = [
  ["server-management", "gpu-server"],
  ["rack-power", "gpu-interconnect", "rack-cooling"],
] as const satisfies readonly (readonly ComputeId[])[];

export const rackFlowPaths: Point[][] = [
  [
    rackParts["cpu-server"],
    [rackCenter - 0.35, trayTop + 0.38, trayFront + 0.37],
    rackParts.memory,
  ],
  [
    rackParts.memory,
    [rackCenter + 0.25, trayTop + 0.38, trayFront + 0.35],
    rackParts.accelerators,
  ],
  [
    rackParts.accelerators,
    [rackCenter + 1.33, trayTop + 0.41, trayFront + 0.04],
    [rackAssemblies.spine[0] + 0.57, 2.5, 0.45],
    [rackAssemblies.spine[0] + 0.57, 3.11, 0.18],
    rackParts["gpu-interconnect"],
  ],
];
