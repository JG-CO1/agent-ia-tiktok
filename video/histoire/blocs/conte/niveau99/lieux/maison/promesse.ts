/**
 * NIVEAU 99 (version 2) — la promesse. PUR. Cendre est parti. Nino est debout devant son frère éteint ; il lui remonte son col. Il se tourne vers la rue ouverte : la tour, tout au bout. Et il sort.
 * Tout est calé sur les mots ajoutés (scène 5, « Alors j'lui ai fait une promesse… j'vais lui rendre. »). Ton sec, décidé : pas une larme, pas un cri.
 */
import type { ActeurM } from "../../../atelier/persos";
import { bx, type ListeO } from "../../../atelier/dessin";
import { PI, debout, fen, k01, mel, pt, type V3 } from "../../../fleurs/poses";
import { plante, respire, saisir, suit, trajet } from "../../../physique/mouvement";
import { F, dit, m3, ou, perso, t, type Donnees } from "../../commun";
import { trou, v2 } from "../../temps";
import { DEDANS, ELIO_1, TOUR } from "./geo";
import { cap, raide, vise } from "./poses";

const N = 0.72, f: V3 = (() => { const x = DEDANS[0] - ELIO_1[0], z = DEDANS[2] - ELIO_1[2], n = Math.hypot(x, z); return [x / n, 0, z / n]; })(), g: V3 = [f[2], 0, -f[0]]; // devant Elio ; à sa gauche
/** Le bloc de mur tombé sur lequel il est monté pour atteindre le col. */
export const BLOC = { p: [ELIO_1[0] + 1.3 * f[0] + 0.46 * g[0], 0, ELIO_1[2] + 1.3 * f[2] + 0.46 * g[2]] as V3, h: 0.52 } as const;
const LA: V3 = [1.05, 0, -4.3]; // devant la brèche, face à la rue
export type Prom = { a: number; b: number; trouver: number; monter: number; ses: number; rendre: number; /** les deux coupes, à l'image près (plans PRO-2 et PRO-3) */ rue: number; coupe: number };
export function PR(d: Donnees): Prom { const [a, b] = trou(d, "promesse"), m = (i: number) => t(d, 5, i) - 0.13; return { a, b, trouver: m(9), monter: m(14), ses: m(19), rendre: m(23), rue: t(d, 1, 425) - 0.19 + 2.58 - 1e-3, coupe: t(d, 1, 425) - 0.19 + 4.26 - 1e-3 }; }
export const enPromesse = (d: Donnees, T: number): boolean => { if (!v2(d)) return false; const p = trou(d, "promesse"); return T >= p[0] - 1e-3 && T < p[1] + 2; };
/** Son col, retombé pendant le combat, que le petit remet droit. 1 = droit. */
export const colElio = (d: Donnees, T: number): number => { const a = trou(d, "promesse")[0]; return a === Infinity ? 1 : 0.42 + 0.58 * k01(T, a + 0.5, a + 1.35); };
/** Départ : il marche vers la tour dès la coupe du dernier plan. */
export const depart = (d: Donnees): number => PR(d).rendre - 0.55;
export function ninoPromesse(d: Donnees, T: number, frere: ActeurM): ActeurM {
  const o = PR(d), ouv = dit(d, T, 5, 3, 25), dur = F("normal", "plat", "ferme", [0, 0]);
  if (T < o.coupe && T >= o.rue) { // « Ce mec, j'vais le trouver » : tourné vers la rue, la main sur le poing resté tendu de son frère
    const p: V3 = [BLOC.p[0], BLOC.h, BLOC.p[2]], ry = PI - 0.22, po = ou(frere, "poingD"); let q = plante(p, ry, N, respire({ ...debout(T, 2), torse: 0.03 }, T, 0, 0.35)); q = saisir(p, ry, N, q, { g: [po[0] + 0.05, po[1] + 0.2, po[2] - 0.02] }, 1); q.tete = vise(p, ry, N, q, [TOUR[0] + 10, 6, TOUR[2]], 0.85);
    return perso("nino", p, ry, q, dur, { ouv, etat: { touche: ["elio"], saisit: ["bloc"], apparait: T < o.trouver + 0.05 } });
  }
  if (T < o.coupe) { // debout sur le bloc, les deux mains au col ; puis il le lâche et le regarde
    const p: V3 = [BLOC.p[0], BLOC.h, BLOC.p[2]], ry = cap(p, ELIO_1), haut = k01(T, o.a + 0.45, o.a + 1.35), lache = k01(T, o.a + 1.75, o.a + 2.35), M = (s: number): V3 => pt(frere.sq.torse, [s * 0.4, mel(1.0, 1.3, haut), 0.36]);
    let q = plante(p, ry, N, respire({ ...debout(T, 2), torse: 0.13 * (1 - lache) }, T, 0, 0.3)); q = saisir(p, ry, N, q, { g: M(-1), d: M(1) }, 1 - lache); q.tete = vise(p, ry, N, q, pt(frere.sq.tete, [0, mel(0.0, 0.4, k01(T, o.a + 1.2, o.a + 1.8)), 0.3]), 0.95, 0, [1.1, 0.9]);
    return perso("nino", p, ry, q, T < o.trouver - 0.2 ? F("bas", "triste", "ferme", [0, 0.1]) : dur, { ouv, etat: { touche: ["elio"], saisit: ["bloc"] } });
  }
  const j = trajet([[LA[0], LA[2]], [0.75, -6.6], [0.35, -10], [-0.4, -20]], depart(d), 1.95, { ry0: PI, ryFin: PI + 0.05 }), m = suit(j, T, N);
  let q = m.enMarche ? { ...m.pose } : plante(m.p, m.ry, N, respire({ ...debout(T, 2), torse: 0.03 }, T, 0, 0.35)); const ferme = fen(T, o.ses + 0.1, o.ses + 0.7, 1e8, 1e9); // le poing se ferme sur « quatre secondes »
  if (!m.enMarche) q = { ...q, bd: [mel(q.bd[0], -0.5, ferme), q.bd[1], mel(q.bd[2] ?? 0, -1.5, ferme)] };
  q.tete = vise(m.p, m.ry, N, q, [TOUR[0], 40, TOUR[2]], 0.85); void m3; void raide;
  return perso("nino", m.p, m.ry, q, dur, { ouv, etat: m.enMarche ? {} : { glisse: true } });
}
export function bloc(L: ListeO): void { const p = BLOC.p; bx(L, [p[0], BLOC.h / 2, p[2]], [1.15, BLOC.h, 0.85], "#8FA6B8", "beton", [0, 0.5, 0], undefined, undefined, "bloc"); bx(L, [p[0] + 0.62, 0.13, p[2] - 0.5], [0.5, 0.26, 0.42], "#A8BAC8", "beton", [0.1, 1.1, 0.08], undefined, undefined, false); bx(L, [p[0] - 0.5, 0.1, p[2] - 0.62], [0.36, 0.2, 0.3], "#7F96A8", "beton", [0, 0.3, 0.1], undefined, undefined, false); }
