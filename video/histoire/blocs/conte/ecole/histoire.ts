/**
 * « École / Diapason » — personnages (habitants) et événements calés sur les mots.
 * Repères [scène, mot] (scène 1 = indice 0) : voir `npx tsx scripts/mots.ts ecole-diapason`.
 * Apparences FIXES : le narrateur (garçon de 12 ans, pull bleu-gris, cheveux châtains en bataille, échelle 0,82), M. Falsetto (très grand, maigre,
 * costume prune, nœud papillon, moustache fine, canne-diapason, échelle 1,28 amincie), le père (large, pull brun chaud, barbe courte, échelle 1,32
 * élargie), le petit garçon du souvenir (pyjama jaune, échelle 0,6), des élèves en uniformes par palier (haut : jaune et blanc ; milieu : bleu clair ;
 * bas : gris).
 * Lieux : COUR (matin, Appel), HALL + CLASSE HAUTE, SOUS-SOL (classe, couloir, puits), BUREAU, CHAMBRE d'enfant.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { CERCLE, CLASSE, CORDE_X, H_PALIER, PODIUM, PORTE_SS, R_CERCLE, bu, ch, hl, ht, ss, hEscalier } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const T_NAR: Tenue = { genre: "figurant", peau: "#E8BC96", haut: "#6F86A0", bas: "#3E4658", chaussures: "#2B2623", cheveux: "#8A5A36" };
export const T_PETIT: Tenue = { genre: "figurant", peau: "#EBC29E", haut: "#D8BF7A", bas: "#C4AC66", chaussures: "#8A6A44", cheveux: "#8A5A36" };
export const T_FAL: Tenue = { genre: "figurant", peau: "#E6C6A8", haut: "#5E2A57", bas: "#43203E", chaussures: "#14101A", cheveux: "#4A4038" };
export const T_PERE: Tenue = { genre: "figurant", peau: "#D8A27A", haut: "#8A5A3A", bas: "#4A3A2E", chaussures: "#2A2018", cheveux: "#2A1E16" };
const PEAUX = ["#EBC29E", "#D9A77E", "#C28E68", "#F0CDAA", "#B07C58", "#E3B48C"];
const CHEVEUX = ["#2A1E16", "#6B4426", "#B8893A", "#1C1814", "#8A5A36", "#4A3426", "#D2B26A"];
/** Élève d'un palier : 0 = haut (jaune et blanc), 1 = milieu (bleu clair), 2 = bas (gris). */
export function tenueEleve(palier: 0 | 1 | 2, i: number): Tenue {
  const haut = palier === 0 ? (i % 2 ? "#F4EFD8" : "#F2D44E") : palier === 1 ? (i % 2 ? "#8EB8E2" : "#A7C8E6") : i % 2 ? "#8A9096" : "#7A8086";
  const bas = palier === 0 ? "#3A4A74" : palier === 1 ? "#34456A" : "#4A4F55";
  return {
    genre: "figurant",
    peau: PEAUX[(i * 5 + palier) % PEAUX.length],
    haut,
    bas,
    chaussures: palier === 2 ? "#2A2A2E" : "#1E2438",
    cheveux: CHEVEUX[(i * 3 + palier * 2) % CHEVEUX.length],
    ...(i % 3 === 0 ? { longs: CHEVEUX[(i * 3 + palier * 2) % CHEVEUX.length] } : {}),
  };
}

// ------------------------------------------------------------------ Repères
export const NORD = Math.PI;
export const SUD = 0;
export const EST = Math.PI / 2;
export const OUEST = -Math.PI / 2;
export const E_NAR = 0.82;
export const E_FAL = 1.28;
export const W_FAL = 0.8; // amincissement (x, z) de M. Falsetto
export const E_PERE = 1.32;
export const W_PERE = 1.18;
export const E_PETIT = 0.6;
export const DIAP_FACE: V3 = [0, 0, -6.5]; // devant le Diapason (tête levée vers le pavillon)
const QX = [0, 0.5, -0.4, 0.55, -0.5, 0.4, -0.35, 0.6, -0.45, 0.35, -0.2, 0.45];
export const slotQ = (s: number): V3 => [QX[s % QX.length], 0, -6.5 + 2.1 * s];
export const POS_PODIUM_FAL: V3 = [-1.15, 0.83, 1.2];
export const POS_PODIUM_NAR: V3 = [1.05, 0.83, 3.0];
export const RY_FAL_PODIUM = Math.atan2(POS_PODIUM_NAR[0] - POS_PODIUM_FAL[0], POS_PODIUM_NAR[2] - POS_PODIUM_FAL[2]);
export const RY_NAR_PODIUM = RY_FAL_PODIUM + Math.PI;
export const POS_FAL_COUR: V3 = [-6.6, 0, -15.5];
export const POS_BU_FAL: V3 = bu([0, 0, -3.0]);
export const POS_BU_NAR: V3 = bu([0.4, 0, 1.4]);
export const POS_CL_NAR: V3 = ss([-16.2, 0, -8.5]); // le narrateur frotte un tableau (mur nord de la classe)
export const POS_LIT_PETIT: V3 = ch([-3.9, 0, -6.1]);
export const H_LIT_PETIT = 1.58;
export const POS_PERE: V3 = ch([-4.9, 0, -3.15]);
export const POS_PUITS_NAR: V3 = ss([105.2, 0, 1.4]);
export const POS_PORTE_NAR: V3 = ss([87.2, 0, 0]);
export const POS_AFFICHE: V3 = [0, 0, -6.5];
/** Position d'un élève de l'anneau de l'Appel (angle a ; nord = π, là où se dresse le Diapason). */
export const anneau = (r: number, a: number): V3 => [CERCLE[0] + r * Math.sin(a), 0, CERCLE[2] + r * Math.cos(a)];
export const RING: Array<{ id: string; a: number; r: number; p: V3; ry: number; echelle: number; palier: 0 | 1 | 2; n: number }> = (() => {
  const out: Array<{ id: string; a: number; r: number; p: V3; ry: number; echelle: number; palier: 0 | 1 | 2; n: number }> = [];
  const mk = (n: number, r: number, off: number, pre: string) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * Math.PI * 2;
      if (Math.abs(((a - Math.PI + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.3) continue;
      const k = out.length;
      out.push({ id: `${pre}${i + 1}`, a, r, p: anneau(r, a), ry: a + Math.PI, echelle: 0.78 + ((k * 7) % 9) * 0.02, palier: (k % 3) as 0 | 1 | 2, n: k });
    }
  };
  mk(26, R_CERCLE, 0.5, "r");
  mk(20, R_CERCLE + 2.5, 0, "s");
  return out;
})();
/** Direction de la tour (beffroi) vue d'un point, cap des élèves qui lèvent la tête. */
export const capVersTour = (p: V3): number => Math.atan2(-20 - p[0], -31 - p[2]);

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const ev: Record<string, number> = {
    // scène 1 : la file devant le Diapason ; le narrateur dit « Présent », le Diapason affiche 0
    p_q1: 0.35,
    p_q2: 1.4,
    p_q3: 2.4,
    p_nar: mot(0, 18) + 0.0,
    zero: mot(0, 20) - 0.12,
    // scène 2
    p_q4: mot(1, 5) - 0.1,
    p_q5: 8.1,
    hall0: mot(1, 19) - 0.06, // voix aiguës en haut : l'escalier du hall
    haut0: mot(1, 23) - 0.06, // au soleil : la classe haute
    bas0: mot(1, 26) - 0.06, // voix graves en bas : l'arche du sous-sol
    moi0: mot(1, 30) - 0.06,
    descend0: mot(1, 34) - 0.06,
    // scène 3
    classe0: mot(2, 0) - 0.08,
    bureau0: mot(2, 12) - 0.1,
    declame: mot(2, 19),
    // scène 4 : le souvenir
    souvenir0: mot(3, 0) - 0.1,
    chantePere0: mot(3, 15) - 0.05,
    chantePere1: mot(3, 20) + 0.7,
    mort: mot(3, 23) - 0.05,
    note0: mot(3, 29) - 0.05,
    // scène 5 : les indices (le narrateur redit « Présent » avant chacun d'eux)
    presentIndice: mot(4, 5),
    present1: mot(4, 11) - 0.5,
    present2: mot(4, 14) - 0.5,
    present3: mot(4, 17) - 0.5,
    verres: mot(4, 11),
    poussiere: mot(4, 14),
    pigeons: mot(4, 17),
    fixent: mot(4, 26),
    // scène 6 : la porte condamnée
    corridor0: mot(5, 0) - 0.05,
    porte0: mot(5, 6) - 0.1,
    sonnerie: mot(5, 11),
    planches: mot(5, 13) - 0.05,
    porteOuvre: mot(5, 13) + 0.55,
    corde: mot(5, 15),
    coupe: mot(5, 16),
    initiales: mot(5, 20),
    pere: mot(5, 29),
    // scène 7 : l'Appel solennel
    appel0: mot(6, 0) - 0.06,
    appel: mot(6, 1),
    micro: mot(6, 11),
    disPresent: mot(6, 14),
    tuPars: mot(6, 19),
    // scène 8 : la note
    chanteNote: mot(7, 2) + 0.05,
    diapasonAffole: mot(7, 9) - 0.05,
    vitres: mot(7, 13) - 0.05,
    lacheMic: mot(7, 14) + 0.2,
    cloche: mot(7, 19),
    // scène 9 : la berceuse
    clocheChante: mot(8, 7),
    berceuse: mot(8, 9),
    pereOr0: mot(8, 19) - 0.08,
    pereOr1: mot(8, 19) + 0.62,
    clocheNote: mot(8, 27),
    reveiller: mot(8, 35),
    finQuestion: mot(8, 36),
    finDiapason: mot(8, 45) - 0.15,
  };
  ev.chanteFin = ev.clocheChante - 1.6; // il se tait quand « elle a chanté »
  return ev;
}

// ------------------------------------------------------------------ Diapason : écran, passages
export type Passage = { id: string; t: number; v: number; niveau: number };
export const passages = (ev: Record<string, number>): Passage[] => [
  { id: "q1", t: ev.p_q1, v: 880, niveau: 9 },
  { id: "q2", t: ev.p_q2, v: 740, niveau: 8 },
  { id: "q3", t: ev.p_q3, v: 512, niveau: 5 },
  { id: "nar", t: ev.p_nar, v: 0, niveau: 0 },
  { id: "q4", t: ev.p_q4, v: 612, niveau: 6 },
  { id: "q5", t: ev.p_q5, v: 905, niveau: 9 },
  { id: "n1", t: ev.presentIndice, v: 0, niveau: 0 },
  { id: "n2", t: ev.present1, v: 0, niveau: 0 },
  { id: "n3", t: ev.present2, v: 0, niveau: 0 },
  { id: "n4", t: ev.present3, v: 0, niveau: 0 },
];

// ------------------------------------------------------------------ Aides de construction
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Emotion | undefined, extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });
type Ex = Partial<Etape> & { mode?: Etape["mode"] };
class Parcours {
  e: Etape[] = [];
  private get dernier(): Etape {
    return this.e[this.e.length - 1];
  }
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
  saute(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    if (this.e.length && t - 0.0004 <= this.dernier.t) this.rogne(t - 0.0004 + 0.0002);
    const l = this.dernier;
    if (l) {
      if (t - 0.0004 <= l.t) throw new Error(`saut non croissant : ${t} <= ${l.t}`);
      this.e.push({ ...l, t: t - 0.0004, mode: "debout", ry: l.ry ?? 0 });
    }
    return this.at(t, p, ry, emotion, extra);
  }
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
const CACHE: V3 = [0, -60, -40]; // sous la dalle de la cour : invisible
const COURSE: Ex = { mode: "course" };

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const ps = passages(ev).filter((p) => /^q|^nar$/.test(p.id));

  // ---------------- LA FILE DU MATIN (scènes 1 et 2) : q1, q2, q3, le narrateur, q4, q5 passent dans le Diapason, les autres avancent
  const ordre = ["q1", "q2", "q3", "nar", "q4", "q5", "q6", "q7", "q8", "q9", "q10"];
  const palier: Record<string, 0 | 1 | 2> = { q1: 0, q2: 0, q3: 1, q4: 1, q5: 0, q6: 2, q7: 1, q8: 0, q9: 2, q10: 1 };
  const parle = ps.map((p) => p.t);
  const quitte = parle.map((t) => t + 0.55);
  const CHEMIN: V3[] = [[3.5, 0, -6.4], [3.5, 0, -17.5], [0.2, 0, -20.8]];
  ordre.forEach((id, i) => {
    const e = new Parcours().at(-1, slotQ(i), NORD, id === "nar" ? "triste" : "neutre");
    let s = i;
    const final = i < 6 ? i : 99; // rang de départ (il parle puis part)
    for (let k = 0; k < 6; k++) {
      if (i > k && k < 5 && s > 0) {
        // il avance d'un cran quand celui de devant a quitté sa place
        e.va(quitte[k], slotQ(s - 1), 6.5, NORD, id === "nar" ? "triste" : "curieux");
        s--;
      }
      if (final === k) {
        e.at(Math.max(e.fin()[e.fin().length - 1].t + 0.01, parle[k] - 0.35), slotQ(0), NORD, id === "nar" ? "inquiet" : "neutre");
        e.at(parle[k] + 0.9, slotQ(0), NORD, id === "nar" ? "triste" : "sourire");
        // départ vers l'entrée par le couloir de droite
        const t0 = quitte[k] + (id === "nar" ? 0.55 : 0);
        let t = Math.max(t0, e.fin()[e.fin().length - 1].t + 0.02);
        let from: V3 = slotQ(0);
        CHEMIN.forEach((pp) => {
          e.va(t, pp, id === "nar" ? 2.6 : 3.3, undefined, id === "nar" ? "triste" : "neutre");
          t = e.fin()[e.fin().length - 1].t + 0.01;
          from = pp;
        });
        void from;
        if (id !== "nar") e.saute(t + 0.2, CACHE, 0, "neutre");
        break;
      }
    }
    // ceux de la file qui n'ont pas parlé avancent encore, puis s'effacent au passage des indices
    if (i >= 6) e.saute(11.0, CACHE, 0, "neutre");
    out.push(dep(id, id === "nar" ? T_NAR : tenueEleve(palier[id] ?? 1, i + 3), 0.3 + i * 0.37, id === "nar" ? E_NAR : 0.8 + ((i * 3) % 5) * 0.03, e.fin(), { sansClin: false }));
  });
  void CORDE_X;

  // ---------------- M. FALSETTO : sous la marquise (scènes 1–2, 5), son bureau (scène 3), l'estrade (scènes 7–9)
  const eF = new Parcours()
    .at(-1, POS_FAL_COUR, SUD, "resolu")
    .saute(ev.bureau0 - 0.5, POS_BU_FAL, SUD, "resolu")
    .at(ev.declame - 0.2, POS_BU_FAL, SUD, "sinistre")
    .saute(ev.presentIndice - 1.2, POS_FAL_COUR, SUD, "resolu")
    .saute(ev.appel0 - 0.1, POS_PODIUM_FAL, RY_FAL_PODIUM, "resolu")
    .at(ev.micro - 0.6, POS_PODIUM_FAL, RY_FAL_PODIUM, "resolu")
    .at(ev.tuPars + 0.4, POS_PODIUM_FAL, RY_FAL_PODIUM, "sinistre")
    .at(ev.chanteNote + 0.9, POS_PODIUM_FAL, RY_FAL_PODIUM, "surpris")
    .at(ev.lacheMic, POS_PODIUM_FAL, RY_FAL_PODIUM, "effraye")
    .at(ev.clocheChante + 0.8, POS_PODIUM_FAL, RY_FAL_PODIUM, "vide");
  out.push(dep("fal", T_FAL, 0.2, E_FAL, eF.fin()));

  // ---------------- LE NARRATEUR : hall, sous-sol, bureau, souvenir, cour (indices), couloir, puits, estrade
  const eN0 = 0; // (la file du matin ci-dessus gère « nar » ; la suite est ajoutée plus bas)

  // ---------------- HALL ET CLASSE HAUTE (scène 2) : voix aiguës qui montent, voix graves qui descendent
  const hautKids = [0, 1, 2, 3, 4, 5];
  hautKids.forEach((i) => {
    const x = -2.4 + i * 0.95;
    const e = new Parcours()
      .at(ev.hall0 - 0.3, hl([x, 0, 1.2 + (i % 2) * 1.3]), NORD, "sourire")
      .va(ev.hall0 - 0.28, hl([x * 0.6, hEscalier(-2) , -2.1]), 4.4, NORD, "sourire")
      .va(ev.hall0 + 0.5 + i * 0.07, hl([x * 0.6, H_PALIER, -14.4]), 5.2, NORD, "sourire", COURSE)
      .saute(ev.haut0 - 0.1, ht([-13 + (i % 4) * 8.6, 0, -3 + Math.floor(i / 4) * 4.6 + 1.45]), NORD, "sourire", { mode: "assis", h: 1.3 });
    out.push(dep(`u${i + 1}`, tenueEleve(0, i + 1), 0.4 + i * 0.3, 0.8 + (i % 3) * 0.03, e.fin()));
  });
  // élèves déjà assis dans la classe haute (rangées du fond)
  for (let i = 0; i < 6; i++) {
    const c = i % 4;
    const r = 1 + Math.floor(i / 4);
    const e = new Parcours().at(ev.haut0 - 1.0, ht([-13 + c * 8.6 + (i === 5 ? 1.4 : 0), 0, -3 + r * 4.6 + 1.45]), NORD, i % 2 ? "apaise" : "sourire", { mode: "assis", h: 1.3 });
    out.push(dep(`w${i + 1}`, tenueEleve(0, i + 9), 0.2 + i * 0.5, 0.82 + (i % 3) * 0.03, e.fin()));
  }
  // voix graves : trois élèves gris glissent vers l'arche du sous-sol
  [0, 1, 2].forEach((i) => {
    const z0 = -3.4 - i * 1.4;
    const e = new Parcours()
      .at(ev.bas0 - 0.4, hl([-16 + i * 1.1, 0, z0 + 1.5]), OUEST, "triste")
      .va(ev.bas0 - 0.35, hl([-21.5, 0, PORTE_SS[2] + (i - 1) * 0.8]), 2.6, OUEST, "triste")
      .va(ev.bas0 + 3.0, hl([-30, 0, PORTE_SS[2] + (i - 1) * 0.8]), 2.2, OUEST, "triste");
    out.push(dep(`g${i + 1}`, tenueEleve(2, i + 2), 0.9 + i * 0.4, 0.8 + i * 0.03, e.fin()));
  });
  // le narrateur dans le hall (voix graves en bas, puis « Moi ») et sur l'escalier du sous-sol
  const eNar = out.find((h) => h.id === "nar")!;
  void eN0;
  {
    const e = new Parcours();
    eNar.etapes.forEach((s) => {
      e.e.push(s);
    });
    e.saute(ev.bas0 + 0.2, hl([-18.5, 0, PORTE_SS[2] + 4.2]), OUEST, "triste")
      .va(ev.bas0 + 0.25, hl([-21.2, 0, PORTE_SS[2] + 0.5]), 2.4, OUEST, "triste")
      .at(ev.moi0 + 1.0, hl([-21.2, 0, PORTE_SS[2] + 0.5]), OUEST, "triste")
      .va(ev.moi0 + 1.1, hl([-25.5, 0, PORTE_SS[2]]), 2.8, OUEST, "triste")
      .saute(ev.descend0 + 0.05, ss([-44.5, 7, 0]), EST, "triste")
      .va(ev.descend0 + 0.07, ss([-37, 3.6, 0]), 3.4, EST, "triste")
      // la classe des Grondements : il frotte un tableau pendant que d'autres déjeunent par terre
      .saute(ev.classe0, POS_CL_NAR, NORD, "triste")
      .at(ev.bureau0 - 0.3, POS_CL_NAR, NORD, "triste")
      // le bureau de M. Falsetto
      .saute(ev.bureau0, POS_BU_NAR, NORD, "triste")
      .at(ev.souvenir0 - 0.2, POS_BU_NAR, NORD, "triste")
      // fin du souvenir : devant le lit vide
      .saute(ev.note0 - 0.05, ch([-2.6, 0, -1.0]), OUEST, "triste")
      // retour dans la cour (matin) : devant le Diapason
      .saute(ev.presentIndice - 1.5, [0.0, 0, -6.5], NORD, "triste")
      .at(ev.presentIndice - 0.1, [0.0, 0, -6.5], NORD, "inquiet")
      .at(ev.present1 + 0.5, [0.0, 0, -6.5], NORD, "inquiet")
      // le soir : le couloir, la lanterne
      .saute(ev.corridor0, ss([16, 0, 0]), EST, "inquiet", { objet: "lanterne" })
      .va(ev.corridor0 + 0.02, ss([38, 0, 0]), 3.2, EST, "inquiet", { objet: "lanterne" })
      .saute(ev.porte0 - 0.05, ss([77, 0, 0]), EST, "curieux", { objet: "lanterne" })
      .va(ev.porte0 - 0.04, POS_PORTE_NAR, 2.4, EST, "curieux", { objet: "lanterne" })
      .at(ev.planches - 0.1, POS_PORTE_NAR, EST, "inquiet", { objet: "lanterne" })
      .at(ev.porteOuvre + 0.4, POS_PORTE_NAR, EST, "surpris", { objet: "lanterne" })
      .saute(ev.corde - 0.1, ss([94.5, 0, -1.2]), EST, "surpris", { objet: "lanterne" })
      .va(ev.corde, ss([98.2, 0, -2.4]), 2.4, EST, "surpris", { objet: "lanterne" })
      .saute(ev.initiales - 0.15, POS_PUITS_NAR, EST, "surpris", { objet: "lanterne" })
      .at(ev.pere + 1.4, POS_PUITS_NAR, EST, "larmes", { objet: "" })
      // l'estrade
      .saute(ev.appel0 - 0.1, POS_PODIUM_NAR, RY_NAR_PODIUM, "inquiet", { objet: "" })
      .at(ev.disPresent + 0.9, POS_PODIUM_NAR, RY_NAR_PODIUM, "resolu")
      .at(ev.chanteNote - 0.2, POS_PODIUM_NAR, RY_NAR_PODIUM, "resolu")
      .at(ev.chanteNote + 1.0, POS_PODIUM_NAR, RY_NAR_PODIUM, "apaise")
      .at(ev.clocheChante + 0.5, POS_PODIUM_NAR, RY_NAR_PODIUM, "larmes");
    eNar.etapes = e.fin();
  }

  // ---------------- LA CLASSE DES GRONDEMENTS (scène 3) : élèves gris assis par terre devant leur plateau
  const sols: Array<[number, number, number]> = [[-8.5, -3.6, 0.9], [-5.8, -2.0, 0.4], [-2.4, -5.4, -0.5], [0.8, -2.8, -1.2], [-4.4, 3.4, 2.4], [-9.6, 2.2, 2.6]];
  sols.forEach(([x, z, ry], i) => {
    const e = new Parcours().at(ev.classe0 - 0.5, ss([x, 0, z]), ry, i % 3 === 0 ? "vide" : "triste");
    out.push(dep(`z${i + 1}`, tenueEleve(2, i + 4), 0.6 + i * 0.45, 0.78 + (i % 3) * 0.04, e.fin()));
  });
  // un élève qui frotte aussi son tableau (au fond à gauche) et un qui porte une pile
  out.push(dep("z7", tenueEleve(2, 11), 1.3, 0.84, new Parcours().at(ev.classe0 - 0.5, ss([-20.2, 0, -8.5]), NORD, "vide").fin()));
  out.push(dep("z8", tenueEleve(2, 13), 1.9, 0.8, new Parcours().at(ev.classe0 - 0.5, ss([-11.0, 0, -8.5]), NORD, "triste").fin()));

  // ---------------- LE SOUVENIR (scène 4) : le petit garçon au lit, son père penché sur lui
  const eP = new Parcours()
    .at(ev.souvenir0, POS_LIT_PETIT, EST, "apaise", { mode: "allonge", h: H_LIT_PETIT })
    .at(ev.chantePere1 + 0.5, POS_LIT_PETIT, EST, "dort", { mode: "allonge", h: H_LIT_PETIT })
    .saute(ev.note0 - 0.2, CACHE, 0, "neutre");
  out.push(dep("petit", T_PETIT, 0.7, E_PETIT, eP.fin(), { sansClin: true }));
  const ePe = new Parcours()
    .at(ev.souvenir0, POS_PERE, NORD, "apaise")
    .at(ev.chantePere0, POS_PERE, NORD, "sourire")
    .at(ev.mort, POS_PERE, NORD, "triste");
  out.push(dep("pere", T_PERE, 0.4, E_PERE, ePe.fin(), { sansClin: true }));

  // ---------------- LES INDICES (scène 5) : la foule du matin qui fixe le zéro
  const foule: Array<[number, number, number]> = [[-3.2, -2.5, 0], [3.0, -3.0, 0], [-5.6, -0.2, 0], [5.4, -0.6, 0], [-2.0, 0.8, 0], [2.2, 0.6, 0], [-4.4, 2.6, 0], [4.2, 2.4, 0], [0.0, 3.4, 0], [-7.0, 2.6, 0], [7.2, 3.0, 0]];
  foule.forEach(([x, z], i) => {
    const e = new Parcours().at(ev.presentIndice - 2.0, [x, 0, -6.5 + z], Math.atan2(-x, -(z + 2.5)) + 0.0, "vide");
    out.push(dep(`m${i + 1}`, tenueEleve((i % 3) as 0 | 1 | 2, i + 20), 0.8 + i * 0.29, 0.8 + ((i * 7) % 5) * 0.03, e.fin()));
  });

  // ---------------- L'APPEL SOLENNEL : toute l'école en cercle
  RING.forEach((r) => {
    const e = new Parcours().at(ev.appel0 - 0.1, r.p, r.ry, r.n % 4 === 0 ? "curieux" : "neutre");
    out.push(dep(r.id, tenueEleve(r.palier, r.n + 30), 0.1 + r.n * 0.33, r.echelle, e.fin()));
  });

  // ---------------- LE PÈRE EN SURIMPRESSION DORÉE (très bref, dans le beffroi, à côté de la cloche)
  out.push(dep("pereOr", T_PERE, 0.5, E_PERE, new Parcours().at(ev.pereOr0, [-14.2, 42.1, -31], OUEST, "apaise").fin(), { fantome: true, sansClin: true }));

  // ---------------- la lueur du père dans la cloche n'est qu'un décor (voir Decor) ; la porte condamnée aussi
  void [CERCLE, CLASSE, PODIUM, ss, ht, hl, bu];
  return out;
}
