import type { AnimationId, AreaId, ComponentId } from "./topics";

export type FlowStatus = "playing" | "paused" | "complete";
export type FlowState = {
  id: AnimationId;
  step: number;
  run: number;
  status: FlowStatus;
};

type FlowStep = {
  title: string;
  summary: string;
  connection: readonly [source: ComponentId, destination: ComponentId];
};

type Flow = { title: string; steps: readonly FlowStep[] };

export const areaFlows = {
  datacenter: ["power", "cooling"],
  network: ["data"],
  compute: ["parallel"],
  software: ["schedule"],
  workloads: ["execution"],
  operations: ["handoff"],
} as const satisfies Record<AreaId, readonly AnimationId[]>;

export const flows: Record<AnimationId, Flow> = {
  power: {
    title: "Follow the power",
    steps: [
      {
        title: "Utility feed",
        summary:
          "Utility power reaches the site's electrical equipment and is distributed to the racks.",
        connection: ["electrical", "racks"],
      },
      {
        title: "UPS bridges the gap",
        summary:
          "If utility power drops, the uninterruptible power supply bridges the gap while backup generation starts.",
        connection: ["ups", "racks"],
      },
      {
        title: "Generator supplies the load",
        summary:
          "Once backup power is stable, the site can transfer the load to the generator.",
        connection: ["generator", "racks"],
      },
    ],
  },
  cooling: {
    title: "Follow the heat",
    steps: [
      {
        title: "Collect heat at the rack",
        summary:
          "Operating servers produce heat. Cooling equipment collects it from the rack.",
        connection: ["racks", "cooling"],
      },
      {
        title: "Carry heat away",
        summary:
          "In this liquid-cooling example, coolant carries heat away to a heat exchanger.",
        connection: ["racks", "cooling"],
      },
      {
        title: "Return cooler fluid",
        summary:
          "The facility rejects heat outdoors and sends cooler fluid back through the loop.",
        connection: ["cooling", "racks"],
      },
    ],
  },
  data: {
    title: "Trace a data read",
    steps: [
      {
        title: "Request the dataset",
        summary:
          "A job requests datasets through a storage interface. The service retrieves the requested data.",
        connection: ["storage-types", "shared-storage"],
      },
      {
        title: "Forward the data",
        summary:
          "The storage service sends the data through the network. Switches forward the traffic along its path.",
        connection: ["shared-storage", "switches"],
      },
      {
        title: "Deliver the response",
        summary:
          "The response reaches the compute side. Management can use a separate network so these transfers do not compete for the same access path.",
        connection: ["switches", "network-planes"],
      },
    ],
  },
  parallel: {
    title: "Trace parallel work",
    steps: [
      {
        title: "Prepare the inputs",
        summary:
          "The host CPU prepares inputs in memory and submits work to the accelerator.",
        connection: ["cpu-server", "memory"],
      },
      {
        title: "Run on the GPU",
        summary:
          "The GPU reads data from device memory and performs many similar calculations in parallel.",
        connection: ["memory", "accelerators"],
      },
      {
        title: "Exchange GPU data",
        summary:
          "If the job spans several GPUs, their interconnect carries data they need to exchange.",
        connection: ["accelerators", "gpu-interconnect"],
      },
    ],
  },
  schedule: {
    title: "Trace a workload",
    steps: [
      {
        title: "Request resources",
        summary:
          "An application image packages the code and dependencies. Its workload requests the resources it needs.",
        connection: ["containers", "scheduling"],
      },
      {
        title: "Choose a node",
        summary:
          "In this Kubernetes example, the scheduler matches a pending Pod with a suitable node.",
        connection: ["scheduling", "kubernetes"],
      },
      {
        title: "Start serving",
        summary:
          "The container starts on that node. A serving process can load its model and begin handling requests.",
        connection: ["kubernetes", "serving"],
      },
    ],
  },
  execution: {
    title: "Trace how a model is used",
    steps: [
      {
        title: "Reuse learned weights",
        summary:
          "A trained model has learned weights saved from training. A project can use those weights directly or adapt them to a narrower task.",
        connection: ["training", "fine-tuning"],
      },
      {
        title: "Run inference",
        summary:
          "In this example, the team fine-tunes the weights using task-specific examples, then runs inference with the resulting model.",
        connection: ["fine-tuning", "inference"],
      },
    ],
  },
  handoff: {
    title: "Trace a team handoff",
    steps: [
      {
        title: "Report the condition",
        summary:
          "Facilities reports a condition that may affect service. The reliability team confirms the scope and coordinates the response.",
        connection: ["facilities-team", "reliability-team"],
      },
      {
        title: "Check the affected work",
        summary:
          "Reliability asks platform engineering to check which jobs and servers are affected.",
        connection: ["reliability-team", "platform-team"],
      },
      {
        title: "Share the service impact",
        summary:
          "Reliability shares verified service impact with customer support so users receive a consistent update.",
        connection: ["reliability-team", "support-team"],
      },
    ],
  },
};
