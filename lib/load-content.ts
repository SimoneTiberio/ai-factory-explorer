import { readFileSync } from "node:fs";
import { join } from "node:path";
import layers from "../content/layers/catalog.json";
import infrastructure from "../content/layers/mvp.json";
import softwareAndWorkloads from "../content/layers/software-workloads.json";
import operations from "../content/operations/mvp.json";
import { validateCatalog } from "./catalog";

export function loadCatalog() {
  return validateCatalog(
    (
      [
        ["layers", [...layers, ...infrastructure, ...softwareAndWorkloads]],
        ["operations", operations],
      ] as const
    ).flatMap(([directory, entries]) =>
      entries.map((topic) => ({
        ...topic,
        markdown: readFileSync(
          join(process.cwd(), "content", directory, `${topic.id}.md`),
          "utf8",
        ),
      })),
    ),
  );
}
