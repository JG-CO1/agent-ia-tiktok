/**
 * « Règle n°5 » — personnages et événements calés sur les MOTS du minutage (scène 1 = indice 0).
 * LA VILLE : chaque matin, tout le monde se présente à tout le monde (poignée de main + « Enchanté ! »). Une ronde de douze habitants (six couples) tourne sur la place :
 * les six « marcheurs » (v1-v6) changent de station à chaque tour, les six « fixes » (v7-v12) attendent leur nouveau partenaire. Un tour dure 4 s : marche de 2,4 s, poignée de main de 1,9 s.
 * Le tour qui tombe sur « Silence. » est interrompu en pleine poignée de main (la place est figée) ; la ronde reprend quand Hugo se présente à sa mère (scène 7) et se cale pour que la grande poignée de main
 * de toute la place tombe sur « Abonne-toi » (scène 9).
 * Acteurs nommés : Hugo (le narrateur), maman, Gilbert le boulanger, Odile sa cliente, le facteur (vélo), le maire et sa femme ; souvenirs (cast « f_ » et « k_ », visibles seulement dans les fenêtres de souvenir).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode, duree } from "../../ville/foule";
import { alea } from "../../maths";
import { BOULANGERIE, CENTRE, PI, SIEGE_H, SIEGE_M } from "./monde";
import { EPAULE, PORTEE } from "./poses";

type Mot = (s: number, k: number) => number;
export const LOIN: V3 = [0, 0, -420];
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance) : les téléportations se font exactement là. */
export const coupe = (t: number) => t - AVANCE - 0.004;
export { PI };

// ------------------------------------------------------------------ Tenues
export const E_HUGO = 1.0;
export const E_ENFANT = 0.62;
export const T_HUGO: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#8A5A3A", bas: "#3C4A66", chaussures: "#2A211B", cheveux: "#4A3320" };
export const T_MAMAN: Tenue = { genre: "dame", peau: "#EBC09C", haut: "#C9707A", bas: "#51485D", chaussures: "#4A3A32", cheveux: "#CFCFD4", bas2: "#B3A398" };
export const T_GILBERT: Tenue = { genre: "figurant", peau: "#E8B48C", haut: "#E8C27A", bas: "#4A5A78", chaussures: "#3A2A22", cheveux: "#D9D2C5", tablier: "#FFFFFF" };
export const T_ODILE: Tenue = { genre: "figurant", peau: "#EBC09C", haut: "#B86A8A", bas: "#B86A8A", chaussures: "#5A3A32", cheveux: "#D9D2C5", robe: "#B86A8A", bas2: "#EBC09C", longs: "#D9D2C5", feutre: "#E8A0B8" };
export const T_FACTEUR: Tenue = { genre: "figurant", peau: "#D4A074", haut: "#2F5FB8", bas: "#27406E", chaussures: "#1E1E22", cheveux: "#2A1D14", casquette: "#F4D03A", sac: "#C8803C" };
export const T_MAIRE: Tenue = { genre: "figurant", peau: "#E2B48C", haut: "#27406E", bas: "#2B2F3C", chaussures: "#1E1E22", cheveux: "#9A9AA2", feutre: "#1E1E26" };
export const T_FEMME: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#E8805A", bas: "#E8805A", chaussures: "#5A3A32", cheveux: "#8A4A2A", robe: "#E8805A", bas2: "#F2C9A5", longs: "#8A4A2A" };
export const T_KID: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#E04040", bas: "#3C4A66", chaussures: "#FFFFFF", cheveux: "#4A3320" };
export const T_GILBERT_JEUNE: Tenue = { ...T_GILBERT, cheveux: "#5A3A22" };
const PEAUX = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE", "#A87A52"];
const HAUTS = ["#FF5A7A", "#4AC7E8", "#7ADB6A", "#FF9A3A", "#B58AF0", "#F0705A", "#34C8A0", "#E8E8F0", "#FF7AB8", "#6AA8FF", "#C8E04A", "#E0502C", "#FFD84A"];
const BAS = ["#3C4A66", "#4A3A2E", "#5E4A3A", "#3A3A46", "#6A5A48", "#2E6A5A", "#7A3A4A"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5", "#8A8A92"];
const vil = (i: number, o: Partial<Tenue> = {}): Tenue => {
  const f = i % 3 === 1;
  const haut = HAUTS[(i * 5) % HAUTS.length];
  return { genre: "figurant", peau: PEAUX[(i * 2) % PEAUX.length], haut, bas: BAS[(i + 2) % BAS.length], chaussures: "#2E241E", cheveux: CHEV[(i * 5) % CHEV.length], robe: f ? haut : undefined, bas2: f ? PEAUX[(i * 2) % PEAUX.length] : undefined, longs: f && i % 2 ? CHEV[(i * 5) % CHEV.length] : undefined, ...o };
};

// ------------------------------------------------------------------ La ronde : six stations sur une ellipse (un trou à l'est pour le banc de maman)
export const NS = 6;
const EL = { cx: -0.4, cz: 2.2, rx: 10, rz: 6.0 };
const th = (j: number) => 0.89 + j * 0.9;
/** M = point où se rejoignent les deux mains ; u = tangente (sens de rotation des marcheurs). */
export const STATIONS = Array.from({ length: NS }, (_, j) => {
  const a = th(j);
  const tx = -EL.rx * Math.sin(a);
  const tz = EL.rz * Math.cos(a);
  const n = Math.hypot(tx, tz);
  const M: V3 = [EL.cx + EL.rx * Math.cos(a), 0, EL.cz + EL.rz * Math.sin(a)];
  return { M, u: [tx / n, tz / n] as [number, number], ry: Math.atan2(tx, tz) };
});
/** Position d'un personnage de lacet `ry` et d'échelle `e` dont la main droite tendue se pose en M. */
export function posMain(M: V3, ry: number, e = 1): V3 {
  const rx = -Math.cos(ry);
  const rz = Math.sin(ry);
  return [M[0] - Math.sin(ry) * PORTEE * e - rx * EPAULE * e, 0, M[2] - Math.cos(ry) * PORTEE * e - rz * EPAULE * e];
}
/** Main droite d'un personnage à `p` de lacet `ry` : point de rencontre. */
export function mainDe(p: V3, ry: number, e = 1): V3 {
  const rx = -Math.cos(ry);
  const rz = Math.sin(ry);
  return [p[0] + Math.sin(ry) * PORTEE * e + rx * EPAULE * e, 0, p[2] + Math.cos(ry) * PORTEE * e + rz * EPAULE * e];
}

// ------------------------------------------------------------------ Lieux nommés
export const M_GO: V3 = [-12.8, 0, -5.6];
export const M_MW: V3 = [7.5, 0, -6.0];
export const HUGO_G: V3 = [-1.2, 0, 5.4];
export const M_GH: V3 = [-2.1, 0, 5.5];
export const HUGO_MILIEU: V3 = [CENTRE[0], 0, CENTRE[2]];
export const BF: V3 = [9.6, 0, 2.1];
export const A_HUGO: V3 = [8.4, 0, 5.6];
export const A_GILBERT: V3 = [7.0, 0, 5.9];
export const PORTE_BOULANGERIE: V3 = [BOULANGERIE.x + 0.9, 0, BOULANGERIE.z - 3.8];
/** Souvenir de la rue : scène du vélo (rue du sud) et cercle de la présentation autour de maman (au sud de la place). */
export const RUE_VELO = { x: 0.0, z0: 13.5, z1: 8.0 };
export const F_MAMAN: V3 = [-1.0, 0, 7.6];

// ------------------------------------------------------------------ Événements (instants des mots)
export function evenements(mot: Mot): Record<string, number> {
  const ev: Record<string, number> = {
    s1: mot(0, 0), s2: mot(1, 0), s3: mot(2, 0), s4: mot(3, 0), s5: mot(4, 0), s6: mot(5, 0), s7: mot(6, 0), s8: mot(7, 0), s9: mot(8, 0),
    // scène 1
    regle: mot(0, 0), ville: mot(0, 5), chaque: mot(0, 7), presente: mot(0, 11), tout: mot(0, 13), monde: mot(0, 15), comme: mot(0, 16), jamais: mot(0, 21), vus: mot(0, 22),
    // scène 2
    boulanger: mot(1, 1), tend: mot(1, 2), main: mot(1, 4), cliente: mot(1, 7), trente: mot(1, 9), enchG: mot(1, 13), gilbert: mot(1, 14), sourit2: mot(1, 17), odile: mot(1, 20), ravie: mot(1, 21), finRavie: mot(1, 23),
    facteur: mot(1, 24), salue: mot(1, 25), maire: mot(1, 27), maire2: mot(1, 29), salue2: mot(1, 30), femme: mot(1, 33),
    // scène 3
    moi: mot(2, 0), rentre: mot(2, 2), an: mot(2, 5), ridicule: mot(2, 11), maman3: mot(2, 12), bien: mot(2, 17), gilbert3: mot(2, 18), tend3: mot(2, 20), enchH: mot(2, 25), fin26: mot(2, 26), il: mot(2, 27), appris: mot(2, 29), velo: mot(2, 33),
    // scène 4
    alors: mot(3, 0), craque: mot(3, 2), milieu: mot(3, 4), place: mot(3, 7), crie: mot(3, 9), vous: mot(3, 12), tous: mot(3, 15), arretez: mot(3, 17), cirque: mot(3, 19), silence: mot(3, 22), odile4: mot(3, 23), murmure: mot(3, 24), pas: mot(3, 27), fort: mot(3, 29), pas2: mot(3, 30), devant: mot(3, 31), elle4: mot(3, 32),
    // scène 5
    banc: mot(4, 2), femme5: mot(4, 4), gris: mot(4, 7), plie: mot(4, 8), foulard: mot(4, 12), elle5: mot(4, 13), regarde: mot(4, 15), genee: mot(4, 16), pardon: mot(4, 19), monsieur: mot(4, 20), je5: mot(4, 21), connais: mot(4, 23), cest: mot(4, 26), maman5: mot(4, 27),
    // scène 6
    gilbert6: mot(5, 0), partM: mot(5, 4), quand: mot(5, 7), mere: mot(5, 9), oublier: mot(5, 13), pleurait: mot(5, 15), chaque6: mot(5, 17), visage: mot(5, 18), alors6: mot(5, 19), ville6: mot(5, 21), regle6: mot(5, 25), si: mot(5, 26), presente6: mot(5, 31), monde6: mot(5, 35), seule: mot(5, 40), savoir: mot(5, 44),
    // scène 7
    je7: mot(6, 0), assieds: mot(6, 1), pres: mot(6, 2), delle: mot(6, 3), tends: mot(6, 5), main7: mot(6, 7), enchante7: mot(6, 10), appelle: mot(6, 12), hugo: mot(6, 13), sourit7: mot(6, 16), comme7: mot(6, 19), fils7: mot(6, 21), parti: mot(6, 24), ecrit: mot(6, 28), semaine: mot(6, 30), sort: mot(6, 33), sac: mot(6, 36), pile: mot(6, 38), lettres: mot(6, 40), miennes: mot(6, 42),
    // scène 8
    relit: mot(7, 2), matin8: mot(7, 4), premiere: mot(7, 9), fois: mot(7, 10), alors8: mot(7, 11), chaque8: mot(7, 12), je8: mot(7, 14), presente8: mot(7, 16), et8: mot(7, 17), chaque8b: mot(7, 18), elle8: mot(7, 20), retombe: mot(7, 21), amoureuse: mot(7, 22), fils8: mot(7, 25),
    // scène 9
    abonne: mot(8, 0), sinon: mot(8, 1), oubliera: mot(8, 4), regle9: mot(8, 5), six: mot(8, 7), demain: mot(8, 8), et9: mot(8, 9), toi: mot(8, 10), mere9: mot(8, 13), presenterais: mot(8, 17), matin9: mot(8, 19),
  };
  return ev;
}

// ------------------------------------------------------------------ Planning des poignées de main
export type Seg = {
  /** début du geste (la main se tend), début du va-et-vient, fin (la main retombe) */
  t0: number; tp: number; t1: number;
  /** partenaire */
  avec: string;
  /** bulle « Enchanté ! » : instant et texte (celui qui parle) */
  bulle?: { t: number; texte: string };
  /** instant de gel (la place se fige) : le va-et-vient s'arrête, la main reste tendue jusqu'à t1 */
  fige?: number;
};
export type Planning = { segs: Record<string, Seg[]>; centres: number[]; tFige: number; tReprise: number; fin: number };

const TOUR = 4.0;
/** Marche de 2,4 s qui finit 0,5 s avant le centre de la poignée de main ; main tendue 1,05 s avant ; relâchée 0,85 s après. */
const MARCHE = { d: 2.9, f: 0.5, ext: 1.05, pump: 0.6, fin: 0.85 };

export function planning(ev: Record<string, number>): Planning {
  const tF = ev.silence;
  const fin = ev.s9 + 9.5;
  const centres: number[] = [];
  for (let c = tF; c > 0.8; c -= TOUR) centres.unshift(c);
  const premierApres = ev.s9 + 1.1 - TOUR * 3;
  const apres: number[] = [];
  for (let c = premierApres; c < fin; c += TOUR) apres.push(c);
  const tous = [...centres, ...apres];
  const tReprise = apres[0] - MARCHE.d;
  const segs: Record<string, Seg[]> = {};
  const ajoute = (id: string, s: Seg) => (segs[id] ??= []).push(s);
  // les couples de la ronde
  tous.forEach((c, n) => {
    const fige = c === tF ? tF : undefined;
    const t1 = fige !== undefined ? tReprise : c + MARCHE.fin;
    for (let i = 0; i < NS; i++) {
      const st = (i + n) % NS;
      const a = `v${i + 1}`;
      const b = `v${st + 7}`;
      const parle = (n + st) % 2 === 0 ? a : b;
      const s: Seg = { t0: c - MARCHE.ext, tp: c - MARCHE.pump, t1, avec: "", fige };
      const bulle = { t: c - MARCHE.pump - 0.05, texte: "Enchanté !" };
      ajoute(a, { ...s, avec: b, bulle: parle === a ? bulle : undefined });
      ajoute(b, { ...s, avec: a, bulle: parle === b ? bulle : undefined });
    }
  });
  // Gilbert et Odile (scène 2)
  const tpGO = ev.enchG;
  const t1GO = ev.finRavie + 0.1;
  ajoute("gilbert", { t0: ev.tend + 0.15, tp: tpGO, t1: t1GO, avec: "odile", bulle: { t: tpGO, texte: "Enchanté !" } });
  ajoute("odile", { t0: ev.tend + 1.2, tp: tpGO + 0.2, t1: t1GO, avec: "gilbert", bulle: { t: ev.ravie - 0.1, texte: "Ravie !" } });
  // le facteur et le maire, puis le maire et sa femme
  ajoute("facteur", { t0: ev.salue + 0.15, tp: ev.salue + 0.55, t1: ev.maire + 0.9, avec: "maire", bulle: { t: ev.salue + 0.5, texte: "Bonjour !" } });
  ajoute("maire", { t0: ev.salue + 0.3, tp: ev.salue + 0.55, t1: ev.maire + 0.9, avec: "facteur" });
  const tpMF = ev.salue2 + 0.45;
  ajoute("maire", { t0: ev.salue2 + 0.05, tp: tpMF, t1: ev.femme + 0.6, avec: "femme", bulle: { t: tpMF - 0.05, texte: "Enchanté !" } });
  ajoute("femme", { t0: ev.salue2 + 0.15, tp: tpMF, t1: ev.femme + 0.6, avec: "maire", bulle: { t: tpMF + 0.55, texte: "Enchantée !" } });
  // le maire et sa femme recommencent à chaque tour jusqu'au silence
  centres.forEach((c) => {
    if (c < ev.femme + 2.5) return;
    const fige = c === tF ? tF : undefined;
    const t1 = fige !== undefined ? tReprise : c + MARCHE.fin;
    ajoute("maire", { t0: c - MARCHE.ext, tp: c - MARCHE.pump, t1, avec: "femme", fige });
    ajoute("femme", { t0: c - MARCHE.ext, tp: c - MARCHE.pump, t1, avec: "maire", fige });
  });
  Object.values(segs).forEach((l) => l.sort((x, y) => x.t0 - y.t0));
  return { segs, centres: tous, tFige: tF, tReprise, fin };
}
const cachePlan = new WeakMap<object, Planning>();
export function planDe(ev: Record<string, number>): Planning {
  let p = cachePlan.get(ev);
  if (!p) {
    p = planning(ev);
    cachePlan.set(ev, p);
  }
  return p;
}
/** Le segment de poignée de main d'un personnage à l'instant T (null si aucun). */
export function segDe(ev: Record<string, number>, id: string, T: number): Seg | null {
  const l = planDe(ev).segs[id];
  if (!l) return null;
  for (const s of l) if (T >= s.t0 && T < s.t1) return s;
  return null;
}

// ------------------------------------------------------------------ Les fenêtres de souvenir (la scène change de casting)
/** Souvenirs : le vélo (scène 3), maman entourée (scène 6). Dedans : seuls les acteurs « f_ »/« k_ » sont visibles. */
export function souvenirDe(T: number, ev: Record<string, number>): "velo" | "maman" | null {
  if (T >= coupe(ev.il) && T < ev.s4 - 0.064) return "velo";
  if (T >= coupe(ev.pleurait) && T < coupe(ev.s7)) return "maman";
  return null;
}
export const FIN_SOUVENIR_MAMAN = (ev: Record<string, number>) => coupe(ev.s7);

// ------------------------------------------------------------------ Habitants
const W = (t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}): Etape => ({ t, p, mode, ...o });
const pos = (x: number, z: number): V3 => [x, 0, z];
/** Étapes de marche d'un point à un autre à vitesse constante, qui finit à `tFin`. */
function va(e: Etape[], de: V3, vers: V3, tDeb: number, tFin: number, ry?: number, mode: Mode = "debout") {
  e.push(W(tDeb, de, "marche"), W(tFin, vers, mode, ry !== undefined ? { ry } : {}));
}
const stabilise = (e: Etape[]) => e.forEach((x, i) => { if (i > 0 && x.t <= e[i - 1].t) x.t = e[i - 1].t + 0.01; });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const pl = planDe(ev);
  const H: Habitant[] = [];
  const ajoute = (h: Habitant) => {
    stabilise(h.etapes);
    H.push(h);
  };

  // ---- la ronde : douze habitants
  const ECH = [0.98, 1.02, 0.8, 1.0, 1.04, 0.96, 1.0, 0.94, 0.78, 1.0, 0.97, 1.03];
  const TEN: Tenue[] = [
    vil(0), vil(1, { bandeau: "#FF5A7A" }), vil(2, { casquette: "#4AC7E8" }), vil(3), vil(4, { tablier: "#FFFFFF" }), vil(5, { casquette: "#E0502C" }),
    vil(6, { lunettes: "#2A2A30" }), vil(7), vil(8), vil(9, { bandeau: "#7ADB6A" }), vil(10), vil(11, { casquette: "#4AC7E8" }),
  ];
  for (let i = 0; i < 12; i++) {
    const id = `v${i + 1}`;
    const e = ECH[i];
    const marcheur = i < NS;
    const et: Etape[] = [];
    if (marcheur) {
      const stat = (s: number) => STATIONS[((s % NS) + NS) % NS];
      const place = (s: number): V3 => posMain(stat(s).M, stat(s).ry, e);
      et.push(W(0, place(i - 1), "debout", { ry: stat(i - 1).ry }));
      pl.centres.forEach((c, n) => {
        const dep = c - MARCHE.d;
        const arr = c - MARCHE.f;
        const sPrec = i + n - 1;
        const sNew = i + n;
        const gele = c === pl.tFige;
        void gele;
        if (n === 0 || dep > et[et.length - 1].t) et.push(W(Math.max(0.02, dep), place(sPrec), "debout", { ry: stat(sPrec).ry }));
        et.push(W(arr, place(sNew), "debout", { ry: stat(sNew).ry }));
      });
    } else {
      const s = i - NS;
      const st = STATIONS[s];
      const ryB = st.ry + PI;
      et.push(W(0, posMain(st.M, ryB, e), "debout", { ry: ryB }));
    }
    ajoute({ id, tenue: TEN[i], etapes: et, graine: 20 + i, echelle: e });
  }

  // ---- Gilbert le boulanger : sort de la boulangerie, serre la main d'Odile, rejoint Hugo (scène 3), reste à côté de lui, l'emmène à l'écart (scène 6)
  {
    const eG = 1.06;
    const pG = posMain(M_GO, PI / 2, eG);
    const c2 = coupe(ev.s2);
    const e: Etape[] = [W(0, LOIN)];
    e.push(W(c2 - 0.004, LOIN), W(c2 - 0.002, PORTE_BOULANGERIE, "marche"));
    e.push(W(ev.tend + 0.7, pG, "debout", { ry: PI / 2 }));
        // scène 3 : il traverse la place et tend la main à Hugo
    const pGH = posMain(M_GH, PI / 2, eG);
    e.push(W(ev.gilbert3 - 0.3 - duree(pG, pGH, 3.2), pG, "marche"), W(ev.gilbert3 - 0.3, pGH, "debout", { ry: PI / 2 }));
    // scène 6 : il arrive près de Hugo, puis ils vont à l'écart
    const c6 = coupe(ev.s6);
    e.push(W(c6 - 0.004, pGH, "debout", { ry: PI / 2 }), W(c6 - 0.002, pos(7.0, 0.4), "marche"));
    e.push(W(ev.gilbert6 + 0.45, pos(8.65, 0.9), "debout", { ry: 0.7 }));
    e.push(W(ev.partM + 0.1, pos(8.65, 0.9), "debout", { ry: 0.7 }), W(ev.partM + 1.4, A_GILBERT, "debout", { ry: PI / 2 }));
    e.push(W(ev.s7 + 9, A_GILBERT, "debout", { ry: PI / 2 }));
    ajoute({ id: "gilbert", tenue: T_GILBERT, etapes: e, graine: 3, echelle: eG });
  }
  // ---- Odile : arrive pour Gilbert (scène 2), reste près de la place, rejoint Hugo au milieu (scène 4)
  {
    const eO = 0.98;
    const pO = posMain(M_GO, -PI / 2, eO);
    const c2 = coupe(ev.s2);
    const e: Etape[] = [W(0, LOIN), W(c2 - 0.004, LOIN), W(c2 - 0.002, pos(-9.5, 3.0), "marche", { ry: -PI / 2 })];
    e.push(W(ev.tend + 1.1, pO, "debout", { ry: -PI / 2 }));
    e.push(W(ev.moi + 6.0, pO, "debout", { ry: -PI / 2 }));
    const aMilieu = pos(HUGO_MILIEU[0] - 1.45, HUGO_MILIEU[2] + 0.35);
    const tArr = ev.odile4 + 0.5;
    e.push(W(tArr - duree(pO, aMilieu, 3.0), pO, "marche"), W(tArr, aMilieu, "debout", { ry: PI / 2 }));
    e.push(W(ev.s9 + 99, aMilieu, "debout", { ry: PI / 2 }));
    ajoute({ id: "odile", tenue: T_ODILE, etapes: e, graine: 4, echelle: eO });
  }
  // ---- Le facteur : arrive à vélo (scène 2), serre la main du maire, repart
  {
    const eF = 1.0;
    const maireP = posMain(M_MW, PI / 2, 1.04);
    const factP = posMain(M_MW, -PI / 2, eF);
    const c2 = coupe(ev.s2);
    const arrive = ev.salue + 0.1;
    const e: Etape[] = [W(0, LOIN), W(c2 - 0.004, LOIN), W(c2 - 0.002, pos(30, 1.0), "marche", { ry: -PI / 2 })];
    e.push(W(arrive - 3.6, pos(17.5, 1.0), "marche"), W(arrive, factP, "debout", { ry: -PI / 2 }));
    e.push(W(ev.maire + 0.9, factP, "debout", { ry: -PI / 2 }));
    e.push(W(ev.maire + 4.5, pos(24, -3.0), "marche"));
    ajoute({ id: "facteur", tenue: T_FACTEUR, etapes: e, graine: 5, echelle: eF });
    void maireP;
  }
  // ---- Le maire (à l'écharpe tricolore) et sa femme
  {
    const eM = 1.04;
    const pM = posMain(M_MW, PI / 2, eM);
    const eW = 0.96;
    const pW = posMain(M_MW, -PI / 2, eW);
    const c2 = coupe(ev.s2);
    ajoute({ id: "maire", tenue: T_MAIRE, graine: 6, echelle: eM, etapes: [W(0, LOIN), W(c2 - 0.004, LOIN), W(c2 - 0.002, pM, "debout", { ry: PI / 2 })] });
    const arrFemme = ev.salue2 + 0.1;
    ajoute({ id: "femme", tenue: T_FEMME, graine: 7, echelle: eW, etapes: [W(0, LOIN), W(arrFemme - 4.6, LOIN), W(arrFemme - 4.58, pos(15.0, 6.5), "marche", { ry: -PI / 2 }), W(arrFemme, pW, "debout", { ry: -PI / 2 })] });
  }

  // ---- Hugo
  {
    const e: Etape[] = [W(0, LOIN)];
    // scène 3 : il entre par la rue du sud avec sa valise, puis s'arrête à côté de la place
    const c3 = coupe(ev.s3);
    const dep = pos(0.0, 17.0);
    const dep2 = pos(-0.6, 8.0);
    e.push(W(c3 - 0.004, LOIN), W(c3 - 0.002, dep, "marche"));
    e.push(W(ev.ridicule - 0.5, dep2, "marche"), W(ev.ridicule + 0.7, HUGO_G, "debout", { ry: -PI / 2 }));
    // scène 4 : il va au milieu de la place, crie
    e.push(W(ev.alors + 0.8, HUGO_G, "debout", { ry: -PI / 2 }));
    e.push(W(ev.milieu + 1.0, HUGO_MILIEU, "debout", { ry: 0 }));
    e.push(W(ev.s5 - 0.3, HUGO_MILIEU, "debout", { ry: PI / 2 }));
    // scène 5 : il traverse la place figée jusqu'au banc
    e.push(W(coupe(ev.s5) + 0.4, HUGO_MILIEU, "debout", { ry: PI / 2 }), W(ev.regarde + 0.5, BF, "debout", { ry: PI / 2 }));
    // scène 6 : Gilbert le prend à part
    e.push(W(ev.partM + 0.1, BF, "debout", { ry: PI / 2 }), W(ev.partM + 1.3, A_HUGO, "debout", { ry: -PI / 2 }));
    // scène 7 : il s'assoit près d'elle (à sa droite), tend la main
    e.push(W(ev.je7 - 0.05, A_HUGO, "debout", { ry: -PI / 2 }), W(ev.pres - 0.1, SIEGE_H, "debout", { ry: -PI / 2 }));
    e.push(W(ev.s8 + 2.55, SIEGE_H, "debout", { ry: -PI / 2 }));
    // scène 8 : un pas de côté (le matin suivant), il revient se présenter
    const loin = pos(9.0, 5.3);
    e.push(W(ev.s8 + 3.4, loin, "marche"), W(ev.s8 + 3.55, loin, "debout", { ry: PI }));
    e.push(W(ev.je8 - 0.15, loin, "debout", { ry: PI }), W(ev.presente8 - 0.1, pos(9.7, 2.9), "debout", { ry: PI / 2 }));
    e.push(W(ev.et8 + 0.2, pos(9.7, 2.9), "debout", { ry: PI / 2 }), W(ev.et8 + 0.55, SIEGE_H, "debout", { ry: -PI / 2 }));
    e.push(W(ev.s9 + 99, SIEGE_H, "debout", { ry: -PI / 2 }));
    ajoute({ id: "hugo", tenue: T_HUGO, etapes: e, graine: 1, echelle: E_HUGO });
  }
  // ---- Maman : sur le banc (elle apparaît à « Pas devant elle »)
  {
    const t = coupe(ev.pas2);
    ajoute({ id: "maman", tenue: T_MAMAN, graine: 2, etapes: [W(0, LOIN), W(t - 0.004, LOIN), W(t - 0.002, SIEGE_M, "debout", { ry: -PI / 2 }), W(ev.s9 + 99, SIEGE_M, "debout", { ry: -PI / 2 })] });
  }

  // ---- Souvenirs : le vélo (scène 3)
  {
    const ts = coupe(ev.il);
    const te = ev.s4 - 0.1;
    const h = alea(7) * 0 + 1;
    void h;
    const zA = RUE_VELO.z0;
    const zB = RUE_VELO.z1;
    const kid: Etape[] = [W(0, LOIN), W(ts - 0.004, LOIN), W(ts - 0.002, pos(RUE_VELO.x, zA), "marche", { ry: PI }), W(te, pos(RUE_VELO.x, zB), "marche", { ry: PI })];
    ajoute({ id: "k_hugo", tenue: T_KID, graine: 11, echelle: E_ENFANT, etapes: kid });
    const gil: Etape[] = [W(0, LOIN), W(ts - 0.004, LOIN), W(ts - 0.002, pos(RUE_VELO.x, zA + 1.3), "marche", { ry: PI }), W(ev.velo - 0.1, pos(RUE_VELO.x, zB + 3.3), "marche", { ry: PI }), W(te, pos(RUE_VELO.x, zB + 3.3), "debout", { ry: PI })];
    ajoute({ id: "k_gilbert", tenue: T_GILBERT_JEUNE, graine: 12, echelle: 1.04, etapes: gil });
  }
  // ---- Souvenir : maman entourée par les habitants qui se présentent un à un (scène 6)
  {
    const t0 = coupe(ev.pleurait);
    const tF = FIN_SOUVENIR_MAMAN(ev);
    ajoute({ id: "f_maman", tenue: T_MAMAN, graine: 13, etapes: [W(0, LOIN), W(t0 - 0.004, LOIN), W(t0 - 0.002, F_MAMAN, "debout", { ry: 0 }), W(tF, F_MAMAN, "debout", { ry: 0 })] });
    // quatre visiteurs, tour à tour (chacun se tient à gauche de maman, face à elle, sur un arc devant elle)
    const N = 4;
    const TEN2: Tenue[] = [T_GILBERT, T_ODILE, vil(14, { casquette: "#E0502C" }), T_FEMME];
    const dep = [pos(-6.6, 5.0), pos(4.6, 5.0), pos(-5.2, 10.4), pos(3.6, 10.6)];
    for (let k = 0; k < N; k++) {
      const arc = -0.55 + k * 0.37;
      const stand = pos(F_MAMAN[0] + Math.sin(arc * PI * 0.5) * 3.0, F_MAMAN[2] + Math.cos(arc * PI * 0.5) * 2.6 - 0.0);
      const tArr = t0 + 1.0 + k * 0.45;
      ajoute({ id: `f_${k}`, tenue: TEN2[k], graine: 14 + k, echelle: 1.0, etapes: [W(0, LOIN), W(t0 - 0.004, LOIN), W(t0 - 0.002, dep[k], "marche"), W(tArr, stand, "debout", { ry: Math.atan2(F_MAMAN[0] - stand[0], F_MAMAN[2] - stand[2]) }), W(tF, stand, "debout", { ry: Math.atan2(F_MAMAN[0] - stand[0], F_MAMAN[2] - stand[2]) })] });
    }
  }
  return H;
}
