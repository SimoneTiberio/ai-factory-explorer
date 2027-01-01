export const layerIds = [
  "datacenter",
  "network",
  "compute",
  "software",
  "workloads",
] as const;
export const datacenterIds = [
  "facility",
  "racks",
  "electrical",
  "ups",
  "generator",
  "cooling",
  "security",
  "monitoring",
] as const;

export const componentsByLayer = {
  datacenter: datacenterIds,
  network: [
    "switches",
    "ethernet",
    "infiniband",
    "network-planes",
    "shared-storage",
    "storage-types",
  ],
  compute: [
    "cpu-server",
    "gpu-server",
    "memory",
    "accelerators",
    "gpu-interconnect",
    "server-management",
    "rack-power",
    "rack-cooling",
  ],
  software: [
    "operating-system",
    "drivers-cuda",
    "containers",
    "kubernetes",
    "slurm",
    "pytorch",
    "scheduling",
    "serving",
  ],
  workloads: ["training", "fine-tuning", "inference"],
} as const;

export const operationGroups = {
  teams: [
    "facilities-team",
    "network-team",
    "storage-team",
    "platform-team",
    "reliability-team",
    "security-team",
    "support-team",
  ],
  processes: [
    "monitor-alert",
    "incident-response",
    "maintenance-change",
    "capacity-reporting",
  ],
  tools: [
    "dashboards",
    "metrics-logs",
    "alerting-tools",
    "ticketing",
    "automation",
  ],
} as const;

export const operationGroupIds = ["teams", "processes", "tools"] as const;
export const animationIds = [
  "power",
  "cooling",
  "data",
  "parallel",
  "schedule",
  "execution",
  "handoff",
] as const;

export type LayerId = (typeof layerIds)[number];
export type LayerComponentId = (typeof componentsByLayer)[LayerId][number];
export type DatacenterId = (typeof datacenterIds)[number];
export type OperationsGroup = keyof typeof operationGroups;
export type OperationsTopicId =
  (typeof operationGroups)[OperationsGroup][number];
export type ComponentId = LayerComponentId | OperationsTopicId;
export type AnimationId = (typeof animationIds)[number];
export type AreaId = LayerId | "operations";
export type TopicId = AreaId | ComponentId;

export const componentIds = [
  ...Object.values(componentsByLayer).flat(),
  ...Object.values(operationGroups).flat(),
];
export const topicIds: readonly TopicId[] = [
  ...layerIds,
  "operations",
  ...componentIds,
];

export function areaFor(topic: TopicId): AreaId | undefined {
  return (
    layerIds.find((layer) =>
      (componentsByLayer[layer] as readonly TopicId[]).includes(topic),
    ) ?? (groupFor(topic) ? "operations" : undefined)
  );
}

export function groupFor(topic: TopicId): OperationsGroup | undefined {
  return operationGroupIds.find((group) =>
    (operationGroups[group] as readonly TopicId[]).includes(topic),
  );
}
