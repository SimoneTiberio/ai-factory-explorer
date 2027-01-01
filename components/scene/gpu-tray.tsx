import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { Vector3 } from "three";
import type { Point } from "./coordinates";
import { Box, RepeatedBoxes } from "./geometry";

const silver = "#9aa8b0";
const graphite = "#202a32";
const board = "#37614e";
const lime = "#a4cf5a";
const cooler = "#32444c";
const x = 4.64;
const calloutDepth = 2.85;

const annotations: { label: string; at: Point; target: Point }[] = [
  {
    label: "Blackwell GPUs",
    at: [-3.93, 0.18, -calloutDepth],
    target: [-3.53, 0.43, -1.58],
  },
  {
    label: "Grace CPUs",
    at: [-1.62, 0.18, -calloutDepth],
    target: [-1.68, 0.39, -1.18],
  },
  {
    label: "Network cards",
    at: [1.02, 0.18, -calloutDepth],
    target: [2.34, 0.3, -1.38],
  },
  {
    label: "Management and I/O",
    at: [3.78, 0.18, -calloutDepth],
    target: [3.92, 0.49, -1.42],
  },
  {
    label: "Coolant inlet and outlet",
    at: [-3.93, 0.18, calloutDepth],
    target: [-4.72, 0.31, 1.81],
  },
  {
    label: "Liquid manifold",
    at: [-1.36, 0.18, calloutDepth],
    target: [-0.14, 0.35, 1.88],
  },
  {
    label: "Fan modules",
    at: [1.13, 0.18, calloutDepth],
    target: [0.94, 0.35, 1.76],
  },
  {
    label: "Power board",
    at: [3.78, 0.18, calloutDepth],
    target: [2.68, 0.27, 0.28],
  },
];

const gpuSlots = [-1.63, -0.63, 0.63, 1.63];
const hostSlots = [-1.16, 1.16];
const fanSlots = [-1.72, -0.89, 0, 0.89, 1.72];

function Pipe({
  points,
  color,
  radius,
}: {
  points: Point[];
  color: string;
  radius: number;
}) {
  return (
    <>
      <Line
        points={points}
        color={color}
        lineWidth={radius}
        toneMapped={false}
      />
      <Line
        points={points.map<Point>(([px, y, z]) => [px, y + 0.015, z - 0.016])}
        color="#d6dfdf"
        lineWidth={Math.max(1, radius / 5)}
        transparent
        opacity={0.65}
        toneMapped={false}
      />
    </>
  );
}

export type TrayLabelRefs = RefObject<(HTMLLIElement | null)[]>;

export function GpuTrayCallouts({ elements }: { elements: TrayLabelRefs }) {
  return (
    <ul
      className="gpu-tray-callouts"
      aria-label="GB200 compute tray components"
    >
      {annotations.map(({ label }, index) => (
        <li
          key={label}
          ref={(element) => {
            elements.current[index] = element;
          }}
        >
          {label}
        </li>
      ))}
    </ul>
  );
}

export function GpuTray({ elements }: { elements: TrayLabelRefs }) {
  const projected = useRef(new Vector3());

  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    annotations.forEach(({ at }, index) => {
      const label = elements.current[index];
      if (!label) return;
      const point = projected.current.set(...at).project(camera);
      label.style.left = ((point.x + 1) * size.width) / 2 + "px";
      label.style.top = ((1 - point.y) * size.height) / 2 + "px";
      label.style.visibility = "visible";
    });
  });

  return (
    <>
      <Box at={[0, -0.055, 0]} size={[9.62, 0.1, 4.61]} color={silver} />
      <Box at={[0, 0.02, 0]} size={[9.24, 0.066, 4.35]} color={graphite} />
      <Box at={[-1.14, 0.07, 0]} size={[6.79, 0.055, 4.08]} color={board} />
      <RepeatedBoxes
        centers={[-2.32, 2.32].map<Point>((z) => [0, 0.15, z])}
        size={[9.9, 0.23, 0.14]}
        color={silver}
      />
      <RepeatedBoxes
        centers={[-2.23, 2.23].flatMap((z) =>
          [-4.1, -2.75, -1.4, -0.05, 1.3, 2.65, 4].map<Point>((px) => [
            px,
            0.278,
            z,
          ]),
        )}
        size={[0.096, 0.035, 0.079]}
        color="#52636e"
      />
      <Box at={[-x, 0.16, 0]} size={[0.16, 0.26, 4.34]} color="#80929b" />
      <Box at={[x, 0.2, 0]} size={[0.19, 0.38, 4.5]} color="#b7b2a2" />
      <RepeatedBoxes
        centers={[-1.12, 1.12].map<Point>((z) => [4.82, 0.2, z])}
        size={[0.35, 0.27, 1.1]}
        color="#9b9c8d"
      />
      <RepeatedBoxes
        centers={[-1.17, 1.17].map<Point>((z) => [4.97, 0.3, z])}
        size={[0.12, 0.22, 0.74]}
        color={graphite}
      />

      <RepeatedBoxes
        centers={gpuSlots.map<Point>((z) => [-3.28, 0.13, z])}
        size={[1.44, 0.13, 0.84]}
        color="#566a58"
      />
      <RepeatedBoxes
        centers={gpuSlots.map<Point>((z) => [-3.28, 0.25, z])}
        size={[1.31, 0.22, 0.72]}
        color="#152327"
      />
      <RepeatedBoxes
        centers={gpuSlots.map<Point>((z) => [-3.24, 0.37, z])}
        size={[0.93, 0.045, 0.54]}
        color={cooler}
      />
      <RepeatedBoxes
        centers={gpuSlots.flatMap((z) =>
          [-3.58, -3.35, -3.12, -2.89].map<Point>((px) => [px, 0.4, z]),
        )}
        size={[0.066, 0.031, 0.37]}
        color="#465a60"
      />
      <RepeatedBoxes
        centers={hostSlots.map<Point>((z) => [-1.7, 0.24, z])}
        size={[1.2, 0.23, 1.14]}
        color={graphite}
      />
      <RepeatedBoxes
        centers={hostSlots.map<Point>((z) => [-1.7, 0.37, z])}
        size={[0.96, 0.06, 0.9]}
        color="#43585d"
      />
      <RepeatedBoxes
        centers={hostSlots.flatMap((z) =>
          [-2.02, -1.86, -1.7, -1.54, -1.38].map<Point>((px) => [px, 0.415, z]),
        )}
        size={[0.064, 0.028, 0.74]}
        color="#657980"
      />
      <RepeatedBoxes
        centers={[-1.82, 1.82].map<Point>((z) => [-1.24, 0.12, z])}
        size={[1, 0.15, 0.24]}
        color="#6e8249"
      />

      <RepeatedBoxes
        centers={fanSlots.map<Point>((z) => [0.92, 0.18, z])}
        size={[0.79, 0.29, 0.71]}
        color="#131e27"
      />
      <RepeatedBoxes
        centers={fanSlots.map<Point>((z) => [0.92, 0.34, z])}
        size={[0.66, 0.04, 0.56]}
        color="#364752"
      />
      {fanSlots.map((z) => (
        <group key={z} position={[0.92, 0.376, z]}>
          <mesh>
            <cylinderGeometry args={[0.242, 0.242, 0.035, 18]} />
            <meshStandardMaterial color="#18242e" />
          </mesh>
          {[0, Math.PI / 3, (2 * Math.PI) / 3].map((angle) => (
            <group key={angle} rotation={[0, angle, 0]}>
              <Box
                at={[0, 0.024, 0]}
                size={[0.075, 0.018, 0.386]}
                color="#57707b"
              />
            </group>
          ))}
        </group>
      ))}
      <RepeatedBoxes
        centers={fanSlots.map<Point>((z) => [0.92, 0.406, z])}
        size={[0.079, 0.035, 0.079]}
        color="#7d8f98"
      />

      <RepeatedBoxes
        centers={hostSlots.map<Point>((z) => [2.46, 0.13, z])}
        size={[1.85, 0.14, 1.51]}
        color="#456241"
      />
      <RepeatedBoxes
        centers={hostSlots.flatMap((z) =>
          [-0.37, 0.37].map<Point>((offset) => [2.38, 0.25, z + offset]),
        )}
        size={[1.12, 0.18, 0.32]}
        color="#26343a"
      />
      <RepeatedBoxes
        centers={hostSlots.flatMap((z) =>
          [-0.37, 0.37].map<Point>((offset) => [2.75, 0.36, z + offset]),
        )}
        size={[0.41, 0.045, 0.25]}
        color="#7a9087"
      />
      <Box at={[2.56, 0.17, 0]} size={[2.31, 0.16, 0.51]} color="#394846" />
      <Box at={[3.91, 0.23, 0]} size={[1.04, 0.4, 4.15]} color={silver} />
      <RepeatedBoxes
        centers={[-1.74, -1.4, -0.99, 0, 0.99, 1.4, 1.74].map<Point>((z) => [
          4.23,
          0.45,
          z,
        ])}
        size={[0.17, 0.047, 0.14]}
        color="#6b7b85"
      />

      {hostSlots.map((z) => {
        const sign = Math.sign(z);
        return (
          <group key={z}>
            <Box
              at={[-0.14, 0.23, sign * 1.91]}
              size={[0.57, 0.29, 0.28]}
              color={silver}
            />
            <Box
              at={[-4.7, 0.24, sign * 1.86]}
              size={[0.56, 0.21, 0.15]}
              color="#94a7af"
            />
            <Pipe
              points={[
                [-4.63, 0.31, sign * 1.86],
                [-4.12, 0.31, sign * 1.86],
                [-3.94, 0.4, sign * 2.04],
                [-0.48, 0.4, sign * 2.04],
                [-0.2, 0.41, sign * 1.9],
              ]}
              color="#9baeb5"
              radius={5.5}
            />
            <Pipe
              points={[
                [-3.57, 0.42, z],
                [-2.63, 0.46, z],
                [-2.13, 0.46, z - sign * 0.22],
                [-0.59, 0.46, z - sign * 0.23],
                [-0.29, 0.42, z],
                [-0.14, 0.4, sign * 1.91],
              ]}
              color="#8fa9b2"
              radius={4.2}
            />
          </group>
        );
      })}
      <Box at={[-4.66, 0.13, 0]} size={[0.57, 0.19, 0.52]} color={silver} />
      {[-0.085, 0.085].map((z) => (
        <Line
          key={z}
          points={[
            [-4.62, 0.25, z],
            [-3.02, 0.25, z],
            [1.2, 0.25, z],
            [1.74, 0.28, z + 0.16],
            [2.68, 0.28, z + 0.16],
          ]}
          color="#e17c4b"
          lineWidth={4}
          toneMapped={false}
        />
      ))}

      {annotations.map(({ label, at, target }) => {
        const [px, , z] = at;
        const start: Point = [px, 0.51, z - Math.sign(z) * 0.15];
        const elbow: Point = [px, 0.51, Math.sign(z) * 2.68];
        const endpoint: Point = [target[0], 0.51, target[2]];
        return (
          <group key={label}>
            <Line
              points={[start, elbow, endpoint]}
              color={lime}
              lineWidth={1.32}
              transparent
              opacity={0.84}
              depthTest={false}
              toneMapped={false}
              renderOrder={2}
            />
            <mesh
              position={endpoint}
              rotation={[-Math.PI / 2, 0, 0]}
              renderOrder={3}
            >
              <circleGeometry args={[0.053, 12]} />
              <meshBasicMaterial
                color={lime}
                depthTest={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
}
