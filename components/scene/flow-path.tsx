import { Line } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ComponentRef } from "react";
import { CurvePath, Group, LineCurve3, Vector3 } from "three";
import type { FlowState } from "../../lib/flows";
import type { Point } from "./coordinates";

const leadIn = 0.18;
const travel = 1.06;
const arrival = 0.32;
const duration = leadIn + travel + arrival;

function makePath(points: readonly Point[]) {
  const vertices: Point[] = [];
  const curve = new CurvePath<Vector3>();
  for (const point of points) {
    const previous = vertices.at(-1);
    if (previous?.every((value, axis) => value === point[axis])) continue;
    if (previous)
      curve.add(
        new LineCurve3(new Vector3(...previous), new Vector3(...point)),
      );
    vertices.push(point);
  }
  return { vertices, curve, length: curve.getLength() };
}

export function FlowPath({
  flow,
  points,
  color,
  reducedMotion,
  onComplete,
}: {
  flow: FlowState;
  points: Point[];
  color: string;
  reducedMotion: boolean;
  onComplete: (run: number) => void;
}) {
  const path = useMemo(() => makePath(points), [points]);
  const trace = useRef<ComponentRef<typeof Line>>(null);
  const packet = useRef<Group>(null);
  const elapsed = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const staticPath = reducedMotion || flow.status === "complete";

  useEffect(() => {
    invalidate();
  }, [flow.status, invalidate, reducedMotion]);

  useFrame((_, delta) => {
    if (!path.length) return;
    const running = flow.status === "playing" && !reducedMotion;
    const unfinished = elapsed.current < duration;

    if (staticPath) elapsed.current = duration;
    else if (running && unfinished)
      elapsed.current = Math.min(
        duration,
        elapsed.current + Math.min(delta, 0.05),
      );

    const progress = Math.max(
      0,
      Math.min(1, (elapsed.current - leadIn) / travel),
    );

    if (trace.current)
      trace.current.material.dashSize = Math.max(0.001, path.length * progress);
    if (packet.current) {
      packet.current.visible = progress > 0 && progress < 1;
      packet.current.position.copy(path.curve.getPoint(progress));
    }

    if (running && unfinished && elapsed.current >= duration)
      onComplete(flow.run);
    else if (running && elapsed.current < duration) invalidate();
  });

  if (path.vertices.length < 2) return null;
  const first = path.vertices[0];
  const last = path.vertices[path.vertices.length - 1];
  const previous = path.vertices[path.vertices.length - 2];
  const heading = Math.atan2(last[0] - previous[0], last[2] - previous[2]);

  return (
    <group>
      <Line
        points={path.vertices}
        color={color}
        lineWidth={2}
        dashed
        dashSize={0.1}
        gapSize={0.16}
        transparent
        opacity={0.45}
        toneMapped={false}
      />
      <Line
        ref={trace}
        points={path.vertices}
        color={color}
        lineWidth={4}
        dashed
        dashSize={staticPath ? path.length : 0.001}
        gapSize={path.length + 1}
        toneMapped={false}
      />
      <group position={first}>
        <Endpoint color={color} />
      </group>
      <group position={last}>
        <Endpoint color={color} />
        <group rotation={[0, heading, 0]} position={[0, 0.05, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.105, 0.22, 4]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        </group>
      </group>
      {!staticPath && (
        <group ref={packet} position={first} visible={false}>
          <mesh>
            <sphereGeometry args={[0.09, 12, 8]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function Endpoint({ color }: { color: string }) {
  return (
    <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.13, 0.2, 24]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}
