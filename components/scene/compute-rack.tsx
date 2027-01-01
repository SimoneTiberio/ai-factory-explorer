import { Line } from "@react-three/drei";
import {
  BoxGeometry,
  BufferAttribute,
  Color,
  CylinderGeometry,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { ComponentId, TopicId } from "../../lib/topics";
import type { Point } from "./coordinates";
import { Box, Pickable, RepeatedBoxes } from "./geometry";
import {
  rackAssemblies,
  rackCenter,
  rackParts,
  trayFront,
  trayTop,
} from "./compute-rack-layout";

const caseMetal = "#25323c";
const panel = "#151f2b";
const rail = "#424e5a";
const aluminum = "#98a9b2";
const green = "#72dda8";
const violet = "#b39af9";
const gold = "#f0b965";
const cyan = "#69d2ed";
const coral = "#ef807a";
const front = 1.01;
const trayWidth = 1.86;

function Tube({
  at,
  radius,
  height,
  color,
}: {
  at: Point;
  radius: number;
  height: number;
  color: string;
}) {
  return (
    <mesh position={at}>
      <cylinderGeometry args={[radius, radius, height, 16]} />
      <meshStandardMaterial color={color} roughness={0.56} metalness={0.18} />
    </mesh>
  );
}

function FaceOutline({
  width,
  height,
  color,
  emphasized = false,
}: {
  width: number;
  height: number;
  color: string;
  emphasized?: boolean;
}) {
  const x = width / 2;
  const y = height / 2;
  return (
    <Line
      points={[
        [-x, -y, 0],
        [x, -y, 0],
        [x, y, 0],
        [-x, y, 0],
        [-x, -y, 0],
      ]}
      color={color}
      lineWidth={emphasized ? 2.6 : 1.35}
      transparent
      opacity={emphasized ? 1 : 0.76}
      depthWrite={false}
      toneMapped={false}
      raycast={() => null}
    />
  );
}

function fanGeometry(radius: number) {
  const parts: BufferGeometry[] = [];
  function add(geometry: BufferGeometry, color: string) {
    const tint = new Color(color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let index = 0; index < colors.length; index += 3) {
      tint.toArray(colors, index);
    }
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    parts.push(geometry);
  }
  add(new CylinderGeometry(radius, radius, 0.027, 16), rail);
  add(
    new CylinderGeometry(radius * 0.86, radius * 0.86, 0.022, 16).translate(
      0,
      0.024,
      0,
    ),
    panel,
  );
  for (let index = 0; index < 5; index += 1) {
    add(
      new BoxGeometry(radius * 0.36, 0.017, radius * 0.75)
        .rotateY(-0.36)
        .translate(radius * 0.16, 0.043, radius * 0.39)
        .rotateY((index * Math.PI * 2) / 5),
      "#657786",
    );
  }
  add(
    new CylinderGeometry(radius * 0.25, radius * 0.25, 0.032, 16).translate(
      0,
      0.053,
      0,
    ),
    aluminum,
  );
  const fan = mergeGeometries(parts);
  parts.forEach((geometry) => geometry.dispose());
  return fan.rotateX(Math.PI / 2);
}

const shelfFan = fanGeometry(0.107);
const doorFan = fanGeometry(0.382);

function Fan({ at, shelf = false }: { at: Point; shelf?: boolean }) {
  return (
    <mesh position={at} geometry={shelf ? shelfFan : doorFan}>
      <meshStandardMaterial vertexColors roughness={0.62} />
    </mesh>
  );
}

function RackBank({
  levels,
  kind,
  selected,
}: {
  levels: number[];
  kind: "compute" | "switch" | "management" | "power";
  selected: boolean;
}) {
  const accent = {
    compute: green,
    switch: violet,
    management: cyan,
    power: gold,
  }[kind];
  const power = kind === "power";
  const ports = kind !== "compute";
  const height = power ? 0.31 : 0.144;
  const bottom = levels[0] - height / 2;
  const top = levels[levels.length - 1] + height / 2;
  const columns = power
    ? [-0.6, -0.2, 0.2, 0.6]
    : [-0.72, -0.44, -0.15, 0.15, 0.44, 0.72];
  const connectors: Point[] = levels.flatMap((y) =>
    columns.map((x): Point => [x, y, front - 0.025]),
  );
  return (
    <>
      <RepeatedBoxes
        centers={levels.map<Point>((y) => [0, y, 0.03])}
        size={[trayWidth, height, 1.79]}
        color={caseMetal}
      />
      <RepeatedBoxes
        centers={levels.map<Point>((y) => [0, y, front - 0.073])}
        size={[1.82, height - 0.015, 0.08]}
        color={power ? "#624934" : panel}
      />
      <RepeatedBoxes
        centers={levels.map<Point>((y) => [0.932, y, -0.08])}
        size={[0.025, height - 0.014, 1.53]}
        color={rail}
      />
      <RepeatedBoxes
        centers={levels.map<Point>((y) => [
          0.949,
          y + height / 2 - 0.018,
          -0.08,
        ])}
        size={[0.015, 0.012, 1.53]}
        color={accent}
      />
      <RepeatedBoxes
        centers={connectors}
        size={power ? [0.35, 0.25, 0.03] : [0.234, 0.083, 0.03]}
        color={power ? "#a57d55" : rail}
      />
      {power ? (
        connectors.map(([x, y, z]) => (
          <Fan key={x + ":" + y} at={[x, y, z + 0.018]} shelf />
        ))
      ) : (
        <>
          <RepeatedBoxes
            centers={connectors.flatMap(([x, y, z]) =>
              (ports ? [-0.073, 0, 0.073] : [0]).map<Point>((offset) => [
                x + offset,
                y,
                z + 0.022,
              ]),
            )}
            size={ports ? [0.049, 0.042, 0.022] : [0.14, 0.045, 0.022]}
            color={panel}
          />
          <RepeatedBoxes
            centers={connectors.map<Point>(([x, y, z]) => [
              x + 0.088,
              y + 0.022,
              z + 0.028,
            ])}
            size={[0.028, 0.022, 0.012]}
            color={accent}
          />
        </>
      )}
      <group position={[0, (bottom + top) / 2, front + 0.01]}>
        <FaceOutline
          width={1.86}
          height={top - bottom + 0.03}
          color={accent}
          emphasized={selected}
        />
      </group>
    </>
  );
}

function Chassis() {
  return (
    <>
      <Box at={[0, 0.19, 0]} size={[2.22, 0.2, 2.07]} color={caseMetal} />
      <Box at={[0, 5.04, -0.05]} size={[2.25, 0.17, 2.08]} color={caseMetal} />
      <Box at={[0, 5.135, -0.05]} size={[2.06, 0.032, 1.87]} color="#4d5963" />
      <RepeatedBoxes
        centers={[-0.96, 0.96].flatMap((x) =>
          [-0.89, 0.79].map<Point>((z) => [x, 5.154, z]),
        )}
        size={[0.055, 0.018, 0.055]}
        color={panel}
      />
      <Box
        at={[-1.06, 2.59, -0.08]}
        size={[0.1, 4.7, 1.78]}
        color={caseMetal}
      />
      <Box at={[0, 2.59, -0.95]} size={[1.98, 4.65, 0.077]} color={panel} />
      <RepeatedBoxes
        centers={[-1.062, 1.062].flatMap((x) =>
          [-0.93, 0.99].map<Point>((z) => [x, 2.64, z]),
        )}
        size={[0.148, 4.7, 0.146]}
        color={caseMetal}
      />
      <RepeatedBoxes
        centers={[-0.991, 0.991].map<Point>((x) => [x, 2.64, 1.079])}
        size={[0.035, 4.62, 0.025]}
        color={rail}
      />
      <RepeatedBoxes
        centers={[-1, 1].flatMap((x) =>
          [-0.82, 0.83].map<Point>((z) => [x, 0.061, z]),
        )}
        size={[0.21, 0.125, 0.24]}
        color={panel}
      />
    </>
  );
}

function Processor({ color, size }: { color: string; size: number }) {
  return (
    <>
      <Box
        at={[0, 0, 0]}
        size={[size + 0.08, 0.07, size + 0.09]}
        color={color}
      />
      <Box at={[0, 0.053, 0]} size={[size, 0.05, size]} color={caseMetal} />
      <RepeatedBoxes
        centers={[-0.1, 0, 0.1].map<Point>((x) => [x, 0.086, 0])}
        size={[0.052, 0.018, size * 0.73]}
        color={aluminum}
      />
    </>
  );
}

function ComputeTray() {
  return (
    <>
      <Box
        at={[0, trayTop, trayFront - 0.52]}
        size={[1.9, 0.11, 1.85]}
        color={rail}
      />
      <Box
        at={[0, trayTop + 0.063, trayFront - 0.31]}
        size={[1.71, 0.029, 1.35]}
        color="#31594d"
      />
      <RepeatedBoxes
        centers={[-0.91, 0.91].map<Point>((x) => [
          x,
          trayTop + 0.08,
          trayFront - 0.52,
        ])}
        size={[0.066, 0.11, 1.88]}
        color={aluminum}
      />
      <Box
        at={[0, trayTop + 0.025, trayFront + 0.414]}
        size={[1.88, 0.125, 0.064]}
        color={caseMetal}
      />
      <RepeatedBoxes
        centers={[-0.62, -0.38, 0.38, 0.62].map<Point>((x) => [
          x,
          trayTop + 0.042,
          trayFront + 0.451,
        ])}
        size={[0.15, 0.042, 0.014]}
        color={green}
      />
      <Line
        points={[
          [-0.55, trayTop + 0.126, trayFront - 0.17],
          [-0.48, trayTop + 0.126, trayFront - 0.53],
          [0.52, trayTop + 0.126, trayFront - 0.53],
          [0.52, trayTop + 0.126, trayFront + 0.01],
        ]}
        color={cyan}
        lineWidth={2.2}
        raycast={() => null}
      />
    </>
  );
}

const copperLevels = [
  -1.87, -1.45, -1.03, -0.61, -0.19, 0.23, 0.65, 1.07, 1.49, 1.91,
];

const cableSegments: Point[] = copperLevels.flatMap((y, row) =>
  Array.from({ length: 5 }, (_, strand) => {
    const offset = strand * 0.031;
    const sweep = row % 2 === 0 ? 0.18 : -0.18;
    const points = Array.from({ length: 7 }, (_, index): Point => {
      const t = index / 6;
      const arc = Math.sin(t * Math.PI);
      return [
        -0.34 + t * 0.67,
        y + offset + (0.5 - t) * sweep - arc * 0.19,
        0.146 + arc * 0.032,
      ];
    });
    return points.slice(1).flatMap((point, index) => [points[index], point]);
  }).flat(),
);

function CopperSpine({ selected }: { selected: boolean }) {
  return (
    <>
      <Box at={[0, 0, -0.035]} size={[0.92, 4.71, 0.16]} color="#413559" />
      <Box at={[0, 0, 0.055]} size={[0.75, 4.52, 0.042]} color="#30263f" />
      <RepeatedBoxes
        centers={copperLevels.flatMap((y) =>
          [-0.37, 0.37].map<Point>((x) => [x, y + 0.07, 0.118]),
        )}
        size={[0.105, 0.23, 0.107]}
        color="#9380b5"
      />
      <Line
        points={cableSegments}
        segments
        color="#d9976e"
        lineWidth={1.45}
        raycast={() => null}
      />
      <group position={[0, 0, 0.105]}>
        <FaceOutline
          width={0.91}
          height={4.68}
          color={violet}
          emphasized={selected}
        />
      </group>
    </>
  );
}

function Busbar({ selected }: { selected: boolean }) {
  const taps = [
    -1.92, -1.54, -1.16, -0.78, -0.4, -0.02, 0.36, 0.74, 1.12, 1.5, 1.88,
  ];
  return (
    <>
      <Box at={[0, 0, -0.047]} size={[0.33, 4.67, 0.15]} color="#5c483c" />
      <RepeatedBoxes
        centers={[-0.086, 0.086].map<Point>((x) => [x, 0, 0.064])}
        size={[0.098, 4.55, 0.098]}
        color="#bc8c51"
      />
      <RepeatedBoxes
        centers={taps.map<Point>((y) => [-0.18, y, 0.1])}
        size={[0.34, 0.085, 0.097]}
        color="#daaf6c"
      />
      <RepeatedBoxes
        centers={taps.map<Point>((y) => [0.082, y, 0.117])}
        size={[0.05, 0.045, 0.022]}
        color="#745637"
      />
      <group position={[0, 0, 0.124]}>
        <FaceOutline
          width={0.32}
          height={4.61}
          color={gold}
          emphasized={selected}
        />
      </group>
    </>
  );
}

function Manifolds({ selected }: { selected: boolean }) {
  const couplings = [-1.81, -1.32, -0.82, -0.33, 0.17, 0.66, 1.16, 1.65];
  return (
    <>
      <Box at={[0, 0, -0.12]} size={[0.64, 4.55, 0.085]} color="#2a4c56" />
      {[-0.18, 0.18].map((x, index) => (
        <group key={x} position={[x, 0, 0]}>
          <Tube
            at={[0, 0, 0]}
            radius={0.067}
            height={4.32}
            color={index === 0 ? "#819da7" : "#a3bac3"}
          />
          <Tube
            at={[0, 2.135, 0]}
            radius={0.087}
            height={0.19}
            color={aluminum}
          />
          <RepeatedBoxes
            centers={couplings.map<Point>((y) => [-0.093, y, 0.006])}
            size={[0.26, 0.093, 0.083]}
            color={index === 0 ? "#4997a8" : aluminum}
          />
        </group>
      ))}
      <group position={[0, 0, 0.085]}>
        <FaceOutline
          width={0.64}
          height={4.53}
          color={cyan}
          emphasized={selected}
        />
      </group>
    </>
  );
}

function RearDoor({ selected }: { selected: boolean }) {
  const levels = [-1.86, -0.93, 0, 0.93, 1.86];
  return (
    <>
      <Box at={[0, 0, -0.09]} size={[1.08, 4.84, 0.2]} color={caseMetal} />
      <Box at={[0, 0, 0.022]} size={[0.92, 4.59, 0.06]} color={panel} />
      <RepeatedBoxes
        centers={Array.from({ length: 30 }, (_, index): Point => [
          0,
          (index - 14.5) * 0.152,
          0.058,
        ])}
        size={[0.91, 0.023, 0.029]}
        color="#495967"
      />
      {levels.map((y) => (
        <Fan key={y} at={[0, y, 0.09]} />
      ))}
      <group position={[0, 0, 0.139]}>
        <FaceOutline
          width={1.07}
          height={4.8}
          color={coral}
          emphasized={selected}
        />
      </group>
    </>
  );
}

export function ComputeRack({
  active,
  choose,
}: {
  active?: ComponentId;
  choose: (id: TopicId) => void;
}) {
  return (
    <>
      <Box
        at={[rackCenter, -0.038, 0.15]}
        size={[2.64, 0.09, 2.53]}
        color="#314655"
      />
      <Line
        points={[
          [rackCenter, 0.018, -0.96],
          [2.78, 0.018, -2.51],
        ]}
        color="#839aad"
        transparent
        opacity={0.52}
        lineWidth={1.4}
        dashed
        dashSize={0.11}
        gapSize={0.12}
        raycast={() => null}
      />
      <group position={[rackCenter, 0, 0]}>
        <Chassis />
        <Pickable id="rack-power" at={[0, 0, 0]} choose={choose} color={gold}>
          <RackBank
            kind="power"
            levels={[0.52]}
            selected={active === "rack-power"}
          />
          <RackBank
            kind="power"
            levels={[4.72]}
            selected={active === "rack-power"}
          />
        </Pickable>
        <Pickable
          id="server-management"
          at={[0, 0, 0]}
          choose={choose}
          color={cyan}
        >
          <RackBank
            kind="management"
            levels={[4.23, 4.42]}
            selected={active === "server-management"}
          />
        </Pickable>
        <Pickable id="gpu-server" at={[0, 0, 0]} choose={choose} color={green}>
          <RackBank
            kind="compute"
            levels={[0.83, 0.99, 1.15, 1.31, 1.47]}
            selected={active === "gpu-server"}
          />
          <RackBank
            kind="compute"
            levels={[3.18, 3.34, 3.5, 3.66, 3.82, 3.98]}
            selected={active === "gpu-server"}
          />
          <ComputeTray />
        </Pickable>
        <Pickable
          id="gpu-interconnect"
          at={[0, 0, 0]}
          choose={choose}
          color={violet}
        >
          <RackBank
            kind="switch"
            levels={[1.93, 2.1, 2.27, 2.44, 2.61, 2.78, 2.95]}
            selected={active === "gpu-interconnect"}
          />
        </Pickable>
      </group>
      <Pickable
        id="cpu-server"
        at={rackParts["cpu-server"]}
        choose={choose}
        selected={active === "cpu-server"}
        outline={[0.48, 0.045, 0.5]}
        color="#b7d9fd"
      >
        <Processor color="#b7d9fd" size={0.33} />
      </Pickable>
      <Pickable
        id="memory"
        at={rackParts.memory}
        choose={choose}
        selected={active === "memory"}
        outline={[0.33, 0.045, 0.38]}
        color={gold}
      >
        <RepeatedBoxes
          centers={[-0.09, 0, 0.09].map<Point>((x) => [x, 0.03, 0])}
          size={[0.046, 0.142, 0.29]}
          color={gold}
        />
      </Pickable>
      <Pickable
        id="accelerators"
        at={rackParts.accelerators}
        choose={choose}
        selected={active === "accelerators"}
        outline={[0.53, 0.045, 0.57]}
        color={green}
      >
        <Processor color={green} size={0.41} />
      </Pickable>
      <Pickable
        id="gpu-interconnect"
        at={rackAssemblies.spine}
        choose={choose}
        color={violet}
      >
        <CopperSpine selected={active === "gpu-interconnect"} />
      </Pickable>
      <Pickable
        id="rack-power"
        at={rackAssemblies.busbar}
        choose={choose}
        color={gold}
      >
        <Busbar selected={active === "rack-power"} />
      </Pickable>
      <Pickable
        id="rack-cooling"
        at={rackAssemblies.manifolds}
        choose={choose}
        color={cyan}
      >
        <Manifolds selected={active === "rack-cooling"} />
      </Pickable>
      <Pickable
        id="rack-cooling"
        at={rackAssemblies.exchanger}
        choose={choose}
        color={coral}
      >
        <RearDoor selected={active === "rack-cooling"} />
      </Pickable>
    </>
  );
}
