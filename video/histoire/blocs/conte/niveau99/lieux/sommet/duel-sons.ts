/**
 * Version 2 : les bruitages du grand combat au-dessus des nuages, calés sur les instants de `duel.ts`. Avant chaque gros coup l'air est aspiré, puis un vrai trou de silence, puis la basse, le claquement, l'air.
 * Pendant le plongeon il n'y a plus aucun son : seulement son cœur, très loin. Puis rien du tout, tant que le poing est arrêté. Aucun mot, aucune musique. Fichiers : scripts/longue/sons_combat.py.
 */
import type { Donnees } from "../../commun";
import { DUREES_COMBAT, srcCombat, type Joue, type NomCombat } from "../bako/duel-sons";
import { deb } from "./coupe";
import { D } from "./duel";

export { DUREES_COMBAT, srcCombat };
/** Les bruitages de la version 1 (il se penche, il tend son poing) se taisent pendant le combat. */
export const remplace = (d: Donnees, t: number): boolean => { const k = D(d); return t > k.f0 - 0.05 && t < deb(d, "POR-8") - 0.3; };
/** Plus rien : [début, fin] du silence, du plongeon à l'onde. */
export const silence = (d: Donnees): [number, number] => { const k = D(d); return [k.plonge, k.onde - 0.02]; };

export function sonsDuel(d: Donnees, S: Joue): void {
  const k = D(d), R = (i: number) => `rafale-${1 + ((i * 3) % 4)}` as NomCombat, petits = (t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S(i % 2 ? "pierre-2" : "pierre-1", t0 + i * dt, v, { duck: 0.35, duree: 0.34, fade: 0.12 }); };
  // ---------------------------------------------------------------- La chambre : le carton, l'élan, le premier coup, l'uppercut
  S("carton", k.carton - 0.08, 0.85, { duck: 0.22 }); S("racle", k.elan + 0.1, 0.4, { duck: 0.3 }); S("aspire", k.coup1 - 1.5, 0.62, { duck: 0.28, duree: 1.36, fade: 0.05 });
  S("coup-geant-1", k.coup1 - 0.01, 1, { duck: 0.06 }); S("onde", k.coup1 + 0.03, 0.7); S("racle", k.coup1 + 0.2, 0.75, { duck: 0.2 }); S("craquelure", k.coup1 + 0.75, 0.4, { duck: 0.3 }); S("souffle", k.regarde - 0.05, 0.4);
  petits(k.court, 4, 0.12, 0.45); S("fuse-2", k.uc - 0.4, 0.5, { duree: 0.36, fade: 0.03 }); S("coup-geant-2", k.uc - 0.01, 1, { duck: 0.06 }); S("onde", k.uc + 0.03, 0.6); S("fuse-1", k.uc + 0.16, 0.7); S("saute", k.bond - 0.01, 0.85, { duck: 0.2 }); S("coup-1", k.coupM - 0.01, 0.85, { duck: 0.14 }); S("fuse-2", k.coupM + 0.1, 0.55);
  // ---------------------------------------------------------------- Au-dessus des nuages
  S("perce", k.perce - 0.1, 0.85, { duck: 0.16 }); S("nuage-2", k.perce + 0.32, 0.5, { duck: 0.25 }); S("vent", k.perce, 0.34, { duck: 0.6, duree: k.rue - k.perce, fade: 0.05 });
  S("fuse-2", k.c1 - 0.5, 0.6, { duree: 0.44, fade: 0.03 }); S("coup-geant-1", k.c1 - 0.01, 0.95, { duck: 0.08 }); S("nuage-1", k.c1 + 0.06, 0.8); S("fuse-1", k.c1 + 0.2, 0.45);
  for (const [i, x] of [k.c2, k.c3, k.c4].entries()) { S(i % 2 ? "coup-2" : "coup-1", x - 0.01, 0.9, { duck: 0.1 }); S(i % 2 ? "nuage-1" : "nuage-2", x + 0.05, 0.62); S("fuse-2", x + 0.1, 0.4, { duree: 0.4, fade: 0.1 }); }
  S("coup-geant-2", k.c5 - 0.01, 0.95, { duck: 0.08 }); S("racle", k.c5 + 0.1, 0.35, { duck: 0.3, duree: 0.5, fade: 0.2 });
  S("fuse-1", k.main - 0.24, 0.6, { duree: 0.26, fade: 0.02 }); S("onde", k.main + 0.02, 0.45); S("tremble", k.main + 0.14, 0.55, { duck: 0.4 }); S("coup-1", k.c6 - 0.01, 1, { duck: 0.08 }); S("fuse-1", k.c6 + 0.12, 0.6, { duree: Math.max(0.2, k.rue - k.c6 - 0.12), fade: 0.05 });
  // ---------------------------------------------------------------- En bas, dans la rue : tout arrive étouffé, les vitres tremblent
  for (const [i, x] of k.eclair.entries()) S("vitres", x + 0.02, i % 2 ? 0.7 : 0.6, { duck: 0.3, duree: Math.min(1.1, k.retour - x - 0.02), fade: 0.12 });
  // ---------------------------------------------------------------- La tour
  S("vent", k.retour, 0.34, { duck: 0.6, duree: k.plonge - k.retour, fade: 0.02 }); S("fuse-2", k.pied - 0.4, 0.6, { duree: 0.36, fade: 0.03 }); S("coup-geant-1", k.pied - 0.01, 1, { duck: 0.06 }); S("fuse-1", k.pied + 0.16, 0.65); S("tourelle", k.brise - 0.02, 1, { duck: 0.1, duree: k.c8 - k.brise - 0.2, fade: 0.5 });
  S("chute", k.pose - 0.01, 0.8, { duck: 0.2 }); petits(k.pose + 0.28, 11, 0.145, 0.55); S("saute", k.saut - 0.02, 0.85, { duck: 0.2, duree: 0.46, fade: 0.06 });
  S("coup-geant-2", k.c8 - 0.01, 1, { duck: 0.05 }); S("onde", k.c8 + 0.03, 0.7); S("nuage-1", k.c8 + 0.2, 0.95); S("nuage-2", k.plouf + 0.25, 0.75);
  // ---------------------------------------------------------------- Vingt coups ; et le dernier, qui n'a plus de force
  { const n = Math.floor((k.raf1 - k.raf0) * 9.3); for (let i = 0; i <= n; i++) { const u = i / n; S(R(i), k.raf0 + i / 9.3, 0.82 - 0.42 * Math.max(0, u - 0.55) / 0.45, { duck: 0.22 }); } }
  S("souffle", k.raf1 + 0.1, 0.45); S("rafale-1", k.mou - 0.01, 0.26, { duck: 0.35 }); S("souffle", k.mou + 0.25, 0.4); S("tremble", k.main2 - 0.1, 0.5, { duck: 0.4 }); S("saute", k.part - 0.02, 0.75, { duck: 0.2 }); S("fuse-2", k.part + 0.1, 0.65);
  // ---------------------------------------------------------------- « Une. Deux. Trois. » Tout le ciel dans un poing, puis plus rien
  S("ciel", k.plonge - DUREES_COMBAT.ciel, 0.8, { duck: 0.3 }); S("bille-1", k.un - 0.02, 0.55, { duck: 0.35 }); S("bille-2", k.deux - 0.02, 0.6, { duck: 0.35 }); S("bille-3", k.trois - 0.02, 0.65, { duck: 0.35, duree: k.plonge - k.trois + 0.02, fade: 0.04 });
  S("plongeon", k.plonge + 0.05, 0.5, { duck: 0.2 });
  // … le poing s'est arrêté à un doigt : une seconde entière de silence, puis l'onde
  S("fend", k.onde - 0.01, 1, { duck: 0.05 }); S("vent", k.onde + 2.2, 0.26, { duck: 0.6, duree: deb(d, "POR-8") - k.onde - 2.3, fade: 0.6 });
}
