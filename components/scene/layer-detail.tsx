import { Line } from "@react-three/drei";
import { layerAppearance } from "../../lib/appearance";
import type { ComponentId, LayerId, TopicId } from "../../lib/topics";
import { Box, Pickable, RepeatedBoxes } from "./geometry";
import { CabinetRoom } from "./layer-room";
import { cabinet, Console, steel } from "./cutaway";
import type { Point } from "./coordinates";
import type { DetailLayout } from "./detail-layouts";

const glass = "#517d85";
const teal = "#56bfae";
const amber = "#d0a24f";
const violet = "#9c8ed8";

function Shelf({
  color,
  layers = 3,
  upright = false,
}: {
  color: string;
  layers?: number;
  upright?: boolean;
}) {
  const levels = Array.from(
    { length: layers },
    (_, index) => 0.14 + index * (upright ? 0.17 : 0.11),
  );
  const slots = [-0.48, -0.24, 0, 0.24, 0.48];
  return (
    <>
      <Box
        at={[0, (levels.at(-1)! + 0.12) / 2, -0.1]}
        size={[1.33, levels.at(-1)! + 0.12, 0.79]}
        color={cabinet}
      />
      <Box
        at={[0, levels.at(-1)! + 0.088, -0.1]}
        size={[1.36, 0.055, 0.82]}
        color={steel}
      />
      <RepeatedBoxes
        centers={levels.map<Point>((y) => [0, y, 0.312])}
        size={[1.2, 0.083, 0.057]}
        color="#435869"
      />
      <RepeatedBoxes
        centers={levels.flatMap((y) => slots.map<Point>((x) => [x, y, 0.352]))}
        size={[0.143, 0.049, 0.028]}
        color="#142937"
      />
      <RepeatedBoxes
        centers={levels.flatMap((y) =>
          slots.map<Point>((x) => [x + 0.06, y + 0.022, 0.37]),
        )}
        size={[0.023, 0.016, 0.014]}
        color={color}
      />
    </>
  );
}

function StorageTypes() {
  return (
    <>
      <Box at={[0, 0.12, 0]} size={[1.5, 0.18, 0.9]} color={cabinet} />
      <mesh position={[-0.48, 0.35, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.27, 18]} />
        <meshStandardMaterial color={teal} />
      </mesh>
      {[0.27, 0.35, 0.43].map((y) => (
        <Box
          key={y}
          at={[0, y, 0]}
          size={[0.32, 0.052, 0.51]}
          color={y === 0.43 ? "#d2c3a2" : steel}
        />
      ))}
      <Box at={[0.48, 0.35, 0]} size={[0.27, 0.27, 0.39]} color={violet} />
      <Box at={[0.47, 0.36, 0.205]} size={[0.18, 0.04, 0.02]} color={cabinet} />
    </>
  );
}

function NetworkEquipment({ id }: { id: ComponentId }) {
  switch (id) {
    case "switches":
      return <Shelf color={teal} layers={5} upright />;
    case "ethernet":
      return <Shelf color="#6fb0e4" layers={2} />;
    case "infiniband":
      return <Shelf color={violet} layers={3} />;
    case "network-planes":
      return (
        <>
          <Shelf color={amber} layers={2} />
          <Line
            points={[
              [-0.53, 0.36, 0.19],
              [-0.53, 0.44, -0.35],
              [0.5, 0.44, -0.35],
              [0.5, 0.36, 0.19],
            ]}
            color={teal}
            lineWidth={2.5}
            toneMapped={false}
            raycast={() => null}
          />
          <Line
            points={[
              [-0.38, 0.39, 0.22],
              [-0.38, 0.48, -0.24],
              [0.36, 0.48, -0.24],
              [0.36, 0.39, 0.22],
            ]}
            color={amber}
            lineWidth={2.5}
            toneMapped={false}
            raycast={() => null}
          />
        </>
      );
    case "shared-storage":
      return <Shelf color={teal} layers={5} upright />;
    case "storage-types":
      return <StorageTypes />;
  }
}

function Board({
  color,
  chips,
  stacked = false,
}: {
  color: string;
  chips: Point[];
  stacked?: boolean;
}) {
  return (
    <>
      <Box at={[0, 0.16, 0]} size={[1.36, 0.19, 0.92]} color={cabinet} />
      <Box at={[0, 0.288, 0]} size={[1.23, 0.067, 0.78]} color={glass} />
      <RepeatedBoxes centers={chips} size={[0.24, 0.095, 0.21]} color={color} />
      <RepeatedBoxes
        centers={chips.map<Point>(([x, y, z]) => [x, y + 0.052, z])}
        size={[0.15, 0.023, 0.12]}
        color={cabinet}
      />
      <RepeatedBoxes
        centers={[-0.44, -0.22, 0, 0.22, 0.44].map<Point>((x) => [
          x,
          0.313,
          0.344,
        ])}
        size={[0.1, 0.027, 0.063]}
        color={amber}
      />
      {stacked && (
        <Box at={[0, 0.21, 0.475]} size={[0.94, 0.065, 0.02]} color={color} />
      )}
    </>
  );
}

function SoftwareEquipment({ id }: { id: ComponentId }) {
  switch (id) {
    case "operating-system":
      return (
        <Board
          color="#8cafe6"
          chips={[
            [0, 0.435, -0.03],
            [-0.36, 0.35, 0.07],
            [0.36, 0.35, 0.07],
          ]}
          stacked
        />
      );
    case "drivers-cuda":
      return (
        <Board
          color={teal}
          chips={[
            [-0.37, 0.36, -0.07],
            [0, 0.36, -0.07],
            [0.37, 0.36, -0.07],
          ]}
        />
      );
    case "containers":
      return (
        <>
          <Box at={[0, 0.095, 0]} size={[1.39, 0.14, 0.94]} color={cabinet} />
          <RepeatedBoxes
            centers={[-0.44, 0, 0.44].map<Point>((x) => [x, 0.29, -0.06])}
            size={[0.35, 0.24, 0.55]}
            color={violet}
          />
          <RepeatedBoxes
            centers={[-0.56, -0.31, -0.12, 0.12, 0.32, 0.56].map<Point>((x) => [
              x,
              0.29,
              0.223,
            ])}
            size={[0.035, 0.17, 0.026]}
            color="#514e75"
          />
        </>
      );
    case "kubernetes":
      return (
        <Board
          color={violet}
          chips={[
            [0, 0.46, -0.18],
            [-0.33, 0.36, 0.09],
            [0.33, 0.36, 0.09],
            [0, 0.36, 0.21],
          ]}
        />
      );
    case "slurm":
      return <Shelf color={violet} layers={4} upright />;
    case "pytorch":
      return (
        <Board
          color="#d7886d"
          chips={[
            [-0.38, 0.36, 0.15],
            [-0.13, 0.36, -0.14],
            [0.14, 0.36, 0.15],
            [0.4, 0.36, -0.14],
          ]}
          stacked
        />
      );
    case "scheduling":
      return <Console color={amber} bars />;
    case "serving":
      return <Console color={teal} />;
  }
}

function WorkloadBay({ id }: { id: ComponentId }) {
  const training = id === "training";
  const inference = id === "inference";
  const color = training ? "#d28172" : inference ? teal : amber;
  const columns = training ? [-0.48, -0.24, 0, 0.24, 0.48] : [-0.22, 0, 0.22];
  return (
    <>
      <Box at={[0, 0.055, 0]} size={[2.24, 0.09, 1.88]} color="#b7a89b" />
      <Box at={[0, 0.14, -1.35]} size={[1.89, 0.22, 0.62]} color={steel} />
      <Box at={[0, 0.27, -1.35]} size={[1.96, 0.049, 0.68]} color="#dad3c1" />
      <RepeatedBoxes
        centers={(training
          ? [-0.64, -0.32, 0, 0.32, 0.64]
          : [-0.55, 0, 0.55]
        ).map<Point>((x) => [x, 0.41, -1.38])}
        size={inference ? [0.44, 0.19, 0.28] : [0.23, 0.24, 0.41]}
        color={cabinet}
      />
      <RepeatedBoxes
        centers={(training
          ? [-0.64, -0.32, 0, 0.32, 0.64]
          : [-0.55, 0, 0.55]
        ).map<Point>((x) => [x, 0.42, inference ? -1.23 : -1.168])}
        size={[0.12, 0.041, 0.018]}
        color={color}
      />
      <Box at={[0, 0.39, -0.46]} size={[1.74, 0.59, 0.11]} color={cabinet} />
      <Box at={[0, 0.4, -0.396]} size={[1.59, 0.45, 0.025]} color="#365264" />
      {inference ? (
        <Line
          points={[
            [-0.66, 0.37, -0.376],
            [-0.39, 0.37, -0.376],
            [-0.28, 0.54, -0.376],
            [-0.14, 0.31, -0.376],
            [0.06, 0.42, -0.376],
            [0.64, 0.42, -0.376],
          ]}
          color={color}
          lineWidth={2.2}
          toneMapped={false}
          raycast={() => null}
        />
      ) : (
        <RepeatedBoxes
          centers={columns.map<Point>((x) => [
            x,
            0.31 + (x + 0.55) * 0.13,
            -0.372,
          ])}
          size={[0.14, 0.13, 0.02]}
          color={color}
        />
      )}
      <RepeatedBoxes
        centers={columns.map<Point>((x) => [x - 0.3, 0.24, 0.31])}
        size={[0.16, 0.22, 0.37]}
        color={color}
      />
      <Box at={[0.63, 0.18, 0.31]} size={[0.43, 0.11, 0.4]} color={cabinet} />
      <Box
        at={[0.63, 0.252, 0.31]}
        size={[0.32, 0.048, 0.29]}
        color="#d8c7a6"
      />
      <Line
        points={[
          [-0.75, 0.11, 0.64],
          [0.63, 0.11, 0.64],
          [0.63, 0.13, 0.42],
        ]}
        color={color}
        lineWidth={2.1}
        toneMapped={false}
        raycast={() => null}
      />
    </>
  );
}

export function LayerDetail({
  area,
  layout,
  active,
  choose,
}: {
  area: Exclude<LayerId, "datacenter" | "compute">;
  layout: DetailLayout;
  active?: ComponentId;
  choose: (id: TopicId) => void;
}) {
  const { color } = layerAppearance[area];
  return (
    <>
      <CabinetRoom area={area} layout={layout} />
      {layout.rows.flat().map((id) => (
        <Pickable
          key={id}
          id={id}
          at={layout.positions[id]!}
          choose={choose}
          selected={active === id}
          outline={
            area === "workloads" ? [2.32, 0.11, 1.97] : [1.64, 0.11, 1.28]
          }
          color={color}
        >
          {area === "network" ? (
            <NetworkEquipment id={id} />
          ) : area === "software" ? (
            <SoftwareEquipment id={id} />
          ) : (
            <WorkloadBay id={id} />
          )}
        </Pickable>
      ))}
    </>
  );
}
