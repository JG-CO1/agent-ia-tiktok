/**
 * Bruitages du lieu « retour » : quatre ambiances limitées à mon passage (avec fondus), la cloche du mari aux instants mêmes où elle se balance (`t0Mari` … `arretee`), coupée net, puis un vrai
 * silence ; ensuite chaque geste, calé sur les mots de `coupe.ts`. Aucun mot, aucune voix. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { frappes } from "../../commun";
import { communs } from "../../sons-communs";
import { bornes } from "../../temps";
import { K, deb, finDe, type Seg } from "./coupe";
import { coupsMaillet, saluts, tapes } from "./jeu";
import { P_MARI, t0Mari } from "./lieu";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/longuecimetiere-retour/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), P = bornes(d, "presentes"), COM = communs(c, [P]);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number } = {}) => {
    if (t < P[0] - 0.15 || t >= P[1]) return; const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], P[1] + 0.2 - t); if (dur < 0.08) return;
    c.hit(src(n), Math.max(0, t), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });

  // ------------------------------------------------------------------ Le matin : elle vient, elle prend sa main
  amb("amb-matin", [[P[0] - 0.05, 0], [P[0] + 0.3, 0.44], [a("TOU"), 0.36], [a("QUI") - 0.4, 0.2], [k.arretee - 0.1, 0.16], [k.arretee + 0.05, 0], [k.an2 - 0.2, 0], [a("RIR") + 0.8, 0.46], [a("POR") - 0.08, 0.5], [a("POR") + 0.1, 0]]);
  for (let i = 0, t = P[0] + 0.12; t < a("MAN") - 0.15; i++, t += 0.31) S("pas-3", t, i % 2 ? 0.34 : 0.28);
  S("etoffe-1", a("MAN") + 0.12, 0.26); S("mains", k.main - 0.06, 0.52, { duck: 0.22 });
  // ------------------------------------------------------------------ La cloche du mari : exactement celle qu'on voit, coupée net
  S("passage-2", a("TOU") - 0.18, 0.22);
  for (const t of frappes(t0Mari(d), k.arretee, P_MARI)) { if (t < a("TOU") - 0.02) continue; const vol = t < a("POS") ? 0.4 : t < a("QUI") ? 0.2 : t < a("ARR") ? 0.16 : 0.46; COM.S("bronze-re", t, vol, { duck: t < a("ARR") ? 0.25 : 0.2, duree: Math.min(2.4, k.arretee + 0.1 - t), fade: k.arretee + 0.1 - t < 2.4 ? 0.1 : 0.6 }); }
  S("etoffe-2", k.tournee - 0.25, 0.34); S("cadre", k.pose - 0.1, 0.34); S("etoffe-1", k.question - 0.15, 0.2); S("mains", k.jamais - 0.02, 0.28); S("souffle", k.qui - 0.95, 0.4, { duck: 0.25 }); S("etoffe-1", k.qui + 0.1, 0.18);
  S("arret", k.arretee, 0.62, { duck: 0.08 }); COM.S("onde-posee", k.arretee + 0.35, 0.44, { duck: 0.3, duree: 2.2, fade: 0.6 });
  // ------------------------------------------------------------------ Elle rit, elle pleure, elle court
  S("eclat", k.an2 - 0.12, 0.5, { duck: 0.3 }); S("moineaux", k.an2 + 0.02, 0.56, { duck: 0.25 }); S("etoffe-2", k.an2 + 0.42, 0.4); S("etoffe-1", k.cherchait + 0.25, 0.26);
  S("passage-1", a("COU") - 0.14, 0.28); for (let i = 0, t = a("COU") + 0.03; t < a("POR") - 0.1; i++, t += 0.145) S(i % 2 ? "petit-2" : "petit-1", t, 0.42); S("etoffe-1", a("COU") + 0.3, 0.26); S("etoffe-1", a("COU") + 0.95, 0.24); S("moineaux", a("COU") + 0.2, 0.2, { duree: 1.3 });
  amb("amb-rue", [[a("POR") - 0.08, 0], [a("POR") + 0.1, 0.5], [a("NOM") - 0.1, 0.44], [a("NOM") + 0.12, 0]]); S("porte", a("POR") + 0.1, 0.62, { duck: 0.18 }); S("cadre", a("POR") + 0.72, 0.36); S("eclat", a("POR") + 0.8, 0.34, { duree: 1.0 });
  // ------------------------------------------------------------------ Aujourd'hui : la petite pierre
  amb("amb-jour", [[a("NOM") - 0.08, 0], [a("NOM") + 0.25, 0.46], [a("GRA"), 0.32], [a("DIM"), 0.26], [a("RAC"), 0.46], [a("PAI") - 0.08, 0.44], [a("PAI") + 0.12, 0]]);
  coupsMaillet(d).forEach((t, i) => S(i % 2 ? "burin-2" : "burin-1", t, 0.5, { duck: 0.22 })); S("etoffe-1", k.choisi - 0.4, 0.22); S("paume", a("GRA") + 0.02, 0.5, { duck: 0.25 }); S("etoffe-1", k.date + 0.1, 0.18);
  { const b = a("DIM"), l = (finDe(d, "DIM") - b) / 3; S("saison-1", b - 0.06, 0.42, { duree: 0.6 }); S("saison-2", b + l - 0.12, 0.48, { duree: 0.62 }); S("saison-3", b + 2 * l - 0.12, 0.46); }
  { const t = saluts(d); S("brouette", a("RAC") - 0.05, 0.5, { duck: 0.25, duree: Math.max(0.3, k.raconte + 0.1 - a("RAC")), fade: 0.12 }); S("pieds", k.raconte + 0.08, 0.44, { duck: 0.25 }); S("etoffe-1", t[0] - 0.1, 0.4); S("etoffe-1", t[1], 0.22); S("etoffe-1", t[2], 0.22); COM.S("bronze-sol", t[2] + 0.12, 0.12, { duck: 0.3, duree: 1.0, fade: 0.5 }); }
  // ------------------------------------------------------------------ Les chaussures ; « le vent » : pas un souffle d'air, et la petite cloche répond
  amb("amb-soir", [[a("PAI") - 0.08, 0], [a("PAI") + 0.15, 0.44], [a("DEM"), 0.42], [k.dis + 0.2, 0.36], [k.vent - 0.1, 0.14], [k.vent + 0.5, 0.12], [P[1] - 0.4, 0.3], [P[1], 0]]);
  S("pas-1", a("PAI") + 0.02, 0.36); tapes(d).forEach((t, i) => S(i ? "talon-2" : "talon-1", t + 0.02, 0.56, { duck: 0.22 })); S("passage-1", a("DEM") - 0.12, 0.18); S("etoffe-1", a("DEM") + 0.18, 0.24);
  COM.S("petite-do", k.vent + 0.05, 0.34, { duck: 0.2, duree: 1.3, fade: 0.5 }); COM.S("bronze-sol", k.vent + 0.67, 0.2, { duck: 0.25, duree: 0.9, fade: 0.4 });
  return valides(c.sons);
}
