/** Liste des plans d'une longue de « Niveau 99 », avec leur début et leur durée : npx tsx scripts/longue/plans-film.ts <id> <plans.json>   → [[nom, début, durée], …] (secondes du film) */
import "../physique/faux-dom";
import fs from "node:fs";
import { decouper } from "../../video/histoire/blocs/decoupage";
import { PLANS_FILM, PLANS_V2 } from "../../video/histoire/blocs/conte/niveau99/plans";
const [id, sortie] = process.argv.slice(2), lire = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const rec = lire(`histoires/recits/${id}.json`), m = { ...lire(`histoires/sorties/${id}/minutage.json`), voix: null };
const P = decouper(rec, m, rec.mise_en_scene === "niveau99v2" ? PLANS_V2 : PLANS_FILM) as any[];
fs.writeFileSync(sortie, JSON.stringify(P.map((p) => [p.def.id ?? p.id, +p.debut.toFixed(2), +(p.fin - p.debut).toFixed(2)]))); console.log(P.length, "plans", Object.keys(P[0]).join(","));
