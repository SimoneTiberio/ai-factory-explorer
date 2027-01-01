import { Line } from "@react-three/drei";
import type { ReactNode } from "react";
import type { DatacenterId, TopicId } from "../../lib/topics";
import type { Point } from "./coordinates";
import {
  coolingPaths,
  datacenterPositions,
  powerPaths,
  rackRows,
  utilityColors,
} from "./datacenter-layout";
import { Box, Pickable, RepeatedBoxes } from "./geometry";
import { Partition } from "./cutaway";

const slab = "#34495b";
const towerSteel = "#758795";
const steel = "#768c99";
const navy = "#202d48";
const glass = "#3c929e";
const padSurface = "#88939b";
const accent = "#e8b266";
const rackSlots = [-1.28, -0.85, -0.42, 0.01, 0.44, 0.87];

function Pad({
  size,
  surface = padSurface,
}: {
  size: Point;
  surface?: string;
}) {
  return (
    <>
      <Box at={[0, -0.17, 0]} size={size} color={slab} />
      <Box
        at={[0, -0.04, 0]}
        size={[size[0] - 0.04, 0.08, size[2] - 0.04]}
        color={surface}
      />
    </>
  );
}

function FacilityShell() {
  return (
    <>
      <Pad size={[7.18, 0.25, 5.21]} surface="#95998f" />
      <Box
        at={[-0.24, 0.012, -0.4]}
        size={[4.95, 0.025, 3.24]}
        color="#818f98"
      />
      <Box
        at={[-1.16, 0.015, 1.9]}
        size={[2.95, 0.026, 1.03]}
        color="#aaa69a"
      />
      <Box
        at={[1.71, 0.015, 1.92]}
        size={[2.48, 0.026, 1.04]}
        color="#759a92"
      />
      <Partition at={[-1.02, 0.29, -2.37]} size={[5.08, 0.58, 0.1]} />
      <Partition at={[2.72, 0.29, -2.37]} size={[1.48, 0.58, 0.1]} />
      <Partition at={[-3.47, 0.27, 0]} size={[0.12, 0.54, 4.8]} />
      <Partition at={[3.48, 0.19, -0.68]} size={[0.12, 0.38, 3.37]} />
      <Partition at={[-2.27, 0.19, 1.29]} size={[2.35, 0.38, 0.11]} />
      <Partition at={[1.82, 0.24, 1.29]} size={[3.37, 0.48, 0.11]} />
      <Partition at={[0.26, 0.2, 1.89]} size={[0.11, 0.4, 1.16]} />
      <Partition at={[-2.37, 0.15, 2.46]} size={[2.18, 0.3, 0.11]} />
      <Partition at={[1.67, 0.15, 2.46]} size={[3.69, 0.3, 0.11]} />
      <RepeatedBoxes
        centers={[-2.95, -2.52, -2.09, -1.66].map<Point>((x) => [
          x,
          0.77,
          -2.05,
        ])}
        size={[0.33, 0.1, 0.27]}
        color={steel}
      />
      <RepeatedBoxes
        centers={[-2.95, -2.52, -2.09, -1.66].map<Point>((x) => [
          x,
          0.4,
          -2.05,
        ])}
        size={[0.36, 0.74, 0.31]}
        color="#a6b3b9"
      />
      <RepeatedBoxes
        centers={[-2.95, -2.52, -2.09, -1.66].map<Point>((x) => [
          x,
          0.61,
          -1.88,
        ])}
        size={[0.24, 0.11, 0.028]}
        color={glass}
      />
    </>
  );
}

function ServerHall() {
  const slots: Point[] = rackRows.flatMap((x) =>
    rackSlots.map<Point>((z) => [x, 0.5, z]),
  );
  return (
    <>
      <RepeatedBoxes centers={slots} size={[0.63, 0.94, 0.39]} color={navy} />
      <RepeatedBoxes
        centers={slots.map<Point>(([x, , z]) => [x, 0.98, z])}
        size={[0.64, 0.04, 0.385]}
        color="#475777"
      />
      <RepeatedBoxes
        centers={slots.flatMap(([x, , z]) =>
          [0.18, 0.32, 0.46, 0.6, 0.74, 0.88].map<Point>((y) => [
            x + 0.32,
            y,
            z,
          ]),
        )}
        size={[0.017, 0.075, 0.29]}
        color="#465c76"
      />
      <RepeatedBoxes
        centers={slots.flatMap(([x, , z]) =>
          [0.32, 0.6, 0.88].map<Point>((y) => [x + 0.333, y, z + 0.096]),
        )}
        size={[0.016, 0.026, 0.058]}
        color="#64c8ad"
      />
      <RepeatedBoxes
        centers={rackRows.map<Point>((x) => [x, 0.019, 0.94])}
        size={[0.69, 0.018, 0.052]}
        color="#d1b97f"
      />
    </>
  );
}

function Switchgear() {
  const cabinets = [0.38, 0.74, 1.1, 1.46, 1.82, 2.18, 2.54];
  return (
    <>
      <RepeatedBoxes
        centers={cabinets.map<Point>((z) => [1.55, 0.38, z])}
        size={[0.42, 0.72, 0.335]}
        color="#9dadb0"
      />
      <RepeatedBoxes
        centers={cabinets.map<Point>((z) => [1.769, 0.37, z])}
        size={[0.028, 0.64, 0.279]}
        color="#627885"
      />
      <RepeatedBoxes
        centers={cabinets.map<Point>((z) => [1.787, 0.56, z])}
        size={[0.02, 0.12, 0.17]}
        color="#56b2a5"
      />
    </>
  );
}

function Substation() {
  const towerTop: Point = [-0.51, 1.78, -0.37];
  const feet: Point[] = [
    [-0.92, 0.04, -0.78],
    [-0.1, 0.04, -0.78],
    [-0.92, 0.04, 0.04],
    [-0.1, 0.04, 0.04],
  ];
  return (
    <>
      <Pad size={[2.04, 0.25, 1.95]} />
      {feet.map((foot, index) => (
        <Line
          key={index}
          points={[foot, towerTop]}
          color={towerSteel}
          lineWidth={2.6}
        />
      ))}
      {[0.3, 0.63, 0.96].map((rise) => {
        const y = 0.04 + 1.74 * rise;
        const corners = feet.map(([x, , z]): Point => [
          x + (towerTop[0] - x) * rise,
          y,
          z + (towerTop[2] - z) * rise,
        ]);
        return (
          <Line
            key={rise}
            points={[
              corners[0],
              corners[1],
              corners[3],
              corners[2],
              corners[0],
            ]}
            color={towerSteel}
            lineWidth={1.8}
          />
        );
      })}
      <Line
        points={[
          [-1.12, 1.36, -0.37],
          [-0.51, 1.55, -0.37],
          [0.1, 1.36, -0.37],
        ]}
        color={towerSteel}
        lineWidth={2.3}
      />
      <Line
        points={[
          [-1.02, 1.62, -0.37],
          [-0.51, 1.78, -0.37],
          [0, 1.62, -0.37],
        ]}
        color={towerSteel}
        lineWidth={2.3}
      />
      <RepeatedBoxes
        centers={[-0.28, 0.35].map<Point>((z) => [0.4, 0.26, z])}
        size={[0.54, 0.51, 0.48]}
        color={steel}
      />
      <RepeatedBoxes
        centers={[-0.28, 0.35].flatMap((z) =>
          [-0.14, 0, 0.14].map<Point>((offset) => [0.69, 0.24, z + offset]),
        )}
        size={[0.068, 0.41, 0.07]}
        color="#a7b8bd"
      />
      <RepeatedBoxes
        centers={[-0.28, 0.35].flatMap((z) =>
          [0.23, 0.41, 0.59].map<Point>((x) => [x, 0.63, z]),
        )}
        size={[0.055, 0.26, 0.06]}
        color="#b08055"
      />
      <Switchgear />
    </>
  );
}

function Generators() {
  const modules = [-0.64, 0, 0.64];
  return (
    <>
      <Pad size={[1.97, 0.25, 2.03]} />
      <RepeatedBoxes
        centers={modules.map<Point>((z) => [0, 0.28, z])}
        size={[1.36, 0.51, 0.48]}
        color="#6b7950"
      />
      <RepeatedBoxes
        centers={modules.map<Point>((z) => [0, 0.56, z])}
        size={[1.41, 0.075, 0.5]}
        color="#a4a479"
      />
      <RepeatedBoxes
        centers={modules.flatMap((z) =>
          [-0.45, -0.29, -0.13, 0.03, 0.19].map<Point>((x) => [
            x,
            0.31,
            z + 0.246,
          ]),
        )}
        size={[0.053, 0.26, 0.025]}
        color="#47583d"
      />
      {modules.map((z) => (
        <mesh key={z} position={[0.43, 0.73, z]}>
          <cylinderGeometry args={[0.06, 0.078, 0.29, 12]} />
          <meshStandardMaterial color="#667b87" />
        </mesh>
      ))}
    </>
  );
}

function CoolingYard() {
  const units = [-1.02, 0, 1.02];
  return (
    <>
      <Pad size={[3.17, 0.25, 1.52]} />
      <RepeatedBoxes
        centers={units.map<Point>((x) => [x, 0.32, 0])}
        size={[0.85, 0.53, 1.1]}
        color="#82959c"
      />
      <RepeatedBoxes
        centers={units.map<Point>((x) => [x, 0.61, 0])}
        size={[0.91, 0.08, 1.16]}
        color="#b1bebd"
      />
      <RepeatedBoxes
        centers={units.flatMap((x) =>
          [-0.28, -0.14, 0, 0.14, 0.28].map<Point>((offset) => [
            x + offset,
            0.35,
            0.559,
          ]),
        )}
        size={[0.091, 0.32, 0.027]}
        color="#3a535f"
      />
      {units.flatMap((x) =>
        [-0.27, 0.27].map((z) => (
          <group key={x + ":" + z} position={[x, 0.66, z]}>
            <mesh>
              <cylinderGeometry args={[0.203, 0.203, 0.047, 20]} />
              <meshStandardMaterial color="#304452" />
            </mesh>
            <Box
              at={[0, 0.028, 0]}
              size={[0.3, 0.014, 0.045]}
              color="#9fb1b5"
            />
            <Box
              at={[0, 0.028, 0]}
              size={[0.045, 0.014, 0.3]}
              color="#9fb1b5"
            />
            <Box
              at={[0, 0.043, 0]}
              size={[0.075, 0.036, 0.075]}
              color="#c18a70"
            />
          </group>
        )),
      )}
    </>
  );
}

function BatteryYard() {
  const units = [-0.68, 0, 0.68];
  return (
    <>
      <Pad size={[1.64, 0.25, 2.24]} />
      <RepeatedBoxes
        centers={units.map<Point>((z) => [0, 0.25, z])}
        size={[1.32, 0.46, 0.51]}
        color="#c1c9c3"
      />
      <RepeatedBoxes
        centers={units.map<Point>((z) => [0, 0.5, z])}
        size={[1.37, 0.065, 0.54]}
        color="#dce0d6"
      />
      <RepeatedBoxes
        centers={units.map<Point>((z) => [0, 0.34, z + 0.259])}
        size={[1.22, 0.077, 0.021]}
        color="#608154"
      />
      <RepeatedBoxes
        centers={units.flatMap((z) =>
          [-0.13, 0.13].map<Point>((offset) => [0.668, 0.26, z + offset]),
        )}
        size={[0.025, 0.32, 0.21]}
        color="#708886"
      />
    </>
  );
}

function SecurityRoom() {
  return (
    <>
      <Box at={[0, 0.21, 0]} size={[0.88, 0.38, 0.4]} color="#596c72" />
      <Box at={[0, 0.42, 0]} size={[0.96, 0.05, 0.45]} color="#cdcab8" />
      <RepeatedBoxes
        centers={[-0.32, 0.04].map<Point>((x) => [x, 0.53, -0.04])}
        size={[0.24, 0.17, 0.052]}
        color={glass}
      />
      <RepeatedBoxes
        centers={[-0.67, 0.67, 1.0].map<Point>((x) => [x, 0.25, 0.19])}
        size={[0.12, 0.46, 0.13]}
        color={steel}
      />
      <Box
        at={[0.83, 0.46, 0.19]}
        size={[0.33, 0.032, 0.055]}
        color="#d09254"
      />
    </>
  );
}

function ControlRoom() {
  return (
    <>
      <RepeatedBoxes
        centers={[-0.56, 0, 0.56].map<Point>((x) => [x, 0.38, -0.49])}
        size={[0.53, 0.37, 0.078]}
        color={navy}
      />
      <RepeatedBoxes
        centers={[-0.56, 0, 0.56].map<Point>((x) => [x, 0.39, -0.444])}
        size={[0.44, 0.27, 0.02]}
        color="#2d7894"
      />
      <RepeatedBoxes
        centers={[-0.56, 0, 0.56].flatMap((x) =>
          [0.3, 0.37, 0.45].map<Point>((y) => [x, y, -0.431]),
        )}
        size={[0.29, 0.021, 0.008]}
        color="#68c8c4"
      />
      <RepeatedBoxes
        centers={[-0.5, 0.5].map<Point>((x) => [x, 0.25, 0.07])}
        size={[0.73, 0.1, 0.37]}
        color="#e5d9bd"
      />
      <RepeatedBoxes
        centers={[-0.5, 0.5].map<Point>((x) => [x, 0.13, 0.07])}
        size={[0.61, 0.24, 0.29]}
        color={steel}
      />
      <RepeatedBoxes
        centers={[-0.52, 0.48].map<Point>((x) => [x, 0.39, -0.04])}
        size={[0.28, 0.16, 0.055]}
        color={glass}
      />
      <RepeatedBoxes
        centers={[-0.52, 0.48].map<Point>((x) => [x, 0.16, 0.39])}
        size={[0.25, 0.26, 0.18]}
        color={navy}
      />
    </>
  );
}

function CoolantDistribution() {
  const units = [-0.96, -0.55, -0.14, 0.27, 0.68, 1.09, 1.5, 1.91];
  return (
    <>
      <RepeatedBoxes
        centers={units.map<Point>((x) => [x, 0.28, -1.99])}
        size={[0.3, 0.51, 0.31]}
        color="#d6ddd4"
      />
      <RepeatedBoxes
        centers={units.map<Point>((x) => [x, 0.37, -1.827])}
        size={[0.19, 0.14, 0.022]}
        color="#6daaa5"
      />
    </>
  );
}

function UtilityRoutes() {
  const power = [
    ...powerPaths,
    ...rackRows
      .filter((x) => x !== -0.73)
      .map((x): Point[] => [
        [x, 1.08, -1.71],
        [x, 1.08, 1.13],
      ]),
    [
      [-0.73, 1.08, -0.33],
      [-0.73, 1.08, 1.13],
    ] as Point[],
  ];
  const coolant = [
    ...coolingPaths,
    ...rackRows.map((x): Point[] => [
      [x + 0.17, 0.06, 1.11],
      [x + 0.17, 0.06, -1.89],
    ]),
    [
      [-1.78, 0.06, -1.89],
      [1.88, 0.06, -1.89],
    ] as Point[],
  ];
  const fiber: Point[][] = [
    [
      [-2.58, 1.01, 0.64],
      [2.17, 1.01, 0.64],
    ],
    [
      [-2.58, 1.01, -0.93],
      [2.17, 1.01, -0.93],
    ],
    [
      [-2.58, 1.01, -0.93],
      [-2.58, 1.01, 0.64],
    ],
  ];
  return (
    <group>
      {(
        [
          [power, "power"],
          [coolant, "cooling"],
          [fiber, "fiber"],
        ] as const
      ).map(([routes, utility]) =>
        routes.map((points, index) => (
          <Line
            key={utility + index}
            points={points}
            color={utilityColors[utility]}
            lineWidth={utility === "fiber" ? 2 : 3}
            opacity={utility === "fiber" ? 0.9 : 0.75}
            transparent
            depthWrite={false}
            raycast={() => null}
            toneMapped={false}
          />
        )),
      )}
    </group>
  );
}

const equipment: ReadonlyArray<{
  id: DatacenterId;
  model: ReactNode;
  outline: Point;
}> = [
  {
    id: "racks",
    model: (
      <group
        position={[
          -datacenterPositions.racks[0],
          0,
          -datacenterPositions.racks[2],
        ]}
      >
        <ServerHall />
      </group>
    ),
    outline: [4.54, 0.095, 2.9],
  },
  { id: "electrical", model: <Substation />, outline: [2.12, 0.1, 2.03] },
  { id: "generator", model: <Generators />, outline: [2.05, 0.1, 2.11] },
  {
    id: "cooling",
    model: (
      <>
        <CoolingYard />
        <group
          position={[
            -datacenterPositions.cooling[0],
            0,
            -datacenterPositions.cooling[2],
          ]}
        >
          <CoolantDistribution />
        </group>
      </>
    ),
    outline: [3.25, 0.1, 1.6],
  },
  { id: "ups", model: <BatteryYard />, outline: [1.72, 0.1, 2.32] },
  { id: "security", model: <SecurityRoom />, outline: [2.52, 0.1, 1.05] },
  { id: "monitoring", model: <ControlRoom />, outline: [2.45, 0.1, 1.05] },
];

export function Datacenter({
  active,
  choose,
}: {
  active?: DatacenterId;
  choose: (id: TopicId) => void;
}) {
  return (
    <>
      <Pickable
        id="facility"
        at={[0, 0, 0]}
        choose={choose}
        selected={active === "facility"}
        outline={[7.3, 0.12, 5.34]}
        color={accent}
      >
        <FacilityShell />
      </Pickable>
      {equipment.map(({ id, model, outline }) => (
        <Pickable
          key={id}
          id={id}
          at={datacenterPositions[id]}
          choose={choose}
          selected={active === id}
          outline={outline}
          color={accent}
        >
          {model}
        </Pickable>
      ))}
      <UtilityRoutes />
    </>
  );
}
