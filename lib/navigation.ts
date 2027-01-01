import {
  areaFor,
  type AreaId,
  type ComponentId,
  type LayerId,
  type TopicId,
} from "./topics";

export type Selection =
  | { kind: "overview" }
  | { kind: "operations" }
  | { kind: "layer"; layer: LayerId }
  | { kind: "component"; component: ComponentId; area: AreaId };

export function selectTopic(topic: TopicId): Selection {
  if (topic === "operations") return { kind: "operations" };
  const area = areaFor(topic);
  if (area) return { kind: "component", component: topic as ComponentId, area };
  return { kind: "layer", layer: topic as LayerId };
}

export function activeArea(selection: Selection): AreaId | undefined {
  if (selection.kind === "layer") return selection.layer;
  if (selection.kind === "component") return selection.area;
  if (selection.kind === "operations") return "operations";
}
