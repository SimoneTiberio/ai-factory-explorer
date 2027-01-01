import { Line } from "@react-three/drei";
import type { Point } from "./coordinates";
import { Box, RepeatedBoxes } from "./geometry";

const plaster = "#c9c7b8";
const trim = "#e0dac8";
const slab = "#34495b";
export const cabinet = "#263a51";
export const steel = "#73858d";

export function Partition({ at, size }: { at: Point; size: Point }) {
  return (
    <>
      <Box at={at} size={size} color={plaster} />
      <Box
        at={[at[0], at[1] + size[1] / 2, at[2]]}
        size={[size[0] + 0.025, 0.044, size[2] + 0.025]}
        color={trim}
      />
    </>
  );
}

export function CutawayRoom({
  floor,
  bench = false,
}: {
  floor: string;
  bench?: boolean;
}) {
  return (
    <>
      <Box at={[0, -0.17, 0]} size={[9.08, 0.25, 5.18]} color={slab} />
      <Box at={[0, -0.039, 0]} size={[8.98, 0.08, 5.08]} color={floor} />
      <Partition at={[0, 0.31, -2.43]} size={[8.81, 0.62, 0.12]} />
      <Partition at={[-4.4, 0.235, -0.47]} size={[0.12, 0.47, 4.02]} />
      <Partition at={[4.4, 0.15, -0.77]} size={[0.12, 0.3, 3.3]} />
      <Partition at={[-3.55, 0.11, 2.4]} size={[1.72, 0.22, 0.12]} />
      <Partition at={[3.55, 0.11, 2.4]} size={[1.72, 0.22, 0.12]} />
      <RepeatedBoxes
        centers={[-3.72, -2.64, -1.56, -0.48, 0.6, 1.68, 2.76, 3.84].map<Point>(
          (x) => [x, 0.009, 2.25],
        )}
        size={[0.59, 0.013, 0.045]}
        color={trim}
      />
      {bench && (
        <Box at={[0, 0.055, 0.3]} size={[8.36, 0.02, 0.14]} color="#536877" />
      )}
    </>
  );
}

export function Console({
  color,
  bars = false,
}: {
  color: string;
  bars?: boolean;
}) {
  return (
    <>
      <Box at={[0, 0.19, -0.17]} size={[1.34, 0.27, 0.55]} color={steel} />
      <Box at={[0, 0.34, -0.06]} size={[1.45, 0.06, 0.79]} color="#cfccba" />
      <Box at={[0, 0.57, -0.29]} size={[1.13, 0.43, 0.085]} color={cabinet} />
      <Box at={[0, 0.57, -0.239]} size={[1.02, 0.32, 0.02]} color="#2b5268" />
      {bars ? (
        <Line
          points={[
            [-0.43, 0.51, -0.222],
            [-0.25, 0.58, -0.222],
            [-0.09, 0.55, -0.222],
            [0.11, 0.65, -0.222],
            [0.27, 0.61, -0.222],
            [0.44, 0.68, -0.222],
          ]}
          color={color}
          lineWidth={1.55}
          toneMapped={false}
          raycast={() => null}
        />
      ) : (
        <RepeatedBoxes
          centers={[0.49, 0.56, 0.63].map<Point>((y) => [-0.09, y, -0.221])}
          size={[0.59, 0.022, 0.012]}
          color={color}
        />
      )}
      <Box
        at={[-0.12, 0.381, 0.19]}
        size={[0.54, 0.027, 0.18]}
        color={cabinet}
      />
      <Box at={[0.48, 0.38, 0.19]} size={[0.14, 0.031, 0.11]} color={steel} />
    </>
  );
}
