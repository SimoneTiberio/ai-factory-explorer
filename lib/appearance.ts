import type { LucideIcon } from "lucide-react";
import { Boxes, Building2, Cpu, Layers3, Network, Radio } from "lucide-react";
import type { LayerId } from "./catalog";

export const layerAppearance: Record<
  LayerId | "operations",
  { color: string; icon: LucideIcon }
> = {
  datacenter: { color: "#dda34d", icon: Building2 },
  network: { color: "#55c7b0", icon: Network },
  compute: { color: "#76a9fc", icon: Cpu },
  software: { color: "#b8a0fc", icon: Layers3 },
  workloads: { color: "#ed8b82", icon: Boxes },
  operations: { color: "#8cc5e0", icon: Radio },
};
