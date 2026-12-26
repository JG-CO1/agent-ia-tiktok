/**
 * Version 2 : les bruitages du combat contre Bako, calés sur les instants de `duel.ts`. « Le son fait la moitié du coup » : avant chaque gros coup l'air est
 * aspiré, puis un vrai silence, puis la basse courte, le claquement et la pierre. Aucun mot, aucune musique. Fichiers : scripts/longue/sons_combat.py.
 */
import type { Donnees } from "../../commun";
import DUREES from "../../combat-durees.json";
import { D } from "./duel";

export type NomCombat = keyof typeof DUREES;
export type Joue = (n: NomCombat, t: number, vol: number, o?: { duck?: number; duree?: number; fade?: number }) => void;
export const DUREES_COMBAT = DUREES;
export const srcCombat = (n: NomCombat): string => `sfx/niveau99-combat/${n}.wav`;

/** Les bruitages de la version 1 se taisent ici : le combat a les siens. Entre les deux (la voix du frère, les bosses, le bord), ils restent. */
export const remplace = (d: Donnees, t: number): boolean => { const k = D(d); return (t > k.linteau - 1.05 && t < k.bord - 0.05) || (t > k.charge - 0.1 && t < k.tour + 1.0); };
/** Le silence d'avant le dernier coup : plus rien, même pas l'air de la salle. */
export const silence = (d: Donnees): [number, number] => { const k = D(d); return [k.etoile - 1.25, k.etoile - 0.03]; };

export function sonsDuel(d: Donnees, S: Joue): void {
  const k = D(d), pas = (t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S(i % 2 ? "pas-geant-2" : "pas-geant-1", t0 + i * dt, v, { duck: 0.3, duree: 0.7, fade: 0.25 }); };
  const petits = (t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S("chute", t0 + i * dt, v, { duck: 0.35, duree: 0.2, fade: 0.1 }); };
  // ---------------------------------------------------------------- Il entre, il cogne ses gants : le carton
  pas(k.linteau - 0.98, 2, 0.44, 0.55); S("mur-geant", k.linteau - 0.01, 0.6, { duck: 0.25, duree: 1.0, fade: 0.4 }); S("gants", k.clash - 0.01, 0.9, { duck: 0.2 }); S("onde", k.clash + 0.02, 0.5); S("carton", k.clash + 0.06, 0.85, { duck: 0.22 });
  pas(k.reprise + 0.1, 4, 0.5, 0.45); S("souffle", k.neuf - 0.3, 0.3); S("gants", k.rire + 0.5, 0.4, { duck: 0.3 });
  // ---------------------------------------------------------------- Le premier coup : le corps entier, deux piliers, le mur
  S("racle", k.elan, 0.5, { duck: 0.3 }); S("aspire", k.coup1 - 1.5, 0.6, { duck: 0.3, duree: 1.36, fade: 0.05 }); // puis 0,14 s de rien
  S("coup-geant-1", k.coup1 - 0.01, 1, { duck: 0.08 }); S("onde", k.coup1 + 0.03, 0.7); S("fuse-1", k.coup1 + 0.19, 0.7); S("pilier-1", k.p1 - 0.01, 0.9, { duck: 0.12 }); S("pilier-2", k.p2 - 0.01, 0.95, { duck: 0.12 }); S("mur-geant", k.mur - 0.01, 1, { duck: 0.08 });
  S("craquelure", k.mur + 0.5, 0.45, { duck: 0.3 });
  // ---------------------------------------------------------------- Il se relève
  S("craquelure", k.tombe - 0.25, 0.4, { duck: 0.3 }); S("chute", k.genoux - 0.01, 0.75, { duck: 0.22 }); S("toux", k.tousse, 0.55, { duck: 0.3 }); S("souffle", k.leve + 0.1, 0.4);
  // ---------------------------------------------------------------- Il court, il monte au mur, le poing passe dessous
  petits(k.court, 5, 0.15, 0.42); petits(k.surmur, 6, 0.13, 0.5); S("fuse-2", k.surmur + 0.05, 0.45, { duck: 0.3 }); S("aspire", k.poing - 0.62, 0.55, { duree: 0.58, fade: 0.05 }); S("fuse-1", k.poing - 0.16, 0.6);
  S("mur-geant", k.poing - 0.01, 0.95, { duck: 0.1 }); S("racle", k.glisse0 - 0.02, 0.6, { duree: 0.6, fade: 0.2 });
  S("fuse-2", k.ventre - 0.34, 0.5, { duree: 0.33, fade: 0.03 }); S("ventre", k.ventre - 0.01, 0.9, { duck: 0.15 }); S("onde", k.ventre + 0.03, 0.4); S("souffle", k.rit - 0.1, 0.5);
  // ---------------------------------------------------------------- Attrapé, il tourne, la corde, les deux pieds
  S("saisi", k.saisi - 0.01, 0.8, { duck: 0.2 }); S("tourne", k.tourne, 0.7, { duck: 0.25 }); S("fuse-1", k.jette - 0.02, 0.75, { duck: 0.22 }); S("corde", k.corde - 0.01, 0.75, { duck: 0.22 }); S("fuse-2", k.haut + 0.06, 0.75, { duck: 0.25 });
  S("coup-1", k.pieds - 0.01, 1, { duck: 0.1 }); S("onde", k.pieds + 0.03, 0.55); pas(k.pieds + 0.35, 2, 0.24, 0.5);
  // ---------------------------------------------------------------- L'étai casse, la poutre tombe : il la regarde
  S("madrier", k.etai - 0.01, 0.85, { duck: 0.18 }); S("bonk", k.tete - 0.01, 0.95, { duck: 0.12 }); S("chute", k.tete + 0.42, 0.5);
  // ---------------------------------------------------------------- La rafale (une frappe à chaque poing, mêmes instants que l'image)
  { const n = Math.floor((k.rafale1 - k.rafale0) * 9.3); for (let i = 0; i <= n; i++) S(`rafale-${1 + ((i * 3) % 4)}` as NomCombat, k.rafale0 + i / 9.3, 0.55 + 0.25 * (i / n), { duck: 0.25 }); }
  // ---------------------------------------------------------------- « Il a retapé »
  S("aspire", k.coup2 - 1.42, 0.6, { duree: 1.3, fade: 0.05 }); S("coup-geant-2", k.coup2 - 0.01, 1, { duck: 0.08 }); S("onde", k.coup2 + 0.03, 0.7); S("racle", k.coup2 + 0.2, 0.7, { duck: 0.25 }); S("craquelure", k.bord - 0.15, 0.5, { duck: 0.3 });
  // ---------------------------------------------------------------- « Vas-y ! Tape plus fort ! » : il charge, il court, il saute
  S("charge", k.charge, 0.7, { duck: 0.25 }); S("gants", k.charge + 1.55, 0.7, { duck: 0.2 }); pas(k.court2, 4, 0.27, 0.8); S("saute", k.saute - 0.01, 0.9, { duck: 0.15, duree: Math.max(0.3, silence(d)[0] - k.saute), fade: 0.05 });
  // rien du tout pendant plus d'une seconde : « il a tapé », puis l'étoile
  S("etoile", k.etoile - 0.01, 1, { duck: 0.05 }); S("coup-geant-2", k.etoile, 0.75, { duck: 0.05 }); S("craquelure", k.etoile + 0.55, 0.6); S("craquelure", k.etoile + 1.1, 0.45); S("tour", k.tour - 0.02, 0.9, { duck: 0.2 });
}
