/**
 * « Reggae » — personnages (habitants), événements calés sur les mots et trajet du chien.
 * Repères [scène, mot] : voir histoires/recits/reggae-remede.json (scène 1 = indice 0 ; `npx tsx scripts/mots.ts reggae-remede`).
 * Apparences FIXES : le narrateur (20 ans, sweat à capuche vert bouteille, jean, capuche relevée), le voisin (50 ans, chemise à fleurs, moustache),
 * la femme du banc, deux musiciens, une vingtaine d'habitants colorés, le DJ (bonnet tricolore, casque, lunettes de soleil) et le chien
 * (petit chien brun roux à taches blanches, collier rouge). Les silhouettes noires de la salle ne sont PAS des habitants : voir silhouettes.ts.
 * Cinq lieux éloignés de plus de 400 unités : rue + place, maison jaune, rue sous la pluie, escalier + porte, salle souterraine.
 * Le tempo du reggae est de 75 BPM : un battement toutes les 0,8 s, depuis T = 0 (même grille que la musique de sons.ts).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { BANC_X, BANC_Z, JAUNE, ROUGE, VERT, es, mz, pl, ru, sa, solEscalier } from "./monde";

type Mot = (s: number, k: number) => number;
type Ev = Record<string, number>;

export const NORD = Math.PI;
export const SUD = 0;
export const EST = Math.PI / 2;
export const OUEST = -Math.PI / 2;
export const BAT = 0.8;

// ------------------------------------------------------------------ Tenues
export const T_NARR: Tenue = { genre: "figurant", peau: "#E2B48C", haut: "#1E5C46", bas: "#3B5C8C", chaussures: "#F2F2F2", cheveux: "#4A3020", capuche: "#1E5C46" };
export const T_VOISIN: Tenue = { genre: "figurant", peau: "#C99A74", haut: "#2FBFB0", bas: "#8A7A5E", chaussures: "#3A2A1E", cheveux: "#3A2A20" };
export const T_FEMME: Tenue = { genre: "figurant", peau: "#8B5A3C", haut: "#E2578E", bas: "#2E3A5C", chaussures: "#1A1A1A", cheveux: "#1E1410", longs: "#1E1410" };
export const T_BASSISTE: Tenue = { genre: "figurant", peau: "#C68E64", haut: "#FFD21F", bas: "#2C2C34", chaussures: "#E2231A", cheveux: "#2A1A12", casquette: "#E2231A" };
export const T_GUITARISTE: Tenue = { genre: "figurant", peau: "#7A4A2A", haut: "#E2231A", bas: "#F2F2F2", chaussures: "#1FA64A", cheveux: "#1A120C", bandeau: "#1FA64A" };
export const T_DJ: Tenue = { genre: "figurant", peau: "#7A4A2E", haut: "#FFD21F", bas: "#1B1B22", chaussures: "#F2F2F2", cheveux: "#1A120C", lunettes: "#0A0A10" };
const HAUTS = [ROUGE, JAUNE, VERT, "#22BDB4", "#F28A2B", "#E2578E", "#FFFFFF", "#3C86DA"];
const BAS = ["#2E3A5C", "#F2F2F2", "#8A4A2A", "#3C3C48", "#FFD21F", "#2FAF58"];
const PEAUX = ["#E2B48C", "#C68E64", "#8B5A3C", "#6A4028", "#D9A47C", "#A8744C"];
export const tenueFete = (i: number): Tenue => ({
  genre: "figurant",
  peau: PEAUX[i % PEAUX.length],
  haut: HAUTS[(i * 3 + 1) % HAUTS.length],
  bas: BAS[(i * 5 + 2) % BAS.length],
  chaussures: i % 3 ? "#F2F2F2" : "#2A2A2A",
  cheveux: ["#1E1410", "#3A2A20", "#2A1A12", "#6A4A2A"][i % 4],
  ...(i % 4 === 1 ? { bandeau: [ROUGE, JAUNE, VERT][(i >> 2) % 3] } : {}),
  ...(i % 5 === 2 ? { casquette: [JAUNE, VERT, ROUGE][i % 3] } : {}),
  ...(i % 3 === 0 && i % 4 !== 1 ? { longs: ["#1E1410", "#3A2A20", "#6A4A2A"][i % 3] } : {}),
});

// ------------------------------------------------------------------ Repères
export const NAR_Z0 = 13.6; // départ du narrateur dans la rue
export const NAR_MAISON: V3 = mz([-8.2, 0.14, 10.3]);
export const NAR_PLUIE: V3 = pl([3.4, 0, -2.6]);
export const BOUCHE_RUELLE: V3 = pl([9.4, 0, -14]);
export const NAR_SALLE: V3 = sa([0.6, 0, 5.2]);
export const CHIEN_STOP: V3 = sa([0.6, 0, 3.6]);
export const DJ_POS: V3 = sa([0, 1.4, -17.4]);
export const NAR_SCENE: V3 = sa([-1.3, 1.4, -9.2]);
export const CHIEN_SCENE: V3 = sa([2.3, 1.4, -9.0]);
export const VOISIN_POS: V3 = mz([-2.4, 0, 6.4]);
export const FEMME_POS: V3 = ru([-BANC_X + 0.2, 0.2, BANC_Z]);
export const BASSISTE_POS: V3 = ru([-5.6, 0.03, BANC_Z + 2.2]);
export const GUITARISTE_POS: V3 = ru([-5.6, 0.03, BANC_Z - 2.2]);

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Ev {
  return {
    // scène 2 : la femme du banc, les musiciens
    musique0: mot(1, 7) - 0.14,
    leve: mot(1, 13) - 0.05,
    // scène 3 : le voisin pleure, l'enceinte s'allume, la musique démarre, il se met à danser avec son aspirateur
    maison0: mot(2, 0) - 0.059,
    allume: mot(2, 14) - 0.12,
    musique: mot(2, 19) - 0.02,
    stupeur: mot(2, 19) + 0.16,
    balance: mot(2, 21) - 0.02,
    aspi: mot(3, 0) - 0.13,
    // scène 5 : la pluie, le chien s'enfuit, la musique se coupe, le téléphone
    pluie0: mot(4, 0) - 0.059,
    fuite0: mot(4, 2) + 0.15,
    coupure: mot(4, 4) - 0.02,
    fuite1: mot(4, 3) + 0.38,
    phone0: mot(4, 9) - 0.05,
    tape: mot(4, 13) - 0.1,
    erreur: mot(4, 14) + 0.0,
    // scène 6 : la source du son (ruelle, escalier, porte)
    ruelle0: mot(5, 4) - 0.059,
    escalier0: mot(5, 7) - 0.059,
    porte0: mot(5, 12) - 0.059,
    // scène 7 : la salle souterraine
    salle0: mot(6, 0) - 0.059,
    silh: mot(6, 7),
    visage: mot(6, 17),
    nSalle: mot(7, 0) - 0.059,
    // scène 8 : le DJ, les tristesses transformées en danse, les silhouettes figées
    dj: mot(7, 1),
    explique: mot(7, 3),
    tristesses: mot(7, 7) - 0.05,
    transforme: mot(7, 12),
    grave: mot(7, 15) - 0.02,
    pointe: mot(7, 22) - 0.1,
    // scène 9 : le chien
    soudain: mot(8, 0),
    approche: mot(8, 3) - 0.6,
    lit: mot(8, 6) - 0.06,
    genou: mot(8, 7),
    queue: mot(8, 10) - 0.03,
    bond0: mot(8, 13) - 0.04,
    bond1: mot(8, 13) + 0.46,
    basse: mot(8, 17),
    etreint: mot(8, 18) - 0.1,
    lache: mot(8, 22) - 0.12,
    degel: mot(8, 24) - 0.1,
    scene0: mot(8, 28) - 0.059,
    final: mot(8, 32) - 0.06,
    gel: mot(8, 32) + 0.26,
    texte: mot(8, 32) + 0.46,
  };
}

// ------------------------------------------------------------------ Aides de construction
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Emotion | undefined, extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });
type Ex = Partial<Etape> & { mode?: Etape["mode"] };

class Parcours {
  e: Etape[] = [];
  private get dernier(): Etape {
    return this.e[this.e.length - 1];
  }
  /** La marche en cours n'a pas fini quand l'étape suivante arrive : on la coupe à `t` (position interpolée). */
  private rogne(t: number) {
    const l = this.dernier;
    const prev = this.e[this.e.length - 2];
    if (!prev || prev.t >= t - 0.0004 || l.t <= prev.t) return;
    const f = (t - 0.0004 - prev.t) / (l.t - prev.t);
    this.e.pop();
    this.e.push({ ...l, t: t - 0.0004, p: [0, 1, 2].map((k) => prev.p[k] + (l.p[k] - prev.p[k]) * f) as unknown as V3 });
  }
  at(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const { mode = "debout", ...r } = extra;
    if (this.e.length && t <= this.dernier.t) this.rogne(t);
    if (this.e.length && t <= this.dernier.t) throw new Error(`étape non croissante : ${t} <= ${this.dernier.t}`);
    this.e.push(pt(t, p, mode, ry, emotion, r));
    return this;
  }
  /** Apparaît ailleurs (changement de lieu : la caméra coupe au même instant). */
  saute(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    if (this.e.length && t - 0.0004 <= this.dernier.t) this.rogne(t - 0.0004 + 0.0002);
    const l = this.dernier;
    if (l) {
      if (t - 0.0004 <= l.t) throw new Error(`saut non croissant : ${t} <= ${l.t}`);
      this.e.push({ ...l, t: t - 0.0004, mode: "debout", ry: l.ry ?? 0 });
    }
    return this.at(t, p, ry, emotion, extra);
  }
  /** Part de sa position à `t0` et marche vers `p` à la vitesse `v` ; arrive à `t0 + durée`. */
  va(t0: number, p: V3, v: number, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const l = this.dernier;
    if (t0 < l.t) throw new Error(`départ trop tôt : ${t0} < ${l.t}`);
    if (t0 > l.t) this.e.push({ ...l, t: t0, mode: "debout" });
    const { mode = "marche", ...r } = extra;
    this.e.push(pt(t0 + duree(l.p, p, v), p, mode, ry, emotion, { objet: l.objet, ...r }));
    return this;
  }
  fin(): Etape[] {
    return this.e;
  }
}
const dep = (id: string, tenue: Tenue, graine: number, echelle: number, e: Etape[], extra: Partial<Habitant> = {}): Habitant => ({ id, tenue, graine, echelle, etapes: e, ...extra });
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Habitants colorés qui dansent dans la rue (et sur la place) : positions fixes, cap vers la chaussée ou l'enceinte voisine. */
export const DANSEURS: Array<{ x: number; z: number; ry: number }> = (() => {
  const out: Array<{ x: number; z: number; ry: number }> = [];
  for (let i = 0; i < 16; i++) {
    const z = 22 + i * 3.4 + alea(i) * 1.2;
    const s = i % 2 ? 1 : -1;
    const x = s * (3.6 + alea(i + 3) * 3.4);
    if (z > BANC_Z - 3.2 && z < BANC_Z + 3.2 && x < 0) continue;
    out.push({ x, z, ry: s > 0 ? OUEST + (alea(i + 7) - 0.5) * 1.4 : EST + (alea(i + 7) - 0.5) * 1.4 });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    out.push({ x: Math.sin(a) * 9, z: -42 + Math.cos(a) * 9, ry: a + Math.PI });
  }
  return out;
})();

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];

  // ---------------- le narrateur : rue (marche vers nous), maison, rue sous la pluie, ruelle, escalier, salle, estrade
  const zE = (z: number) => es([0.3, solEscalier(z), z]);
  const eN = new Parcours()
    .at(-1, ru([-0.8, 0, NAR_Z0]), SUD, "neutre")
    .va(0, ru([0.8, 0, 40]), 2.85, SUD, "neutre")
    .saute(ev.maison0, mz([-14.4, 0.14, 10.3]), EST, "neutre")
    .va(ev.maison0 + 0.02, NAR_MAISON, 2.7, EST, "inquiet")
    .at(ev.maison0 + 2.4, NAR_MAISON, NORD, "surpris")
    .at(ev.musique + 0.2, NAR_MAISON, NORD, "curieux")
    .saute(ev.pluie0, pl([3.4, 0, 0.4]), NORD, "triste")
    .va(ev.pluie0 + 0.02, NAR_PLUIE, 2.4, NORD, "triste")
    .at(ev.fuite0 + 0.55, NAR_PLUIE, 2.61, "surpris")
    .at(ev.coupure + 0.5, NAR_PLUIE, 2.61, "inquiet")
    .at(mot(4, 7), NAR_PLUIE, 2.61, "triste")
    .at(mot(4, 8) + 0.1, NAR_PLUIE, 2.61, "larmes")
    .at(ev.erreur + 0.05, NAR_PLUIE, 2.61, "surpris")
    .at(mot(4, 17), NAR_PLUIE, 2.61, "triste")
    .at(mot(5, 0) + 0.1, NAR_PLUIE, 2.61, "curieux")
    .saute(ev.ruelle0, pl([10.6, 0, -13.2]), EST, "resolu")
    .va(ev.ruelle0 + 0.02, pl([22, 0, -13.6]), 2.6, EST, "resolu")
    .saute(ev.escalier0, zE(17.2), NORD, "resolu")
    .va(ev.escalier0 + 0.02, zE(12.8), 3.0, NORD, "resolu")
    .saute(ev.porte0, zE(6.2), NORD, "inquiet")
    .va(ev.porte0 + 0.02, zE(1.6), 2.6, NORD, "curieux")
    .saute(ev.salle0, sa([0, 4, 68.6]), NORD, "surpris")
    .va(ev.salle0 + 0.1, sa([0, 4, 57.6]), 2.4, NORD, "surpris")
    .at(ev.nSalle - 0.02, sa([0, 4, 57.6]), NORD, "surpris")
    .saute(ev.nSalle, NAR_SALLE, NORD, "inquiet")
    .at(ev.tristesses + 1.0, NAR_SALLE, NORD, "surpris")
    .at(ev.grave + 0.3, NAR_SALLE, NORD, "inquiet")
    .at(ev.lit - 0.3, NAR_SALLE, NORD, "surpris")
    .at(ev.lit + 0.3, NAR_SALLE, NORD, "sourire")
    .at(ev.genou + 0.3, NAR_SALLE, NORD, "larmes")
    .at(ev.etreint, NAR_SALLE, NORD, "sourire")
    .saute(ev.scene0, NAR_SCENE, SUD, "sourire");
  out.push(dep("nar", T_NARR, 0.31, 1.0, eN.fin()));

  // ---------------- la rue : danseurs, femme sur le banc, musiciens
  DANSEURS.forEach((d, i) => {
    out.push(dep(`d${i + 1}`, tenueFete(i + 2), 0.2 + i * 0.37, 0.96 + alea(i + 11) * 0.1, new Parcours().at(-1, ru([d.x, 0, d.z]), d.ry, "sourire", { mode: "debout" }).fin(), { variante: i }));
  });
  out.push(dep("fem", T_FEMME, 0.47, 1.0, new Parcours().at(-1, FEMME_POS, EST, "larmes").at(ev.leve, FEMME_POS, EST, "sourire").fin(), { sansClin: true }));
  out.push(dep("bass", T_BASSISTE, 0.62, 1.02, new Parcours().at(-1, BASSISTE_POS, OUEST, "neutre").at(ev.musique0, BASSISTE_POS, OUEST, "sourire").fin()));
  out.push(dep("guit", T_GUITARISTE, 0.88, 1.0, new Parcours().at(-1, GUITARISTE_POS, OUEST, "neutre").at(ev.musique0 + 0.2, GUITARISTE_POS, OUEST, "sourire").fin()));

  // ---------------- la maison : le voisin
  out.push(dep("voisin", T_VOISIN, 0.73, 1.05, new Parcours().at(-1, VOISIN_POS, SUD, "larmes").at(ev.stupeur, VOISIN_POS, SUD, "surpris").at(ev.balance, VOISIN_POS, SUD, "sourire").fin(), { sansClin: true }));

  // ---------------- la salle : le DJ
  out.push(dep("dj", T_DJ, 0.55, 1.08, new Parcours().at(-1, DJ_POS, SUD, "sourire").at(ev.grave, DJ_POS, SUD, "inquiet").at(ev.lit, DJ_POS, SUD, "sourire").fin()));
  return out;
}

// ------------------------------------------------------------------ Foule noire : intensité de la danse (1 = normale)
export function ampFoule(T: number, ev: Ev): number {
  if (T < ev.grave) return 1;
  if (T < ev.soudain) return 0.55;
  if (T < ev.lit) return 0.1;
  if (T < ev.lit + 0.3) return 1.5;
  return 1.1;
}

// ------------------------------------------------------------------ Le chien
export type ModeChien = "trot" | "arret" | "assis" | "saute" | "danse";
export type EtatChien = { p: V3; ry: number; mode: ModeChien; /** 1 = silhouette noire */ sil: number; wag: number; casque: boolean };
type Pos = { p: V3; ry: number };
const aller = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const lis = (k: number) => {
  const x = Math.min(1, Math.max(0, k));
  return x * x * (3 - 2 * x);
};
const cap = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point dans le repère du narrateur (+z devant lui, +x à sa gauche). */
export function pointNarr(n: Pos, l: V3): V3 {
  return [n.p[0] + l[0] * Math.cos(n.ry) + l[2] * Math.sin(n.ry), n.p[1] + l[1], n.p[2] - l[0] * Math.sin(n.ry) + l[2] * Math.cos(n.ry)];
}

/** État du chien à l'instant T (null = hors champ). `narr(t)` donne le narrateur dessiné à l'instant t. */
export function chienEtat(T: number, ev: Ev, narr: (t: number) => Pos | null): EtatChien | null {
  // 1. il suit le narrateur (rue, maison, début de la pluie)
  const suit = (t: number): { p: V3; ry: number; marche: boolean } | null => {
    const n = narr(t);
    const n2 = narr(t + 0.06);
    if (!n || !n2) return null;
    const v = Math.hypot(n2.p[0] - n.p[0], n2.p[2] - n.p[2]) / 0.06;
    const marche = v > 0.6 && v < 8;
    return { p: pointNarr(n, marche ? [1.55, 0, 0.45] : [1.25, 0, 0.35]), ry: n.ry + (marche ? 0 : -0.5), marche };
  };
  if (T < ev.fuite0) {
    const s = suit(T);
    if (!s) return null;
    const musique = T >= ev.musique ? 1 : T >= ev.musique0 ? 0.6 : 0.35;
    const assis = !s.marche && T > ev.maison0 + 2.2;
    return { p: s.p, ry: s.ry, mode: s.marche ? "trot" : assis ? (T >= ev.musique ? "danse" : "assis") : "arret", sil: 0, wag: T >= ev.pluie0 ? 0.25 : musique, casque: false };
  }
  // 2. il file vers la ruelle puis disparaît
  if (T < ev.fuite1) {
    const s0 = suit(ev.fuite0) ?? { p: NAR_PLUIE, ry: NORD };
    const t1 = ev.fuite0 + 0.7;
    const p = T < t1 ? aller(s0.p, BOUCHE_RUELLE, lis((T - ev.fuite0) / 0.7)) : aller(BOUCHE_RUELLE, pl([30, 0, -14]), (T - t1) / (ev.fuite1 - t1));
    const dir = T < t1 ? cap(s0.p, BOUCHE_RUELLE) : EST;
    return { p, ry: dir, mode: "trot", sil: 0, wag: 0.2, casque: false };
  }
  // 3. dans la salle
  if (T < ev.approche) return null;
  const A = sa([-9.8, 0, 0.4]);
  const B = sa([-3.6, 0, 3.0]);
  const C = sa([0.15, 0, 3.45]);
  const sil = T < ev.lit ? 1 : 1 - lis((T - ev.lit) / 0.22);
  if (T < ev.lit) {
    const k = (T - ev.approche) / (ev.lit - ev.approche);
    return { p: aller(A, B, k), ry: cap(A, B), mode: "trot", sil, wag: 0, casque: false };
  }
  if (T < ev.lit + 0.8) {
    const k = lis((T - ev.lit) / 0.8);
    return { p: aller(B, C, k), ry: cap(B, C) * (1 - lis((T - ev.lit) / 0.7)), mode: k < 0.97 ? "trot" : "arret", sil, wag: 0.3, casque: false };
  }
  if (T < ev.bond0) return { p: C, ry: SUD, mode: "arret", sil, wag: T >= ev.queue ? 1 : 0.35, casque: false };
  const toit: V3 = sa([0.55, 0.95, 4.75]);
  if (T < ev.bond1) {
    const u = (T - ev.bond0) / (ev.bond1 - ev.bond0);
    const p = aller(C, toit, lis(u));
    return { p: [p[0], p[1] + 1.7 * Math.sin(Math.PI * u) * (1 - 0.3 * u), p[2]], ry: SUD, mode: "saute", sil: 0, wag: 1, casque: false };
  }
  if (T < ev.lache) return { p: [toit[0], toit[1] + 0.05 * Math.abs(Math.sin((Math.PI * T) / BAT)), toit[2]], ry: SUD, mode: "danse", sil: 0, wag: 1, casque: false };
  const sol: V3 = sa([1.9, 0, 3.8]);
  if (T < ev.lache + 0.55) {
    const u = (T - ev.lache) / 0.55;
    const p = aller(toit, sol, u);
    return { p: [p[0], p[1] + 0.8 * Math.sin(Math.PI * u), p[2]], ry: SUD, mode: "saute", sil: 0, wag: 1, casque: false };
  }
  if (T < ev.scene0) return { p: sol, ry: 0.4 * Math.sin(T * 1.7), mode: "danse", sil: 0, wag: 1, casque: false };
  return { p: CHIEN_SCENE, ry: SUD, mode: "danse", sil: 0, wag: 1, casque: true };
}
