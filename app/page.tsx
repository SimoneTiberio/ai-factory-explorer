import { Explorer } from "../components/ui/explorer";
import { loadCatalog } from "../lib/load-content";

export default function Page() {
  return <Explorer catalog={loadCatalog()} />;
}
