/** Sonde pour les miniatures : tsx scripts/miniatures/sonde.ts <id> <T...> → caméra du plan et position/cap/émotion des acteurs à chaque instant T. */
import fs from "node:fs";
import path from "node:path";
import { decouper, planCourant, type Minutage, type RecitBlocs } from "../../video/histoire/blocs/decoupage";
import { plansDe } from "../../video/histoire/blocs/plans-registre";
import { SCENES } from "../../video/histoire/blocs/scenes";
import { acteurAff as acteurHotel } from "../../video/histoire/blocs/conte/hotel/persos";
import { acteurAff as acteurPhoto } from "../../video/histoire/blocs/conte/photo/persos";
import { acteurAff as acteurVillage } from "../../video/histoire/blocs/conte/village/persos";
import { acteurAff as acteurStatue } from "../../video/histoire/blocs/conte/statue/persos";
import type { DonneesConte } from "../../video/histoire/blocs/conte/lib";

const [id, ...ts] = process.argv.slice(2);
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as RecitBlocs;
const minutage = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as Minutage;
const mes = SCENES[recit.mise_en_scene ?? ""];
const data = mes.preparer!(recit, minutage) as DonneesConte;
const plans = decouper(recit, minutage, plansDe(recit.mise_en_scene, recit.id));
const acteurAff = ({ hotel: acteurHotel, village: acteurVillage, statue: acteurStatue } as Record<string, typeof acteurHotel>)[recit.mise_en_scene ?? ""] ?? acteurPhoto;
const r = (v: number[]) => v.map((x) => +x.toFixed(2));
for (const s of ts) {
  const T = Number(s);
  const plan = planCourant(plans, T);
  const dd = Math.max(0.2, plan.fin - plan.debut);
  const loc = T - plan.debut;
  const f = Math.round(T * 30);
  const etat = plan.def.etat({ p: Math.min(1, Math.max(0, loc / dd)), t: loc, d: dd, T, frame: f, mot: (k: number) => data.mot(plan.def.scene, k) - plan.debut, data });
  console.log(`T=${T} plan ${plan.def.id} cam ${JSON.stringify({ pos: r(etat.cam.pos), look: r(etat.cam.look), fov: etat.cam.fov })}`);
  for (const h of (data as any).habitants ?? []) {
    const a = acteurAff(data, h.id, T);
    if (a) console.log(`   ${h.id} p=${JSON.stringify(r(a.p))} ry=${a.ry.toFixed(2)} e=${a.echelle} emo=${a.emotion} pose=${JSON.stringify(a.pose)?.slice(0, 40)}`);
  }
}
