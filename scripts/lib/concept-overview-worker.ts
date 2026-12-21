import { parentPort } from "node:worker_threads";
import { concepts, conceptGroups } from "../../shared/concepts.ts";
import { conceptRelationships } from "../../shared/concept-relationships.ts";
import { layoutOverview } from "./concept-layout.ts";

// Keep the synchronous WebAssembly routing pass off the build's event loop.
parentPort!.postMessage(
  await layoutOverview(concepts, conceptRelationships, conceptGroups),
);
