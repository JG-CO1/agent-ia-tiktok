/**
 * « Dans cet hôpital… » — acteurs et événements. Tout est calé sur les MOTS de la voix (`mot(scène, k)`), jamais sur des secondes fixes.
 * Chaque personnage suit une liste d'étapes (instant, lieu, attitude) : entre deux étapes distantes il marche (la phase de la marche suit la distance parcourue,
 * donc jamais de patinage) ; à l'arrêt il joue l'attitude de l'étape (fonction du temps : respiration, tête qui bouge). Les changements d'attitude sont fondus.
 * Lieux (monde.ts) : couloir (jour puis nuit), cantine, chambre, archives, souvenir (bloc opératoire), aile B, chambre de maman.
 * Lumière des bracelets : un bracelet s'allume quand SON sauveur est proche (distance entre les deux acteurs), jamais sur une minuterie.
 */
import type { V3 } from "../../geo";
import type { Emotion } from "../../textures";
import { melPose, type Pose, type Tenue } from "../../avatar";
import { borne } from "../../maths";
import type { Acteur } from "../../ville/foule";
import {
  alea, ai, ar, ca, cb, co, hRampe, ma, so, AR, CLE, MA, MERE_PIEDS, TIROIR, LITS_SO, CB, CHAISE_MA,
} from "./monde";
import {
  allongeDort, allongeEveille, assis, assisCommere, assisTriste, assiseLit, attrape, coeur, croise, ecrit, epingle, etreint, examine, fauteuil, fige, litBracelet, litNote, lampe,
  mainsBouche, mange, marche, marcheBas, marcheDoc, marchePlateau, marcheFurtive, courseAffolee, courseOuverte, montreBracelet, ouvre, parle, pointe, poingSerre, repos, sm, sommeil, teteBasse,
  tiroir, yawVers,
} from "./poses";

const PI = Math.PI;
export type Mv = "marche" | "bas" | "furtif" | "plateau" | "doc" | "course" | "affole" | "joie";
export type Act = (T: number, g: number, tl: number) => Pose;
export type Etape = {
  t: number;
  p: V3;
  ry?: number;
  act?: Act;
  mv?: Mv;
  emo?: Emotion;
  objet?: string;
  /** passage instantané (changement de lieu) : pas de marche entre l'étape précédente et celle-ci */
  saut?: boolean;
  /** personnage absent (hors champ) jusqu'à l'étape suivante */
  absent?: boolean;
  rx?: number;
  fauteuil?: boolean;
  /** durée du fondu depuis l'attitude précédente (s) */
  fond?: number;
};
export type Hab = { id: string; tenue: Tenue; echelle: number; graine: number; etapes: Etape[]; maigre?: boolean };
export type ActeurH = Acteur & { id: string; odo: number; marche: boolean; fauteuil: boolean; maigre: boolean };

const PHASE_PAR_UNITE = 2.86;
const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const dist2 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

// ------------------------------------------------------------------ Évaluation d'un acteur
const CUM = new WeakMap<Hab, number[]>();
function cumul(h: Hab): number[] {
  let c = CUM.get(h);
  if (!c) {
    c = [0];
    for (let i = 1; i < h.etapes.length; i++) {
      const a = h.etapes[i - 1];
      const b = h.etapes[i];
      c.push(c[i - 1] + (b.saut ? 0 : dist2(a.p, b.p)));
    }
    CUM.set(h, c);
  }
  return c;
}
function marchePose(mv: Mv | undefined, phase: number, vitesse: number): Pose {
  const m: Mv = mv ?? (vitesse > 4.8 ? "course" : "marche");
  switch (m) {
    case "bas": return marcheBas(phase);
    case "furtif": return marcheFurtive(phase);
    case "plateau": return marchePlateau(phase);
    case "doc": return marcheDoc(phase);
    case "course": return courseOuverte(phase * 0.8);
    case "joie": return courseOuverte(phase * 0.8);
    case "affole": return courseAffolee(phase * 0.8);
    default: return marche(phase);
  }
}
export function evaluer(h: Hab, T: number): ActeurH | null {
  const e = h.etapes;
  if (!e.length || T < e[0].t) return null;
  let i = e.length - 1;
  for (let k = 0; k < e.length - 1; k++) {
    if (T >= e[k].t && T < e[k + 1].t) {
      i = k;
      break;
    }
  }
  const a = e[i];
  const b = e[i + 1];
  const cum = cumul(h);
  const base = { tenue: h.tenue, graine: h.graine, echelle: h.echelle, fantome: false, sansClin: false, clinRapide: false, id: h.id, maigre: !!h.maigre };
  const objet = (() => {
    for (let k = i; k >= 0; k--) if (e[k].objet !== undefined) return e[k].objet || undefined;
    return undefined;
  })();
  // cap : celui du dernier déplacement (sauf cap imposé)
  const capAvant = () => {
    for (let k = i; k >= 0; k--) {
      const n = e[k + 1];
      if (n && !n.saut && dist2(e[k].p, n.p) > 0.05 && k < i + 1) return ryVers(e[k].p, n.p);
    }
    return 0;
  };
  if (a.absent && !(b && !b.saut && dist2(a.p, b.p) > 0.05)) return null;
  const grn = h.graine * 10;
  if (b && !b.saut && dist2(a.p, b.p) > 0.05 && T >= a.t) {
    const d = dist2(a.p, b.p);
    const k = borne((T - a.t) / (b.t - a.t));
    const p: V3 = [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k, a.p[2] + (b.p[2] - a.p[2]) * k];
    const cap = ryVers(a.p, b.p);
    const odo = cum[i] + d * k;
    const vit = d / (b.t - a.t);
    let pose = marchePose(b.mv ?? a.mv, odo * (PHASE_PAR_UNITE / h.echelle), vit);
    const reste = b.t - T;
    if (reste < 0.28) pose = melPose(pose, (b.act ?? ((TT, gg) => repos(TT, gg)))(T, grn, 0), 1 - reste / 0.28);
    let ry = cap;
    if (b.ry !== undefined && reste < 0.35) {
      let dd = b.ry - cap;
      while (dd > PI) dd -= 2 * PI;
      while (dd < -PI) dd += 2 * PI;
      ry = cap + dd * (1 - reste / 0.35);
    }
    return { ...base, p, ry, pose, emotion: a.emo ?? b.emo ?? "neutre", objet: (b.objet ?? a.objet) || objet, rx: 0, odo, marche: true, fauteuil: !!(b.fauteuil ?? a.fauteuil) };
  }
  // à l'arrêt
  const tl = T - a.t;
  const odo = cum[i];
  const act = a.act ?? ((TT: number, gg: number) => repos(TT, gg));
  let pose = act(T, grn, tl);
  const prec = e[i - 1];
  const fond = a.fond ?? 0.3;
  if (prec && !a.saut && tl < fond && !(dist2(prec.p, a.p) > 0.05)) pose = melPose((prec.act ?? ((TT: number, gg: number) => repos(TT, gg)))(T, grn, T - prec.t), pose, sm(tl / fond));
  const ry = a.ry ?? capAvant();
  return { ...base, p: a.p, ry, pose, emotion: a.emo ?? "neutre", objet, rx: a.rx ?? 0, odo, marche: false, fauteuil: !!a.fauteuil };
}

// ------------------------------------------------------------------ Bracelets
export const BR: Record<string, { texte: string; sauveur?: string }> = {
  kA: { texte: "DOCTEUR MOREL", sauveur: "doc" },
  kB: { texte: "PAPA", sauveur: "papaB" },
  kC: { texte: "MAMIE JO", sauveur: "mamie" },
  lila: { texte: "PAPA", sauveur: "pereL" },
  k4: { texte: "SON PÈRE" },
  k5: { texte: "TATA LÉA" },
  k6: { texte: "PAPY" },
  k7: { texte: "NOUNOU ZOÉ" },
  k8: { texte: "DOCTEUR ABDI" },
  tom: { texte: "SA SŒUR" },
  nar: { texte: "PERSONNE" },
  maman: { texte: "MON FILS" },
  kA2: { texte: "DOCTEUR MOREL" }, kB2: { texte: "PAPA" }, kC2: { texte: "MAMIE JO" }, k4b: { texte: "SON PÈRE" }, k7b: { texte: "NOUNOU ZOÉ" }, k8b: { texte: "DOCTEUR ABDI" }, lila2: { texte: "PAPA" }, tom2: { texte: "SA SŒUR" },
};

// ------------------------------------------------------------------ Tenues
const PEAUX = ["#E6B98F", "#D9A57B", "#B9805A", "#F0C9A4", "#8F5E3D"];
const enfant = (i: number, haut: string, bas: string, cheveux: string): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures: "#F2F2F2", cheveux });
export const T_NAR: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#A9CBE8", bas: "#A9CBE8", chaussures: "#E9E4D8", cheveux: "#3A2A1C" };
const T_LILA: Tenue = { genre: "figurant", peau: "#F0C9A4", haut: "#F4A3B6", bas: "#7AB6E0", chaussures: "#F2F2F2", cheveux: "#7A4A2A", longs: "#7A4A2A" };
const T_TOM: Tenue = enfant(2, "#6FB08A", "#456C93", "#1E1A18");
const T_DOC: Tenue = { genre: "figurant", peau: "#E0B38C", haut: "#7DB6C9", bas: "#3A4A5A", chaussures: "#2A2A2A", cheveux: "#8A8A8A", manteau: "#F7F8F6", lunettes: "#8FD0E8" };
const T_MAMIE: Tenue = { genre: "dame", peau: "#E3BE9C", haut: "#C86F8A", bas: "#5A4A5E", chaussures: "#4A3A3A", cheveux: "#C9C9C9" };
const T_PAPA: Tenue = { genre: "figurant", peau: "#C98F66", haut: "#5C7FAE", bas: "#3A3F4A", chaussures: "#2A2A2A", cheveux: "#2A1E16" };
const T_PERE: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#7A5A3E", bas: "#3A4A6A", chaussures: "#2A2A2A", cheveux: "#4A3020" };
const T_INF: Tenue = { genre: "figurant", peau: "#F0C9A4", haut: "#7FD0B8", bas: "#5FB8A0", chaussures: "#F7F7F7", cheveux: "#5A3A22", longs: "#5A3A22" };
const T_INF2: Tenue = { genre: "figurant", peau: "#C98F66", haut: "#8FD6E8", bas: "#6BBFD4", chaussures: "#F7F7F7", cheveux: "#1E1A18" };
const T_INF3: Tenue = { genre: "figurant", peau: "#E0B38C", haut: "#7FD0B8", bas: "#5FB8A0", chaussures: "#F7F7F7", cheveux: "#8A5A2A", longs: "#8A5A2A" };
const T_MAMAN: Tenue = { genre: "figurant", peau: "#E8C4A0", haut: "#DDEEF4", bas: "#DDEEF4", chaussures: "#E9E4D8", cheveux: "#5A3A22" };
const T_CHIR: Tenue = { genre: "figurant", peau: "#E0B38C", haut: "#7FC3A8", bas: "#6BB398", chaussures: "#EDEDED", cheveux: "#3A3A3A", capuche: "#7FC3A8", lunettes: "#CFE8F0" };

// ------------------------------------------------------------------ Événements (instants des mots)
export type Ev = Record<string, number>;
export function evenements(mot: (s: number, k: number) => number): Ev {
  const s = (i: number) => mot(i, 0);
  return {
    s0: s(0), s1: s(1), s2: s(2), s3: s(3), s4: s(4), s5: s(5), s6: s(6), s7: s(7), s8: s(8),
    // S1 : la règle
    poignet: mot(0, 7), docteur: mot(0, 19), papa: mot(0, 21), mamie: mot(0, 22), sur: mot(0, 24), bracelet0: mot(0, 26), ecrit0: mot(0, 30), personne0: mot(0, 32),
    // S2 : les bracelets
    portes: s(1) + 0.55, allument: mot(1, 7), passe: mot(1, 11), lilaMot: mot(1, 14), brille: mot(1, 15), pereMot: mot(1, 18), mien: mot(1, 20), noir: mot(1, 22),
    // S3 : le rejet
    regardent: mot(2, 3), personneDit: mot(2, 8), pris: mot(2, 14), cantine: mot(2, 20), plateau: mot(2, 24), seul: mot(2, 26),
    // S4 : maman
    maman: mot(3, 0), depuis: mot(3, 4), mois: mot(3, 6), trouve: mot(3, 8), dessin: mot(3, 11), chaque: mot(3, 15), infirmieres: mot(3, 18), lesInf: mot(3, 17), baissent: mot(3, 19), occupee: mot(3, 27),
    // S5 : l'archive
    nuit: mot(4, 1), vole: mot(4, 3), cle: mot(4, 5), archive: mot(4, 7), dossier: mot(4, 9), note: mot(4, 12), lit: mot(4, 17), donneuse: mot(4, 19), mere: mot(4, 22), surBr: mot(4, 23), ecrire: mot(4, 26), personne5: mot(4, 27),
    // S6 : la phrase
    verso: mot(5, 0), phrase: mot(5, 3), doit: mot(5, 11), porte: mot(5, 18), mamanMot: mot(5, 24), moitie: mot(5, 28), foie: mot(5, 31), demande: mot(5, 35), cache: mot(5, 39),
    // S7 : l'aile B
    cours: mot(6, 1), aileB: mot(6, 3), mamanDort: mot(6, 5), branchee: mot(6, 7), maigre: mot(6, 12), souvenirs: mot(6, 16), elle: mot(6, 17), occupee7: mot(6, 20), remettait: mot(6, 23), moi: mot(6, 28),
    // S8 : son bracelet
    sonBr: mot(7, 1), brille8: mot(7, 2), doree: mot(7, 5), ecritMot: mot(7, 9), mon: mot(7, 11), fils: mot(7, 12), ouvre: mot(7, 14), yeux: mot(7, 16), tu: mot(7, 18), rien: mot(7, 22), murmure: mot(7, 24),
    // S9 : le stylo
    barre: mot(8, 1), perso9: mot(8, 2), ecritS: mot(8, 5), maman9: mot(8, 7), mon9: mot(8, 8), bracelet9: mot(8, 9), allume: mot(8, 11), aussi: mot(8, 12), sien: mot(8, 16), et: mot(8, 17), toi: mot(8, 18), vie: mot(8, 23), remercie: mot(8, 27),
  };
}

// ------------------------------------------------------------------ Attitudes réutilisables
const kk = (T: number, pts: Array<[number, number]>) => {
  if (T <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (T <= pts[i][0]) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      return v0 + (v1 - v0) * sm((T - t0) / Math.max(1e-6, t1 - t0));
    }
  }
  return pts[pts.length - 1][1];
};
const HB = 0.88; // bassin d'un enfant (0,8) assis sur un banc
const HT = 0.83; // idem à la cantine
const HL = 1.85; // idem sur un lit (matelas à 1,3)
const R: Act = (T, g) => repos(T, g);

export function construire(mot: (s: number, k: number) => number): { habitants: Hab[]; ev: Ev } {
  const ev = evenements(mot);
  const H: Hab[] = [];
  const add = (id: string, tenue: Tenue, echelle: number, graine: number, etapes: Etape[], maigre = false) => H.push({ id, tenue, echelle, graine, etapes: etapes.sort((a, b) => a.t - b.t), maigre });
  const lieuNar = co(-19.5, 0, 0.4);

  // ================================================================= Le narrateur
  const montreNar: Act = (T, g) => {
    const k = kk(T, [[0, 1], [1.0, 1], [2.0, 0], [ev.sur - 0.1, 0], [ev.sur + 0.5, 1], [ev.s1, 1], [ev.s1 + 0.6, 0.6], [ev.mien - 0.2, 0.3]]);
    return melPose(repos(T, g, 0.1), montreBracelet(T, g, 1, 0.05), k);
  };
  const regardeBr: Act = (T, g) => melPose(litBracelet(T, g, 1), poingSerre(T, g, 1), kk(T, [[ev.noir - 0.3, 0], [ev.noir + 0.3, 1]]));
  const rejete: Act = (T, g) => poingSerre(T, g, 1);
  const cible = co(-26, 0, -4);
  const nar: Etape[] = [
    { t: 0, p: lieuNar, ry: 0, act: montreNar, emo: "neutre" },
    { t: ev.mien - 0.3, p: lieuNar, ry: 0, act: regardeBr, emo: "triste", fond: 0.5 },
    { t: ev.s2, p: lieuNar, ry: 0, act: (T, g) => fige(T, g, yawVers(lieuNar, 0, cible) * 0.6, 0.35), emo: "triste", fond: 0.5 },
    // la cantine : plateau en mains, puis seul au bout de la table
    { t: ev.cantine - 0.1, p: ca(-12.5, 0, -6.2), ry: ryVers(ca(-12.5, 0, -6.2), ca(-15.5, 0, -4.0)), act: (T, g) => melPose(repos(T, g, 0), marchePlateau(0.2), 1), saut: true, objet: "plateau", mv: "plateau", emo: "triste" },
    { t: ev.cantine + 0.9, p: ca(-14.6, 0, -4.4), mv: "plateau" },
    { t: ev.cantine + 1.25, p: ca(-15.5, 0, -4.0), mv: "plateau" },
    { t: ev.plateau + 0.35, p: ca(-15.5, 0, -3.0), ry: 0, act: (T, g) => assisTriste(T, g, HT, 0), objet: "", emo: "triste" },
    // la chambre : le dessin sous la porte
    { t: ev.maman - 0.02, p: cb(-6.55, 0, -4.7), ry: PI / 2, act: (T, g) => assiseLit(T, g, HL, -1.05 + Math.sin(T * 0.7) * 0.05), saut: true, emo: "triste" },
    { t: ev.trouve + 0.1, p: cb(-6.55, 0, -4.7), ry: PI / 2, act: (T, g) => assiseLit(T, g, HL, -1.0), emo: "curieux" },
    { t: ev.chaque - 0.04, p: cb(7.9, 0, -3.1), ry: PI / 2, act: (T, g, tl) => epingle(T, g, sm(tl / 0.5)), saut: true, objet: "dessin", emo: "triste" },
    { t: ev.chaque + 0.5, p: cb(7.9, 0, -3.1), ry: PI / 2, act: (T, g) => fige(T, g, 0.2, 0.4), objet: "", emo: "triste" },
    // le couloir : les infirmières baissent les yeux
    { t: ev.lesInf - 0.08, p: co(3.2, 0, 0.1), ry: -PI / 2, act: (T, g) => fige(T, g, 0.3 * Math.sin(T * 0.8), 0.15), saut: true, emo: "inquiet" },
    // la nuit : le poste des infirmières
    { t: ev.s4, p: co(26.7, 0, 3.2), ry: -1.2, act: (T, g) => marcheFurtive(T * 2.2), saut: true, mv: "furtif", emo: "inquiet", fond: 0.01 },
    { t: ev.cle - 0.17, p: co(23.35, 0, 4.0), ry: 0, act: (T, g, tl) => attrape(T, g, sm(tl / 0.25)), emo: "resolu", mv: "furtif" },
    { t: ev.cle + 0.6, p: co(23.35, 0, 4.0), ry: 0, act: (T, g, tl) => attrape(T, g, 1 - sm(tl / 0.3)), objet: "cle", emo: "resolu" },
    { t: ev.archive + 0.6, p: co(23.35, 0, 4.0), ry: ryVers(co(23.35, 0, 4.0), co(26.5, 0, 1.0)), act: (T, g) => repos(T, g, 0.3), objet: "cle" },
    // la rampe de service, puis les archives
    { t: mot(4, 8) - 0.05, p: ar(-26, hRampe(-26), 0), ry: PI / 2, act: R, saut: true, objet: "lampe", mv: "affole", emo: "effraye" },
    { t: ev.dossier + 0.6, p: ar(-14.5, hRampe(-14.5), 0), ry: PI / 2, mv: "affole", objet: "lampe" },
    { t: ev.note - 0.1, p: ar(TIROIR.x, 0, -2.3), ry: 0, act: (T, g, tl) => tiroir(T, g, sm(tl / 0.25)), saut: true, emo: "resolu", objet: "" },
    { t: ev.note + 0.25, p: ar(TIROIR.x, 0, -2.3), ry: 0, act: (T, g, tl) => tiroir(T, g, 1 - 0.4 * sm(tl / 0.5)), objet: "dossier", emo: "resolu" },
    { t: ev.note + 0.75, p: ar(TIROIR.x, 0, -2.3), ry: 0, act: (T, g) => litNote(T, g, 1), objet: "feuille", emo: "inquiet" },
    // il recule d'un pas de la rangée pour lire : la caméra peut se placer entre lui et les classeurs, face à la feuille
    { t: ev.lit - 0.08, p: ar(TIROIR.x, 0, -3.6), ry: 0, act: (T, g) => litNote(T, g, 1), saut: true, objet: "feuille", emo: "inquiet" },
    { t: ev.verso + 0.1, p: ar(TIROIR.x, 0, -3.6), ry: 0, act: (T, g, tl) => litNote(T, g, 1 + sm(tl / 2.5) * 0), objet: "feuille2", emo: "larmes" },
    // l'aile B
    { t: ev.s6, p: ai(60, 0, 0), ry: PI / 2, act: R, saut: true, mv: "affole", objet: "", emo: "effraye" },
    { t: ev.mamanDort - 0.1, p: ai(68, 0, 0), ry: PI / 2, mv: "affole" },
    { t: ev.mamanDort - 0.05, p: ai(193.3, 0, 0.0), ry: PI / 2, act: R, saut: true, mv: "affole", emo: "effraye" },
    { t: ev.mamanDort + 0.65, p: ai(197.4, 0, 0.0), ry: PI / 2, mv: "affole", act: (T, g) => fige(T, g, 0, 0.1) },
    // la chambre de maman
    { t: ev.branchee - 0.06, p: ma(0.3, 0, 3.0), ry: PI, act: R, saut: true, emo: "inquiet", mv: "marche" },
    { t: ev.maigre + 0.1, p: ma(1.9, 0, -2.5), ry: PI, mv: "marche" },
    { t: ev.maigre + 1.7, p: ma(2.05, 0, -5.55), ry: -PI / 2, act: (T, g) => coeur(T, g, 0.5), emo: "larmes" },
    { t: ev.occupee7, p: ma(2.05, 0, -5.55), ry: -PI / 2, act: (T, g) => mainsBouche(T, g, 0.4), emo: "larmes" },
    { t: ev.remettait - 0.25, p: ma(CHAISE_MA[0], 0, CHAISE_MA[2]), ry: -PI / 2, act: (T, g) => assis(T, g, 1.0, 0.5), emo: "larmes" },
    { t: ev.sonBr, p: ma(CHAISE_MA[0], 0, CHAISE_MA[2]), ry: -PI / 2, act: (T, g) => assis(T, g, 1.0, 0.5, 0.08), emo: "larmes" },
    // le stylo
    { t: ev.s8, p: ma(CHAISE_MA[0], 0, CHAISE_MA[2]), ry: -PI / 2, act: (T, g) => ecrit(T, g), objet: "stylo", emo: "resolu" },
    { t: ev.maman9 + 0.9, p: ma(CHAISE_MA[0], 0, CHAISE_MA[2]), ry: -PI / 2, act: (T, g) => assis(T, g, 1.0, 0.4), objet: "", emo: "larmes" },
    { t: ev.aussi - 0.4, p: ma(1.95, 0, -5.9), ry: -PI / 2, act: (T, g, tl) => melPose(assis(T, g, 1.0), { ...etreint(T, g, 1, 1, 0.25), torse: 1.0, y: -0.15 }, sm(tl / 0.6)), emo: "larmes", fond: 0.5 },
    // la fin : le couloir doré
    { t: ev.et - 0.08, p: co(-19.5, 0, 0.6), ry: 0, act: (T, g) => melPose(repos(T, g, 0), montreBracelet(T, g, 1, 0), 0.65), saut: true, emo: "sourire", fond: 0.01 },
    { t: ev.vie, p: co(-19.5, 0, 0.6), ry: 0, act: (T, g) => melPose(repos(T, g, 0), montreBracelet(T, g, 1, 0), 0.65), emo: "apaise" },
  ];
  add("nar", T_NAR, 0.8, 0.31, nar);

  // ================================================================= Les enfants du banc (bracelets à nom)
  const montrent = (T: number) => kk(T, [[1.7, 0], [2.2, 1], [ev.sur - 0.2, 1], [ev.sur + 0.3, 0.3], [ev.s1 + 0.9, 0.3], [ev.portes + 1.2, 1], [ev.mien + 0.4, 1], [ev.mien + 0.9, 0], [ev.s2 + 0.1, 0]]);
  const banc = (id: string, tenue: Tenue, gr: number, x: number, z: number, retard: number, xc: number) => {
    const p = co(x, 0, z);
    const regard = (T: number) => yawVers(p, 0, lieuNar) * sm((T - ev.regardent - retard) / 0.45);
    const baseA: Act = (T, g) => {
      const base = assisCommere(T, g, HB, regard(T));
      const mont = melPose(assis(T, g, HB, 0.1 * Math.sin(T * 0.5 + g)), montreBracelet(T, g, 1, 0), 0);
      const k = montrent(T);
      const a = assis(T, g, HB, 0.1 * Math.sin(T * 0.5 + g));
      const m = montreBracelet(T, g, 1, 0);
      // assis avec le poignet levé : on garde les jambes et le bassin de la pose assise
      const lev: Pose = { ...a, brasG: { ...m.brasG, x: -1.0, z: 0.35, pli: -1.9 }, torse: 0.02, tete: [0.0 + 0.1 * Math.sin(T * 0.6 + g), 0.12] };
      void mont;
      return T < ev.regardent + retard - 0.05 ? melPose(a, lev, k) : melPose(lev, base, sm((T - ev.regardent - retard) / 0.4));
    };
    add(id, tenue, 0.8, gr, [{ t: 0, p, ry: 0, act: baseA, emo: "neutre" }, { t: ev.cantine - 0.1, p: ca(xc, 0, -3.0), ry: 0, act: (T, g) => assisCommere(T, g, HT, 0.7 * Math.sin(T * 0.4 + g)), saut: true, emo: "neutre" }]);
  };
  banc("kA", enfant(0, "#F2C94C", "#4A6FA5", "#2A1E16"), 0.4, -26.7, -4.2, 0.0, 8.0);
  banc("kB", enfant(1, "#EF8E6B", "#556B8E", "#4A2E1A"), 0.8, -25.4, -4.2, 0.15, 9.4);
  banc("kC", enfant(3, "#8ECBA8", "#7A5A8A", "#B07A3A"), 1.2, -24.1, -4.2, 0.3, 10.8);
  banc("k4", enfant(4, "#7FA8E0", "#3A4A6A", "#1A1614"), 1.6, -22.9, -4.2, 0.45, 12.2);
  // deuxième banc : deux enfants
  const banc2 = (id: string, tenue: Tenue, gr: number, x: number, retard: number, xc: number) => {
    const p = co(x, 0, -4.2);
    const regard = (T: number) => yawVers(p, 0, lieuNar) * sm((T - ev.regardent - retard) / 0.45);
    add(id, tenue, 0.8, gr, [
      { t: 0, p, ry: 0, act: (T, g) => (T < ev.regardent + retard ? assis(T, g, HB, 0.2 * Math.sin(T * 0.5 + g), 0.1) : assisCommere(T, g, HB, regard(T))), emo: "neutre" },
      { t: ev.cantine - 0.1, p: ca(xc, 0, 3.0), ry: PI, act: (T, g) => assisCommere(T, g, HT, 0.7 * Math.sin(T * 0.4 + g)), saut: true },
    ]);
  };
  banc2("k5", enfant(2, "#C9A0DC", "#4A6FA5", "#5A3A22"), 2.0, -16.0, 0.2, 8.4);
  banc2("k6", enfant(0, "#F29C6B", "#3A5A7A", "#C98A3A"), 2.4, -14.6, 0.35, 9.8);

  // enfants debout : deux qui croisent les bras, un qui pointe du doigt
  const debout = (id: string, tenue: Tenue, gr: number, p0: V3, mode: "croise" | "pointe", xc: number, cote: 1 | -1) => {
    const p = co(p0[0], 0, p0[2]);
    const ry = ryVers(p, lieuNar);
    const regard = (T: number) => sm((T - ev.regardent - gr * 0.05) / 0.4);
    add(id, tenue, 0.8, gr, [
      {
        t: 0, p, ry: PI * 0.9 - gr * 0.4,
        act: (T, g, tl) => (T < ev.regardent ? repos(T, g, 0.3 * Math.sin(T * 0.5 + g)) : melPose(repos(T, g, 0), mode === "croise" ? croise(T, g, yawVers(p, ry, lieuNar) * 0.5, -0.05) : pointe(T, g, 0, 1), sm((T - ev.regardent - 0.05 * gr) / 0.5))) ,
        emo: "neutre",
      },
      { t: ev.regardent - 0.01, p, ry, act: (T, g) => (mode === "croise" ? croise(T, g, 0.1, -0.05) : T < ev.personneDit - 0.1 ? croise(T, g, 0, -0.05) : pointe(T, g, 0, sm((T - ev.personneDit + 0.1) / 0.35))), emo: "colere", fond: 0.5 },
      { t: ev.cantine - 0.1, p: ca(xc, 0, cote * 3.0), ry: cote > 0 ? PI : 0, act: (T, g) => assisCommere(T, g, HT, 0.7 * Math.sin(T * 0.4 + g)), saut: true, emo: "neutre" },
    ]);
    void regard;
  };
  debout("k7", enfant(1, "#6BC4C9", "#4A5A7A", "#2A1E16"), 2.8, [-16.8, 0, -1.6], "croise", 11.2, 1);
  debout("k8", enfant(3, "#E57A8A", "#5A6A8A", "#4A2E1A"), 3.2, [-18.2, 0, -2.5], "pointe", 12.6, 1);

  // Lila (plâtre) : elle attend, puis court dans les bras de son père, puis se tourne vers le narrateur
  const lp = co(-9.0, 0, 0.9);
  const pereP = co(-15.0, 0, 0.9);
  const lilaP2 = co(-14.4, 0, 0.9);
  add("lila", T_LILA, 0.8, 4.1, [
    { t: 0, p: lp, ry: -PI / 2, act: (T, g) => melPose(repos(T, g, 0.2 * Math.sin(T * 0.4)), montreBracelet(T, g, 1, 0), kk(T, [[1.8, 0], [2.3, 0.85], [ev.sur - 0.1, 0.85], [ev.sur + 0.4, 0]])), emo: "neutre" },
    { t: ev.brille - 0.4, p: lp, ry: -PI / 2, act: (T, g) => litBracelet(T, g, 1), emo: "surpris", fond: 0.2 },
    { t: ev.brille, p: lp, ry: -PI / 2, act: (T, g) => ouvre(T, g, 1), emo: "sourire", fond: 0.2 },
    { t: ev.pereMot + 0.4, p: lilaP2, ry: -PI / 2, mv: "joie", emo: "sourire" },
    { t: ev.pereMot + 0.7, p: lilaP2, ry: -PI / 2, act: (T, g) => etreint(T, g, 1, -1, 0), emo: "sourire", fond: 0.2 },
    { t: ev.s2 - 0.3, p: lilaP2, ry: -PI / 2, act: (T, g) => etreint(T, g, 1, -1, 0), emo: "sourire" },
    { t: ev.s2 + 0.9, p: lilaP2, ry: ryVers(lilaP2, lieuNar), act: (T, g) => croise(T, g, 0.1, -0.05), emo: "colere" },
    { t: ev.cantine - 0.1, p: ca(14.0, 0, -3.0), ry: 0, act: (T, g) => assisCommere(T, g, HT, 0.7 * Math.sin(T * 0.4 + g)), saut: true },
  ]);
  // Tom en fauteuil roulant
  const t0 = co(-7.0, 0, 2.6);
  const t1 = co(-11.5, 0, 2.8);
  add("tom", T_TOM, 0.8, 4.7, [
    { t: 0, p: t0, ry: -PI / 2, act: (T, g) => fauteuil(T, g, 1.0, 0.3 * Math.sin(T * 0.5 + g), 0.05), fauteuil: true, emo: "neutre" },
    { t: 0.8, p: t0, ry: -PI / 2, act: (T, g) => fauteuil(T, g, 1.0, 0.3 * Math.sin(T * 0.5 + g), 0.05), fauteuil: true },
    { t: 6.8, p: t1, ry: -PI / 2, act: (T, g) => fauteuil(T, g, 1.0, 0.2 * Math.sin(T * 0.5 + g), 0.05), fauteuil: true, mv: "marche" },
    { t: ev.regardent, p: t1, ry: ryVers(t1, lieuNar), act: (T, g) => fauteuil(T, g, 1.0, 0.4, 0.0), fauteuil: true, emo: "inquiet" },
    { t: ev.cantine - 0.1, p: ca(18.4, 0, 0.2), ry: -PI / 2, act: (T, g) => fauteuil(T, g, 1.0, 0.3 * Math.sin(T * 0.5 + g), 0.05), fauteuil: true, saut: true },
  ]);

  // ================================================================= Les adultes qui font briller les bracelets
  const pAdultes = co(-39.0, 0, 0.0);
  const faceBanc = PI;
  const adulte = (id: string, tenue: Tenue, gr: number, retard: number, x: number, z: number, act: Act) => {
    const dep = co(-39.4, 0, 0.3 + gr * 0.2);
    void pAdultes;
    add(id, tenue, 1, gr, [
      { t: ev.portes + retard, p: dep, ry: PI / 2, act: R },
      { t: ev.portes + retard + 0.1, p: dep, ry: PI / 2, act: R },
      { t: ev.portes + retard + 3.0 + retard * 1.5, p: co(x, 0, z), ry: faceBanc, mv: "marche", act },
      { t: ev.s2 + 0.2, p: co(x, 0, z), ry: faceBanc, act },
      { t: ev.cantine - 0.1, p: co(-38, 0, z), absent: true, saut: true },
    ]);
  };
  adulte("doc", T_DOC, 5.1, 0.0, -26.9, -2.5, (T, g) => parle(T, g, 0.05, 0.1));
  adulte("papaB", T_PAPA, 5.6, 0.25, -25.5, -2.3, (T, g) => melPose(repos(T, g, 0.1), ouvre(T, g, 1), 0.6));
  adulte("mamie", T_MAMIE, 5.9, 0.5, -24.2, -2.4, (T, g) => melPose(repos(T, g, 0.1), coeur(T, g, 0.1), 0.8));
  // le père de Lila : arrive vite par la double porte, s'agenouille presque, serre sa fille
  add("pereL", T_PERE, 1, 6.3, [
    { t: ev.s1 - 0.2, p: co(-39.4, 0, 0.7), ry: PI / 2, act: R },
    { t: ev.pereMot + 0.2, p: pereP, ry: PI / 2, mv: "marche", act: (T, g) => ouvre(T, g, 1) },
    { t: ev.pereMot + 0.7, p: pereP, ry: PI / 2, act: (T, g) => etreint(T, g, 1, 1, 0.1), emo: "sourire", fond: 0.25 },
    { t: ev.s2 + 0.9, p: pereP, ry: ryVers(pereP, lieuNar), act: (T, g) => melPose(repos(T, g, 0.2), croise(T, g, 0.2, 0), 0.7), emo: "colere" },
    { t: ev.cantine - 0.1, p: co(-38, 0, 0.5), absent: true, saut: true },
  ]);

  // ================================================================= La cantine : le brouhaha des autres (déjà posés dans les enfants)

  // ================================================================= Les infirmières
  const nurseP = (x: number, z: number) => co(x, 0, z);
  add("inf1", T_INF, 1, 7.1, [
    { t: ev.infirmieres - 0.2, p: nurseP(11, -1.4), ry: -PI / 2, act: R, saut: true, mv: "bas" },
    { t: ev.occupee - 0.4, p: nurseP(-0.4, -1.7), ry: -PI / 2, mv: "bas", act: (T, g) => teteBasse(T, g, 0.1) },
    { t: ev.occupee + 1.2, p: nurseP(-0.4, -1.7), ry: -PI / 2, act: (T, g) => teteBasse(T, g, 0.1), emo: "triste" },
    { t: ev.s4 - 0.01, p: nurseP(-0.4, -1.7), absent: true },
  ]);
  add("inf2", T_INF2, 1, 7.5, [
    { t: ev.infirmieres + 0.2, p: nurseP(-9, 1.5), ry: PI / 2, act: R, saut: true, mv: "bas" },
    { t: ev.occupee + 0.2, p: nurseP(6.2, 1.5), ry: PI / 2, mv: "bas", act: (T, g) => teteBasse(T, g, 0) },
    { t: ev.occupee + 1.8, p: nurseP(9, 1.5), ry: PI / 2, mv: "bas", act: (T, g) => teteBasse(T, g, 0) },
    { t: ev.s4 - 0.01, p: nurseP(9, 1.5), absent: true },
  ]);
  // la nuit : l'infirmière endormie au poste ; dans l'aile B, deux infirmières qui suivent, la tête basse
  add("inf3", T_INF3, 1, 8.2, [
    { t: ev.s4 - 0.01, p: co(17.4, 0, 3.75), ry: 0, act: (T, g) => sommeil(T, g, 1.2), emo: "dort" },
    { t: ev.cantine + 9, p: co(17.4, 0, 3.75), ry: 0, act: (T, g) => sommeil(T, g, 1.2), emo: "dort" },
    { t: ev.s5, p: co(17.4, 0, 3.75), absent: true },
  ]);
  add("inf4", T_INF, 1, 8.6, [
    { t: ev.mamanDort + 0.5, p: ma(-0.9, 0, 10.4), ry: PI, act: (T, g) => teteBasse(T, g, 0), saut: true, emo: "triste" },
    { t: ev.s7 + 9, p: ma(-0.9, 0, 10.4), ry: PI, act: (T, g) => teteBasse(T, g, 0), emo: "triste" },
    { t: ev.s8, p: ma(-0.9, 0, 10.4), absent: true },
  ]);
  add("inf5", T_INF2, 1, 8.9, [
    { t: ev.mamanDort + 0.5, p: ma(0.9, 0, 10.9), ry: PI, act: (T, g) => teteBasse(T, g, 0), saut: true, emo: "triste" },
    { t: ev.s7 + 9, p: ma(0.9, 0, 10.9), ry: PI, act: (T, g) => teteBasse(T, g, 0), emo: "triste" },
    { t: ev.s8, p: ma(0.9, 0, 10.9), absent: true },
  ]);

  // ================================================================= Le souvenir : maman et le petit garçon, côte à côte
  const mereSo = so(LITS_SO.mere.x, 1.9 + 0.23, -0.6);
  const filsSo = so(LITS_SO.fils.x, 1.55 + 0.25 * 0.55, -0.35);
  add("mamanS", { ...T_MAMAN, haut: "#8CCFB6", bas: "#8CCFB6" }, 1, 9.1, [
    { t: ev.mamanMot - 0.1, p: mereSo, ry: 0, rx: -PI / 2, act: (T, g) => allongeEveille(T, g, 0.6, 0.0), saut: true, emo: "apaise" },
    { t: ev.cache + 1.5, p: mereSo, absent: true },
  ], true);
  add("bb", { ...T_NAR, haut: "#A9CBE8", bas: "#A9CBE8" }, 0.55, 9.4, [
    { t: ev.mamanMot - 0.1, p: filsSo, ry: 0, rx: -PI / 2, act: (T, g) => allongeEveille(T, g, -0.6, 0.0), saut: true, emo: "dort" },
    { t: ev.cache + 1.5, p: filsSo, absent: true },
  ]);
  add("chir", T_CHIR, 1, 9.7, [
    { t: ev.mamanMot - 0.1, p: so(0.3, 0, 2.0), ry: PI, act: (T, g) => parle(T, g, 0.0, 0.15), saut: true },
    { t: ev.cache + 1.5, p: so(0.3, 0, 2.0), absent: true },
  ]);

  // ================================================================= Maman (maigre) : dort, se réveille, s'enlace ; puis dans le couloir doré
  const mm = ma(MERE_PIEDS[0], MERE_PIEDS[1], MERE_PIEDS[2]);
  add("maman", T_MAMAN, 1, 9.9, [
    { t: ev.mamanDort - 0.5, p: mm, ry: 0, rx: -PI / 2, act: (T, g) => allongeDort(T, g), emo: "dort", saut: true },
    { t: ev.ouvre - 0.1, p: mm, ry: 0, rx: -PI / 2, act: (T, g, tl) => allongeEveille(T, g, 0.9 * sm(tl / 1.2), sm(tl / 2.0)), emo: "dort", fond: 0.3 },
    { t: ev.ouvre + 0.45, p: mm, ry: 0, rx: -PI / 2, act: (T, g, tl) => allongeEveille(T, g, 0.9, 0.5 + 0.5 * sm(tl / 1.5)), emo: "apaise" },
    { t: ev.aussi - 0.4, p: mm, ry: 0, rx: -PI / 2, act: (T, g, tl) => ({ ...allongeEveille(T, g, 0.7, 1), brasG: { x: -1.5 * sm(tl / 0.5), z: 0.55, pli: -0.2 }, brasD: { x: -1.5 * sm(tl / 0.5), z: 0.55, pli: -0.2 } }), emo: "apaise" },
    { t: ev.et - 0.08, p: co(-17.8, 0, 0.6), ry: -PI / 2, act: (T, g) => fauteuil(T, g, 1.0, -0.3, 0.05), fauteuil: true, saut: true, emo: "apaise", fond: 0.01 },
    { t: ev.vie, p: co(-17.8, 0, 0.6), ry: -PI / 2, act: (T, g) => fauteuil(T, g, 1.0, -0.3, 0.05), fauteuil: true, emo: "apaise" },
  ], true);

  // ================================================================= Le couloir doré : les enfants regardent le narrateur autrement
  const fin = (id: string, tenue: Tenue, gr: number, p: V3, yawBase: number, act: (T: number, g: number, p: V3) => Pose, ry?: number) => {
    add(id, tenue, 0.8, gr, [
      { t: ev.et - 0.08, p, ry: ry ?? ryVers(p, co(-19.5, 0, 0.6)), act: (T, g) => act(T, g, p), saut: true, emo: "sourire", fond: 0.01 },
    ]);
    void yawBase;
  };
  const rec = co(-19.5, 0, 0.6);
  const tourneVers = (p: V3, ry: number) => (T: number) => yawVers(p, ry, rec) * sm((T - ev.et) / 0.5);
  const kidFin = (id: string, tenue: Tenue, gr: number, x: number, z: number, type: "assis" | "debout" | "saluer") => {
    const p = co(x, 0, z);
    const ry = type === "assis" ? 0 : ryVers(p, rec);
    fin(id, tenue, gr, p, 0, (T, g) => {
      if (type === "assis") return assis(T, g, HB, yawVers(p, 0, rec) * sm((T - ev.et) / 0.5), 0.0);
      if (type === "saluer") return melPose(repos(T, g, 0), { ...ouvre(T, g, 1), brasD: { x: -2.6 + 0.2 * Math.sin(T * 5 + g), z: 0.15, pli: -0.2 }, brasG: { x: 0.05, z: 0.1, pli: -0.1 }, tete: [0, -0.1] }, 0.9);
      return melPose(repos(T, g, 0), coeur(T, g, tourneVers(p, ry)(T)), 0.7);
    }, ry);
  };
  kidFin("kA2", enfant(0, "#F2C94C", "#4A6FA5", "#2A1E16"), 0.4, -26.7, -4.2, "assis");
  kidFin("kB2", enfant(1, "#EF8E6B", "#556B8E", "#4A2E1A"), 0.8, -25.4, -4.2, "assis");
  kidFin("kC2", enfant(3, "#8ECBA8", "#7A5A8A", "#B07A3A"), 1.2, -24.1, -4.2, "assis");
  kidFin("k4b", enfant(4, "#7FA8E0", "#3A4A6A", "#1A1614"), 1.6, -22.9, -4.2, "assis");
  kidFin("k7b", enfant(1, "#6BC4C9", "#4A5A7A", "#2A1E16"), 2.8, -16.2, -1.4, "saluer");
  kidFin("k8b", enfant(3, "#E57A8A", "#5A6A8A", "#4A2E1A"), 3.2, -15.2, 1.9, "debout");
  fin("lila2", T_LILA, 4.1, co(-21.8, 0, 2.2), 0, (T, g) => melPose(repos(T, g, 0), coeur(T, g, 0.3), 0.7), ryVers(co(-21.8, 0, 2.2), rec));
  fin("tom2", T_TOM, 4.7, co(-23.6, 0, 1.6), 0, (T, g) => fauteuil(T, g, 1.0, 0.7, 0), ryVers(co(-23.6, 0, 1.6), rec));
  H.find((h) => h.id === "tom2")!.etapes[0].fauteuil = true;
  void [alea, cb, CB, MA, AR, CLE, lampe, mange, marcheDoc, courseOuverte];
  void examine;
  return { habitants: H, ev };
}

// ------------------------------------------------------------------ Bracelets : intensité (0..1) à l'instant T
export type DonneesHopital = {
  mot: (s: number, k: number) => number;
  ev: Ev;
  habitants: Hab[];
  finNarration: number;
  fin: number;
  acteur: (id: string, T: number) => ActeurH | null;
};
export function lueur(data: DonneesHopital, id: string, T: number): number {
  const ev = data.ev;
  if (T >= ev.et - 0.3 && id !== "nar" && id !== "maman" && id !== "mamanS") return 0.9;
  if (id === "nar") return kk(T, [[ev.bracelet9, 0], [ev.allume + 0.6, 1]]);
  if (id === "maman") return kk(T, [[ev.sonBr - 0.1, 0], [ev.doree + 0.6, 1]]);
  const b = BR[id];
  if (!b?.sauveur) return 0;
  const a = data.acteur(id, T);
  const s = data.acteur(b.sauveur, T);
  if (!a || !s) return 0;
  const d = Math.hypot(a.p[0] - s.p[0], a.p[2] - s.p[2]);
  return sm((9.5 - d) / 6.5);
}
export const MOT_BR_NAR = (ev: Ev, T: number) => ({
  pb: kk(T, [[ev.perso9 - 0.05, 0], [ev.perso9 + 0.75, 1]]),
  pm: kk(T, [[ev.ecritS + 0.15, 0], [ev.maman9 + 0.6, 1]]),
});

// ------------------------------------------------------------------ Géométrie du bracelet (poignet gauche) : position monde et normale de l'étiquette
const rxM = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rzM = (v: V3, a: number): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
const ryM = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
/** Centre de l'étiquette du bracelet (monde) et normale (+z de l'avant-bras, monde) : les deux faces sont lisibles. */
export function poignetG(a: ActeurH): { p: V3; n: V3; hy: number; tx: V3 } {
  const m = a.pose.brasG;
  const R = (v: V3) => rxM(rzM(rxM(v, m.pli ?? 0), m.z ?? 0), m.x);
  const R1 = (v: V3) => rxM(rzM(v, m.z ?? 0), m.x);
  const e = R1([0, -0.4, 0]);
  const w = R([0, -0.2, 0]);
  const loc: V3 = [0.68 + e[0] + w[0], 0.9 + e[1] + w[1], e[2] + w[2]];
  const t = a.pose.torse ?? 0;
  const lt = rxM(loc, t);
  const av: V3 = [lt[0], lt[1] + 0.95 + (a.pose.y ?? 0), lt[2]];
  const nn = rxM(R([0, 0, 1]), t);
  const W = (v: V3) => ryM(rxM(v, a.rx), a.ry);
  const pw = W(av);
  const nw = W(nn);
  // hy : composante verticale (monde) de la direction poignet -> coude ; < 0 = main levée (le haut du texte pointerait vers le sol : on retourne l'étiquette)
  const hy = W(rxM(R([0, 1, 0]), t))[1];
  const tx = W(rxM(R([1, 0, 0]), t));
  return { p: [a.p[0] + pw[0] * a.echelle, a.p[1] + pw[1] * a.echelle, a.p[2] + pw[2] * a.echelle], n: nw, hy, tx };
}
/**
 * Roulis des deux faces de l'étiquette pour que le texte reste horizontal et à l'endroit à l'écran, quelle que soit la direction de l'avant-bras
 * (poignet couché ou tenu de côté : l'étiquette tournerait sinon de 90°). Chaque face est vue du côté de sa normale, donc tourne de -(angle de son texte à l'écran).
 */
export function rouleEtiquette(a: ActeurH, pos: V3, look: V3): [number, number] {
  const w = poignetG(a);
  const f0: V3 = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]];
  const lf = Math.hypot(...f0) || 1;
  const f: V3 = [f0[0] / lf, f0[1] / lf, f0[2] / lf];
  let r: V3 = [f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0];
  const lr = Math.hypot(...r) || 1;
  r = [r[0] / lr, r[1] / lr, r[2] / lr];
  const u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const ang = (v: V3) => Math.atan2(v[0] * u[0] + v[1] * u[1] + v[2] * u[2], v[0] * r[0] + v[1] * r[1] + v[2] * r[2]);
  return [-ang(w.tx), -ang([-w.tx[0], -w.tx[1], -w.tx[2]])];
}
/** Centre du visage (monde) d'un acteur : tient compte du tangage du torse et de l'allongement. */
export function visageDe(a: ActeurH, haut = 0.4, avant = 0.4): V3 {
  const t = a.pose.torse ?? 0;
  const [lac, tan] = a.pose.tete ?? [0, 0];
  const h = ryM(rxM([0, haut, avant], tan), lac);
  const loc = rxM([h[0], h[1] + 1.0, h[2]], t);
  const av: V3 = [loc[0], loc[1] + 0.95 + (a.pose.y ?? 0), loc[2]];
  const pw = ryM(rxM(av, a.rx), a.ry);
  return [a.p[0] + pw[0] * a.echelle, a.p[1] + pw[1] * a.echelle, a.p[2] + pw[2] * a.echelle];
}
