/**
 * queue-rpc-cli — RETIRED (2026-12-02). OMP port removed; no `omp --mode=rpc`
 * spawn. Pure helpers for queue state classification live in `./queue-rpc.ts`
 * (contract L-1); this entrypoint fails closed.
 */
import { fileURLToPath } from "node:url";

export async function main(_argv: string[] = process.argv.slice(2)): Promise<number> {
  process.stderr.write(
    "queue-rpc-cli: RETIRED — OMP queue RPC removed (2026-12-02). Use zone profile execute + rail commit.\n",
  );
  return 2;
}

// Direct-run guard (`node core/src/ops/queue-rpc-cli.ts --cwd ...`) — inert
// under `node --test` / plain `import` (same pattern as `../rails/cli.ts`).
if (process.argv[1]) {
  let isDirectRun = false;
  try {
    isDirectRun = fileURLToPath(import.meta.url) === process.argv[1];
  } catch {
    isDirectRun = false;
  }
  if (isDirectRun) {
    main()
      .then((c) => process.exit(c))
      .catch((e: unknown) => {
        console.error("queue-rpc error:", e instanceof Error ? e.message : e);
        process.exit(2);
      });
  }
}