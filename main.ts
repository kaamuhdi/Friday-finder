// Beacon Deals — the make.fun hand-in for black-friday-deal-finder-01.
// Node 22, standard library only. The site is app/: plain static files,
// no build step, no network loads. This program copies app/ and
// screenshots/ (when present) into the output directory and writes
// dossier.json there — the summary the scorer reads — using the vendored
// make.fun library. vendor/makefun-frontend.ts must stay exactly as the
// kit shipped it: the scorer requires dossier.json to be byte for byte
// what its own copy of that library writes.
//
// Run locally (MAKEFUN_OUTPUT_DIR stands in for /output outside the
// grader's container):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyTree(source, target) {
  if (!existsSync(source)) return;
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree(join(here, "app"), join(out, "app"));
copyTree(join(here, "screenshots"), join(out, "screenshots"));

writeFileSync(join(out, "dossier.json"), buildDossier(out, dossierOptions));
console.log(`dossier written to ${join(out, "dossier.json")}`);
