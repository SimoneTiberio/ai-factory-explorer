import { describe, expect, it } from "vitest";
import {
  componentsByLayer,
  layerIds,
  operationGroups,
  topicIds,
  validateCatalog,
  type Topic,
} from "../../lib/catalog";
import { loadCatalog } from "../../lib/load-content";
import { activeArea, selectTopic } from "../../lib/navigation";
import { detailLayout } from "../../components/scene/detail-layouts";
import { areaFlows, flows } from "../../lib/flows";

describe("MVP content", () => {
  const topics = Object.values(loadCatalog());

  it("covers each lesson and binds each component to its intended scene", () => {
    expect(topics).toHaveLength(topicIds.length);
    for (const layer of layerIds) {
      const layout = detailLayout(layer, "teams");
      const visibleComponents =
        layer === "compute"
          ? [
              "server-management",
              "gpu-server",
              "rack-power",
              "gpu-interconnect",
              "rack-cooling",
            ]
          : componentsByLayer[layer];
      expect([...layout.rows.flat()].sort()).toEqual(
        [...visibleComponents].sort(),
      );
      expect(Object.keys(layout.positions).sort()).toEqual(
        [...componentsByLayer[layer]].sort(),
      );
      for (const id of componentsByLayer[layer])
        expect(activeArea(selectTopic(id))).toBe(layer);
    }
    for (const group of ["teams", "processes", "tools"] as const) {
      const layout = detailLayout("operations", group);
      expect([...layout.rows.flat()].sort()).toEqual(
        [...operationGroups[group]].sort(),
      );
      expect(Object.keys(layout.positions).sort()).toEqual(
        [...operationGroups[group]].sort(),
      );
      for (const id of operationGroups[group])
        expect(activeArea(selectTopic(id))).toBe("operations");
    }
  });

  it("keeps the narrated relationships within their scene", () => {
    for (const area of [...layerIds, "operations"] as const) {
      const layout = detailLayout(area, "teams");
      for (const id of areaFlows[area]) {
        for (const { connection: pair } of flows[id].steps) {
          const hasBothEndpoints = pair.every(
            (endpoint) => layout.positions[endpoint],
          );
          expect(hasBothEndpoints).toBe(true);
        }
      }
    }
  });

  it("rejects duplicate IDs, missing topics, wrong parents, and unsafe Markdown", () => {
    expect(() => validateCatalog([...topics, topics[0]])).toThrow(
      "Duplicate topic",
    );
    expect(() =>
      validateCatalog(topics.filter((topic) => topic.id !== "cooling")),
    ).toThrow();
    expect(() =>
      validateCatalog(
        topics.map((topic) =>
          topic.id === "slurm" ? { ...topic, parent: "compute" } : topic,
        ),
      ),
    ).toThrow("Invalid placement");
    const unsafe: Topic[] = topics.map((topic) =>
      topic.id === "racks"
        ? { ...topic, markdown: "<script>alert(1)</script>" }
        : topic,
    );
    expect(() => validateCatalog(unsafe)).toThrow(
      "Use local text-only Markdown",
    );
  });
});
