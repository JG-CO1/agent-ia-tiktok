/**
 * « Une vétérinaire prête une voix aux animaux » (veto-une-minute) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix :
 * elle se tait pour la toute petite valise, retient son souffle avant l'aboiement du chiot, se coupe avant « Je sais. De rien. » et pour les dix derniers grains, puis revient avec papa.
 * Bruitages synthétisés (video/public/sfx/veto/, src/audio/synth-veto.ts), aucun mot ; tout est calé sur `E(d)`, les mêmes instants que le dessin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { f, t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { parcouru, type Trajet } from "../physique/mouvement";
import { jDoc, jSeuil } from "./acteurs";
import { jCoussin } from "./betes";
import { E, EN, EV } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/veto/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { retourne: 0.62, eclate: 0.46, "wouf-1": 0.44, "wouf-2": 0.44, "wouf-chiot": 0.46, montee: 0.3, penche: 0.34, armoire: 0.32, "porte-ferme": 0.42, etoiles: 0.32, dernier: 0.4, reveil: 0.46 };

function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

/** Pas réels d'un trajet (un son par appui). */
function pas(j: Trajet, ech: number): number[] { const n = 0.62 * ech * Math.min(1.55, Math.max(0.7, 0.72 + 0.13 * j.v)), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; }

export function sonsVeto(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** Une suite de pas entre deux instants. */
  const marche = (a: number, b: number, dt: number, vol: number) => { for (let x = a, k = 0; x < b; x += dt, k++) J(`pas-${1 + (k % 2)}`, x, vol); };

  // ---------------------------------------------------------------- Musique
  const sais = t(d, 8, 10), base = courbeMarque(fin, [[q("s5p2") - 0.1, q("s6p1")], [e.wouf8 - 0.35, e.wouf8 + 0.1]]);
  const coupe = (a: number, b: number, x: number, r = 0.5) => (x < a - 0.12 || x > b + r ? 1 : x < a ? (a - x) / 0.12 : x < b ? 0 : (x - b) / r); // silence franc
  const doux = (x: number) => (x > q("s5p2") - 0.1 && x < q("s6p1") ? 0 : x > e.eclate && x < q("s8p4") ? 1.3 : x > q("s10p1") && x < q("s11p1") ? 0.6 : x > q("s13p4") ? 1.15 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * coupe(sais - 0.75, e.genou + 0.25, x, 0.9) * coupe(e.grains[9] - 0.35, e.wouf12 - 0.05, x, 0.6) * doux(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : le sable coule pendant toute la minute, et se tait avec elle
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("cabinet", 0.5, fenetres([[-1, q("s3p1"), 0.34], [q("s6p1"), q("s8p1"), 0.4], [q("s9p1"), q("s10p1"), 0.4], [q("s10p1"), q("s11p1"), 0.2], [q("s11p3"), e.vide, 0.24]], fin));
  boucle("attente", 0.5, fenetres([[q("s3p1"), q("s4p2"), 0.36]], fin));
  boucle("nuit", 0.5, fenetres([[q("s4p2"), q("s5p1"), 0.4], [q("s8p1"), e.wouf8 - 0.3, 0.3], [q("s8p4"), q("s9p1"), 0.3], [q("s13p1"), fin + 1, 0.36]], fin));
  boucle("maison", 0.5, fenetres([[q("s5p1"), q("s6p1"), 0.34], [q("s11p1"), q("s11p3"), 0.4]], fin));

  // ---------------------------------------------------------------- 1 Mon chien m'a parlé
  J("retourne", 0, 0.62, { duck: 0.3 }); J("bond", 0.06, 0.34); J("boite", e.gants, 0.4, { duck: 0.4 }); J("gants", e.gants + 0.06, 0.3); J("griffes", 0.42, 0.28); J("gant", q("s1p2") + 0.5, 0.34); J("onde-2", q("s1p3") + 0.05, 0.24); J("renifle", q("s1p3") + 0.75, 0.2);
  // ---------------------------------------------------------------- 2 Une voix, un tour de sablier
  pas(jDoc(d), EV).filter((x) => x > q("s2p1")).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.32)); J("prend", e.prend - 0.05, 0.34); J("retourne", e.prend + 0.55, 0.2, { duree: 0.9 }); J("manivelle", e.tourne, 0.4, { duck: 0.4 }); J("allume", e.tourne + 0.42, 0.28); J("eteint", e.eteint - 0.08, 0.36);
  // ---------------------------------------------------------------- 3 La salle d'attente
  J("gamelle", e.gamelle + 0.05, 0.36); J("gamelle", e.gamelle + 1.05, 0.2, { duree: 0.5 }); J("bulles", q("s3p2") + 0.1, 0.32); J("bulles", e.oublie, 0.26); J("plouf", e.repart, 0.32); J("perche", q("s3p3") + 0.15, 0.3); J("aile", e.aile, 0.38); J("eteint", e.cava - 0.05, 0.22);
  // ---------------------------------------------------------------- 4 Trois heures
  J("renifle", q("s4p1") + 0.35, 0.24); J("couine", q("s4p1") + 1.0, 0.16); e.wouf4.forEach((x, i) => { if (x < q("s4p3") - 0.1) J(`wouf-${1 + (i % 2)}`, x, 0.42, { duck: 0.45 }); }); J("reveil", e.clac, 0.46, { duck: 0.35 }); J("oreiller", e.clac + 0.08, 0.32); J("wouf-1", e.sursaut, 0.2, { duck: 0.5 }); J("wouf-2", e.sursaut + 0.62, 0.18);
  e.allume.forEach((x, i) => J(`fenetre-${1 + (i % 3)}`, x - 0.01, i < 8 ? 0.34 : 0.26));
  // ---------------------------------------------------------------- 5 Soit il part (sans musique)
  J("croise", q("s5p1") + 0.05, 0.32); J("croise", t(d, 4, 3), 0.24); J("couine", t(d, 4, 5) + 0.1, 0.2); J("valise", q("s5p2") + 0.02, 0.38, { duck: 0.4 }); J("couine", t(d, 4, 14) - 0.1, 0.24);
  // ---------------------------------------------------------------- 6 Une minute
  J("prend", e.retourne - 0.2, 0.28); J("retourne", e.retourne + 0.12, 0.42, { duck: 0.35 }); J("pose-verre", e.pose6 - 0.02, 0.42); J("griffes", q("s7p1") + 0.3, 0.16);
  // Chaque prise de parole de Biscotte : une petite onde de lumière sort du collier
  for (const [x, i] of [[t(d, 6, 5), 0], [t(d, 6, 8), 1], [sais, 1], [t(d, 8, 12), 2], [t(d, 10, 0), 0], [t(d, 10, 4), 1]] as const) J(`onde-${i + 1}`, x - 0.06, 0.24);
  // ---------------------------------------------------------------- 7 Il y a huit ans
  J("armoire", e.armoire, 0.32); J("griffes", e.armoire + 0.35, 0.3); J("penche", e.penche + 0.05, 0.34, { duree: Math.max(0.3, e.wouf8 - 0.32 - e.penche) }); J("montee", e.wouf8 - 0.28 - duree("montee"), 0.26, { duck: 0.4 });
  J("wouf-chiot", e.wouf8, 0.46, { duck: 0.3 }); J("eclate", e.eclate, 0.46, { duck: 0.3 }); J("cubes", e.eclate + 0.25, 0.34); J("etoiles", e.eclate + 0.75, 0.32); J("tremble", q("s8p4") + 0.1, 0.24); J("couine", t(d, 7, 12), 0.18); J("tremble", q("s8p5") + 0.02, 0.28); J("caresse", e.caresse, 0.34);
  // ---------------------------------------------------------------- 8 De rien (rien d'autre que lui, puis un genou)
  J("croise", t(d, 8, 5), 0.18); J("genou", e.genou + 0.1, 0.32); J("renifle", e.genou + 0.65, 0.14, { duree: 0.4 });
  // ---------------------------------------------------------------- 9 Les dix derniers grains, un par un
  e.grains.forEach((x, i) => (i < 9 ? J(`grain-${1 + (i % 3)}`, x + 0.2, 0.3, { duck: 0.6 }) : J("dernier", x + 0.2, 0.4, { duck: 0.6 })));
  // ---------------------------------------------------------------- 10 Tu reviens toujours, hein ?
  J("cartable", q("s11p1") + 0.05, 0.28); marche(e.ferme - 0.36, e.ferme - 0.05, 0.17, 0.26); J("porte-ferme", e.ferme + 0.3, 0.42, { duck: 0.4 }); J("soleil", q("s11p2") + 0.02, 0.26, { duree: Math.max(0.4, e.ouvre2 - q("s11p2")) }); J("porte-ouvre", e.ouvre2 - 0.04, 0.38); J("griffes", e.ouvre2 + 0.16, 0.34); J("queue", e.ouvre2 + 0.3, 0.26, { duree: Math.max(0.3, q("s11p3") - e.ouvre2 - 0.3) }); J("front", e.front + 0.12, 0.36);
  // ---------------------------------------------------------------- 11 Vide
  J("eteint", e.vide + 0.06, 0.34); J("wouf-1", e.wouf12, 0.44, { duck: 0.35 }); J("queue", e.queue, 0.38);
  // ---------------------------------------------------------------- 12 Cette nuit
  J("reveil", e.clac13, 0.4); J("oreiller", e.clac13 + 0.3, 0.16); e.wouf13.forEach((x, i) => J(`wouf-${1 + i}`, x, 0.42, { duck: 0.45 })); J("rideau", e.rideau, 0.36); J("coussin", e.posecou + 0.02, 0.42); J("coussin", e.posecou + 0.42, 0.24, { duree: 0.3 }); pas(jCoussin(d), 0.55).forEach((x) => J("pas-chien", x - 0.01, 0.26)); J("coussin", e.monte + 0.85, 0.22);
  J("porte-ouvre", e.porte13, 0.28); pas(jSeuil(d), EN).filter((x) => x > e.porte13).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.26)); J("coussin", e.porte13 + 0.85, 0.28); J("demi-tour", e.demi, 0.32, { duck: 0.55 }); J("colle", e.merci + 0.02, 0.32);
  // ---------------------------------------------------------------- 13 Et toi ?
  J("renifle", q("s14p1") + 0.25, 0.18); J("queue", t(d, 13, 3), 0.2); J("question", f(d, 13, 8) - 0.3, 0.26); J("griffes", fin - 0.7, 0.12);
  return valides(c.sons);
}
