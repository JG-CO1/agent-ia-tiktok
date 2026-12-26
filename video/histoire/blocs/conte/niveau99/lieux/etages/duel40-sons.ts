/**
 * Version 2 : les bruitages de « Il frappe tout ce qui bouge ». Rafale, c'est l'air qui claque avant qu'on le voie. Quand Nino s'immobilise, il n'y a plus rien : une goutte, et c'est tout.
 * Fichiers : scripts/longue/sons_combat.py.
 */
import type { Donnees } from "../../commun";
import type { Joue, NomCombat } from "../bako/duel-sons";
import { D4, coups4, eclats } from "./duel40";
import { quand } from "./duel40-decor";

export const remplace40 = (d: Donnees, t: number): boolean => { const k = D4(d); return t > k.nomme - 0.3 && t < k.prise; };
export function sonsDuel40(d: Donnees, S: Joue): void {
  const k = D4(d), petits = (t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S(i % 2 ? "madrier" : "pierre-2", t0 + i * dt, v, { duck: 0.35, duree: 0.3, fade: 0.12 }); }, trait = (t: number, v = 0.6, D = 0.16) => S(alea2(t) ? "fuse-1" : "fuse-2", t, v, { duree: D, fade: 0.05, duck: 0.25 });
  for (let i = 1; i < 7; i++) { trait(k.deb - 0.06 + 0.4 * i, 0.34, 0.14); S("coup-2", k.deb + 0.17 + 0.4 * i, 0.3, { duree: 0.2, fade: 0.08 }); }
  trait(k.nomme - 0.24, 0.8, 0.22); S("carton", k.nomme - 0.08, 0.85, { duck: 0.22 }); S("vent", k.nomme + 0.1, 0.34, { duck: 0.5, duree: k.reprise - k.nomme, fade: 0.2 });
  for (const [t, n] of [[k.mouche, "coup-1"], [k.rideau, "ventre"], [k.pend, "coup-geant-2"]] as Array<[number, NomCombat]>) { trait(t - 0.17, 0.7); S(n, t - 0.01, n === "coup-geant-2" ? 0.75 : 0.62, { duck: 0.2 }); } S("vitres", k.pend + 0.02, 0.42, { duck: 0.25 }); petits(k.pend + 0.2, 4, 0.12, 0.34);
  S("vent", k.courant - 0.1, 0.4, { duck: 0.4, duree: 0.6, fade: 0.2 }); S("tourne", k.tourne - 0.12, 0.5, { duree: 0.2, fade: 0.08 });
  // ---- la première charge
  S("saute", k.part - 0.02, 0.9, { duck: 0.18 }); trait(k.part + 0.02, 0.85, 0.15); coups4(d, 1e9).forEach((c, i) => { S(`rafale-${1 + ((i * 3) % 4)}` as NomCombat, c.t - 0.008, 0.8, { duck: 0.2 }); if (i % 2 === 0) S("gants", c.t, 0.34, { duck: 0.3, duree: 0.2, fade: 0.06 }); });
  S("souffle", k.a1 + 0.04, 0.4); S("coup-geant-1", k.ventre - 0.012, 1, { duck: 0.04 }); S("ventre", k.ventre + 0.01, 0.9, { duck: 0.08 }); S("onde", k.ventre + 0.05, 0.7); trait(k.ventre + 0.16, 0.7, 0.2); S("madrier", k.banc - 0.01, 1, { duck: 0.1 }); petits(k.banc + 0.02, 5, 0.06, 0.6); S("mur-geant", k.mur - 0.02, 0.85, { duck: 0.08 }); S("etoile", k.mur + 0.02, 0.6); petits(k.mur + 0.2, 6, 0.09, 0.45); S("souffle", k.bas + 0.06, 0.5); S("bille-2", k.saute - 0.3, 0.4, { duck: 0.35 });
  // ---- dix croisements
  S("saute", k.saute - 0.01, 0.9, { duck: 0.16 }); k.x.forEach((x, i) => { const g = i === 6 || i === 9; trait(x - 0.17, 0.62, 0.16); S(g ? "coup-geant-1" : i % 2 ? "coup-1" : "coup-2", x - 0.01, g ? 1 : 0.88, { duck: g ? 0.05 : 0.14 }); S(`rafale-${1 + (i % 4)}` as NomCombat, x, 0.6, { duck: 0.25 }); if (!g) S("gants", x + 0.02, 0.4, { duree: 0.24, fade: 0.08 }); });
  S("fend", k.run0, 0.85, { duck: 0.16, duree: k.run1 - k.run0, fade: 0.05 }); const Q = quand(d).filter((x) => x > k.run0 && x < k.run1 + 0.1).sort((a, b) => a - b); Q.forEach((x, i) => { if (i % 2 === 0) S(i % 4 ? "madrier" : "vitres", x, 0.62, { duck: 0.25, duree: 0.34, fade: 0.14 }); });
  S("coup-geant-2", k.x[9] + 0.05, 0.9, { duck: 0.05 }); S("onde", k.x[9] + 0.06, 0.9); S("vitres", k.x[9] + 0.12, 0.6, { duck: 0.2 }); petits(k.x[9] + 0.45, 8, 0.08, 0.5); S("racle", k.sol - 0.02, 0.7, { duck: 0.2, duree: 0.5, fade: 0.2 }); S("ventre", k.sol4 - 0.01, 0.6, { duck: 0.2 }); S("souffle", k.pose + 0.05, 0.5);
  // ---- la mouche ; il comprend
  trait(k.cherche - 0.13, 0.75, 0.18); S("tourne", k.cherche + 0.06, 0.34, { duree: 0.25, fade: 0.1 }); S("rafale-1", k.papier - 0.01, 0.8, { duck: 0.2 }); trait(k.repart, 0.7, 0.18); S("tourne", k.voit - 0.1, 0.4, { duree: 0.2, fade: 0.08 });
  S("saute", k.part2 - 0.02, 0.9, { duck: 0.16 }); S("fuse-1", k.part2 + 0.04, 0.95, { duree: k.stop - k.part2 - 0.06, fade: 0.01 }); S("vent", k.stop - 0.01, 0.8, { duck: 0.2, duree: 0.7, fade: 0.5 }); // le poing s'arrête : le vent passe, puis plus rien
  S("bille-1", k.goutte - 0.02, 0.3, { duree: 0.06, fade: 0.03 }); S("coup-geant-1", k.goutte - 0.01, 1, { duck: 0.04 }); S("mur-geant", k.goutte + 0.02, 0.75, { duck: 0.1 }); S("onde", k.goutte + 0.05, 0.75); petits(k.goutte + 0.4, 7, 0.13, 0.4); petits(k.goutte + 1.5, 3, 0.3, 0.2); S("racle", k.leve4 - 0.1, 0.22, { duree: 0.4, fade: 0.2 });
  // ---- « Lui, il a donné les visages. »
  S("gants", k.touche - 0.05, 0.24, { duree: 0.2, fade: 0.1 }); S("tourne", k.lache + 0.08, 0.26, { duree: 0.24, fade: 0.1 }); S("coup-1", k.cadre - 0.01, 0.8, { duck: 0.2 }); S("vitres", k.cadre + 0.02, 0.4, { duck: 0.3 }); petits(k.cadre + 0.12, 4, 0.09, 0.34);
  // ---- la pierre, et tous ses éclats ; le miroir
  S("tourne", k.pierre - 0.04, 0.4, { duree: 0.3, fade: 0.1 }); S("saute", k.pierre + 0.16, 0.7, { duck: 0.2 }); trait(k.pierre + 0.2, 0.7, 0.18); eclats(d, 1e9).forEach((c, i) => { S(i ? (`rafale-${1 + (i % 4)}` as NomCombat) : "coup-geant-2", c.t - 0.008, i ? 0.6 : 0.8, { duck: 0.25 }); if (i % 3 === 0) S("madrier", c.t + 0.02, 0.4, { duck: 0.3, duree: 0.3, fade: 0.12 }); });
  S("tourne", k.miroir, 0.44, { duree: 0.2, fade: 0.08 }); S("saute", k.charge - 0.01, 0.9, { duck: 0.16 }); S("fuse-1", k.charge + 0.03, 0.9, { duree: k.arrive - k.charge, fade: 0.02 }); S("vent", k.fin + 0.33, 0.7, { duck: 0.2, duree: 0.8, fade: 0.6 });
}
const alea2 = (t: number): boolean => Math.floor(t * 100) % 2 === 0;
