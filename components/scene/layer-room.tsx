import { Line } from "@react-three/drei";
import type { Point } from "./coordinates";
import type { DetailLayout } from "./detail-layouts";
import { CutawayRoom, Partition, steel } from "./cutaway";
import { Box, RepeatedBoxes } from "./geometry";

type RoomLayer = "network" | "software" | "workloads";
const colors: Record<RoomLayer, { floor: string; route: string }> = {
  network: { floor: "#879c95", route: "#399c98" },
  software: { floor: "#9596a4", route: "#6c609a" },
  workloads: { floor: "#a69b91", route: "#a26458" },
};

export const roomAisle = 0.34;

export function CabinetRoom({
  area,
  layout,
}: {
  area: RoomLayer;
  layout: DetailLayout;
}) {
  const { floor, route } = colors[area];
  const stations = layout.rows.flat();
  const branches: Point[] = stations.flatMap((id): Point[] => {
    const [x, , z] = layout.positions[id]!;
    return [
      [x, 0.088, roomAisle],
      [x, 0.088, z],
    ];
  });
  return (
    <>
      <CutawayRoom floor={floor} bench />
      <Line
        points={[
          [-4.21, 0.09, roomAisle],
          [4.21, 0.09, roomAisle],
          ...branches,
        ]}
        segments
        color={route}
        lineWidth={2.3}
        toneMapped={false}
        raycast={() => null}
      />
      {area === "network" && (
        <>
          <RepeatedBoxes
            centers={[-2.51, -0.8, 0.91, 2.62].map<Point>((x) => [
              x,
              0.39,
              -2.3,
            ])}
            size={[0.78, 0.31, 0.14]}
            color={steel}
          />
          <RepeatedBoxes
            centers={[-2.7, -2.33, -1, -0.63, 0.72, 1.09, 2.43, 2.8].map<Point>(
              (x) => [x, 0.42, -2.222],
            )}
            size={[0.13, 0.038, 0.02]}
            color="#6ecfc6"
          />
          <Line
            points={[
              [-3.92, 0.18, -1.93],
              [3.92, 0.18, -1.93],
              [3.92, 0.11, roomAisle],
            ]}
            color="#68c8bf"
            lineWidth={2}
            toneMapped={false}
            raycast={() => null}
          />
        </>
      )}
      {area === "software" && (
        <RepeatedBoxes
          centers={[
            -3.53, -2.66, -1.79, -0.92, -0.05, 0.82, 1.69, 2.56, 3.43,
          ].map<Point>((x) => [x, 0.27, -2.31])}
          size={[0.62, 0.31, 0.15]}
          color="#706d89"
        />
      )}
      {area === "workloads" && (
        <>
          <Partition at={[-1.46, 0.19, -0.56]} size={[0.09, 0.38, 1.55]} />
          <Partition at={[1.46, 0.19, -0.56]} size={[0.09, 0.38, 1.55]} />
          <Box
            at={[0, 0.043, 1.87]}
            size={[7.98, 0.047, 0.32]}
            color="#b9ac9c"
          />
        </>
      )}
    </>
  );
}
