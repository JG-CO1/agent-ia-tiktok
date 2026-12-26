/**
 * ATELIER — vidéos longues 16:9 (depuis Muhammad Ali, n°5). Un monde long = plusieurs LIEUX indépendants, chacun écrit comme un petit monde d'atelier
 * (acteurs, décor fixe, objets mobiles, effets, lumière). `TEMPS` dit quel lieu est à l'image, mot par mot. `assembler` en fait UNE `DefMonde` :
 * même éclairage cinéma, mêmes personnages et même détecteur de physique que les Shorts. PUR (aucun DOM).
 */
import type { CtxGen, PlanGen } from "../../types";
import type { Cam } from "../../maths";
import type { V3 } from "../../geo";
import { P, viser } from "../cam";
import type { EtatConte } from "../lib";
import type { DefMonde, EtatA } from "./Scene";
import { horloge, type Donnees } from "./temps";

/** Un lieu : comme une `DefMonde`, sans accroche. `ou` = variante du décor à l'instant T (ex. « rue », « salle ») ; par défaut « base ». */
export type LieuAtelier = Omit<DefMonde<Donnees>, "lieu" | "accroche" | "jaune" | "yAccroche"> & { id: string; ou?: (d: Donnees, T: number) => string };
/** [nom du passage, lieu, scène, mot où il commence], dans l'ordre du récit. */
export type Temps = ReadonlyArray<readonly [string, string, number, number]>;

export function assembler(lieux: LieuAtelier[], TEMPS: Temps): { DEF: DefMonde<Donnees>; passage: (d: Donnees, T: number) => string; bornes: (d: Donnees, nom: string) => [number, number] } {
  const H = horloge(TEMPS.map(([n, , s, k]) => [n, s, k] as const));
  const par = new Map(lieux.map((l) => [l.id, l] as const));
  const lieuA = (d: Donnees, T: number): LieuAtelier => {
    const id = TEMPS[H.index(d, T)][1];
    const l = par.get(id);
    if (!l) throw new Error(`Lieu inconnu : « ${id} »`);
    return l;
  };
  const sep = (ou: string): [LieuAtelier, string] => {
    const i = ou.indexOf("/");
    return [par.get(ou.slice(0, i))!, ou.slice(i + 1)];
  };
  return {
    passage: (d, T) => H.seg(d, T),
    bornes: (d, nom) => H.bornes(d, nom),
    DEF: {
      lieu: (d, T) => { const l = lieuA(d, T); return `${l.id}/${l.ou?.(d, T) ?? "base"}`; },
      acteurs: (d, T) => lieuA(d, T).acteurs(d, T),
      fixe: (ou, d) => { const [l, v] = sep(ou); return l.fixe(v, d); },
      mobile: (d, T, ou) => { const [l, v] = sep(ou); return l.mobile?.(d, T, v) ?? VIDE; },
      effets: (d, T, cam, ou) => { const [l, v] = sep(ou); return l.effets?.(d, T, cam, v) ?? VIDE; },
      lumiere: (d, T, ou) => { const [l, v] = sep(ou); return l.lumiere(d, T, v); },
    },
  };
}
const VIDE = { b: [], c: [], s: [], p: [] } as unknown as ReturnType<NonNullable<DefMonde<Donnees>["mobile"]>>;

export type PlanLong = PlanGen & { lieu: string };
/** Plan d'une vidéo longue : `P` + le lieu. */
export const PL = (lieu: string, id: string, titre: string, scene: number, mot: number, f: (c: CtxGen) => EtatA | EtatConte | Cam): PlanLong => ({ ...P(id, titre, scene, mot, f), lieu });
/** Tous les plans des lieux, triés par (scène, mot). */
export const trier = (...L: PlanLong[][]): PlanLong[] => L.flat().map((p, i) => ({ p, i })).sort((a, b) => a.p.scene - b.p.scene || a.p.mot - b.p.mot || (a.p.dt ?? 0) - (b.p.dt ?? 0) || a.i - b.i).map((x) => x.p);
/** Visée 16:9 : `sujet` apparaît en (sx, sy) de l'écran (0,0 = haut gauche ; 1,1 = bas droite). Le `viser` de cam.ts suppose un écran vertical. */
export const vise = (pos: V3, sujet: V3, fov: number, sx = 0.5, sy = 0.45): Cam => viser(pos, sujet, fov, 0.5 + (sx - 0.5) * (256 / 81), sy);
export const LARGE = 16 / 9;
