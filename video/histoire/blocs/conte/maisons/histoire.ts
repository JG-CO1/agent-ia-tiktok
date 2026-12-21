/**
 * « Règle n°16 » (maisons) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : lu par les plans, le dessin et les sons.
 * Tout est calé sur les MOTS de la voix (repères [scène, mot] de `npx tsx scripts/mots.ts regle-maisons`) : `t(d, s, k)` = début réel du
 * mot k de la scène s (minutage + 0,13 s, cf. `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan qui démarre sur ce mot.
 * Aucun temps absolu : seules les durées internes d'une action (un pas de maison, un coup de marteau) sont en secondes.
 *
 * LA RÈGLE VISIBLE : la nuit, les maisons sortent quatre grosses PATTES de leurs fondations et font des pas lourds (poussière, vitres qui
 * tremblent) ; au matin, des TRACES de pas géantes restent dans le givre de la rue.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { VOIS0, VOIS1, BOUL0, BOUL1, CABANE0, CABANE1, FOYER, H_JAMBE, INT, JOSEPH, LIGNE_X, MAIRE0, MAIRE1, MARE, NARR0, NARR1, NARR2, NARR3, NARR4, PORTAIL, SPEC_BOUL, SPEC_MAIRE, SPEC_NARR, TABLE, TOMBE, hanches, nrm, type Maison, type V3 } from "./monde";
import { H, PI, alea, bras, court, debout, k01, lisse, marche, mel, mixM, nage, pt, squelette, tete, velo, vers, type Pose } from "./poses";

export type DonneesM = DonneesConte & { mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>> };
export const N = (c: { data: unknown }) => c.data as DonneesM;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesM {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesM["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesM, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesM, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesM, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
/** Bouche qui parle (0 fermée, 1 entrouverte, 2 ouverte) entre a et b. */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesM) {
  return {
    // 1 la règle (nuit) : la boulangerie se lève et marche ; la maison du maire au fond de la place
    s1: 0,
    chaqueP: cut(d, 0, 6),
    versP: cut(d, 0, 13),
    // 2 le matin
    s2: cut(d, 1, 0),
    boulP: cut(d, 1, 11),
    sourire: t(d, 1, 15),
    maireP: cut(d, 1, 18),
    patiss: t(d, 1, 22),
    // 3 monsieur Joseph
    s3: cut(d, 2, 0),
    portail: t(d, 2, 6) - 0.1,
    cimP: cut(d, 2, 10),
    fleur: t(d, 2, 13),
    // 4 personne ; mardi
    s4: cut(d, 3, 0),
    notreP: cut(d, 3, 7),
    mardiP: cut(d, 3, 12),
    leveP: cut(d, 3, 16),
    leve: t(d, 3, 17) - 0.1,
    traverseP: cut(d, 3, 22),
    // 5 la ligne blanche
    s5: cut(d, 4, 0),
    ligneP: cut(d, 4, 6),
    siP: cut(d, 4, 15),
    siF: f(d, 4, 24),
    elleP: cut(d, 4, 21),
    villeP: cut(d, 4, 25),
    oublieF: f(d, 4, 29),
    papaP: cut(d, 4, 30),
    avanceP: cut(d, 4, 35),
    // 6 la cabane
    s6: cut(d, 5, 0),
    franchi: t(d, 5, 4) + 0.05,
    arretP: cut(d, 5, 6),
    eclairee: f(d, 5, 12),
    tuP: cut(d, 5, 13),
    tu: t(d, 5, 13),
    bonhommeF: f(d, 5, 16),
    oncleP: cut(d, 5, 17),
    partiP: cut(d, 5, 20),
    dispute: t(d, 5, 28),
    chezP: cut(d, 5, 31),
    nom: t(d, 5, 39),
    tableP: cut(d, 5, 42),
    cartes: t(d, 5, 46),
    envoyP: cut(d, 5, 48),
    // 7 il savait
    s7: cut(d, 6, 0),
    nagerP: cut(d, 6, 7),
    peur: t(d, 6, 9),
    rangeP: cut(d, 6, 14),
    maisonP: cut(d, 6, 21),
    lendemainP: cut(d, 6, 28),
    venuP: cut(d, 6, 32),
    cabaneP: cut(d, 6, 39),
    pasCab: t(d, 6, 47),
    abonneP: cut(d, 6, 50),
    r17P: cut(d, 6, 55),
    etToiP: cut(d, 6, 58),
    marcheraitP: cut(d, 6, 64),
    finP: cut(d, 6, 67),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesM, Ev>();
export const E = (d: DonneesM): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Périodes et lieux
export type Periode = "nuit" | "matin" | "crepuscule" | "souvenir" | "doux";
export function periode(d: DonneesM, T: number): Periode {
  const e = E(d);
  const x = T + 0.02;
  if (x < e.s2) return "nuit";
  if (x < e.s4) return "matin";
  if (x < e.mardiP) return "crepuscule";
  if (x < e.ligneP) return "nuit";
  if (x < e.papaP) return "matin";
  if (x < e.avanceP) return "crepuscule";
  if (x < e.partiP) return "nuit";
  if (x < e.tableP) return "souvenir";
  if (x < e.s7) return "nuit";
  if (x < e.rangeP) return "souvenir";
  if (x < e.lendemainP) return "nuit";
  if (x < e.cabaneP) return "doux";
  if (x < e.abonneP) return "nuit";
  return "doux";
}
/** Dedans (l'intérieur de la cabane) ou dehors. */
export type Lieu = "dehors" | "dedans";
export function lieu(d: DonneesM, T: number): Lieu {
  const e = E(d);
  const x = T + 0.02;
  if ((x >= e.tableP && x < e.s7) || (x >= e.rangeP && x < e.maisonP)) return "dedans";
  return "dehors";
}
/** Souvenir (flash-back) ? */
export const souvenir = (d: DonneesM, T: number) => periode(d, T) === "souvenir";

// ------------------------------------------------------------------ Les maisons qui marchent
/** Une marche : de a à b (centre de la base, lacet), en n pas, entre t0 et t1. */
export type Marche = { t0: number; t1: number; a: V3; b: V3; ryA: number; ryB: number; n: number };
/** Un segment de l'histoire d'une maison : départ (posée ou déjà levée), montée des pattes, marches, descente. */
export type Seg = { de: number; a: number; levee: boolean; monte?: [number, number]; marches: Marche[]; descend?: [number, number]; p0: V3; ry0: number };
export type EtatMaison = { p: V3; ry: number; lift: number; pieds: V3[]; hanchesM: V3[]; bob: number; roulis: number; vibre: number; pas: number[] };

const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const melAng = (x: number, y: number, k: number) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * k;
/** Point du repère d'une maison (centre de la base, lacet ry) → monde (au sol). */
export const surMaison = (p: V3, ry: number, l: V3): V3 => [p[0] + l[0] * Math.cos(ry) + l[2] * Math.sin(ry), p[1] + l[1], p[2] - l[0] * Math.sin(ry) + l[2] * Math.cos(ry)];
/** Porte d'une maison (monde, au sol, sur la façade) : repère local x = w/2 - 1.5. */
export const porteMaison = (spec: Maison, p: V3, ry: number): V3 => surMaison(p, ry, [xPorte(spec), 0, spec.p / 2]);
export const xPorte = (spec: Maison) => (spec.boutique ? -(spec.w / 2 - 1.2) : spec.w / 2 - 1.5);
/** Hanches au sol (monde) d'une maison posée en p, ry. */
const hanchesSol = (spec: Maison, p: V3, ry: number): V3[] => hanches(spec.w, spec.p).map(([x, z]) => surMaison(p, ry, [x, 0, z]));

/** Instants des pas (poser du pied) d'une marche. */
export const instantsPas = (m: Marche): number[] => Array.from({ length: m.n }, (_, k) => m.t0 + ((k + 0.9) * (m.t1 - m.t0)) / m.n);

function etatSeg(spec: Maison, s: Seg, T: number): EtatMaison {
  // pattes : montée, levée, descente
  let lift = s.levee ? 1 : 0;
  if (s.monte) lift = Math.max(0, Math.min(1, (T - s.monte[0]) / (s.monte[1] - s.monte[0])));
  if (s.descend && T > s.descend[0]) lift = Math.min(lift, 1 - Math.max(0, Math.min(1, (T - s.descend[0]) / (s.descend[1] - s.descend[0]))));
  lift = lisse(lift);
  // position : avant / pendant / entre / après les marches
  let p = s.p0;
  let ry = s.ry0;
  let bob = 0;
  let roulis = 0;
  let pieds = hanchesSol(spec, p, ry);
  let vibre = 0;
  const pas: number[] = [];
  for (const m of s.marches) {
    for (const tp of instantsPas(m)) {
      pas.push(tp);
      if (T >= tp && T < tp + 0.5) vibre = Math.max(vibre, 1 - (T - tp) / 0.5);
    }
    if (T < m.t0) break;
    const n = m.n;
    const D = (m.t1 - m.t0) / n;
    const kc = Math.min(n, Math.max(0, (T - m.t0) / D));
    const k = Math.min(n - 1, Math.floor(kc));
    const u = Math.min(1, kc - k);
    const sP = (i: number) => mv(m.a, m.b, i / n);
    const ryP = (i: number) => melAng(m.ryA, m.ryB, i / n);
    // pieds plantés : chaque paire (0-3 / 1-2) avance une fois sur deux
    const plant: V3[] = hanchesSol(spec, m.a, m.ryA);
    for (let i = 0; i < k; i++) {
      const cible = hanchesSol(spec, sP(i + 1), ryP(i + 1));
      const av = i < n - 1 ? 0.5 / n : 0;
      const dv: V3 = [(m.b[0] - m.a[0]) * av, 0, (m.b[2] - m.a[2]) * av];
      for (const j of i % 2 === 0 ? [0, 3] : [1, 2]) plant[j] = [cible[j][0] + dv[0], 0, cible[j][2] + dv[2]];
      if (i === n - 1) for (const j of i % 2 === 0 ? [1, 2] : [0, 3]) plant[j] = cible[j];
    }
    if (T >= m.t1) {
      // fin de la marche : tous les pieds sous les hanches
      p = m.b;
      ry = m.ryB;
      pieds = hanchesSol(spec, p, ry);
      continue;
    }
    const ue = lisse(Math.min(1, u * 1.1));
    p = mv(sP(k), sP(k + 1), ue);
    ry = melAng(ryP(k), ryP(k + 1), ue);
    bob = 0.35 * Math.sin(PI * u);
    roulis = (k % 2 === 0 ? 1 : -1) * 0.035 * Math.sin(PI * u);
    const cible = hanchesSol(spec, sP(k + 1), ryP(k + 1));
    const av = k < n - 1 ? 0.5 / n : 0;
    const dv: V3 = [(m.b[0] - m.a[0]) * av, 0, (m.b[2] - m.a[2]) * av];
    const vole = k % 2 === 0 ? [0, 3] : [1, 2];
    pieds = plant.map((q, j) => {
      if (!vole.includes(j)) return q;
      const fin: V3 = [cible[j][0] + dv[0], 0, cible[j][2] + dv[2]];
      const ul = lisse(Math.min(1, u / 0.9));
      const h = 1.4 * Math.sin(PI * Math.min(1, u / 0.9));
      return [mel(q[0], fin[0], ul), h, mel(q[2], fin[2], ul)];
    });
    if (k === n - 1 && u > 0.9) {
      // dernier pas : la paire restante rejoint ses hanches
      const fin2 = hanchesSol(spec, m.b, m.ryB);
      const reste = k % 2 === 0 ? [1, 2] : [0, 3];
      for (const j of reste) pieds[j] = mv(plant[j], fin2[j], lisse((u - 0.9) / 0.1));
    }
  }
  const base = H_JAMBE * lift + bob * lift;
  const hanchesM = hanches(spec.w, spec.p).map(([x, z]) => surMaison(p, ry, [x, base, z]));
  // pattes qui sortent des fondations : tant que la maison n'est pas levée, les pieds restent sous les hanches
  if (lift < 0.999 && !s.marches.some((m) => T >= m.t0 && T < m.t1)) pieds = hanchesSol(spec, p, ry);
  return { p, ry, lift, pieds, hanchesM, bob: bob * lift, roulis, vibre: Math.max(vibre, s.monte && T > s.monte[0] && T < s.monte[1] + 0.3 ? 0.6 : 0), pas };
}
const pose0 = (spec: Maison, p: V3, ry: number): EtatMaison => ({ p, ry, lift: 0, pieds: hanchesSol(spec, p, ry), hanchesM: hanches(spec.w, spec.p).map(([x, z]) => surMaison(p, ry, [x, 0, z])), bob: 0, roulis: 0, vibre: 0, pas: [] });

/** Segments de la maison du narrateur. */
export function segsNarr(d: DonneesM): Seg[] {
  const e = E(d);
  const W2a: V3 = [31.0, 0, 0.0];
  const m3a: V3 = [LIGNE_X - 3.2, 0, 0.0];
  return [
    // mardi : elle se lève sur ses fondations et traverse la rue (façade au nord, elle marche droit devant)
    { de: e.mardiP, a: e.s5, levee: false, monte: [e.leve, e.leve + 0.75], marches: [{ t0: e.leve + 0.85, t1: e.s5 - 0.12, a: NARR0, b: NARR1, ryA: PI, ryB: PI, n: 3 }], p0: NARR0, ry0: PI },
    // chaque nuit un peu plus loin : vers l'est, sur la route
    { de: e.s5, a: e.ligneP, levee: true, marches: [{ t0: e.s5 + 0.05, t1: e.ligneP - 0.45, a: W2a, b: NARR2, ryA: PI / 2, ryB: PI / 2, n: 4 }], descend: [e.ligneP - 0.4, e.ligneP - 0.02], p0: W2a, ry0: PI / 2 },
    // la nuit d'après, malgré les planches
    { de: e.avanceP, a: e.s6, levee: false, monte: [e.avanceP - 0.05, e.avanceP + 0.35], marches: [{ t0: e.avanceP + 0.4, t1: e.s6 - 0.05, a: NARR2, b: NARR3, ryA: PI / 2, ryB: PI / 2, n: 3 }], p0: NARR2, ry0: PI / 2 },
    // jeudi : elle franchit la ligne et s'arrête devant la cabane
    {
      de: e.s6,
      a: 1e9,
      levee: true,
      marches: [
        { t0: e.s6 + 0.05, t1: e.franchi + 0.12, a: NARR3, b: m3a, ryA: PI / 2, ryB: PI / 2, n: 3 },
        { t0: e.franchi + 0.12, t1: e.arretP - 0.1, a: m3a, b: [m3a[0] + 3.0, 0, 0.3], ryA: PI / 2, ryB: PI / 2, n: 1 },
        // ellipse (coupe) : la lande traversée, les deux derniers pas devant la cabane
        { t0: e.arretP, t1: e.eclairee - 0.45, a: [NARR4[0] - 6.0, 0, NARR4[2] - 0.5], b: NARR4, ryA: PI / 2, ryB: PI / 2, n: 2 },
      ],
      descend: [e.eclairee - 0.4, e.eclairee + 0.15],
      p0: NARR3,
      ry0: PI / 2,
    },
  ];
}
/** État de la maison du narrateur. */
export function etatNarr(d: DonneesM, T: number): EtatMaison & { planches: number; porte: number } {
  const e = E(d);
  const planches = T >= e.papaP && T < e.eclairee ? (T < e.papaP + 0.25 ? 0 : Math.min(3, 1 + Math.floor((T - e.papaP - 0.25) / 0.5))) : 0;
  const porte = T >= e.eclairee && T < e.partiP ? 0.9 : T >= e.cabaneP ? 0.9 : 0;
  if (souvenir(d, T)) return { ...pose0(SPEC_NARR, NARR0, PI), planches: 0, porte: 0.9 };
  for (const s of segsNarr(d)) if (T >= s.de - 0.001 && T < s.a) return { ...etatSeg(SPEC_NARR, s, T), planches, porte };
  if (T < e.mardiP) return { ...pose0(SPEC_NARR, NARR0, PI), planches, porte };
  if (T < e.avanceP) return { ...pose0(SPEC_NARR, NARR2, PI / 2), planches, porte };
  return { ...pose0(SPEC_NARR, NARR4, PI / 2), planches, porte };
}
/** Segments de la boulangerie (nuit de la scène 1) et de la maison du maire. */
export function segBoul(d: DonneesM): Seg {
  const e = E(d);
  return { de: -1, a: e.s2, levee: false, monte: [-0.65, 0.12], marches: [{ t0: 0.15, t1: e.versP - 0.6, a: BOUL0, b: BOUL1, ryA: PI, ryB: PI, n: 4 }], descend: [e.versP - 0.55, e.versP + 0.1], p0: BOUL0, ry0: PI };
}
export function segMaire(d: DonneesM): Seg {
  const e = E(d);
  const b: V3 = [-12.0, 0, -9.8];
  return { de: -1, a: e.s2, levee: false, monte: [e.versP - 0.8, e.versP - 0.1], marches: [{ t0: e.versP, t1: e.s2 + 0.6, a: MAIRE0, b, ryA: PI / 2, ryB: PI * 0.85, n: 3 }], p0: MAIRE0, ry0: PI / 2 };
}
export function etatBoul(d: DonneesM, T: number): EtatMaison {
  const s = segBoul(d);
  if (T < s.a && !souvenir(d, T)) return etatSeg(SPEC_BOUL, s, T);
  return pose0(SPEC_BOUL, souvenir(d, T) ? BOUL0 : BOUL1, PI);
}
export function etatMaire(d: DonneesM, T: number): EtatMaison {
  const s = segMaire(d);
  if (T < s.a && !souvenir(d, T)) return etatSeg(SPEC_MAIRE, s, T);
  return pose0(SPEC_MAIRE, souvenir(d, T) ? MAIRE0 : MAIRE1, souvenir(d, T) ? PI / 2 : PI);
}
/** La cabane de l'oncle : spec (petite, en planches). */
export const SPEC_CAB: Maison = { id: "cabane", cx: 0, cz: 0, ry: -PI / 2, w: 5.6, p: 4.6, h: 3.4, mur: "#7A5236", toit: "#4A3A30", porte: "#5A3A24", volet: "#3A5A3A", chem: 1 };
export function segCab(d: DonneesM): Seg {
  const e = E(d);
  return { de: e.cabaneP, a: e.abonneP, levee: false, monte: [e.cabaneP + 0.25, e.cabaneP + 0.95], marches: [{ t0: e.pasCab - 0.85, t1: e.pasCab + 0.15, a: CABANE0, b: CABANE1, ryA: -PI / 2, ryB: -PI / 2, n: 2 }], descend: [e.pasCab + 0.3, e.pasCab + 0.9], p0: CABANE0, ry0: -PI / 2 };
}
export function etatCab(d: DonneesM, T: number): EtatMaison & { porte: number } {
  const e = E(d);
  const porte = (T >= e.eclairee + 0.05 && T < e.partiP ? k01(T, e.eclairee + 0.05, e.eclairee + 0.6) : 0) + (T >= e.venuP && T < e.cabaneP ? 1 : 0) + (T >= e.etToiP ? 1 : 0);
  const s = segCab(d);
  if (T >= s.de && T < s.a) return { ...etatSeg(SPEC_CAB, s, T), porte: 0 };
  return { ...pose0(SPEC_CAB, T >= e.abonneP ? CABANE1 : CABANE0, -PI / 2), porte: Math.min(1, porte) };
}

/** La VOISINE (maison lilas, au fond du terrain vague, en face de la fenêtre du narrateur) : la nuit de mardi, elle fait deux pas vers
 * la rue, juste avant que la maison du narrateur ne se lève. */
export const SPEC_VOIS: Maison = { id: "voisine", cx: 0, cz: 0, ry: 0, w: 5.2, p: 5.4, h: 10.4, mur: "#9C8AC8", toit: "#2E3A4A", porte: "#F2F0EA", volet: "#F4F2EC", chem: 0 };
export function segVois(d: DonneesM): Seg {
  const e = E(d);
  return { de: e.leve - 1.9, a: 1e9, levee: false, monte: [e.leve - 1.9, e.leve - 1.3], marches: [{ t0: e.leve - 1.2, t1: e.leve + 0.6, a: VOIS0, b: VOIS1, ryA: 0, ryB: 0, n: 2 }], descend: [e.leve + 0.8, e.leve + 1.4], p0: VOIS0, ry0: 0 };
}
/** État de la voisine (toujours dessinée : au fond du terrain vague, puis plus près de la rue). */
export function etatVois(d: DonneesM, T: number): EtatMaison {
  const s = segVois(d);
  if (souvenir(d, T) || T < s.de) return pose0(SPEC_VOIS, VOIS0, 0);
  return etatSeg(SPEC_VOIS, s, T);
}

/** Tous les pas de maisons (pour les sons) : instant, maison, position (pied). */
export function tousLesPas(d: DonneesM): Array<{ t: number; qui: string }> {
  const out: Array<{ t: number; qui: string }> = [];
  for (const s of segsNarr(d)) for (const m of s.marches) for (const tp of instantsPas(m)) out.push({ t: tp, qui: "narr" });
  for (const m of segBoul(d).marches) for (const tp of instantsPas(m)) out.push({ t: tp, qui: "boul" });
  for (const m of segMaire(d).marches) for (const tp of instantsPas(m)) out.push({ t: tp, qui: "maire" });
  for (const m of segCab(d).marches) for (const tp of instantsPas(m)) out.push({ t: tp, qui: "cabane" });
  for (const m of segVois(d).marches) for (const tp of instantsPas(m)) out.push({ t: tp, qui: "voisine" });
  return out.sort((a, b) => a.t - b.t);
}
/** Montées des pattes (sons « la maison se lève ») et descentes. */
export function levees(d: DonneesM): Array<{ t: number; qui: string; monte: boolean }> {
  const out: Array<{ t: number; qui: string; monte: boolean }> = [];
  const add = (s: Seg, qui: string) => {
    if (s.monte) out.push({ t: s.monte[0], qui, monte: true });
    if (s.descend) out.push({ t: s.descend[0], qui, monte: false });
  };
  segsNarr(d).forEach((s) => add(s, "narr"));
  add(segBoul(d), "boul");
  add(segMaire(d), "maire");
  add(segCab(d), "cabane");
  add(segVois(d), "voisine");
  return out.sort((a, b) => a.t - b.t);
}

// ------------------------------------------------------------------ Traces de pas dans le givre
export type Trace = { x: number; z: number; ry: number };
function tracesMarche(spec: Maison, m: Marche): Trace[] {
  const out: Trace[] = [];
  for (let i = 0; i < m.n; i++) {
    const k = (i + 1) / m.n;
    const p = mv(m.a, m.b, k);
    const ry = melAng(m.ryA, m.ryB, k);
    const av = i < m.n - 1 ? 0.5 / m.n : 0;
    const hs = hanchesSol(spec, p, ry);
    for (const j of i % 2 === 0 ? [0, 3] : [1, 2]) out.push({ x: hs[j][0] + (m.b[0] - m.a[0]) * av, z: hs[j][2] + (m.b[2] - m.a[2]) * av, ry });
  }
  return out;
}
/** Chemins de la nuit passée (vus au matin de la scène 2) : boulangerie, maire, monsieur Joseph. */
function cheminsNuit(): Array<[Maison, Marche]> {
  const mm = (a: V3, b: V3, ryA: number, ryB: number, n: number): Marche => ({ t0: 0, t1: 1, a, b, ryA, ryB, n });
  const SJ: Maison = { ...SPEC_MAIRE, w: 4.6, p: 4.8 };
  return [
    [SPEC_BOUL, mm(BOUL0, BOUL1, PI, PI, 4)],
    [SPEC_MAIRE, mm(MAIRE0, [-12.0, 0, -9.8], PI / 2, PI * 0.85, 3)],
    [SPEC_MAIRE, mm([-12.0, 0, -9.8], [-5.0, 0, -1.5], PI * 0.85, PI, 3)],
    [SPEC_MAIRE, mm([-5.0, 0, -1.5], MAIRE1, PI, PI, 2)],
    [SJ, mm([-34, 0, 0.5], [-46, 0, -2.0], -PI / 2, -PI / 2, 4)],
    [SJ, mm([-46, 0, -2.0], JOSEPH, -PI / 2, -PI / 2, 4)],
  ];
}
const memoTr = new WeakMap<DonneesM, Array<{ tr: Trace; t: number }>>();
/** Traces visibles à l'instant T (celles des pas déjà faits ; jamais dans les souvenirs). */
export function traces(d: DonneesM, T: number): Trace[] {
  if (souvenir(d, T) || lieu(d, T) === "dedans") return [];
  let L = memoTr.get(d);
  if (!L) {
    const e = E(d);
    L = [];
    for (const [sp, m] of cheminsNuit()) for (const tr of tracesMarche(sp, m)) L.push({ tr, t: e.s2 - 0.3 });
    for (const s of segsNarr(d)) for (const m of s.marches) {
      const tps = instantsPas(m);
      tracesMarche(SPEC_NARR, m).forEach((tr, i) => L!.push({ tr, t: tps[Math.floor(i / 2)] }));
    }
    for (const m of segCab(d).marches) {
      const tps = instantsPas(m);
      tracesMarche(SPEC_CAB, m).forEach((tr, i) => L!.push({ tr, t: tps[Math.floor(i / 2)] }));
    }
    for (const m of segVois(d).marches) {
      const tps = instantsPas(m);
      tracesMarche(SPEC_VOIS, m).forEach((tr, i) => L!.push({ tr, t: tps[Math.floor(i / 2)] }));
    }
    memoTr.set(d, L);
  }
  return L.filter((x) => T >= x.t).map((x) => x.tr);
}

// ------------------------------------------------------------------ Poussière (pattes qui se posent, maisons qui se lèvent)
export type Grain = { p: V3; s: number };
export function poussiere(d: DonneesM, T: number): Grain[] {
  const out: Grain[] = [];
  const add = (c: V3, t0: number, g: number, n = 9, r0 = 0.9) => {
    const v = T - t0;
    if (v < 0 || v > 1.3) return;
    for (let i = 0; i < n; i++) {
      const a = alea(g * 7.1 + i * 3.3) * PI * 2;
      const r = r0 + (0.8 + 1.6 * alea(g + i * 1.9)) * (1 - Math.exp(-v * 3));
      const h = Math.max(0.05, (0.9 + 0.8 * alea(i * 5.3 + g)) * v * 1.6 - 1.1 * v * v);
      const s = (0.28 + 0.3 * alea(i * 2.1 + g)) * (1 - v / 1.3);
      out.push({ p: [c[0] + Math.cos(a) * r, h, c[2] + Math.sin(a) * r], s });
    }
  };
  const maisons: Array<[EtatMaison, number]> = [[etatNarr(d, T), 1], [etatBoul(d, T), 2], [etatMaire(d, T), 3], [etatCab(d, T), 4], [etatVois(d, T), 5]];
  for (const [em, g] of maisons) {
    // les pieds qui viennent de se poser
    for (const tp of em.pas) {
      if (T < tp || T > tp + 1.3) continue;
      const etat = g === 1 ? etatNarr(d, tp + 0.02) : g === 2 ? etatBoul(d, tp + 0.02) : g === 3 ? etatMaire(d, tp + 0.02) : g === 5 ? etatVois(d, tp + 0.02) : etatCab(d, tp + 0.02);
      etat.pieds.forEach((q, j) => {
        if (q[1] < 0.05) add(q, tp, g * 100 + j + Math.round(tp * 10), 6, 0.8);
      });
    }
  }
  // les maisons qui se lèvent : un anneau de poussière autour des fondations
  for (const l of levees(d)) {
    if (!l.monte) continue;
    const em = l.qui === "voisine" ? etatVois(d, l.t + 0.3) : l.qui === "narr" ? etatNarr(d, l.t + 0.3) : l.qui === "boul" ? etatBoul(d, l.t + 0.3) : l.qui === "maire" ? etatMaire(d, l.t + 0.3) : etatCab(d, l.t + 0.3);
    for (const q of em.pieds) add(q, l.t + 0.1, 50 + Math.round(l.t), 8, 1.0);
  }
  return out;
}

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "narr" | "petit" | "papa" | "oncle" | "insp" | "joseph" | "boul" | "facteur" | "maire" | "patiss" | "hab" | "habF";
export type Tient = { marteau?: boolean; planche?: boolean; metre?: boolean; carnet?: boolean; appareil?: boolean; fleur?: boolean; carte?: boolean; photo?: boolean; canne?: boolean; sac?: boolean; velo?: number; tasse?: boolean };
export type Act = { id: string; role: Role; v: number; p: V3; ry: number; rx?: number; ech?: number; pose: Pose; face: Face; ouv: number; tient?: Tient; /** jeune (souvenir) : l'oncle et papa sans barbe grise ? (non : même apparence) */ jeune?: boolean };
export type Scene = { acts: Act[] };

type Sq = ReturnType<typeof squelette>;
const sqDe = (a: { p: V3; ry: number; pose: Pose; ech?: number; rx?: number }): Sq => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
export const mainD = (a: Act): V3 => pt(sqDe(a).coudeD, [0, -0.5, 0.04]);
export const mainG = (a: Act): V3 => pt(sqDe(a).coudeG, [0, -0.5, 0.04]);

// ------------------------------------------------------------------ Trajets
type Chemin = { p: V3; ry: number; vit: number; phase: number };
export function trajet(pts: Array<[number, number, number]>, T: number, pas = 2.2, y = 0): Chemin {
  const sol = (x: number, z: number): V3 => [x, y, z];
  if (T <= pts[0][2]) return { p: sol(pts[0][0], pts[0][1]), ry: Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), vit: 0, phase: 0 };
  let dist = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0, t0] = pts[i - 1];
    const [x1, z1, t1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-3, t1 - t0);
      const k = lisse(u) * 0.3 + u * 0.7;
      return { p: sol(mel(x0, x1, k), mel(z0, z1, k)), ry: l > 0.01 ? Math.atan2(x1 - x0, z1 - z0) : i > 1 ? Math.atan2(x0 - pts[i - 2][0], z0 - pts[i - 2][1]) : 0, vit: l > 0.01 ? l / Math.max(1e-3, t1 - t0) : 0, phase: (dist + l * k) * pas };
    }
    dist += l;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { p: sol(b[0], b[1]), ry: Math.atan2(b[0] - a[0], b[1] - a[1]), vit: 0, phase: dist * pas };
}
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : c.vit > 3.2 ? court(c.phase, 1.5) : marche(c.phase, Math.min(1.0, 0.55 + 0.35 * c.vit)));
function passant(a: [number, number], b: [number, number], T: number, per: number, g: number): Chemin {
  const u = ((T / per + g) % 1 + 1) % 1;
  const aller = u < 0.5;
  const k = aller ? u * 2 : (1 - u) * 2;
  const x = mel(a[0], b[0], k);
  const z = mel(a[1], b[1], k);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ry = aller ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.atan2(a[0] - b[0], a[1] - b[1]);
  return { p: [x, 0, z], ry, vit: (2 * l) / per, phase: u * 2 * l * 2.2 };
}

const narr = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "narr", role: "narr", v: 0, p, ry, ech: 0.8, pose, face, ouv: 0, ...o });
const petit = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "petit", role: "petit", v: 1, p, ry, ech: 0.58, pose, face, ouv: 0, ...o });
const papa = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "papa", role: "papa", v: 2, p, ry, ech: 1.1, pose, face, ouv: 0, ...o });
const oncle = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "oncle", role: "oncle", v: 3, p, ry, ech: 1.08, pose, face, ouv: 0, ...o });
const insp = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "insp", role: "insp", v: 4, p, ry, ech: 1.02, pose, face, ouv: 0, ...o });

// ------------------------------------------------------------------ Le narrateur à sa fenêtre (la mansarde, sous le pignon)
/** Position du narrateur debout dans sa mansarde, juste derrière la fenêtre du pignon (repère de la maison). */
export const FEN_NARR_L: V3 = [0, 0, SPEC_NARR.p / 2 - 0.75];
export function narrFenetre(em: EtatMaison, T: number, peur: number, o: { suit?: number; tourne?: number } = {}): Act {
  const base = H_JAMBE * em.lift + em.bob + SPEC_NARR.h;
  const p = surMaison(em.p, em.ry, [FEN_NARR_L[0], base, FEN_NARR_L[2]]);
  const tr = o.tourne ?? 0;
  if (tr > 0.01) {
    // il se retourne vers la chambre (sa maison gronde) : une main encore sur la vitre, l'autre sur la bouche, terrifié
    // il se retourne d'un bloc vers la chambre, dos à la vitre : les deux mains sur la bouche (coudes serrés), bouche grande ouverte
    // (les deux mains montent aux joues : abduction vers l'intérieur = + pour bg, − pour bd ; la bouche reste visible,
    //  et rien ne masque plus les pattes de la maison d'en face sur la droite de l'image)
    const pose = tete(bras(debout(T, 2), mixM(H.vitre(0.05), [-1.6, 0.3, -2.1], tr), mixM(H.vitre(-0.05), [-1.6, -0.3, -2.1], tr)), 0, -0.08 * tr);
    pose.torse = 0.05;
    return narr(p, em.ry + Math.PI * lisse(tr), pose, F("grand", "haut", "o", [0, 0.05], ["sueur"]), { ouv: 2 });
  }
  const pose = tete(bras(debout(T, 2), mixM([-0.2, 0.15, -0.2], H.vitre(0.05), peur), mixM([-0.2, -0.15, -0.2], H.vitre(-0.05), peur)), (o.suit ?? 0.1 * Math.sin(T * 0.7)) * (1 - peur), 0.12 * peur + 0.25 * (o.suit !== undefined ? 1 : 0) * (1 - peur));
  pose.torse = 0.1 * peur;
  return narr(p, em.ry, pose, peur > 0.5 ? F("grand", "haut", "o", [0, 0.3], ["sueur"]) : F("normal", "inquiet", "pince", [o.suit !== undefined ? -0.4 : 0, 0.3], ["cernes"]));
}

// ------------------------------------------------------------------ Les scènes
const ruban = (T: number, g: number): Pose => tete(debout(T, g), 0.3 * Math.sin(T * 0.6 + g), 0.05);
function matin2(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  // la boulangère (tablier) à sa porte, le facteur (sacoche) à la sienne ; ils se regardent, gênés et ravis
  // ils se retrouvent là où leurs deux maisons se touchent (x ≈ -16,6), sur le trottoir
  const boulPorte: V3 = [-14.9, 0, 5.7];
  const postePorte: V3 = [-17.5, 0, 5.5];
  const kR = k01(T, e.boulP + 0.4, e.boulP + 0.9);
  const rougit = T > e.sourire - 0.2;
  sc.acts.push({ id: "boul", role: "boul", v: 20, p: boulPorte, ry: mel(PI, vers(boulPorte, postePorte), kR), pose: tete(bras(debout(T, 1), rougit ? H.bouche() : [-0.3, 0.1, -0.4], [-0.3, -0.1, -0.4]), 0, rougit ? 0.15 : 0), face: rougit ? F("joie", "doux", "sourire", [-0.3, 0.1], ["rougeur", "cils"]) : F("normal", "haut", "o", [0, 0], ["cils"]), ouv: 0 });
  sc.acts.push({ id: "facteur", role: "facteur", v: 21, p: postePorte, ry: mel(PI, vers(postePorte, boulPorte), kR), pose: tete(bras(debout(T, 2), H.pousse(), rougit ? [-1.6, -0.45, -2.2] : [-0.2, -0.1, -0.2]), 0, rougit ? 0.12 : 0), face: rougit ? F("joie", "doux", "sourire", [0.3, 0.1], ["rougeur"]) : F("normal", "haut", "o"), ouv: 0, tient: { velo: 0, sac: true } });
  // la maison du maire plantée devant la pâtisserie : le maire sort, nez à nez avec les gâteaux ; la pâtissière derrière la vitrine
  const pm0 = porteMaison(SPEC_MAIRE, MAIRE1, PI);
  const pm: V3 = [pm0[0], 0, pm0[2] - 0.6];
  const kM = k01(T, e.maireP + 0.2, e.maireP + 0.9);
  const pMaire: V3 = [mel(pm[0], 0.2, kM), 0, mel(pm[2], -6.5, kM)];
  sc.acts.push({ id: "maire", role: "maire", v: 22, p: pMaire, ry: PI, pose: tete(bras(debout(T, 3), kM > 0.6 ? [-1.1, 0.25, -0.9] : [-0.2, 0.1, -0.2], kM > 0.6 ? [-1.1, -0.25, -0.9] : [-0.2, -0.1, -0.2]), 0, -0.05), face: T > e.patiss - 0.15 ? F("grand", "haut", "rire", [0, 0], ["moustache", "joues"]) : F("normal", "doux", "ferme", [0, 0], ["moustache"]), ouv: 0 });
  sc.acts.push({ id: "patiss", role: "patiss", v: 23, p: [-1.5, 0, -8.7], ry: 0.5, pose: tete(bras(debout(T, 4), H.bouche(), [-0.3, -0.1, -0.5]), 0, 0), face: F("grand", "haut", "o", [0, 0], ["cils"]), ouv: 0 });
  // habitants qui sortent, regardent leurs maisons et les traces de pas (manteaux, écharpes)
  const PASS: Array<[[number, number], [number, number], number, number, Role]> = [
    [[-30, 4.2], [-24, -4.2], 16, 0.1, "hab"],
    [[-8.0, 3.5], [-2.0, 3.8], 18, 0.55, "habF"],
    [[6, -4.2], [14, 4.0], 20, 0.3, "hab"],
    [[-40, -4.0], [-28, -4.5], 22, 0.8, "habF"],
  ];
  PASS.forEach(([a, b, per, g, role], i) => {
    const c = passant(a, b, T, per, g);
    sc.acts.push({ id: `pa${i}`, role, v: 30 + i, p: c.p, ry: c.ry, pose: tete(allure(c, T, i), 0.5 * Math.sin(T * 0.9 + i), 0.15), face: F("normal", "haut", "o", [0, 0.3]), ouv: 0 });
  });
  // deux voisins devant le trou laissé par la boulangerie : l'un montre les traces du doigt
  const v1: V3 = [-5.0, 0, 6.6];
  const v2: V3 = [-3.2, 0, 6.9];
  sc.acts.push({ id: "v1", role: "hab", v: 40, p: v1, ry: 0.3, pose: tete(bras(debout(T, 5), H.pointe(0.4 + 0.1 * Math.sin(T * 2))), 0, 0.3), face: F("grand", "haut", "o", [0, 0.4]), ouv: 0 });
  sc.acts.push({ id: "v2", role: "habF", v: 41, p: v2, ry: -0.35, pose: tete(bras(debout(T, 6), H.bouche()), 0.2, 0.25), face: F("grand", "inquiet", "o", [0, 0.4]), ouv: 0 });
}
/** Monsieur Joseph : sort de sa maison, ouvre le portail, va à la tombe de sa femme, pose une fleur. */
export function etatPortail(d: DonneesM, T: number): number {
  const e = E(d);
  if (T < e.s3 - 0.02 || T >= e.s4) return 0;
  return k01(T, e.portail, e.portail + 0.8);
}
function joseph(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  const sortie: V3 = [JOSEPH[0] - 3.4, 0, JOSEPH[2]];
  const c = trajet(
    [
      [sortie[0], sortie[2], e.s3 + 0.1],
      [PORTAIL[0] + 1.0, PORTAIL[2] + 0.4, e.portail - 0.1],
      [PORTAIL[0] + 1.0, PORTAIL[2] + 0.4, e.portail + 0.5],
      [PORTAIL[0] - 1.8, PORTAIL[2] + 0.2, e.cimP + 0.1],
      [TOMBE[0] + 1.7, TOMBE[2] + 0.4, e.fleur - 0.5],
    ],
    T,
    1.6,
  );
  const ouvre = T > e.portail - 0.2 && T < e.portail + 0.6;
  const pose0 = c.vit > 0.05 ? marche(c.phase, 0.55) : debout(T, 3);
  let pose: Pose = { ...pose0, torse: (pose0.torse ?? 0) + 0.2 };
  let ry = c.vit > 0.05 ? c.ry : ouvre ? -PI / 2 : vers(c.p, TOMBE);
  const kF = k01(T, e.fleur - 0.4, e.fleur + 0.4);
  if (T > e.fleur - 0.5) {
    pose = tete(bras({ ...debout(T, 3), torse: 0.2 + 0.45 * kF, y: -0.25 * kF }, H.fleur(kF), [-0.4, 0.1, -0.5]), 0, 0.35 * kF);
    ry = vers(c.p, TOMBE);
  } else if (ouvre) pose = bras(pose, [-1.3, -0.05, -0.3]);
  else pose = bras(pose, [-0.6, -0.1, -1.4]);
  sc.acts.push({ id: "joseph", role: "joseph", v: 50, p: c.p, ry, pose, face: T > e.fleur ? F("bas", "triste", "doux", [0, 0.4], ["rides", "moustache"]) : F("normal", "doux", "doux", [0, 0.2], ["rides", "moustache"]), ouv: 0, tient: { canne: true, fleur: T < e.fleur + 0.25 } });
}
/** S4 : le narrateur, bras croisés, devant sa maison immobile ; des voisins passent. */
function personne4(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  const pN: V3 = [24.6, 0, 4.0];
  const kT = k01(T, e.s4 - 0.1, e.s4 + 0.5);
  sc.acts.push(narr(pN, mel(0.15, PI - 0.25, kT), tete(bras(debout(T, 2), H.croise(), H.croise()), 0.15 * Math.sin(T * 0.8), -0.05), F("plisse", "colere", "pince", [0, 0])));
  const PASS: Array<[[number, number], [number, number], number, number, Role]> = [
    [[14, -3.5], [34, -3.0], 18, 0.2, "habF"],
    [[36, 1.4], [16, 1.2], 20, 0.65, "hab"],
  ];
  PASS.forEach(([a, b, per, g, role], i) => {
    const c = passant(a, b, T, per, g);
    sc.acts.push({ id: `pb${i}`, role, v: 60 + i, p: c.p, ry: c.ry, pose: allure(c, T, i), face: F("normal", "doux", "sourire"), ouv: 0 });
  });
}
/** S5 : l'inspectrice du cadastre mesure ; papa cloue les planches. Le mètre ruban : de la maison à la ligne. */
export const INSP_P: V3 = [NARR2[0] + 4.6, 0, -1.6];
export const NARR_P5: V3 = [NARR2[0] + 4.2, 0, 1.9];
export const PAPA_P5: V3 = [NARR2[0] + 3.4, 0, 3.1];
/** Extrémité du mètre ruban (x) : il se déroule jusqu'à la ligne blanche. */
export function metre(d: DonneesM, T: number): { la: boolean; x0: number; x1: number; z: number } {
  const e = E(d);
  if (T < e.ligneP + 0.5 || T >= e.papaP) return { la: false, x0: 0, x1: 0, z: 0 };
  const k = k01(T, e.siP - 0.6, e.elleP + 0.2);
  return { la: true, x0: INSP_P[0] + 0.3, x1: mel(INSP_P[0] + 0.6, LIGNE_X, k), z: -1.2 };
}
function ligne5(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.siP) {
    // elle arrive par la route, à pied, carnet sous le bras
    const c = trajet([[LIGNE_X - 2, -1.8, e.ligneP + 0.1], [INSP_P[0], INSP_P[2], e.siP - 0.3]], T, 2.0);
    sc.acts.push(insp(c.p, c.vit > 0.05 ? c.ry : -PI / 2, tete(bras(c.vit > 0.05 ? allure(c, T, 2) : debout(T, 2), H.metre(), H.carnet()), 0, 0.05), F("plisse", "plat", "pince", [0, 0]), { tient: { metre: true, carnet: true } }));
  } else {
    const parle = T < e.oublieF;
    const leve = T > e.elleP - 0.1 && T < e.villeP + 0.8;
    const pose = tete(bras(debout(T, 2), leve ? H.cadran() : H.metre(), H.carnet()), 0, 0.05);
    sc.acts.push(insp(INSP_P, T < e.elleP ? -PI / 2 + 0.3 : vers(INSP_P, NARR_P5), pose, parle ? F("plisse", "colere", "pince", [0, 0], ["rides"]) : F("plisse", "plat", "pince"), { ouv: parle ? bavarde(T, e.siP + 0.05, e.oublieF, 1) : 0, tient: { metre: !leve, carnet: true, appareil: leve } }));
  }
  const peur = k01(T, e.villeP - 0.2, e.villeP + 0.3);
  sc.acts.push(narr(NARR_P5, vers(NARR_P5, INSP_P) - 0.2, tete(bras(debout(T, 2), mixM([-0.2, 0.15, -0.2], H.bouche(), peur), [-0.2, -0.15, -0.2]), 0, -0.05), peur > 0.5 ? F("grand", "inquiet", "o", [0.2, 0], ["sueur"]) : F("normal", "inquiet", "pince", [0.3, 0])));
  sc.acts.push(papa(PAPA_P5, vers(PAPA_P5, INSP_P), tete(bras(debout(T, 1), H.poche(), [-0.6, -0.5, -0.9]), 0, 0), F("plisse", "colere", "ferme", [0.3, 0])));
}
function planches5(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  // la porte de la maison (façade est, vers la ligne) : papa cloue, le narrateur tient la planche
  const porte = porteMaison(SPEC_NARR, NARR2, PI / 2);
  const pP: V3 = [porte[0] + 1.25, 0, porte[2] - 0.75];
  const kH = ((T - e.papaP) / 0.5) % 1;
  const frappe = kH < 0.25 ? kH / 0.25 : 1 - (kH - 0.25) / 0.75;
  sc.acts.push(papa(pP, -PI / 2 + 0.3, tete(bras(debout(T, 1), H.marteau(Math.max(0, Math.min(1, 1 - frappe))), H.planche()), 0, 0.1), F("plisse", "colere", "pince", [0, 0]), { tient: { marteau: true } }));
  const pN: V3 = [porte[0] + 1.2, 0, porte[2] + 0.95];
  sc.acts.push(narr(pN, -PI / 2 - 0.2, tete(bras(debout(T, 2), H.planche(), H.planche()), 0, 0), F("normal", "triste", "pince", [0, 0.1]), { tient: { planche: true } }));
}
/** S6 : à la cabane. */
export const PERRON: V3 = [CABANE0[0] - 2.3 - 0.9, 0.55, CABANE0[2]];
export const NARR_CAB: V3 = [NARR4[0] + 8.4, 0, NARR4[2] + 0.9];
function cabane6(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  // le narrateur sort de sa maison et s'avance vers la cabane
  if (T >= e.eclairee - 0.1) {
    const po = porteMaison(SPEC_NARR, NARR4, PI / 2);
    const c = trajet([[po[0] + 0.4, po[2], e.eclairee + 0.1], [NARR_CAB[0], NARR_CAB[2], e.tu - 0.3]], T, 2.2);
    const kL = k01(T, e.tu, e.tu + 0.5);
    sc.acts.push(narr(c.p, c.vit > 0.05 ? c.ry : vers(c.p, PERRON), tete(c.vit > 0.05 ? allure(c, T, 2) : bras(debout(T, 2), [-0.2, 0.15, -0.2], [-0.2, -0.15, -0.2]), 0, -0.12 * kL), T > e.oncleP ? F("grand", "triste", "doux", [0, -0.3], ["larme"]) : F("grand", "haut", "o", [0, -0.3])));
  }
  if (T >= e.eclairee + 0.05) {
    const desc = k01(T, e.oncleP + 0.2, e.oncleP + 1.0);
    // il SORT de la cabane pendant que la porte s'ouvre (il apparaissait d'un coup sur le perron au début du plan s6p3)
    const sort = k01(T, e.eclairee + 0.05, e.eclairee + 0.6);
    const p: V3 = [mel(CABANE0[0] - 1.2, PERRON[0], sort) - 0.9 * desc, PERRON[1] * (1 - desc), PERRON[2]];
    sc.acts.push(oncle(p, -PI / 2, tete(bras(debout(T, 3), desc > 0.5 ? [-0.7, -0.1, -0.5] : [-0.4, 0.1, -0.6], [-0.2, -0.1, -0.3]), 0, 0.12), F("normal", "doux", T < e.bonhommeF + 0.3 ? "sourire" : "doux", [0, 0.25], ["larme"]), { ouv: bavarde(T, e.tu, e.bonhommeF, 3) }));
  }
}
/** S6 et S7 : les souvenirs devant la maison bleue (il y a quatre ans). */
const PORTE0: V3 = [NARR0[0] - (SPEC_NARR.w / 2 - 1.5), 0, NARR0[2] - SPEC_NARR.p / 2];
function souvenirDispute(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  const pPapa: V3 = [PORTE0[0] + 0.4, 0, 5.2];
  if (T < e.chezP) {
    // la dispute : papa montre la route, l'oncle part en poussant son vélo rouge, le petit dans l'encadrement de la porte
    const part = T > e.dispute - 0.3;
    const c = trajet([[pPapa[0] - 2.6, 4.2, e.partiP], [pPapa[0] - 2.6, 4.2, e.dispute - 0.3], [pPapa[0] - 9.0, 2.0, e.chezP + 0.5]], T, 2.0);
    sc.acts.push(papa(pPapa, vers(pPapa, c.p) + 0.2, tete(bras(debout(T, 1), H.pointe(0.25 + 0.1 * Math.sin(T * 6)), [-0.5, -0.45, -0.9]), 0, -0.05), F("plisse", "colere", "dents", [0, 0]), { ouv: T < e.dispute ? bavarde(T, e.partiP + 0.2, e.dispute, 2) : 0 }));
    sc.acts.push(oncle(c.p, part ? c.ry : vers(c.p, pPapa), part ? tete(bras(allure(c, T, 3), H.pousse(), [-0.2, -0.1, -0.2]), 0.3, 0.1) : tete(bras(debout(T, 3), H.paume(), [-0.3, -0.2, -0.5]), 0, 0), part ? F("bas", "triste", "pince", [0, 0.3]) : F("normal", "colere", "o"), { ouv: !part ? bavarde(T, e.partiP + 0.4, e.dispute, 1) : 0, tient: { velo: part ? 1 : 0, sac: true } }));
    sc.acts.push(petit([PORTE0[0], 0, 7.0], PI, tete(bras(debout(T, 2), [-0.4, 0.1, -0.8], [-0.4, -0.1, -0.8]), 0.3 * Math.sin(T * 0.8), 0), F("grand", "triste", "o", [0.3, 0])));
  } else {
    // « on n'avait plus le droit de dire son nom » : le petit montre la route et ouvre la bouche ; papa, accroupi, « chut »
    const pP: V3 = [PORTE0[0] + 0.7, 0, 5.3];
    const pK: V3 = [PORTE0[0] - 0.4, 0, 4.9];
    const k = k01(T, e.nom - 1.0, e.nom - 0.4);
    sc.acts.push(petit(pK, mel(PI - 0.35, vers(pK, pP) - 0.3, k), tete(bras(debout(T, 2), k < 0.5 ? H.pointe(0.1) : [-0.2, 0.15, -0.2]), 0, -0.1), k < 0.5 ? F("normal", "doux", "o", [-0.3, 0]) : F("bas", "triste", "triste", [0, 0.2]), { ouv: k < 0.5 ? bavarde(T, e.chezP + 0.2, e.nom - 1.0, 0) : 0 }));
    const pose = tete(bras({ ...debout(T, 1), y: -0.55, torse: 0.25, jg: [-1.4, 0.1, 1.6], jd: [-0.4, 0.1, 1.9] }, H.chut()), 0, 0.15);
    sc.acts.push(papa(pP, vers(pP, pK), pose, F("plisse", "triste", "pince", [0, 0.2])));
  }
}
function souvenirVelo(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  const c = trajet([[12, 2.0, e.s7 - 0.2], [30, 2.6, e.nagerP + 0.6]], T, 3.2);
  const pV: V3 = [c.p[0], 0.62 * 0.58 + 0.12, c.p[2]];
  sc.acts.push(petit(pV, PI / 2, velo(T * 10), F("joie", "haut", "rire", [0, 0]), { tient: { velo: 2 } }));
  const pO: V3 = [c.p[0] - 1.3, 0, c.p[2] - 0.6];
  sc.acts.push(oncle(pO, PI / 2, tete(bras(court(c.phase, 1.0), H.selle(), [-0.3, -0.2, -0.5]), -0.2, 0.15), F("joie", "doux", "rire", [0.3, 0.2])));
}
function souvenirNage(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  const pO: V3 = [MARE.cx - 1.0, -1.25, MARE.cz];
  const lache = T > e.peur - 0.1;
  sc.acts.push(oncle(pO, PI / 2 + 0.5, tete(bras(debout(T, 3), lache ? H.salue((Math.sin(T * 6) + 1) / 2) : H.tendMain(), lache ? [-0.4, -0.2, -0.4] : H.tendMain()), 0, 0.2), F("joie", "doux", "rire", [0.3, 0.3])));
  const avance = lache ? (T - (e.peur - 0.1)) * 0.9 : 0;
  const pK: V3 = [MARE.cx + 0.6 + avance * 0.86, 0.12, MARE.cz - 0.4 + avance * 0.5];
  sc.acts.push(petit(pK, PI / 2 + 0.5, nage(T), F(lache ? "joie" : "plisse", "haut", lache ? "rire" : "pince", [0, -0.4]), { rx: PI / 2 - 0.35 }));
}
/** L'intérieur de la cabane (le soir) : la table, les cartes, le feu ; l'oncle et le narrateur. */
export const NARR_INT: V3 = [TABLE[0] + 0.15, 0, TABLE[2] + 1.35];
export const ONCLE_INT: V3 = [FOYER[0] - 0.9, 0, FOYER[2] + 1.6];
function interieur(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.s7) {
    const prend = k01(T, e.envoyP - 0.2, e.envoyP + 0.4);
    sc.acts.push(narr(NARR_INT, PI + 0.1, tete(bras(debout(T, 2), mixM([-0.35, 0.12, -0.35], H.carte(), prend), mixM([-0.35, -0.12, -0.35], H.carte(0.05), prend)), 0, 0.45 - 0.2 * prend), prend > 0.5 ? F("normal", "triste", "triste", [0, 0.4], ["larme"]) : F("grand", "haut", "o", [0, 0.6]), { tient: { carte: prend > 0.5 } }));
    sc.acts.push(oncle(ONCLE_INT, vers(ONCLE_INT, NARR_INT), tete(bras(debout(T, 3), [-0.2, 0.12, -0.3], [-0.6, -0.4, -0.9]), 0, 0.1), F("normal", "triste", "doux", [0, 0.1], ["larme"])));
  } else {
    // « Je l'avais rangé au fond de moi » : il regarde la photo du vélo, la main sur le cœur ; l'oncle s'approche
    const pN: V3 = [INT.cx - 0.8, 0, INT.cz - 1.6];
    sc.acts.push(narr(pN, PI + 0.6, tete(bras(debout(T, 2), H.carte(-0.1), H.coeur()), 0, 0.15), F("normal", "triste", "triste", [0, 0.1], ["larmes"]), { tient: { photo: true } }));
    const c = trajet([[ONCLE_INT[0], ONCLE_INT[2], e.rangeP], [pN[0] + 1.5, pN[2] + 1.2, e.maisonP - 0.4]], T, 2.0);
    sc.acts.push(oncle(c.p, c.vit > 0.05 ? c.ry : vers(c.p, pN), c.vit > 0.05 ? allure(c, T, 3) : bras(debout(T, 3), H.epaule()), F("normal", "doux", "doux", [0, 0.1], ["larme"])));
  }
}
/** S7 : papa vient à pied ; les deux frères se regardent ; la fin sur le perron. */
function matin7(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.cabaneP) {
    const arrive: V3 = [NARR_CAB[0] - 0.6, 0, NARR_CAB[2] - 2.4];
    const c = T < e.venuP - 0.02 ? trajet([[LIGNE_X - 6.0, -1.2, e.lendemainP - 0.1], [LIGNE_X + 3.5, -1.0, e.venuP + 0.4]], T, 2.1) : trajet([[arrive[0] - 3.2, arrive[2] - 0.4, e.venuP - 0.1], [arrive[0], arrive[2], e.venuP + 0.8]], T, 2.1);
    const face = T > e.venuP + 0.7 ? F("normal", "triste", "pince", [0.2, 0]) : F("normal", "doux", "ferme", [0, 0]);
    const tend = k01(T, e.cabaneP - 0.9, e.cabaneP - 0.4);
    sc.acts.push(papa(c.p, c.vit > 0.05 ? c.ry : vers(c.p, PERRON) - 0.1, c.vit > 0.05 ? allure(c, T, 1) : bras(debout(T, 1), mixM([-0.2, 0.1, -0.2], H.tendMain(), tend)), face));
    if (T >= e.venuP) {
      const desc = k01(T, e.venuP + 0.3, e.venuP + 1.1);
      const pO: V3 = [mel(PERRON[0], arrive[0] + 2.3, desc), PERRON[1] * (1 - desc), mel(PERRON[2], arrive[2] + 0.3, desc)];
      sc.acts.push(oncle(pO, vers(pO, arrive), bras(debout(T, 3), mixM([-0.2, 0.1, -0.2], H.tendMain(), tend)), F("normal", "triste", "doux", [0, 0], ["larme"])));
      sc.acts.push(narr(NARR_CAB, vers(NARR_CAB, pO) - 0.5, tete(debout(T, 2), 0.4 * Math.sin(T * 0.9), 0), F("normal", "doux", "sourire", [0.3, 0])));
    }
    return;
  }
  if (T < e.abonneP) return;
  // la fin : sur le perron de la cabane, l'oncle et le narrateur côte à côte ; papa en bas des marches
  const pPerron: V3 = [CABANE1[0] - 2.3 - 0.9, 0.55, CABANE1[2]];
  sc.acts.push(oncle([pPerron[0] + 0.1, pPerron[1], pPerron[2] - 0.8], -PI / 2 - 0.2, tete(bras(debout(T, 3), [-0.2, 0.1, -0.2], H.epaule()), 0.15, 0), F("joie", "doux", "sourire", [0, 0], ["joues"])));
  sc.acts.push(narr([pPerron[0] - 0.1, pPerron[1], pPerron[2] + 0.55], -PI / 2 + 0.15, tete(bras(debout(T, 2), H.poche(), [-0.2, -0.15, -0.2]), -0.2, 0), F("joie", "doux", "rire", [0, 0], ["joues"])));
  sc.acts.push(papa([pPerron[0] - 2.4, 0, pPerron[2] + 2.0], -PI / 2 + 0.8, tete(bras(debout(T, 1), H.poche(), [-0.2, -0.1, -0.2]), 0.3, 0), F("normal", "doux", "sourire")));
}

// ------------------------------------------------------------------ La scène à l'instant T
const memo = new WeakMap<DonneesM, Map<number, Scene>>();
export function scene(d: DonneesM, T: number): Scene {
  let m = memo.get(d);
  if (!m) memo.set(d, (m = new Map()));
  const cle = Math.round(T * 1000);
  const hit = m.get(cle);
  if (hit) return hit;
  const e = E(d);
  const sc: Scene = { acts: [] };
  const x = T + 0.02;
  if (x < e.s2) {
    // nuit : la ville dort ; personne dehors
  } else if (x < e.s3) matin2(d, sc, T);
  else if (x < e.s4) joseph(d, sc, T);
  else if (x < e.mardiP) personne4(d, sc, T);
  else if (x < e.s5) {
    // il regarde la voisine descendre la rue (la tête la suit), puis SA maison gronde : il se retourne, terrifié, puis revient à la vitre
    const peur = k01(T, e.leve - 0.3, e.leve + 0.2);
    // (la voisine marche juste en face : il la regarde, la tête un peu baissée)
    const suit = T > e.leve - 1.9 ? 0.05 * Math.sin(T * 1.3) : undefined;
    const tourne = k01(T, e.leve - 0.25, e.leve + 0.2) * (1 - k01(T, e.leve + 1.45, e.leve + 1.85));
    sc.acts.push(narrFenetre(etatNarr(d, T), T, peur, { suit, tourne }));
  } else if (x < e.ligneP) {
    sc.acts.push(narrFenetre(etatNarr(d, T), T, 1));
  } else if (x < e.papaP) ligne5(d, sc, T);
  else if (x < e.avanceP) planches5(d, sc, T);
  else if (x < e.s6) sc.acts.push(narrFenetre(etatNarr(d, T), T, 0.7));
  else if (x < e.partiP) {
    if (T < e.eclairee - 0.1) sc.acts.push(narrFenetre(etatNarr(d, T), T, 0.9));
    cabane6(d, sc, T);
  } else if (x < e.tableP) souvenirDispute(d, sc, T);
  else if (x < e.s7) interieur(d, sc, T);
  else if (x < e.nagerP) souvenirVelo(d, sc, T);
  else if (x < e.rangeP) souvenirNage(d, sc, T);
  else if (x < e.maisonP) interieur(d, sc, T);
  else if (x < e.lendemainP) {
    // la nuit, les deux maisons ; personne dehors
  } else matin7(d, sc, T);
  if (m.size > 400) m.clear();
  m.set(cle, sc);
  return sc;
}
export const acteur = (d: DonneesM, T: number, id: string): Act | undefined => scene(d, T).acts.find((a) => a.id === id);

// ------------------------------------------------------------------ Ambiances lumineuses
export const SOLEIL: V3 = nrm([0.55, 0.32, 0.75]);
export const SOLEIL_BAS: V3 = nrm([-0.8, 0.14, 0.5]);
export const LUNE: V3 = nrm([-0.45, 0.6, 0.65]);
export type Amb = { zen: string; mil: string; hor: string; hemiC: string; hemiS: string; hemiI: number; solC: string; solI: number; dir: V3; envI: number; etoiles: number; disque: number; halo: number; brume: [string, number, number]; nuit: number };
export function ambiance(d: DonneesM, T: number): Amb {
  const p = periode(d, T);
  const lande = !souvenir(d, T) && lieu(d, T) === "dehors";
  void lande;
  if (p === "matin") return { zen: "#4E86D0", mil: "#A8CCF0", hor: "#EAF2FA", hemiC: "#DCEBFF", hemiS: "#8A94A8", hemiI: 0.85, solC: "#FFF4E6", solI: 2.6, dir: SOLEIL, envI: 0.34, etoiles: 0, disque: 1.0, halo: 0.7, brume: ["#D8E4F0", 70, 360], nuit: 0 };
  if (p === "crepuscule") return { zen: "#3A3A86", mil: "#A07AB8", hor: "#F2A8A0", hemiC: "#C8A8E0", hemiS: "#4A3E58", hemiI: 0.6, solC: "#FFB08A", solI: 1.5, dir: SOLEIL_BAS, envI: 0.24, etoiles: 0.2, disque: 1.2, halo: 0.9, brume: ["#B88AA8", 50, 300], nuit: 0.3 };
  if (p === "nuit") return { zen: "#030A26", mil: "#0C1C4E", hor: "#22386E", hemiC: "#5A72C0", hemiS: "#1A1E30", hemiI: 0.6, solC: "#B8C8F6", solI: 0.85, dir: LUNE, envI: 0.18, etoiles: 1, disque: 1.5, halo: 0.5, brume: ["#14204E", 55, 300], nuit: 1 };
  if (p === "souvenir") return { zen: "#5A8AC8", mil: "#E8C890", hor: "#FFE0A8", hemiC: "#FFE8C0", hemiS: "#9A7A50", hemiI: 0.85, solC: "#FFD08A", solI: 2.8, dir: nrm([0.7, 0.28, 0.6]), envI: 0.32, etoiles: 0, disque: 1.1, halo: 0.9, brume: ["#F0D8A8", 60, 340], nuit: 0 };
  return { zen: "#6A9ADA", mil: "#C4DAF2", hor: "#FBE6D2", hemiC: "#E6EEFF", hemiS: "#9A8E86", hemiI: 0.85, solC: "#FFE6CC", solI: 2.4, dir: nrm([0.75, 0.22, 0.6]), envI: 0.32, etoiles: 0, disque: 1.0, halo: 0.8, brume: ["#E8E4EC", 60, 380], nuit: 0 };
}
void TABLE;
void PI;
