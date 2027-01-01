import type { DatacenterId } from "../../lib/topics";
import type { Point } from "./coordinates";

export const datacenterPositions = {
  facility: [-0.55, 0, -2.37],
  racks: [-0.12, 0, -0.3],
  electrical: [-4.7, 0, -1.57],
  ups: [4.35, 0, 1.42],
  generator: [-4.66, 0, 1.72],
  cooling: [1.94, 0, -3.53],
  security: [-0.95, 0, 1.91],
  monitoring: [1.65, 0, 1.91],
} satisfies Record<DatacenterId, Point>;

export const rackRows = [-1.95, -0.73, 0.49, 1.71];

export const utilityColors = {
  power: "#4daaff",
  cooling: "#36d7b8",
  fiber: "#dfac5d",
};

const powerSpine: Point = [-2.63, 1.08, -1.71];
const rackPower: Point = [-0.73, 1.08, -0.33];
const rackCooling: Point = [0.55, 1.05, -0.33];
const manifold: Point = [0.55, 0.59, -1.96];
const heatRejection: Point = [1.54, 0.22, -3.23];

export const powerPaths: Point[][] = [
  [
    [-4.45, 0.18, -1.44],
    [-3.61, 0.18, -1.44],
    [-2.94, 0.18, -1.44],
    [-2.94, 1.08, -1.44],
    [-2.94, 1.08, -1.71],
    powerSpine,
    [-0.73, 1.08, -1.71],
    rackPower,
  ],
  [
    [3.92, 0.19, 1.43],
    [3.27, 0.19, 1.43],
    [3.27, 0.19, -1.71],
    [3.27, 1.08, -1.71],
    [-0.73, 1.08, -1.71],
    rackPower,
  ],
  [
    [-4.52, 0.17, 1.54],
    [-3.71, 0.17, 1.54],
    [-3.71, 0.17, -1.49],
    [-2.94, 0.17, -1.49],
    [-2.94, 1.08, -1.49],
    [-2.94, 1.08, -1.71],
    powerSpine,
    [-0.73, 1.08, -1.71],
    rackPower,
  ],
];

export const coolingPaths: Point[][] = [
  [rackCooling, [0.55, 1.05, -1.7], [0.55, 0.59, -1.7], manifold],
  [
    manifold,
    [0.55, 0.59, -2.09],
    [0.55, 0.22, -2.09],
    [0.55, 0.22, -2.8],
    [1.54, 0.22, -2.8],
    heatRejection,
  ],
  [
    [2.12, 0.22, -3.22],
    [2.12, 0.22, -2.66],
    [0.77, 0.22, -2.66],
    [0.77, 0.22, -1.67],
    [0.77, 1.05, -1.67],
    [0.77, 1.05, -0.33],
  ],
];
