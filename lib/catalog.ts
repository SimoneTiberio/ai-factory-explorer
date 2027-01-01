import { z } from "zod";
import { areaFlows, flows } from "./flows";

import {
  animationIds,
  areaFor,
  groupFor,
  layerIds,
  type AnimationId,
  topicIds,
  type TopicId,
} from "./topics";
export * from "./topics";

const topicId = z.enum(topicIds);
const topicMetadata = z.object({
  id: topicId,
  title: z.string().min(1),
  sceneLabel: z.string().trim().min(1).max(20).optional(),
  category: z.enum(["layer", "component", "cross-layer"]),
  summary: z.string().min(1),
  parent: z.enum([...layerIds, "operations"]).optional(),
  examples: z.array(z.string().min(1)).optional(),
  related: z.array(topicId),
  animation: z.enum(animationIds).optional(),
});

const entry = topicMetadata.extend({ markdown: z.string() });
export type Topic = z.infer<typeof entry>;
export type Catalog = Record<TopicId, Topic>;

const lessonHeadings = [
  "What is it?",
  "Why is it needed?",
  "How does it work?",
  "How does it interact with other components?",
  "Real-world example",
];

export function validateCatalog(input: unknown): Catalog {
  const topics = z.array(entry).parse(input);
  const catalog = {} as Catalog;

  for (const topic of topics) {
    if (catalog[topic.id]) throw new Error(`Duplicate topic: ${topic.id}`);
    catalog[topic.id] = topic;
    const expectedParent = areaFor(topic.id);
    const isComponent = Boolean(expectedParent);
    const expectedCategory = isComponent
      ? "component"
      : topic.id === "operations"
        ? "cross-layer"
        : "layer";
    if (
      topic.category !== expectedCategory ||
      topic.parent !== expectedParent
    ) {
      throw new Error(`Invalid placement for ${topic.id}`);
    }
    if (/<\/?[A-Za-z][^>]*>|!\[|\]\(|^\s*\[[^\]]+\]:/m.test(topic.markdown)) {
      throw new Error(`Use local text-only Markdown for ${topic.id}`);
    }
    if (
      topic.animation &&
      (!expectedParent ||
        !(areaFlows[expectedParent] as readonly AnimationId[]).includes(
          topic.animation,
        ))
    ) {
      throw new Error("Animation does not belong to " + topic.id);
    }
    if (isComponent) {
      const sections = topic.markdown.trim().split(/^### /m).slice(1);
      if (
        sections.length !== lessonHeadings.length ||
        sections.some((section, index) => {
          const [heading, ...body] = section.split(/\r?\n/);
          return heading !== lessonHeadings[index] || !body.join("\n").trim();
        }) ||
        !topic.examples?.length
      ) {
        throw new Error(`Incomplete lesson: ${topic.id}`);
      }
    }
  }

  for (const id of topicIds) {
    if (!catalog[id]) throw new Error(`Missing topic: ${id}`);
    for (const related of catalog[id].related) {
      if (related === id || !catalog[related])
        throw new Error(`Invalid relationship: ${id} → ${related}`);
    }
  }

  for (const area of [...layerIds, "operations"] as const) {
    for (const id of areaFlows[area]) {
      for (const {
        connection: [source, target],
      } of flows[id].steps) {
        const belongs = [source, target].every(
          (topic) =>
            catalog[topic].parent === area &&
            (area !== "operations" || groupFor(topic) === "teams"),
        );
        if (source === target || !belongs)
          throw new Error("Invalid relationship path in " + id);
      }
    }
  }

  return catalog;
}
