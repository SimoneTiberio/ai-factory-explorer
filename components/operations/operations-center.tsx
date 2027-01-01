import { Line } from "@react-three/drei";
import type { ComponentId, OperationsGroup, TopicId } from "../../lib/topics";
import {
  cabinet,
  Console,
  CutawayRoom,
  Partition,
  steel,
} from "../scene/cutaway";
import type { Point } from "../scene/coordinates";
import type { DetailLayout } from "../scene/detail-layouts";
import { Box, Pickable, RepeatedBoxes } from "../scene/geometry";
import { roomAisle } from "../scene/layer-room";

const palette = { teams: "#8ad0ef", processes: "#b9a8f3", tools: "#70d5b9" };

function DisplayWall({ signal }: { signal: string }) {
  const displays = [-2.7, 0, 2.7];
  return (
    <>
      <RepeatedBoxes
        centers={displays.map<Point>((x) => [x, 0.67, -2.35])}
        size={[2.2, 0.59, 0.105]}
        color={cabinet}
      />
      <RepeatedBoxes
        centers={displays.map<Point>((x) => [x, 0.68, -2.29])}
        size={[1.99, 0.43, 0.022]}
        color="#366379"
      />
      {displays.map((x, index) => (
        <group key={x} position={[x, 0.67, -2.272]}>
          {index === 1 ? (
            <Line
              points={[
                [-0.84, -0.09, 0],
                [-0.56, 0.01, 0],
                [-0.23, -0.032, 0],
                [0.1, 0.12, 0],
                [0.34, 0.02, 0],
                [0.83, 0.13, 0],
              ]}
              color={signal}
              lineWidth={2.4}
              toneMapped={false}
              raycast={() => null}
            />
          ) : (
            <RepeatedBoxes
              centers={[-0.69, -0.33, 0.03, 0.39, 0.75].map<Point>((column) => [
                column,
                column * 0.07,
                0,
              ])}
              size={[0.18, 0.15, 0.016]}
              color={signal}
            />
          )}
          <Box
            at={[0, -0.151, 0.005]}
            size={[1.68, 0.026, 0.018]}
            color="#a4c3c8"
          />
        </group>
      ))}
    </>
  );
}

function Station({
  signal,
  alternate,
}: {
  signal: string;
  alternate: boolean;
}) {
  return (
    <>
      <Console color={signal} bars={alternate} />
      <Box at={[0.04, 0.09, 0.52]} size={[0.38, 0.12, 0.36]} color={steel} />
      <Box at={[0.04, 0.22, 0.52]} size={[0.33, 0.082, 0.29]} color={cabinet} />
      <Box
        at={[0.04, 0.32, 0.657]}
        size={[0.33, 0.25, 0.055]}
        color="#4f6879"
      />
      <Box
        at={[-0.58, 0.385, 0.195]}
        size={[0.16, 0.032, 0.14]}
        color={alternate ? "#d4ba86" : signal}
      />
    </>
  );
}

export function OperationsCenter({
  group,
  layout,
  active,
  choose,
}: {
  group: OperationsGroup;
  layout: DetailLayout;
  active?: ComponentId;
  choose: (id: TopicId) => void;
}) {
  const signal = palette[group];
  return (
    <>
      <CutawayRoom floor="#829993" bench />
      <DisplayWall signal={signal} />
      <Partition at={[-3.78, 0.15, 1.51]} size={[0.11, 0.3, 0.91]} />
      <Box at={[3.85, 0.27, 1.48]} size={[0.53, 0.51, 0.64]} color={steel} />
      <Box at={[3.85, 0.38, 1.808]} size={[0.31, 0.07, 0.022]} color={signal} />
      <Line
        points={[
          [-4.05, 0.058, roomAisle],
          [4.05, 0.058, roomAisle],
        ]}
        color="#5e7977"
        lineWidth={2.1}
        toneMapped={false}
        raycast={() => null}
      />
      {layout.rows.flat().map((id, index) => (
        <Pickable
          key={id}
          id={id}
          at={layout.positions[id]!}
          choose={choose}
          selected={active === id}
          outline={[1.65, 0.105, 1.48]}
          color={signal}
        >
          <Station signal={signal} alternate={index % 2 === 0} />
        </Pickable>
      ))}
    </>
  );
}
