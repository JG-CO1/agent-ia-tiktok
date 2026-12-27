/** LE DERNIER PRÉNOM — le monde : la rue des Néons (combat 1), le toit de Mamie (T ≥ DUEL0) et, hors du film (T ≥ TENUES0), la planche des tenues. PUR. Temps arrondi à l'image : rendu, croquis et contrôles voient la même chose. */
import type { DefMonde } from "../atelier/Scene";
import type { Cam } from "../../maths";
import type { LieuAtelier } from "../atelier/longue";
import type { Donnees } from "../atelier/temps";
import { COMBAT1 } from "./lieu1";
import { DUEL, DUEL0 } from "./duel-decor";
import { ENTRAINEMENT, TRAIN0 } from "./entrainement-decor";
import { DEB0, DEBUT1 } from "./ep1-debut";
import { FIN0, FIN1 } from "./ep1-fin";
import { EP2, TOIT2 } from "./ep2";
import { PLANCHE, TENUES0 } from "./planche";

const LIEUX: LieuAtelier[] = [PLANCHE, DUEL, ENTRAINEMENT, DEBUT1, FIN1, TOIT2, COMBAT1];
const de = (T: number): LieuAtelier => (T >= TENUES0 ? PLANCHE : T >= DUEL0 && T < DUEL0 + 60 ? DUEL : T >= TRAIN0 && T < TRAIN0 + 60 ? ENTRAINEMENT : T >= DEB0 && T < DEB0 + 30 ? DEBUT1 : T >= FIN0 && T < FIN0 + 40 ? FIN1 : T >= EP2 && T < EP2 + 50 ? TOIT2 : COMBAT1), im = (T: number): number => Math.round(T * 30) / 30;
const sep = (ou: string): [LieuAtelier, string] => { const i = ou.indexOf("/"); return [LIEUX.find((l) => l.id === ou.slice(0, i)) ?? COMBAT1, ou.slice(i + 1)]; };
export const DEF: DefMonde<Donnees> = {
  lieu: (d: Donnees, T: number) => { const l = de(T); return `${l.id}/${l.ou?.(d, im(T)) ?? ""}`; },
  acteurs: (d: Donnees, T: number) => de(T).acteurs(d, im(T)),
  fixe: (ou: string, d: Donnees) => { const [l, r] = sep(ou); return l.fixe(r, d); },
  mobile: (d: Donnees, T: number, ou: string) => { const [l, r] = sep(ou); return l.mobile!(d, im(T), r); },
  effets: (d: Donnees, T: number, cam: Cam, ou: string) => { const [l, r] = sep(ou); return l.effets!(d, im(T), cam, r); },
  lumiere: (d: Donnees, T: number, ou: string) => { const [l, r] = sep(ou); return l.lumiere(d, im(T), r); },
  accroche: [], jaune: [], yAccroche: 4,
} as unknown as DefMonde<Donnees>;
