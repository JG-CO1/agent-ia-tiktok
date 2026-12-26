/**
 * Collecte la liste des bruitages (SFX, ambiances) de tous les lieux de la vidéo longue → histoires/sorties/<id>/sons.json.
 *   npx tsx scripts/longue/sons.ts longue-dimanche
 */
import "../physique/faux-dom"; // en premier : le sons.ts d'un lieu peut relire son décor (où retombent les objets), qui crée des toiles
import fs from "node:fs";
import path from "node:path";
import { decouper, tempsMot } from "../../video/histoire/blocs/decoupage";
import { preparerConte } from "../../video/histoire/blocs/conte/lib";
import { PLANS as PLANS_LONGUE } from "../../video/histoire/blocs/conte/longue/plans";
import { PLANS as PLANS_SPORTIF } from "../../video/histoire/blocs/conte/sportif/plans";
import { PLANS as PLANS_LEBRON, LIEUX_IDS_LEBRON } from "../../video/histoire/blocs/conte/lebron/plans";
import { PLANS as PLANS_MESSI, LIEUX_IDS_MESSI } from "../../video/histoire/blocs/conte/messi/plans";
import { PLANS as PLANS_RONALDO, LIEUX_IDS_RONALDO } from "../../video/histoire/blocs/conte/ronaldo/plans";
import { PLANS as PLANS_ALI, LIEUX_IDS_ALI } from "../../video/histoire/blocs/conte/ali/plans";
import { PLANS as PLANS_CURIE, LIEUX_IDS_CURIE } from "../../video/histoire/blocs/conte/curie/plans";
import { PLANS as PLANS_ZIDANE, LIEUX_IDS_ZIDANE } from "../../video/histoire/blocs/conte/zidane/plans";
import { PLANS as PLANS_EINSTEIN, LIEUX_IDS_EINSTEIN } from "../../video/histoire/blocs/conte/einstein/plans";
import { PLANS as PLANS_LEONARD, LIEUX_IDS_LEONARD } from "../../video/histoire/blocs/conte/leonard/plans";
import { PLANS as PLANS_MOZART, LIEUX_IDS_MOZART } from "../../video/histoire/blocs/conte/mozart/plans";
import { PLANS as PLANS_BOLT, LIEUX_IDS_BOLT } from "../../video/histoire/blocs/conte/bolt/plans";
import { PLANS as PLANS_SERENA, LIEUX_IDS_SERENA } from "../../video/histoire/blocs/conte/serena/plans";
import { PLANS as PLANS_LONGUEMER, LIEUX_IDS_LONGUEMER } from "../../video/histoire/blocs/conte/longuemer/plans";
import { PLANS as PLANS_LONGUECIMETIERE, LIEUX_IDS_LONGUECIMETIERE } from "../../video/histoire/blocs/conte/longuecimetiere/plans";
import { PLANS_FILM as PLANS_NIVEAU99, PLANS_V2 as PLANS_NIVEAU99V2, LIEUX_IDS_NIVEAU99 } from "../../video/histoire/blocs/conte/niveau99/plans";
import { preparerAtelier } from "../../video/histoire/blocs/conte/atelier/temps";

const id = process.argv[2] ?? "longue-dimanche";
const spec = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8"));
const sportif = spec.mise_en_scene === "sportif";
const lebron = spec.mise_en_scene === "lebron";
const messi = spec.mise_en_scene === "messi";
const ronaldo = spec.mise_en_scene === "ronaldo";
/** Longues du nouveau moteur (atelier) : une ligne par vidéo. */
const ATELIER: Record<string, { PLANS: any[]; LIEUX: string[] }> = { ali: { PLANS: PLANS_ALI, LIEUX: LIEUX_IDS_ALI }, curie: { PLANS: PLANS_CURIE, LIEUX: LIEUX_IDS_CURIE }, zidane: { PLANS: PLANS_ZIDANE, LIEUX: LIEUX_IDS_ZIDANE }, einstein: { PLANS: PLANS_EINSTEIN, LIEUX: LIEUX_IDS_EINSTEIN }, leonard: { PLANS: PLANS_LEONARD, LIEUX: LIEUX_IDS_LEONARD }, mozart: { PLANS: PLANS_MOZART, LIEUX: LIEUX_IDS_MOZART }, bolt: { PLANS: PLANS_BOLT, LIEUX: LIEUX_IDS_BOLT }, serena: { PLANS: PLANS_SERENA, LIEUX: LIEUX_IDS_SERENA }, longuemer: { PLANS: PLANS_LONGUEMER, LIEUX: LIEUX_IDS_LONGUEMER }, longuecimetiere: { PLANS: PLANS_LONGUECIMETIERE, LIEUX: LIEUX_IDS_LONGUECIMETIERE }, niveau99: { PLANS: PLANS_NIVEAU99, LIEUX: LIEUX_IDS_NIVEAU99 }, niveau99v2: { PLANS: PLANS_NIVEAU99V2, LIEUX: LIEUX_IDS_NIVEAU99 } };
const atelier = ATELIER[spec.mise_en_scene];
const PLANS = atelier ? atelier.PLANS : ronaldo ? PLANS_RONALDO : messi ? PLANS_MESSI : lebron ? PLANS_LEBRON : sportif ? PLANS_SPORTIF : PLANS_LONGUE;
const BASE = spec.mise_en_scene === "niveau99v2" ? "niveau99" : atelier ? spec.mise_en_scene : ronaldo ? "ronaldo" : messi ? "messi" : lebron ? "lebron" : sportif ? "sportif" : "longue";
const m = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8"));
const minutage = { ...m, voix: null };
const plans = decouper(spec, minutage, PLANS);
// on importe uniquement les sons.ts de chaque lieu (les Decor.tsx créent des textures canvas : impossible hors navigateur)
const LIEUX_IDS = atelier ? atelier.LIEUX : ronaldo ? LIEUX_IDS_RONALDO : messi ? LIEUX_IDS_MESSI : lebron ? LIEUX_IDS_LEBRON : sportif ? ["terrain", "quartier", "lycee", "campus", "arene", "finale", "olympique", "baseball", "trophees"] : ["place", "quartier", "atelier", "cantine", "gare", "theatre", "immeuble", "cour", "maison", "chambre"];
const fns: Record<string, (r: any, m: any, p: any, d: any) => any[]> = {};
for (const l of LIEUX_IDS) {
  const mod = await import(`../../video/histoire/blocs/conte/${BASE}/lieux/${l}/sons.ts`);
  const f = Object.values(mod).find((v) => typeof v === "function") as any;
  if (!f) throw new Error(`sons.ts de ${l} : aucune fonction exportée`);
  fns[l] = f;
}
const mot = (sc: number, k: number) => tempsMot(spec, minutage, sc, k);
const ev: Record<string, number> = {};
const hist: any[] = [];
for (const l of LIEUX_IDS) {
  try {
    const h = await import(`../../video/histoire/blocs/conte/${BASE}/lieux/${l}/histoire.ts`);
    if (typeof h.evenements === "function") Object.assign(ev, h.evenements(mot));
    hist.push(h);
  } catch (e: any) { if (!String(e.message).includes("Cannot find")) console.warn(`histoire.ts de ${l} :`, e.message); }
}
// données complètes (personnages de tous les lieux) comme dans la composition : certains sons (balle, pas) suivent les trajectoires des acteurs
const prepare = preparerConte(spec, minutage, { habitants: (mt) => hist.flatMap((h) => (typeof h.habitants === "function" ? h.habitants(mt) : [])), evenements: (mt) => Object.assign({}, ...hist.map((h) => (typeof h.evenements === "function" ? h.evenements(mt) : {}))) });
const data = { ...(atelier ? preparerAtelier(spec, minutage) : prepare), mot, ev: { ...prepare.ev, ...ev }, fin: minutage.duree, id, trous: (minutage as { trous?: object }).trous } as any; // trous : version 2 de « Niveau 99 »

const sons = LIEUX_IDS.flatMap((l) => fns[l](spec, minutage, (plans as any[]).filter((p) => p.def.lieu === l), data)).filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05);
fs.writeFileSync(path.resolve("histoires/sorties", id, "sons.json"), JSON.stringify(sons, null, 1));
const par = new Map<string, number>();
for (const s of sons) par.set(s.src, (par.get(s.src) ?? 0) + 1);
console.log(`${sons.length} sons, ${par.size} fichiers distincts`);
const manq = [...par.keys()].filter((s) => !fs.existsSync(path.resolve("video/public", s)));
console.log(manq.length ? "FICHIERS MANQUANTS :\n" + manq.join("\n") : "tous les fichiers existent");
