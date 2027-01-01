"use client";

import { OrthographicCamera as SceneCamera } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { OrthographicCamera, Vector3 } from "three";
import type {
  AnimationId,
  AreaId,
  OperationsGroup,
  ComponentId,
  LayerId,
  TopicId,
} from "../../lib/catalog";
import { activeArea, type Selection } from "../../lib/navigation";
import { FactoryOverview, layerSpacing } from "./geometry";
import { Datacenter } from "./datacenter";
import { coolingPaths, powerPaths, utilityColors } from "./datacenter-layout";
import { datacenterIds, layerIds } from "../../lib/topics";
import { flows, type FlowState } from "../../lib/flows";
import { layerAppearance } from "../../lib/appearance";
import { OperationsCenter } from "../operations/operations-center";
import { detailLayout, type DetailLayout } from "./detail-layouts";
import { LayerDetail } from "./layer-detail";
import { roomAisle } from "./layer-room";
import { ComputeRack } from "./compute-rack";
import { GpuTray, GpuTrayCallouts } from "./gpu-tray";
import { rackFlowPaths } from "./compute-rack-layout";
import { FlowPath } from "./flow-path";
import type { Point } from "./coordinates";
import {
  ComponentCallouts,
  ComponentLeaders,
  type ComponentLabels,
} from "./component-labels";

export type StageProps = {
  selection: Selection;
  labels: Record<AreaId, string>;
  operationGroup: OperationsGroup;
  componentLabels: ComponentLabels;
  choose: (id: TopicId) => void;
  cameraReset: number;
  reducedMotion: boolean;
  flow?: FlowState;
  previewLayer?: LayerId;
  onFlowComplete: (run: number) => void;
  onUnavailable: () => void;
};

const cameraOffset = new Vector3(0.58, 0.46, 1).normalize().multiplyScalar(21);
const datacenterOffset = new Vector3(0.76, 0.85, 1)
  .normalize()
  .multiplyScalar(21);

function CameraController({
  focusY,
  detail,
  rack,
  cutaway,
  tray,
  cameraReset,
  reducedMotion,
}: {
  focusY: number;
  detail: boolean;
  rack: boolean;
  cutaway: boolean;
  tray: boolean;
  cameraReset: number;
  reducedMotion: boolean;
}) {
  const { size, invalidate } = useThree();
  const cameraRef = useRef<OrthographicCamera>(null);
  const pose = useRef({ y: 3.05, zoom: 0, campus: 0, overhead: 0 });
  const motion = useRef<{ tween: gsap.core.Tween; started: number } | null>(
    null,
  );

  // Advance the camera on the same frame that renders it. Idle views stay asleep.
  useFrame(() => {
    const transition = motion.current;
    if (!transition) return;
    const elapsed = (performance.now() - transition.started) / 1000;
    const duration = transition.tween.duration();
    transition.tween.time(Math.min(elapsed, duration));
    if (elapsed < duration) invalidate();
    else motion.current = null;
  });

  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    const frame = tray
      ? [11.45, 8]
      : cutaway
        ? [12.8, 8.9]
        : rack
          ? [11.9, 6.65]
          : detail
            ? [12.8, 8.7]
            : [10.1, 9.1];
    const campus = cutaway ? 1 : 0;
    const overhead = tray ? 1 : 0;
    const zoom = Math.min(size.width / frame[0], size.height / frame[1]);
    const current = pose.current;

    const update = () => {
      const lerp = gsap.utils.interpolate;
      const centerX = rack ? 0.65 * (1 - current.overhead) : 0;
      camera.position.set(
        lerp(
          lerp(cameraOffset.x, datacenterOffset.x, current.campus),
          0,
          current.overhead,
        ) + centerX,
        lerp(
          lerp(cameraOffset.y, datacenterOffset.y, current.campus),
          21,
          current.overhead,
        ) + current.y,
        lerp(
          lerp(cameraOffset.z, datacenterOffset.z, current.campus),
          0.035,
          current.overhead,
        ),
      );
      camera.lookAt(centerX, current.y, 0);
      camera.zoom = current.zoom;
      camera.updateProjectionMatrix();
    };

    if (
      !current.zoom ||
      reducedMotion ||
      (current.y === focusY &&
        current.zoom === zoom &&
        current.campus === campus &&
        current.overhead === overhead)
    ) {
      current.y = focusY;
      current.zoom = zoom;
      current.campus = campus;
      current.overhead = overhead;
      update();
      invalidate();
      return;
    }
    const tween = gsap.to(current, {
      y: focusY,
      zoom,
      campus,
      overhead,
      duration: 0.56,
      ease: "power2.inOut",
      onUpdate: update,
      paused: true,
    });
    motion.current = { tween, started: performance.now() };
    invalidate();
    return () => {
      tween.kill();
      if (motion.current?.tween === tween) motion.current = null;
    };
  }, [
    cameraReset,
    cutaway,
    detail,
    rack,
    focusY,
    invalidate,
    reducedMotion,
    size.height,
    size.width,
    tray,
  ]);

  return <SceneCamera ref={cameraRef} makeDefault near={0.1} far={65} />;
}

function ContextListener({ onUnavailable }: { onUnavailable: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onUnavailable);
    return () => canvas.removeEventListener("webglcontextlost", onUnavailable);
  }, [canvas, onUnavailable]);
  return null;
}

function pointsFor(
  layout: DetailLayout,
  id: AnimationId,
  step: number,
): Point[] | undefined {
  if (id === "power") return powerPaths[step];
  if (id === "cooling") return coolingPaths[step];
  if (id === "parallel") return rackFlowPaths[step];
  const pair = flows[id].steps[step]?.connection;
  if (!pair) return;
  const source = layout.positions[pair[0]];
  const target = layout.positions[pair[1]];
  if (!source || !target) return;
  const height = 1.13;
  return [
    [source[0], height, source[2]],
    [source[0], height, roomAisle],
    [target[0], height, roomAisle],
    [target[0], height, target[2]],
  ];
}

function LayerLabels({
  elements,
}: {
  elements: { current: Partial<Record<LayerId, HTMLSpanElement>> };
}) {
  const projected = useRef(new Vector3());

  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    layerIds.forEach((id, index) => {
      const label = elements.current[id];
      if (!label) return;
      const point = projected.current
        .set(3.35, index * layerSpacing + 0.32, -0.08)
        .project(camera);
      label.style.transform = `translate(${((point.x + 1) * size.width) / 2}px, ${((1 - point.y) * size.height) / 2}px)`;
      label.style.visibility = "visible";
    });
  });

  return null;
}

export function FactoryStage({
  selection,
  labels,
  operationGroup,
  componentLabels,
  choose,
  cameraReset,
  reducedMotion,
  flow,
  previewLayer,
  onFlowComplete,
  onUnavailable,
}: StageProps) {
  const area = activeArea(selection);
  const labelElements = useRef<Partial<Record<LayerId, HTMLSpanElement>>>({});
  const componentLeaders = useRef<
    Partial<Record<ComponentId, HTMLSpanElement>>
  >({});
  const layout = area ? detailLayout(area, operationGroup) : undefined;
  const activeComponent =
    selection.kind === "component" ? selection.component : undefined;
  const tray = activeComponent === "gpu-server" && !flow;
  const trayLabels = useRef<(HTMLLIElement | null)[]>([]);
  const flowId = flow?.id;
  const flowStep = flow?.step;
  const points = useMemo(
    () =>
      layout && flowId !== undefined && flowStep !== undefined
        ? pointsFor(layout, flowId, flowStep)
        : undefined,
    [layout, flowId, flowStep],
  );
  const color =
    flowId === "power"
      ? utilityColors.power
      : flowId === "cooling"
        ? utilityColors.cooling
        : area
          ? layerAppearance[area].color
          : "#8cc5e0";
  return (
    <>
      <Canvas
        orthographic
        camera={{ position: [10, 12, 16], near: 0.1, far: 65 }}
        dpr={[1, 1.5]}
        frameloop="demand"
        gl={{ alpha: true, antialias: true }}
        aria-hidden="true"
      >
        <ContextListener onUnavailable={onUnavailable} />
        <CameraController
          focusY={tray ? 0.22 : area === "compute" ? 2.64 : area ? 0.22 : 3.05}
          tray={tray}
          cutaway={Boolean(area && area !== "compute")}
          rack={area === "compute"}
          detail={Boolean(area)}
          cameraReset={cameraReset}
          reducedMotion={reducedMotion}
        />
        <hemisphereLight args={["#e5f2ff", "#8a94a4", 2.1]} />
        <directionalLight
          position={[2, 8, 5]}
          intensity={2.4}
          color="#fff5e8"
        />
        <directionalLight
          position={[-6, 2, -5]}
          intensity={1.35}
          color="#a6c7ff"
        />
        {!area || !layout ? (
          <FactoryOverview choose={choose} active={previewLayer} />
        ) : area === "datacenter" ? (
          <Datacenter
            active={datacenterIds.find((id) => id === activeComponent)}
            choose={choose}
          />
        ) : area === "compute" ? (
          tray ? (
            <GpuTray elements={trayLabels} />
          ) : (
            <ComputeRack active={activeComponent} choose={choose} />
          )
        ) : area === "operations" ? (
          <OperationsCenter
            group={operationGroup}
            layout={layout}
            active={activeComponent}
            choose={choose}
          />
        ) : (
          <LayerDetail
            area={area}
            layout={layout}
            active={activeComponent}
            choose={choose}
          />
        )}
        {flow && points && (
          <FlowPath
            key={flow.id + ":" + flow.step + ":" + flow.run}
            onComplete={onFlowComplete}
            flow={flow}
            points={points}
            color={color}
            reducedMotion={reducedMotion}
          />
        )}
        {!tray &&
          (layout ? (
            <ComponentLeaders leaders={componentLeaders} layout={layout} />
          ) : (
            <LayerLabels elements={labelElements} />
          ))}
      </Canvas>
      {area === "datacenter" && (
        <ul className="utility-legend" aria-label="Datacenter route colors">
          <li
            style={{ "--utility-color": utilityColors.power } as CSSProperties}
          >
            Power
          </li>
          <li
            style={
              { "--utility-color": utilityColors.cooling } as CSSProperties
            }
          >
            Coolant
          </li>
          <li
            style={{ "--utility-color": utilityColors.fiber } as CSSProperties}
          >
            Fiber
          </li>
        </ul>
      )}
      {tray ? (
        <GpuTrayCallouts elements={trayLabels} />
      ) : area && layout ? (
        <ComponentCallouts
          labels={componentLabels}
          leaders={componentLeaders}
          layout={layout}
          areaTitle={labels[area]}
          connection={
            points && flow
              ? flows[flow.id].steps[flow.step].connection
              : undefined
          }
          traceColor={color}
          active={activeComponent}
          choose={choose}
        />
      ) : (
        <div
          className="layer-annotations"
          role="group"
          aria-label="Factory diagram layers"
        >
          {layerIds.map((id) => (
            <span
              key={id}
              data-preview={previewLayer === id}
              ref={(element) => {
                if (element) labelElements.current[id] = element;
                else delete labelElements.current[id];
              }}
            >
              <button type="button" onClick={() => choose(id)}>
                {labels[id]}
              </button>
            </span>
          ))}
        </div>
      )}
    </>
  );
}
