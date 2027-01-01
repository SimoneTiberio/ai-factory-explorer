import { useFrame } from "@react-three/fiber";
import { useRef, type CSSProperties, type RefObject } from "react";
import { MathUtils, Vector3 } from "three";
import type { ComponentId } from "../../lib/catalog";
import type { DetailLayout } from "./detail-layouts";

export type ComponentLabels = Record<
  ComponentId,
  { title: string; short: string }
>;
type Leaders = RefObject<Partial<Record<ComponentId, HTMLSpanElement>>>;

const minimumInset = 24;
export function ComponentLeaders({
  leaders,
  layout,
}: {
  leaders: Leaders;
  layout: DetailLayout;
}) {
  const projected = useRef(new Vector3());

  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    const onSides = layout.callouts === "sides";
    const [back, front] = layout.bounds.map(([x, y, z]) => {
      const point = projected.current.set(x, y, z).project(camera);
      return ((1 - point.y) * size.height) / 2;
    });
    const topRow = Math.max(
      minimumInset,
      Math.min(size.height * 0.26, back - 45),
    );
    const bottomRow = Math.min(
      size.height - minimumInset,
      Math.max(size.height * 0.74, front + 45),
    );
    layout.rows.forEach((row, rowIndex) => {
      row.forEach((id, column) => {
        const line = leaders.current[id];
        const position = layout.positions[id];
        if (!line || !position) return;
        const [x, y, z] = position;
        const point = projected.current
          .set(x, y + (layout.labelHeights[id] ?? (onSides ? 0 : 0.52)), z)
          .project(camera);
        const left = ((point.x + 1) * size.width) / 2;
        const top = ((1 - point.y) * size.height) / 2;
        const slot = (column + 0.5) / row.length;
        let labelX = slot * size.width;
        let labelY = rowIndex === 0 ? topRow : bottomRow;
        if (onSides) {
          const sideInset = Math.min(79, size.width * 0.13);
          labelX = rowIndex === 0 ? sideInset : size.width - sideInset;
          labelY =
            row.length === 1
              ? Math.max(
                  minimumInset,
                  Math.min(top, size.height - minimumInset),
                )
              : minimumInset + slot * (size.height - 2 * minimumInset);
          labelX += MathUtils.clamp(
            (left - labelX) * 0.38,
            -size.width * 0.09,
            size.width * 0.09,
          );
          labelY = MathUtils.clamp(
            MathUtils.lerp(labelY, top, 0.38),
            minimumInset,
            size.height - minimumInset,
          );
        } else {
          const slotWidth = size.width / row.length;
          labelX += MathUtils.clamp(
            (left - labelX) * 0.55,
            -slotWidth * 0.42,
            slotWidth * 0.42,
          );
          labelY += MathUtils.clamp((top - labelY) * 0.24, -24, 32);
        }
        const labelStyle = line.parentElement?.style;
        if (labelStyle) {
          labelStyle.setProperty("--callout-x", String(labelX) + "px");
          labelStyle.setProperty("--callout-y", String(labelY) + "px");
        }
        const dx = labelX - left;
        const dy = labelY - top;
        line.style.width = `${Math.hypot(dx, dy)}px`;
        line.style.transform = `translate(${left}px, ${top}px) rotate(${Math.atan2(dy, dx)}rad)`;
      });
    });
  });

  return null;
}

export function ComponentCallouts({
  labels,
  layout,
  areaTitle,
  connection,
  traceColor,
  leaders,
  active,
  choose,
}: {
  labels: ComponentLabels;
  layout: DetailLayout;
  areaTitle: string;
  connection?: readonly [ComponentId, ComponentId];
  traceColor: string;
  leaders: Leaders;
  active?: ComponentId;
  choose: (id: ComponentId) => void;
}) {
  return (
    <div
      className="component-callouts"
      data-placement={layout.callouts}
      data-tracing={Boolean(connection)}
      style={{ "--trace-color": traceColor } as CSSProperties}
      role="group"
      aria-label={areaTitle + " scene labels"}
    >
      {layout.rows.map((row, rowIndex) =>
        row.map((id, column) => {
          const label = labels[id];
          const flowRole =
            connection?.[0] === id
              ? "source"
              : connection?.[1] === id
                ? "destination"
                : undefined;
          return (
            <div
              key={id}
              className="component-callout"
              data-row={rowIndex}
              style={
                layout.colors?.[id]
                  ? ({ "--part-color": layout.colors[id] } as CSSProperties)
                  : undefined
              }
              data-selected={active === id}
              data-flow-role={flowRole}
            >
              <span
                ref={(element) => {
                  if (element) leaders.current[id] = element;
                  else delete leaders.current[id];
                }}
                className="component-leader"
                aria-hidden="true"
              />
              <button
                type="button"
                className="component-label"
                data-component-label={id}
                style={
                  { "--column": (column + 0.5) / row.length } as CSSProperties
                }
                aria-label={
                  label.short === label.title
                    ? undefined
                    : `${label.short} — ${label.title}`
                }
                aria-current={active === id ? "location" : undefined}
                onClick={() => choose(id)}
              >
                {label.short}
              </button>
            </div>
          );
        }),
      )}
    </div>
  );
}
