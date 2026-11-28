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

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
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

const dossierPath = join(out, "dossier.json");
writeFileSync(dossierPath, buildDossier(out, dossierOptions));

// Verify the hand-in before reporting success: a corrupt or partial
// dossier must fail the build loudly here, not at the scorer.
const dossier = JSON.parse(readFileSync(dossierPath, "utf8"));
if (!dossier || typeof dossier !== "object") throw new Error("dossier.json did not parse to an object");
const shotDir = join(out, "screenshots");
const shotCount = existsSync(shotDir)
  ? readdirSync(shotDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).length
  : 0;
console.log(`dossier written to ${dossierPath} (${statSync(dossierPath).size} bytes, ${shotCount} screenshots)`);
