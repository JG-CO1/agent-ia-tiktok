/** Caméra d'un plan à un instant donné (pour partir d'un cadrage existant quand on compose une miniature) :
 *   npx tsx scripts/camera-a.ts <id> <seconde> [seconde…]   ->  {"plan","t","cam":{"pos","look","fov"}} */
import "./physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import { decouper, planCourant } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { preparer } from "./physique/mondes";
const [id, ...instants] = process.argv.slice(2), J = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const recit = J(`histoires/recits/${id}.json`), m = J(`histoires/sorties/${id}/minutage.json`), nom = recit.mise_en_scene, data = await preparer(nom, recit, m);
await import(path.resolve("video/histoire/blocs/conte", nom, "def.ts"));
const plans = decouper(recit, m, plansDe(nom, recit.episode ?? recit.id) as never) as any[], r = (x: number) => Math.round(x * 100) / 100;
for (const T of instants.map(Number)) {
  const p = planCourant(plans, T) as any, d = p.fin - p.debut, e = p.def.etat({ p: (T - p.debut) / d, t: T - p.debut, d, T, frame: Math.round(T * 30), data, mot: () => 0 }), c = e.cam ?? e;
  console.log(JSON.stringify({ plan: p.def.id, t: T, cam: { pos: c.pos.map(r), look: c.look.map(r), fov: r(c.fov) } }));
}
