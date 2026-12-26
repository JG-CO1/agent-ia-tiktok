/** Instants des arrêts sur image des combats de « Niveau 99 » (pour la planche des coups) : npx tsx scripts/longue/instants-coups.ts <id> → JSON {combat: [t, …]} */
import "../physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import { preparer } from "../physique/mondes";

const id = process.argv[2];
const spec = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8"));
const min = { ...JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")), voix: null };
const d = await preparer(spec.mise_en_scene, spec, min);
const R: Record<string, unknown> = {};
for (const [nom, f, k] of [["elio", "maison/duel", "ARRETS"], ["bako", "bako/duel", "ARRETS"], ["rafale", "etages/duel40", "ARRETS4"], ["silence", "etages/duel60", "ARRETS"], ["cendre", "sommet/duel", "ARRETS"]] as const) {
  const m = await import(`../../video/histoire/blocs/conte/niveau99/lieux/${f}.ts`);
  try { R[nom] = m[k](d).map((a: number[]) => [Math.round(a[0] * 100) / 100, a[1]]); } catch (e) { R[nom] = String(e); }
}
console.log(JSON.stringify(R));
