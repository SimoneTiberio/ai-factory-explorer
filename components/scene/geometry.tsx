import { Line, useCursor } from "@react-three/drei";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { InstancedMesh, Matrix4 } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { layerAppearance } from "../../lib/appearance";
import { layerIds, type LayerId, type TopicId } from "../../lib/catalog";

import type { Point } from "./coordinates";

const ink = "#263943";
const steel = "#617b88";
const light = "#a1b7c9";

const mint = "#59c4bd";

export function Box({
  at,
  size,
  color,
  glow = false,
}: {
  at: Point;
  size: Point;
  color: string;
  glow?: boolean;
}) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={0.74}
        emissive={color}
        emissiveIntensity={glow ? 0.4 : 0}
      />
    </mesh>
  );
}

export function RepeatedBoxes({
  centers,
  size,
  color,
  glow = false,
}: {
  centers: Point[];
  size: Point;
  color: string;
  glow?: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const instances = mesh.current;
    if (!instances) return;
    const transform = new Matrix4();
    centers.forEach(([x, y, z], index) => {
      instances.setMatrixAt(index, transform.makeTranslation(x, y, z));
    });
    instances.instanceMatrix.needsUpdate = true;
    instances.computeBoundingSphere();
  }, [centers]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, centers.length]}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={0.74}
        emissive={color}
        emissiveIntensity={glow ? 0.4 : 0}
      />
    </instancedMesh>
  );
}

export function Pickable({
  id,
  at,
  choose,
  children,
  selected = false,
  outline,
  color,
}: {
  id: TopicId;
  at: Point;
  choose: (id: TopicId) => void;
  children: ReactNode;
  selected?: boolean;
  outline?: Point;
  color: string;
}) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  function click(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    choose(id);
  }
  return (
    <group
      position={at}
      onClick={click}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {children}
      {outline && (selected || hovered) && (
        <Box at={[0, -0.025, 0]} size={outline} color={color} glow />
      )}
    </group>
  );
}

function Rack({
  at,
  height = 0.95,
  accent = mint,
}: {
  at: Point;
  height?: number;
  accent?: string;
}) {
  return (
    <group position={at}>
      <Box at={[0, height / 2, 0]} size={[0.48, height, 0.68]} color={ink} />
      <Box at={[0, height, 0]} size={[0.49, 0.045, 0.69]} color={steel} />
      {[0.2, 0.4, 0.6, 0.8].map((fraction) => (
        <group key={fraction} position={[0, height * fraction, 0.35]}>
          <Box at={[0, 0, 0]} size={[0.41, 0.085, 0.035]} color={steel} />
          <Box
            at={[0.15, 0, 0.025]}
            size={[0.065, 0.025, 0.014]}
            color={accent}
            glow
          />
        </group>
      ))}
    </group>
  );
}

function OverviewEquipment({ layer }: { layer: LayerId }) {
  const color = layerAppearance[layer].color;
  switch (layer) {
    case "datacenter":
      return (
        <>
          <Box
            at={[-0.25, 0.08, -0.1]}
            size={[3.72, 0.13, 2.23]}
            color="#9ca398"
          />
          <Box
            at={[-0.25, 0.23, -1.21]}
            size={[3.72, 0.38, 0.12]}
            color="#c8c6b5"
          />
          <Box
            at={[-2.05, 0.23, -0.1]}
            size={[0.12, 0.38, 2.19]}
            color="#c8c6b5"
          />
          <Box
            at={[-0.95, 0.17, 0.96]}
            size={[2.24, 0.2, 0.1]}
            color="#c8c6b5"
          />
          <RepeatedBoxes
            centers={[-1.48, -0.55, 0.38].flatMap((x) =>
              [-0.7, -0.17, 0.36].map<Point>((z) => [x, 0.37, z]),
            )}
            size={[0.43, 0.5, 0.38]}
            color="#2e415b"
          />
          <RepeatedBoxes
            centers={[-1.48, -0.55, 0.38].map<Point>((x) => [x, 0.627, -0.17])}
            size={[0.049, 0.042, 1.46]}
            color="#54b4bc"
          />
          <RepeatedBoxes
            centers={[-0.48, 0.3].map<Point>((z) => [2.2, 0.23, z])}
            size={[0.91, 0.37, 0.57]}
            color="#899146"
          />
          <RepeatedBoxes
            centers={[-0.48, 0.3].map<Point>((z) => [2.32, 0.48, z])}
            size={[0.12, 0.16, 0.13]}
            color={light}
          />
        </>
      );
    case "network":
      return (
        <>
          {[-2, -0.65, 0.7].map((x) => (
            <group key={x} position={[x, 0, -0.12]}>
              <Box at={[0, 0.22, 0]} size={[0.95, 0.37, 0.92]} color={ink} />
              <Box at={[0, 0.43, 0]} size={[0.98, 0.055, 0.95]} color={color} />
              <RepeatedBoxes
                centers={[
                  [-0.26, 0.24, 0.47],
                  [0, 0.24, 0.47],
                  [0.26, 0.24, 0.47],
                ]}
                size={[0.14, 0.08, 0.044]}
                color={color}
              />
            </group>
          ))}
          <group position={[2.08, 0, -0.24]}>
            {[0.1, 0.31, 0.52].map((height) => (
              <mesh key={height} position={[0, height, 0]}>
                <cylinderGeometry args={[0.47, 0.47, 0.16, 18]} />
                <meshStandardMaterial color={height === 0.52 ? color : ink} />
              </mesh>
            ))}
          </group>
          <Box
            at={[0, 0.08, 0.96]}
            size={[5.2, 0.045, 0.06]}
            color={color}
            glow
          />
        </>
      );
    case "compute":
      return (
        <>
          {[-1.8, -0.9, 0, 0.9, 1.8].map((x) => (
            <Rack key={x} at={[x, 0, -0.05]} height={0.76} accent={color} />
          ))}
          <Box at={[0, 0.09, -0.7]} size={[4.7, 0.09, 0.18]} color={color} />
        </>
      );
    case "software":
      return (
        <>
          {[-1.67, 0, 1.67].map((x) => (
            <group key={x} position={[x, 0.02, 0]}>
              {[0.12, 0.32, 0.52].map((y) => (
                <Box
                  key={y}
                  at={[0, y, 0]}
                  size={[1.3, 0.15, 0.89]}
                  color={y === 0.52 ? color : steel}
                />
              ))}
              <Box
                at={[0, 0.51, 0.45]}
                size={[0.64, 0.032, 0.033]}
                color={ink}
              />
            </group>
          ))}
        </>
      );
    case "workloads":
      return (
        <>
          {[-1.6, 0, 1.6].map((x, index) => (
            <group key={x} position={[x, 0, 0]}>
              <Box at={[0, 0.1, 0]} size={[1.16, 0.15, 1.03]} color={ink} />
              {Array.from({ length: index === 0 ? 4 : 3 }, (_, i) => i).map(
                (i) => (
                  <Box
                    key={i}
                    at={[
                      -0.35 + i * 0.23,
                      0.18 + (index === 0 ? i + 1 : index + 1) * 0.06,
                      index === 1 ? (i - 1) * 0.15 : 0,
                    ]}
                    size={[
                      0.16,
                      (index === 0 ? i + 1 : index + 1) * 0.12,
                      index === 2 ? 0.16 : 0.43,
                    ]}
                    color={color}
                  />
                ),
              )}
            </group>
          ))}
        </>
      );
  }
}

const layerDecks: Record<LayerId, string> = {
  datacenter: "#5c5040",
  network: "#2b555a",
  compute: "#344f6c",
  software: "#4b4367",
  workloads: "#6a474d",
};

export const layerSpacing = 1.55;

export function FactoryOverview({
  active,
  choose,
}: {
  active?: LayerId;
  choose: (id: TopicId) => void;
}) {
  return (
    <>
      {[-2.77, 2.77].map((x) => (
        <Line
          key={x}
          points={[
            [x, 0, -1.38],
            [x, layerSpacing * 4 + 0.17, -1.38],
          ]}
          color="#9aafb8"
          lineWidth={1.1}
          dashed
          dashSize={0.09}
          gapSize={0.1}
          transparent
          opacity={0.45}
          depthWrite={false}
          raycast={() => null}
        />
      ))}
      {layerIds.map((layer, index) => {
        const color = layerAppearance[layer].color;
        return (
          <Pickable
            key={layer}
            id={layer}
            at={[0, index * layerSpacing, 0]}
            choose={choose}
            selected={active === layer}
            outline={[6.74, 0.28, 3.65]}
            color={color}
          >
            <Box at={[0, 0, 0]} size={[6.52, 0.23, 3.48]} color="#26333b" />
            <Box at={[0, 0.126, 0]} size={[6.52, 0.065, 3.48]} color={color} />
            <Box
              at={[0, 0.168, 0]}
              size={[6.38, 0.026, 3.34]}
              color={layerDecks[layer]}
            />
            <Box
              at={[2.6, -0.012, 1.75]}
              size={[1.2, 0.054, 0.024]}
              color={color}
              glow
            />
            <group position={[0, 0.19, 0]}>
              <OverviewEquipment layer={layer} />
            </group>
          </Pickable>
        );
      })}
    </>
  );
}
