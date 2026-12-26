/** Bruitages réellement placés dans chaque scène d'un Short (chaque monde avec sa propre préparation) : npx tsx scripts/lots/sons-scenes.ts <id> → JSON { total, fichiers, scenes: [["mousse 33,2 s", …], …] }. Sert à decoupage.py. */
import "../physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import { decouper } from "../../video/histoire/blocs/decoupage";
import { plansDe } from "../../video/histoire/blocs/plans-registre";
import { preparer } from "../physique/mondes";

const id = process.argv[2];
const spec = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8"));
const m = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8"));
const min = { ...m, voix: null };
const plans = decouper(spec, min, plansDe(spec.mise_en_scene, spec.episode ?? spec.id) as never);
const mod = await import(`../../video/histoire/blocs/conte/${spec.mise_en_scene.replace(/v2$/, "")}/sons.ts`); // niveau99v2 : les sons sont dans niveau99
const f = Object.values(mod).find((v) => typeof v === "function") as (r: unknown, m: unknown, p: unknown, d: unknown) => Array<{ src: string; t: number; boucle?: boolean }>;
const sons = f(spec, min, plans, await preparer(spec.mise_en_scene, spec, min)).filter((s) => s.src.startsWith("sfx/")).sort((a, b) => a.t - b.t);
const debuts = (m.scenes as Array<{ debut: number }>).map((s) => s.debut);
const scenes: string[][] = debuts.map(() => []);
for (const s of sons) {
  let i = debuts.length - 1; while (i > 0 && s.t < debuts[i] - 0.05) i--;
  scenes[i].push(`${path.basename(s.src).replace(/\.\w+$/, "").replace(/[-_]/g, " ")}${s.boucle ? " (boucle)" : ""} à ${s.t.toFixed(1).replace(".", ",")} s`);
}
console.log(JSON.stringify({ total: sons.length, fichiers: new Set(sons.map((s) => s.src)).size, scenes }));
