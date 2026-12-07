import { pathToFileURL } from "node:url";

export * from "@/lib/assistant/generation/eval.ts";
import { runGenerationEvalCli } from "@/lib/assistant/generation/eval.ts";

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  runGenerationEvalCli().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
