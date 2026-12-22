/**
 * « Dans ma ville, personne ne finit jamais ses phrases… sauf moi » (humour, lot 34 C ; voix : margot, gontran, huguette, steeve) —
 * l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début du mot k, `tf` = sa fin ; seules les durées internes des gestes sont en
 * secondes.
 *
 * L'INDICE CACHÉ : à CHAQUE phrase finie à voix haute, un élément du décor DISPARAÎT (voir `disparitions`, liste ordonnée) ; les citations
 * inachevées de la scène 6 n'effacent rien. Et à partir de la scène 9, chaque phrase PAS finie fait REVENIR quelque chose (voir `retours`).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import {
  BANC2, DOC6, GONT1, GONT3, GONT7, GONT8, HUG7, HUG8, MAR2, MAR3, MAR4, MAR5, MAR6A, MAR6B, MAR6D, MAR7, MAR8, NORD, PONT, STE5, STE7, STE8, TAT4, TROU, VIOL5, type IdE,
} from "./monde";
import { G, HANCHE, PI, assis, borne, debout, k01, marche, mel, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesE = DonneesConte & { rep: Rep[]; mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>>; e: Ev };
export const R = (c: { data: unknown }) => c.data as DonneesE;
type Mw = { mw: DonneesE["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const tf = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const AVANCE = 0.06;
/** Champ (degrés) réservé à la caméra de la MINIATURE : quand la caméra a exactement ce champ, le monde pose la scène de la miniature. */
export const FOV_MINI = 33.25;

export function completer(base: DonneesConte, _r: RecitBlocs, m: Minutage): DonneesE {
  const mw: DonneesE["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut, w.fin]);
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = m.duree; // la durée du minutage comprend déjà la queue du récit
  return { ...base, fin, rep, mots: m.mots, dec: 0.03, mw, e: evenements({ mw }, fin) };
}

// ------------------------------------------------------------------ Maths
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const bosse = (T: number, a: number, b: number) => (T < a || T > b ? 0 : Math.sin((PI * (T - a)) / (b - a)));

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, fin: number) {
  const T = (s: number, k: number) => t(d, s, k);
  const F = (s: number, k: number) => tf(d, s, k);
  const cuts = Array.from({ length: 9 }, (_, s) => T(s, 0) - AVANCE - 0.005);
  const claque = F(3, 15) + 0.34;
  const pouf8 = F(7, 8) + 0.44;
  return {
    cuts,
    fin,
    // S1 — le trou
    marg1: T(0, 0), att1: T(0, 2), au1: T(0, 3), quoi1: T(0, 4), chute1: T(0, 5) + 0.18, splash1: T(0, 5) + 0.6, sort1: T(0, 7) - 0.12, trou1: T(0, 8), trou1b: T(0, 12), finS1: F(0, 12),
    // S2 — sauf moi
    dans2: T(1, 0), personne2: T(1, 3), jamais2: T(1, 8), tout2: T(1, 9), sauf2: T(1, 16), moi2: T(1, 17),
    // S3 — la baguette
    voila3: T(2, 1), baguette3: T(2, 3), surtout3: T(2, 5), jamais3: T(2, 9), avec3: T(2, 10), avecq3: T(2, 11), quoi3: T(2, 12), bonne3: T(2, 14), croque3: T(2, 14) + 0.16, effet3: T(2, 15) + 0.36, cri3: T(2, 17), gontran3: T(2, 19),
    // S4 — la tarte
    secret4: T(3, 1), tarte4: T(3, 4), jamais4: T(3, 10), jamais4b: T(3, 11), quoi4: T(3, 12), claque4: claque, boum4: claque + 0.13, ahoui4: T(3, 17), ca4: T(3, 19), finS4: F(3, 20),
    // S5 — Steeve
    margot5: T(4, 0), depuis5: T(4, 1), voulais5: T(4, 6), je5: T(4, 10), oui5: T(4, 11), voila5: T(4, 14), ca5: T(4, 15), bien5: T(4, 18), cri5: T(4, 19), steeve5: T(4, 24),
    // S6 — partout
    cinema6: T(5, 1), retour6: T(5, 6), pont6: T(5, 8), danger6: T(5, 15), nepas6: T(5, 16), roman6: T(5, 18), assassin6: T(5, 24), docteur6: T(5, 27), rassurez6: T(5, 33), vous6: T(5, 34),
    // S7 — le craquage
    stop7: T(6, 0), finissez7: T(6, 2), sujet7: T(6, 6), verbe7: T(6, 8), compl7: T(6, 10), point7: T(6, 12), elle7: T(6, 14), devrait7: T(6, 18), oui7: T(6, 19), pourrait7: T(6, 23), aah7: T(6, 24), finAah7: F(6, 24),
    // S8 — la vérité
    bon8: T(7, 0), margot8: T(7, 1), chaque8: T(7, 2), un8: T(7, 6), pouf8, ma8: T(7, 10), attendez8: T(7, 12), piscine8: T(7, 13), cinema8: T(7, 19), gens8: T(7, 21), donc8: T(7, 24), cest8: T(7, 28), qui8: T(7, 30), finQui8: F(7, 30),
    // S9 — bravo
    elle9: T(8, 0), bravo9: T(8, 9), tellement9: T(8, 14), margot9: T(8, 15), jet9: T(8, 17), moi9: T(8, 18), jeAussi9: T(8, 20), etToi9: T(8, 21), tuNe9: T(8, 26), cest9: T(8, 30), finC9: F(8, 30),
    /** disque rayé, violon coupé net */
    flash: [T(7, 24) - AVANCE, T(7, 28) - AVANCE] as [number, number],
    dispo: disparitionsT(T, F, pouf8),
    retour: retoursT(T, F, fin),
  };
}
/** Scène courante. */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.length; i++) if (T >= e.cuts[i]) s = i;
  return s;
}

// ------------------------------------------------------------------ LES DISPARITIONS (liste ordonnée) et les RETOURS
export type Pouf = { id: IdE | "baguette"; t: number; force: number };
/** Une ligne = une phrase finie → ce qui disparaît. La force (0..1) règle la fumée et le son : discret au début, énorme à la fin. */
function disparitionsT(T: (s: number, k: number) => number, F: (s: number, k: number) => number, pouf8: number): Pouf[] {
  const q = 0.05;
  const l: Pouf[] = [
    // S2 — « personne ne finit ses phrases. » / « Jamais. » / « …trouve ça normal. » / « Sauf moi. »
    { id: "arbre1", t: F(1, 7) + q, force: 0.25 },
    { id: "lampe1", t: F(1, 8) + 0.02, force: 0.25 },
    { id: "statue", t: F(1, 15) + 0.02, force: 0.28 },
    { id: "arbre2", t: F(1, 17) - 0.06, force: 0.3 },
    // S3 — « Et voilà votre baguette ! » / « Avec quoi ? » / « Bonne journée ! » / « AVEC QUOI, GONTRAN ? » (le COIFFEUR : elle en aurait eu besoin)
    { id: "parasol", t: F(2, 3) + 0.08, force: 0.3 },
    { id: "pot", t: F(2, 12) + q, force: 0.3 },
    { id: "velo", t: F(2, 15) + 0.02, force: 0.32 },
    { id: "coiff", t: F(2, 19) + 0.08, force: 0.42 },
    // S4 — « Jamais quoi, tatie Huguette ? » / « Ah oui. » / « Jamais ça. »
    { id: "arbre3", t: F(3, 15) + q, force: 0.35 },
    { id: "tatie", t: F(3, 18) + q, force: 0.45 },
    { id: "clocher", t: F(3, 20) - 0.05, force: 0.48 },
    // S5 — « Oui, Steeve ? » / « Voilà. » (le violoniste !) / « Ça fait du bien. » / « QU'EST-CE QUI FAIT DU BIEN, STEEVE ? »
    { id: "banc1", t: F(4, 12) + q, force: 0.4 },
    { id: "violon", t: F(4, 14) - 0.2, force: 0.45 },
    { id: "fontaine", t: F(4, 18) - 0.12, force: 0.5 },
    { id: "pharma", t: F(4, 24) + 0.04, force: 0.55 },
    // S7 — « STOP ! » / « Finissez vos phrases ! » / « Sujet ! » / « Verbe ! » / « Complément ! » / « POINT ! »
    { id: "piscine", t: F(6, 0) + 0.04, force: 0.6 },
    { id: "tour0", t: F(6, 4) + q, force: 0.6 },
    { id: "cine", t: F(6, 6) + q, force: 0.7 },
    { id: "tour1", t: F(6, 8) + q, force: 0.75 },
    { id: "tour2", t: F(6, 10) + q, force: 0.8 },
    { id: "docte", t: F(6, 12) + 0.04, force: 0.9 },
  ];
  // « AAAAAAH ! » : une rafale, tout le reste (sauf la boulangerie et son bout de trottoir)
  const reste: IdE[] = ["tour3", "epice", "cuisine", "banc2", "passants", "trou", "sud", "pont", "riviere", "place"];
  reste.forEach((id, i) => l.push({ id, t: T(6, 24) + 0.16 + i * 0.085, force: 0.45 }));
  // S8 — la révélation, puis « Ma boulangerie. » (la baguette), et le champ lui-même s'y met
  l.push({ id: "boulange", t: pouf8, force: 1 }, { id: "placeB", t: pouf8 + 0.04, force: 0.5 });
  l.push({ id: "baguette", t: F(7, 11) + 0.04, force: 0.3 });
  l.push({ id: "nuage1", t: F(7, 12) + 0.04, force: 0.35 }, { id: "meule", t: F(7, 18) + 0.04, force: 0.35 }, { id: "nuage2", t: F(7, 20) + 0.04, force: 0.35 }, { id: "vache", t: F(7, 22) + 0.1, force: 0.4 });
  // S9 — « Elle l'a fait ! » « Elle n'a pas fini ! »
  l.push({ id: "fleur1", t: F(8, 2) + 0.08, force: 0.25 }, { id: "fleur2", t: F(8, 7) + 0.05, force: 0.25 });
  return l;
}
/** Phrases PAS finies de la scène 9 → ce qui revient d'un « pop ». */
function retoursT(T: (s: number, k: number) => number, F: (s: number, k: number) => number, fin: number): Pouf[] {
  void fin;
  const tb = T(8, 14) + 0.28;
  const l: Pouf[] = [
    { id: "placeB", t: tb - 0.05, force: 0.5 },
    { id: "boulange", t: tb, force: 1 },
    { id: "baguette", t: tb + 0.12, force: 0.3 },
    { id: "fontaine", t: F(8, 17) - 0.25, force: 0.5 },
    { id: "banc1", t: F(8, 17) - 0.1, force: 0.4 },
    { id: "violon", t: F(8, 20) - 0.45, force: 0.5 },
    { id: "cine", t: F(8, 20) - 0.25, force: 0.7 },
    { id: "pharma", t: F(8, 20) - 0.1, force: 0.5 },
  ];
  const t0 = F(8, 30) - 0.34;
  const suite: IdE[] = ["place", "coiff", "tour0", "tour1", "arbre1", "arbre2", "statue", "lampe1", "passants", "clocher", "tour2", "docte", "tatie", "epice", "tour3", "trou", "piscine", "cuisine", "banc2", "parasol", "pot", "velo", "arbre3", "sud", "pont", "riviere", "nuage1", "nuage2", "fleur1", "fleur2", "meule"];
  suite.forEach((id, i) => l.push({ id, t: t0 + Math.min(i, 14) * 0.055, force: 0.5 }));
  return l;
}
/** Durée du « pouf » (l'objet est encore là pendant ce temps, dans la fumée) et du « pop ». */
export const D_POUF = 0.1;
export const D_POP = 0.42;
/** Échelle d'un élément à l'instant T : 1 présent, 0 absent, entre les deux pendant le « pouf » et le « pop ». */
export function presence(e: Ev, id: Pouf["id"], T: number): number {
  const a = e.dispo.find((p) => p.id === id);
  if (!a || T < a.t) return 1;
  const b = e.retour.find((p) => p.id === id);
  if (b && T >= b.t) {
    const u = (T - b.t) / D_POP;
    return u >= 1 ? 1 : Math.max(0.02, 1 - Math.exp(-6 * u) * Math.cos(u * 11));
  }
  return T < a.t + D_POUF ? 1 - 0.35 * ((T - a.t) / D_POUF) : 0;
}
export const present = (e: Ev, id: Pouf["id"], T: number) => presence(e, id, T) > 0;

/** Le flash-back des « poufs » (S8) : pendant cette fenêtre, le monde est rejoué au passé. Quatre éclairs. */
export const ECLAIRS: Array<{ id: IdE; cam: V3; vise: V3; fov: number }> = [
  { id: "arbre1", cam: [1.3, 2.9, 9.6], vise: [-1.7, 1.9, -1.5], fov: 46 },
  { id: "clocher", cam: [-13.6, 2.6, 5.6], vise: [-12.6, 3.6, -8], fov: 50 },
  { id: "fontaine", cam: [9.6, 2.7, 9.4], vise: [9.4, 1.7, -2], fov: 48 },
  { id: "cine", cam: [12.8, 2.2, 14.2], vise: [8.8, 3.6, -3], fov: 52 },
];
export function eclairA(e: Ev, T: number): { i: number; u: number } | null {
  const [a, b] = e.flash;
  if (T < a || T >= b) return null;
  const x = ((T - a) / (b - a)) * ECLAIRS.length;
  const i = Math.min(ECLAIRS.length - 1, Math.floor(x));
  return { i, u: x - i };
}
/** Temps du monde : le même que la vidéo, sauf pendant le flash-back. */
export function temps(e: Ev, T: number): number {
  const f = eclairA(e, T);
  if (!f) return T;
  const p = e.dispo.find((q) => q.id === ECLAIRS[f.i].id)!;
  const d = (e.flash[1] - e.flash[0]) / ECLAIRS.length;
  return p.t - 0.05 + f.u * d;
}

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme. Ne s'anime QUE sur les répliques du personnage. */
export function parle(d: DonneesE, qui: string, T: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      if (/^[!?.…:]+$/.test(w.texte)) return 0;
      if (/^A{4,}H/.test(w.texte)) return 3;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/^[A-ZÉÈÊÀÏŒ]{2,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "spirale" | "exorbite" | "coeur" | "fou" | "clin";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste" | "hurle" | "moue" | "aucune";
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean; bleu?: boolean };
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "margot" | "gontran" | "huguette" | "steeve" | "violoniste" | "docteur" | "fig";
export type Tient = "rien" | "baguette" | "baguette_mordue" | "bouquet" | "tarte" | "livre" | "page" | "radio" | "pinceau" | "archet" | "violon" | "journal";
/** Apparence d'un figurant. coiffure : 0 courts, 1 longs, 2 chignon, 3 casquette, 4 chauve, 5 bonnet. */
export type Look = { haut: string; bas: string; chauss: string; peau: string; cheveux: string; coiffure: number; acc: string; cils: boolean; jupe?: boolean; lunettes?: boolean; moustache?: boolean };
export const LOOKS: Look[] = [
  { haut: "#2FB5C9", bas: "#33406A", chauss: "#3A2A20", peau: "#F1C9A5", cheveux: "#3A2416", coiffure: 1, acc: "#F2D27A", cils: true, jupe: true },
  { haut: "#FFC93A", bas: "#3B4A7A", chauss: "#5A3A22", peau: "#8E5A3A", cheveux: "#121010", coiffure: 0, acc: "#F2C230", cils: false, moustache: true },
  { haut: "#9A7AE8", bas: "#2A2A44", chauss: "#E8E8E8", peau: "#F4D2B4", cheveux: "#D8B060", coiffure: 2, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#5AC46A", bas: "#5A6E8A", chauss: "#2A2A2A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 4, acc: "#2D6FD0", cils: false, lunettes: true },
  { haut: "#FF8A5A", bas: "#E4D6B0", chauss: "#7A3A2A", peau: "#F0C8A8", cheveux: "#9A9AA2", coiffure: 3, acc: "#2D8AE8", cils: false },
  { haut: "#F27AA8", bas: "#3A4A6A", chauss: "#F2F2F2", peau: "#B97A52", cheveux: "#241612", coiffure: 0, acc: "#FFFFFF", cils: false },
];
export type Act = {
  id: string;
  role: Role;
  look?: Look;
  p: V3;
  ry: number;
  rx?: number;
  rz?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  droite?: Tient;
  gauche?: Tient;
  /** Margot : trempée (gouttes), canard sur la tête, cheveux ×3 (0..1), pétales sur la tête, part de tarte sur la tête */
  mouillee?: boolean;
  canard?: boolean;
  tignasse?: number;
  petales?: boolean;
  tartine?: boolean;
  /** noir de suie (0..1) */
  suie?: number;
  hd?: boolean;
};

// ------------------------------------------------------------------ Squelette
export type Sq = { racine: M4; bassin: M4; torse: M4; tete: M4; brasG: M4; coudeG: M4; brasD: M4; coudeD: M4; jambeG: M4; genouG: M4; jambeD: M4; genouD: M4 };
export function squeletteA(a: Act): Sq {
  const pose = a.pose;
  const racine = tr(null, a.p, [a.rx ?? 0, a.ry, a.rz ?? 0], a.ech ?? 1, "YXZ");
  const bassin = tr(racine, [0, HANCHE + (pose.y ?? 0), 0]);
  const torse = tr(bassin, [0, 0, 0], [pose.torse ?? 0, 0, pose.roulis ?? 0]);
  const tt = pose.tete ?? [0, 0, 0];
  const tete = tr(torse, [0, 1.0, 0], [tt[1], tt[0], tt[2] ?? 0], 1, "YXZ");
  const large = a.role === "gontran" ? 0.8 : 0.68;
  const bras = (c: 1 | -1, m: Mb) => {
    const b = tr(torse, [c * large, 0.9, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [b, tr(b, [0, -0.4, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const jambe = (c: 1 | -1, m: Mb) => {
    const j = tr(bassin, [c * 0.23, 0, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [j, tr(j, [0, -0.475, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const [brasG, coudeG] = bras(1, pose.bg);
  const [brasD, coudeD] = bras(-1, pose.bd);
  const [jambeG, genouG] = jambe(1, pose.jg);
  const [jambeD, genouD] = jambe(-1, pose.jd);
  return { racine, bassin, torse, tete, brasG, coudeG, brasD, coudeD, jambeG, genouG, jambeD, genouD };
}
export const teteDe = (a: Act): V3 => pt(squeletteA(a).tete, [0, 0.4, 0]);
export const surTete = (a: Act, v: V3): V3 => pt(squeletteA(a).tete, v);

// ------------------------------------------------------------------ Poses utilitaires
const quoi2 = (r = 0): { bg: Mb; bd: Mb } => ({ bg: G.quoi(r), bd: G.quoi(-r) });
const auCiel = (T: number, a = 0.2, f = 14): { bg: Mb; bd: Mb } => ({ bg: [-2.8 + Math.sin(T * f) * a, 0.35, -0.25], bd: [-2.8 - Math.sin(T * f) * a, 0.35, -0.25] });
const applaudit = (T: number, g = 0): { bg: Mb; bd: Mb } => {
  const k = Math.abs(Math.sin(T * 11 + g));
  return { bg: G.clap(k), bd: G.clap(k) };
};
/** À genou (jambe droite au sol). */
const genou = (): Partial<Pose> => ({ y: -0.42, jg: [-1.5, 0.05, 1.5], jd: [0.1, 0.05, 1.45] });
/** Deux mains plaquées sur la bouche. */
const bouche2 = (): { bg: Mb; bd: Mb } => ({ bg: [-1.62, -0.62, -1.35], bd: [-1.62, -0.62, -1.35] });
/** Clignement : yeux fermés 0,12 s de temps en temps. */
const cligne = (T: number, g: number, f: Face): Face => (["normal", "rond", "mifermes", "grand"].includes(f.yeux) && (T + g * 1.37) % (2.6 + (g % 3) * 0.5) < 0.11 ? { ...f, yeux: "ferme" } : f);

// ------------------------------------------------------------------ MARGOT
export function margot(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "margot", T);
  const base = { id: "margot", role: "margot" as Role, ouv };
  const D0 = debout(T, 0.4);
  if (s === 0) {
    // ---- S1 : elle avance vers nous en regardant derrière elle, recule d'un pas de trop, SPLASH, puis la tête ressort
    if (T < e.splash1) {
      const z0 = -1.4;
      const z1 = 3.0;
      const k = borne((T + 0.2) / (e.quoi1 - 0.1 + 0.2));
      const tour = k01(T, e.quoi1 - 0.18, e.quoi1 + 0.12);
      const rec = k01(T, e.quoi1 + 0.1, e.chute1);
      const ch = borne((T - e.chute1) / (e.splash1 - e.chute1));
      const z = mel(mel(z0, z1, k), 3.9, rec) + 1.1 * ch;
      let pose: Pose = k < 1 ? marche(z * 3.3, 0.95) : rec < 1 ? marche(-z * 4.5, 0.6) : D0;
      pose = { ...pose, tete: [0.85 * borne((T - 0.35) / 0.3) * (1 - tour), 0, 0] };
      let face = cligne(T, 1, F("normal", "haut", "sourire", [T > 0.35 ? 0.6 : 0, 0]));
      if (T >= e.quoi1 - 0.1) {
        pose = { ...pose, ...quoi2(0.05 * Math.sin(T * 9)) };
        face = F("rond", "un_haut", ouv ? "dents" : "o");
      }
      if (ch > 0) {
        pose = { ...D0, ...auCiel(T, 0.7, 28), jg: [-0.9, 0.2, 0.5], jd: [-0.5, 0.2, 0.3] };
        face = F("exorbite", "haut", "beant");
      }
      return { ...base, p: [0, -3.3 * ch * ch + 0.35 * Math.sin(PI * Math.min(1, ch * 1.6)), z], ry: melA(0, PI, tour), rx: -0.35 * ch, pose, face, gauche: "rien" };
    }
    if (T < e.sort1) return null; // sous l'eau
    const k = k01(T, e.sort1, e.sort1 + 0.22);
    const reb = 0.12 * sursaut(T, e.sort1 + 0.18, 13, 0.25);
    const w = Math.sin(T * 15);
    let pose: Pose = { ...D0, bg: [-1.5 + 0.2 * w, 0.5, -0.5], bd: [-1.5 - 0.2 * w, 0.5, -0.5], tete: [0.12 * Math.sin(T * 6), -0.1, 0] };
    if (T >= e.trou1 - 0.05) pose = { ...D0, bg: [-2.5 + 0.35 * w, 0.4, -0.3], bd: [-2.5 - 0.35 * w, 0.4, -0.3], tete: [0.1 * w, -0.12, 0] };
    if (T >= e.trou1b - 0.05) pose = { ...D0, bg: [-1.3, 0.75, -0.6], bd: [-1.3, 0.75, -0.6], tete: [0, -0.05, 0.05 * w] };
    return { ...base, p: [TROU.x, mel(-3.2, -1.12, k) + reb, TROU.z], ry: 0.12, pose, face: F("furie", "colere", ouv ? "beant" : "dents", [0, 0]), mouillee: true, canard: true };
  }
  if (s === 1) {
    // ---- S2 : trempée, face caméra : elle nous prend à témoin
    let pose: Pose = { ...D0, bg: [-0.12, 0.28, -0.2], bd: [-0.12, 0.28, -0.2] };
    let face = cligne(T, 2, F("mifermes", "plat", ouv ? "dents" : "moue"));
    if (T >= e.personne2 - 0.1) {
      const w = Math.sin((T - e.personne2) * 5);
      pose = { ...D0, bd: [-0.55, 0.75 + 0.12 * w, -0.75], bg: [-0.12, 0.28, -0.2], tete: [-0.25 * k01(T, e.personne2, e.personne2 + 0.3), 0, 0.05] };
    }
    if (T >= e.jamais2 - 0.05) {
      const w = Math.sin((T - e.jamais2) * 14);
      pose = { ...D0, bd: [-1.7, 0.12 + 0.22 * w, -1.0], bg: G.hanche(), tete: [0.14 * w, 0, 0] };
      face = F("normal", "un_haut", ouv ? "dents" : "pince");
    }
    if (T >= e.tout2 - 0.08) {
      pose = { ...D0, ...quoi2(0.06 * Math.sin(T * 8)), tete: [0.3 * Math.sin((T - e.tout2) * 3.4), 0, 0.06] };
      face = cligne(T, 2, F("rond", "inquiet", ouv ? "dents" : "grimace"));
    }
    if (T >= e.sauf2 - 0.05) {
      const k = k01(T, e.sauf2 - 0.05, e.sauf2 + 0.18);
      pose = { ...D0, bd: [-0.75 * k, -0.55 * k, -1.75 * k], bg: G.hanche(), tete: [0, 0.08 * k, 0.1 * k] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk");
    }
    return { ...base, p: MAR2, ry: 0, pose, face, mouillee: true };
  }
  if (s === 2) {
    // ---- S3 : la baguette
    let ry = -1.05;
    let pose: Pose = { ...D0, bg: [-0.15, 0.1, -0.1], tete: [-0.15, 0, 0] };
    let face = cligne(T, 3, F("normal", "haut", "sourire", [-0.5, 0]));
    let droite: Tient = "rien";
    let tig = 0;
    if (T >= e.baguette3 - 0.12) {
      const k = k01(T, e.baguette3 - 0.12, e.baguette3 + 0.12);
      pose = { ...pose, bd: [mel(-1.3, -0.95, k01(T, e.baguette3 + 0.2, e.surtout3 + 0.2)) * k, 0, -0.75 * k] };
      if (T >= e.baguette3 + 0.12) droite = "baguette";
    }
    if (T >= e.jamais3 - 0.2) face = F("rond", "un_haut", "o", [-0.6, 0]);
    if (T >= e.avecq3 - 0.12) {
      ry = -0.6;
      pose = { ...D0, bd: [-0.95, 0, -0.95], bg: G.quoi(0.08 * Math.sin(T * 10)), tete: [-0.4, 0, 0.1], torse: 0.06 };
      face = F("grand", "inquiet", ouv ? "dents" : "grimace", [-0.6, 0]);
    }
    if (T >= e.bonne3 - 0.02) {
      // elle regarde la baguette… et croque
      const k = k01(T, e.bonne3 - 0.02, e.croque3);
      ry = mel(-0.6, 0.12, k);
      const m = T >= e.croque3 ? 0.05 * Math.sin((T - e.croque3) * 30) : 0;
      pose = { ...D0, bd: [-1.35 * k, -0.42 * k, -1.35 * k], bg: [-0.2, 0.15, -0.2], tete: [0, 0.08 + m, 0] };
      face = F(T >= e.croque3 ? "plisse" : "normal", "inquiet", T >= e.croque3 ? "grimace" : "o", [0, 0.5]);
      droite = T >= e.croque3 + 0.05 ? "baguette_mordue" : "baguette";
    }
    if (T >= e.effet3) {
      // BOING : la tignasse triple, les joues virent au bleu
      const u = T - e.effet3;
      tig = u > 0.5 ? 1 : 1 - Math.exp(-7 * u) * Math.cos(u * 22);
      ry = 0.1;
      pose = { ...D0, bd: [-1.0, 0.35, -0.9], bg: [-1.0, 0.6, -0.9], tete: [0, -0.05, 0], y: 0.1 * Math.max(0, sursaut(T, e.effet3, 16, 0.2)) };
      face = F("exorbite", "haut", "pince", [0, 0], { bleu: true });
    }
    if (T >= e.cri3 - 0.05) {
      const w = Math.sin(T * 17);
      ry = -0.12;
      pose = { ...D0, bd: [-2.2 + 0.25 * w, 0.3, -0.45], bg: [-1.2 - 0.2 * w, 0.6, -0.8], tete: [-0.12, -0.08, 0.04 * w], torse: 0.05 };
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.2, 0], { bleu: true, veine: true });
    }
    return { ...base, p: MAR3, ry, pose, face, droite, tignasse: tig };
  }
  if (s === 3) {
    // ---- S4 : la cuisine de tatie
    let ry = -0.85;
    let pose: Pose = { ...D0, bg: [-0.5, -0.35, -1.1], bd: [-0.5, -0.35, -1.1], tete: [-0.15, 0.04, 0] };
    let face = cligne(T, 4, F("normal", "doux", "sourire", [-0.5, 0]));
    if (T >= e.jamais4) face = F("rond", "un_haut", "o", [-0.6, 0]);
    if (T >= e.quoi4 - 0.12) {
      pose = { ...D0, ...quoi2(0.06 * Math.sin(T * 9)), tete: [-0.3, 0, 0.08], torse: 0.05 };
      face = F("grand", "inquiet", ouv ? "dents" : "grimace", [-0.6, 0]);
    }
    if (T >= e.claque4 - 0.05) face = F("exorbite", "haut", "tremble", [-0.6, 0.3]);
    if (T >= e.boum4) {
      const u = T - e.boum4;
      const k = Math.exp(-u / 0.25);
      ry = melA(-0.85, 0.05, borne(u / 0.3));
      pose = { ...D0, bg: [-0.1 - 1.8 * k, 0.12 + 0.6 * k, -0.1], bd: [-0.1 - 1.8 * k, 0.12 + 0.6 * k, -0.1], torse: -0.25 * k };
      const cl = u > 0.75 && u % 0.62 < 0.13;
      face = F(cl ? "ferme" : "rond", "plat", "droite", [0, 0]);
      if (T >= e.ca4 - 0.05) {
        face = F(cl ? "ferme" : "mifermes", "plat", "moue", [-0.5, 0]);
        pose = { ...D0, tete: [-0.35 * k01(T, e.ca4, e.ca4 + 0.25), 0.05, 0.05] };
      }
    }
    return { ...base, p: MAR4, ry, pose, face, suie: T >= e.boum4 + 0.05 ? 1 : 0, tartine: T >= e.boum4 + 0.3 };
  }
  if (s === 4) {
    // ---- S5 : Steeve
    let ry = -0.8;
    let pose: Pose = { ...D0, bg: [-0.9, -0.5, -1.65], bd: [-0.9, -0.5, -1.65], tete: [-0.25, 0.14, 0.08] };
    let face = F("coeur", "doux", ouv ? "dents" : "grand_sourire", [-0.4, 0.3], { rose: true });
    let pet = false;
    if (T >= e.je5) {
      face = F("grand", "haut", "sourire", [-0.5, 0.3], { rose: true });
      pose = { ...pose, torse: 0.12 };
    }
    if (T >= e.oui5 - 0.1) face = F("coeur", "haut", ouv ? "dents" : "grand_sourire", [-0.4, 0.3], { rose: true });
    if (T >= e.voila5 - 0.02) {
      const k = k01(T, e.voila5 - 0.02, e.voila5 + 0.35);
      pose = { ...D0, bg: [mel(-0.9, -0.3, k), mel(-0.5, 0.2, k), mel(-1.65, -0.4, k)], bd: [mel(-0.9, -0.3, k), mel(-0.5, 0.2, k), mel(-1.65, -0.4, k)], tete: [-0.25, 0.1, 0] };
      face = F("points", "un_haut", "droite", [-0.3, 0]);
      ry = -0.6;
      pet = true;
    }
    if (T >= e.cri5 - 0.05) {
      const w = Math.sin(T * 16);
      ry = -0.25;
      pose = { ...D0, bg: [-2.3 + 0.25 * w, 0.35, -0.3], bd: [-2.3 - 0.25 * w, 0.35, -0.3], tete: [-0.15, -0.12, 0.04 * w] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.3, 0], { veine: true });
    }
    return { ...base, p: MAR5, ry, pose, face, petales: pet };
  }
  if (s === 5) {
    // ---- S6 : partout
    if (T < e.pont6 - AVANCE) {
      const pose: Pose = { ...D0, bg: [-2.15 + 0.08 * Math.sin(T * 7), 0.45, -0.1], bd: T >= e.retour6 ? G.quoi() : G.hanche(), tete: [0.15, -0.05, 0.05] };
      return { ...base, p: MAR6A, ry: 0.3, pose, face: cligne(T, 5, F("mifermes", T >= e.retour6 ? "un_haut" : "plat", ouv ? "dents" : "moue")) };
    }
    if (T < e.roman6 - AVANCE) {
      const pose: Pose = { ...D0, bd: [-0.25, 0.15, -0.3], bg: [-1.35 + 0.08 * Math.sin(T * 8), 0.75, -0.15], tete: [-0.12, 0, 0] };
      return { ...base, p: MAR6B, ry: PI - 0.15, pose, face: cligne(T, 5, F(T >= e.nepas6 ? "grand" : "mifermes", T >= e.nepas6 ? "haut" : "plat", ouv ? "dents" : "grimace")) };
    }
    if (T < e.docteur6 - AVANCE) {
      const page = T >= e.assassin6 - AVANCE;
      const a = assis(T, 0.72, 0.4);
      const pose: Pose = page ? { ...a, bg: [-1.25, -0.12, -0.55], bd: [-1.25, -0.12, -0.55], tete: [0.05 * Math.sin(T * 14), -0.02, 0.05] } : { ...a, bg: [-0.35, -0.2, -1.05], bd: [-0.35, -0.2, -1.05], tete: [0, 0.24, 0] };
      return { ...base, p: BANC2, ry: 0, pose, face: page ? F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true }) : cligne(T, 5, F("grand", "haut", ouv ? "dents" : "o", [0, 0.8])), droite: page ? "page" : "livre" };
    }
    const part = T >= e.vous6;
    const pose: Pose = part ? { ...D0, bg: [-1.3, -0.2, -1.9], bd: [-1.25, 0.1, -0.25], tete: [-0.4, 0, 0.06] } : { ...D0, bg: [-0.9, -0.5, -1.65], bd: [-0.9, -0.5, -1.65], tete: [0.3, 0, 0] };
    return { ...base, p: MAR6D, ry: 0.35, pose, face: part ? F("exorbite", "inquiet", ouv ? "dents" : "tremble", [0.5, 0], { sueur: true }) : F("rond", "inquiet", ouv ? "dents" : "grimace", [0.5, 0]) };
  }
  if (s === 6) {
    // ---- S7 : le craquage
    const w = Math.sin(T * 15);
    let pose: Pose = { ...D0, bg: [-1.57, 1.1, -0.05], bd: [-1.57, 1.1, -0.05], jg: [0, 0.2], jd: [0, 0.2], tete: [0, -0.12, 0.03 * Math.sin(T * 40)] };
    let face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
    if (T >= e.finissez7 - 0.05) pose = { ...D0, bg: [-1.5 + 0.45 * w, 0.5, -0.5], bd: [-1.5 - 0.45 * w, 0.5, -0.5], tete: [0.2 * Math.sin(T * 7), 0, 0], torse: 0.08 };
    // elle martèle chaque mot du poing dans la paume
    const coups = [e.sujet7, e.verbe7, e.compl7, e.point7];
    coups.forEach((c, i) => {
      if (T < c - 0.1) return;
      const u = borne((T - c + 0.1) / 0.16);
      const lv = i % 2 === 0;
      const haut: Mb = [mel(-2.7, -1.25, u), 0.1, mel(-0.5, -0.8, u)];
      pose = { ...D0, bd: lv ? haut : [-1.0, -0.3, -1.1], bg: lv ? [-1.0, -0.3, -1.1] : haut, torse: 0.18 * u, tete: [lv ? -0.12 : 0.12, 0, 0], y: -0.05 * u };
      face = F(i === 3 ? "fou" : "furie", "colere", ouv ? (i === 3 ? "hurle" : "beant") : "dents", [0, 0], { veine: true });
    });
    if (T >= e.point7 - 0.08) pose = { ...D0, bg: [-2.75, 0.5, -0.1], bd: [-2.75, 0.5, -0.1], tete: [0, -0.2, 0.05 * w], jg: [0, 0.2], jd: [0, 0.2] };
    if (T >= e.elle7 - 0.1) {
      pose = { ...D0, y: 0.02 * Math.sin(T * 10), torse: 0.18, bg: [-0.3, 0.2, -0.3], bd: [-0.3, 0.2, -0.3], tete: [-0.35, 0.1, 0] };
      face = F("grand", "inquiet", "grimace", [-0.6, 0], { sueur: true });
    }
    if (T >= e.oui7 - 0.05) {
      pose = { ...pose, tete: [0.35, 0.1, 0] };
      face = F("exorbite", "inquiet", "tremble", [0.6, 0], { sueur: true, veine: true });
    }
    if (T >= e.aah7 - 0.06) {
      const m = k01(T, e.aah7 - 0.06, e.aah7 + 0.1);
      const f = T > e.finAah7 + 0.05;
      pose = { ...D0, bg: [-2.45 * m, 0.55, -1.5], bd: [-2.45 * m, 0.55, -1.5], tete: [0, f ? 0.2 : -0.18, 0.05 * Math.sin(T * 45) * (f ? 0 : 1)], torse: f ? 0.15 : -0.05 };
      face = f ? F("spirale", "inquiet", "moue", [0, 0], { sueur: true }) : F("fou", "colere", "hurle", [0, 0], { veine: true, sueur: true });
    }
    return { ...base, p: MAR7, ry: 0, pose, face };
  }
  if (s === 7) {
    // ---- S8 : la vérité
    let ry = -0.95;
    let pose: Pose = { ...D0, ...{ bg: G.croise(), bd: G.croise() }, tete: [-0.15, 0, 0] };
    let face = cligne(T, 6, F("mifermes", "fronces", "moue", [-0.5, 0]));
    if (T >= e.chaque8 + 0.2) face = cligne(T, 6, F("rond", "un_haut", "o", [-0.5, 0]));
    if (T >= e.un8 + 0.3) {
      face = F("grand", "inquiet", "pince", [-0.4, -0.2]);
      pose = { ...D0, bg: [-0.5, -0.2, -1.0], bd: [-0.5, -0.2, -1.0], tete: [-0.15, 0, 0] };
    }
    if (T >= e.pouf8) {
      const k = Math.max(0, sursaut(T, e.pouf8, 14, 0.2));
      pose = { ...D0, y: 0.18 * k, bg: [-0.9 * (0.4 + k), 0.4, -0.7], bd: [-0.9 * (0.4 + k), 0.4, -0.7], tete: [-0.2, -0.1, 0] };
      face = F("exorbite", "haut", "beant", [-0.4, -0.3]);
    }
    if (T >= e.attendez8 - 0.35) {
      // elle se retourne : plus rien
      const k = k01(T, e.attendez8 - 0.35, e.attendez8 + 0.6);
      ry = melA(-0.95, 0.25, k);
      const w = Math.sin((T - e.attendez8) * 3.2);
      pose = { ...D0, bg: [-0.7, 0.55, -0.5], bd: [-0.7, 0.55, -0.5], tete: [0.75 * w * k, -0.05, 0] };
      face = F("exorbite", "haut", ouv ? "dents" : "o", [0.5 * w, 0]);
    }
    if (T >= e.piscine8 - 0.1) {
      ry = 0.35;
      pose = { ...D0, bg: [-1.5, 0.55 + 0.05 * Math.sin(T * 12), -0.1], bd: [-0.5, 0.5, -0.8], tete: [0.45, 0, 0] };
      face = F("grand", "inquiet", ouv ? "dents" : "grimace", [0.6, 0]);
    }
    if (T >= e.cinema8 - 0.08) {
      ry = -0.3;
      pose = { ...D0, bd: [-1.5, 0.55, -0.1], bg: [-0.5, 0.5, -0.8], tete: [-0.4, 0, 0] };
      face = F("exorbite", "inquiet", ouv ? "dents" : "tremble", [-0.6, 0]);
    }
    if (T >= e.gens8 - 0.08) {
      ry = 0;
      pose = { ...D0, ...auCiel(T, 0.2, 16), tete: [0.1 * Math.sin(T * 9), 0, 0] };
      face = F("fou", "haut", ouv ? "beant" : "tremble", [0, 0], { sueur: true });
    }
    if (T >= e.cest8 - 0.1) {
      // elle comprend… et ne finit PAS
      const k = k01(T, e.finQui8 - 0.02, e.finQui8 + 0.12);
      ry = 0.05;
      pose = { ...D0, bd: [mel(-0.75, -1.62, k), mel(-0.55, -0.62, k), mel(-1.75, -1.35, k)], bg: [mel(-0.2, -1.62, k), mel(0.1, -0.62, k), mel(-0.2, -1.35, k)], tete: [0, 0.04, 0] };
      face = F("exorbite", "inquiet", ouv ? "dents" : "tremble", [T > e.finQui8 ? 0.6 * Math.sin((T - e.finQui8) * 14) : 0, 0], { sueur: true });
    }
    return { ...base, p: MAR8, ry, pose, face };
  }
  // ---- S9
  if (T < e.margot9 - AVANCE) {
    let pose: Pose = { ...D0, ...bouche2(), tete: [-0.3, 0, 0] };
    let face = F("grand", "haut", "aucune", [-0.5, 0], { rose: true });
    if (T >= e.bravo9 - 0.1) {
      pose = { ...D0, bg: [-0.5, 0.35, -0.8], bd: [-0.9, -0.5, -1.65], tete: [-0.25, 0, 0.08] };
      face = cligne(T, 7, F("rond", "inquiet", "grand_sourire", [-0.4, 0], { rose: true }));
    }
    return { ...base, p: MAR8, ry: -0.35, pose, face };
  }
  if (T < e.etToi9 - AVANCE) {
    let pose: Pose = { ...D0, bg: [-0.9, -0.5, -1.65], bd: [-0.9, -0.5, -1.65], tete: [-0.2, 0.06, 0.08], torse: 0.05 };
    let face = F("coeur", "doux", ouv ? "dents" : "grand_sourire", [-0.4, 0], { rose: true });
    if (T >= e.moi9 - 0.1) {
      const k = k01(T, e.jeAussi9 + 0.42, e.jeAussi9 + 0.6);
      pose = { ...D0, bg: [-0.9, -0.5, -1.65], bd: k > 0 ? [mel(-0.9, -1.62, k), -0.6, mel(-1.65, -1.35, k)] : [-1.2, -0.05, -0.5], tete: [-0.2, 0, 0.1] };
      if (k > 0.5) face = F("joie", "haut", "aucune", [0, 0], { rose: true });
    }
    return { ...base, p: MAR5, ry: -0.75, pose, face };
  }
  // la question, face à nous… qu'elle ne finit pas : elle se bouche la bouche, clin d'œil
  let pose: Pose = { ...D0, bd: [-1.45 + 0.06 * Math.sin(T * 7), 0.08, -0.12], bg: G.hanche(), tete: [0, 0, 0.06] };
  let face = cligne(T, 8, F("normal", "un_haut", ouv ? "dents" : "smirk"));
  if (T >= e.tuNe9 - 0.05) pose = { ...D0, bd: [-0.8, 0.35 + 0.15 * Math.sin(T * 9), -1.4], bg: G.hanche(), tete: [0.08, 0, -0.06] };
  if (T >= e.cest9 + 0.3) {
    const k = k01(T, e.cest9 + 0.3, e.cest9 + 0.42);
    const b = bouche2();
    pose = { ...D0, bg: [mel(0.25, b.bg[0], k), mel(0.55, b.bg[1]!, k), mel(-1.5, b.bg[2]!, k)], bd: [mel(-0.8, b.bd[0], k), mel(0.35, b.bd[1]!, k), mel(-1.4, b.bd[2]!, k)], tete: [0, 0, 0.1 * k], y: 0.06 * Math.max(0, sursaut(T, e.cest9 + 0.42, 14, 0.2)) };
    face = F(T >= e.finC9 + 0.12 ? "clin" : "grand", "haut", "aucune", [0, 0], { rose: true });
  }
  return { ...base, p: MAR2, ry: 0, pose, face };
}

// ------------------------------------------------------------------ GONTRAN
export function gontran(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "gontran", T);
  const base = { id: "gontran", role: "gontran" as Role, ouv, ech: 1.08 };
  const D0 = debout(T, 1.3);
  if (s === 0) {
    // il agite les bras… puis, trop tard, se frappe le front
    let pose: Pose = { ...D0, ...auCiel(T, 0.45, 15), torse: 0.05, y: 0.05 * Math.abs(Math.sin(T * 12)) };
    let face = F("exorbite", "haut", ouv ? "beant" : "o", [0.2, 0]);
    if (T >= e.quoi1) {
      pose = { ...D0, bd: [-1.35, 0.05, -0.2], bg: [-0.4, 0.4, -0.7], tete: [0, 0, 0] };
      face = F("grand", "inquiet", "tremble");
    }
    if (T >= e.sort1) {
      pose = { ...D0, ...quoi2(0.05 * Math.sin(T * 5)), tete: [0, 0, 0.1] };
      face = cligne(T, 2, F("normal", "inquiet", "grimace"));
    }
    return { ...base, p: GONT1, ry: 0.22, pose, face };
  }
  if (s === 1) return null;
  if (s === 2) {
    let ry = 1.0;
    let pose: Pose = { ...D0, bd: [-0.2, 0.2, -0.3], bg: [-1.25, -0.05, -0.35], tete: [0.15, 0, 0] };
    let face = cligne(T, 2, F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.4, 0], { rose: true }));
    let gauche: Tient = "baguette";
    if (T >= e.baguette3 + 0.12) {
      gauche = "rien";
      pose = { ...D0, bg: G.quoi(0.05 * Math.sin(T * 6)), bd: G.hanche(), tete: [0.15, 0, 0] };
    }
    if (T >= e.surtout3 - 0.06) {
      const w = Math.sin((T - e.surtout3) * 11);
      ry = 0.85;
      pose = { ...D0, bg: [-1.9, 0.0, -1.0 + 0.2 * w], bd: G.hanche(), torse: 0.12, tete: [0.2, 0.05, 0] };
      face = F("grand", "fronces", ouv ? "dents" : "pince", [0.5, 0]);
    }
    if (T >= e.avec3 + 0.42) {
      pose = { ...D0, bg: [-1.7, 0.1, -1.0], bd: G.hanche(), tete: [0.15, -0.05, 0] };
      face = F("points", "haut", "o", [0, -0.5]);
    }
    if (T >= e.bonne3 - 0.12) {
      const w = Math.sin((T - e.bonne3) * 15);
      pose = { ...D0, bg: [-2.7, 0.3 + 0.25 * w, -0.3], bd: G.hanche(), tete: [0.1, 0, 0.06] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
    }
    if (T >= e.cri3 - 0.05) face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
    return { ...base, p: GONT3, ry, pose, face, gauche };
  }
  if (s === 6) {
    if (T >= e.aah7 + 0.6) return null; // hors champ pendant le hurlement
    const pose: Pose = { ...D0, ...(T >= e.sujet7 - 0.1 && T < e.elle7 ? { bg: G.tete(), bd: G.tete() } : quoi2()), tete: [0.25, 0, 0] };
    return { ...base, p: GONT7, ry: 0.75, pose, face: T < e.elle7 ? F("exorbite", "inquiet", "tremble", [0.4, 0], { sueur: true }) : F("normal", "inquiet", "grimace", [0.4, 0]) };
  }
  if (s === 7) {
    let ry = 0.55;
    // à contrecœur : la baguette serrée contre lui, le regard fuyant
    let pose: Pose = { ...D0, bg: [-0.75, 0.05, -0.9], bd: [-0.95, -0.3, -1.4], tete: [0.1, 0.18, 0] };
    let face = cligne(T, 3, F("normal", "inquiet", ouv ? "dents" : "triste", [0.3, 0.5]));
    if (T >= e.margot8 - 0.05) {
      pose = { ...pose, tete: [0.35, 0.05, 0], torse: 0.06 };
      face = cligne(T, 3, F("rond", "inquiet", ouv ? "dents" : "grimace", [0.5, 0]));
    }
    if (T >= e.chaque8 - 0.05) {
      const w = Math.sin((T - e.chaque8) * 8);
      pose = { ...D0, bg: [-1.55, 0.05, -0.95 + 0.15 * w], bd: [-0.95, -0.3, -1.4], torse: 0.08, tete: [0.25, 0, 0] };
      face = F("grand", "inquiet", ouv ? "dents" : "pince", [0.4, 0], { sueur: true });
    }
    if (T >= e.un8 + 0.95) {
      // il ferme les yeux : il sait
      face = F("plisse", "inquiet", "grimace", [0, 0], { sueur: true });
      pose = { ...D0, bg: [-0.75, 0.05, -1.2], bd: [-0.95, -0.3, -1.4], y: -0.06, torse: 0.1, tete: [0, 0.12, 0] };
    }
    if (T >= e.pouf8 + 0.12) {
      ry = 0.3;
      face = F("mifermes", "inquiet", ouv ? "dents" : "triste", [0, 0], { larmes: T >= e.ma8 });
      pose = { ...D0, bg: [-0.2, 0.15, -0.2], bd: [-1.15, 0.05, -0.75], tete: [-0.15, 0.1, 0.05] };
    }
    if (T >= e.dispo.find((p) => p.id === "baguette")!.t) {
      face = F("points", "inquiet", "droite", [-0.3, 0.4]);
      pose = { ...pose, tete: [-0.25, 0.2, 0] };
    }
    if (T >= e.attendez8) face = cligne(T, 3, F("normal", "inquiet", "triste", [0.4, 0]));
    if (T >= e.finQui8) face = F("grand", "haut", "o", [0.4, 0]);
    return { ...base, p: GONT8, ry, pose, face, droite: present(e, "baguette", T) ? "baguette" : "rien" };
  }
  if (s === 8) {
    if (T < e.margot9 - AVANCE) {
      let pose: Pose = { ...D0, ...applaudit(T, 1), y: 0.05 * Math.abs(Math.sin(T * 9)), tete: [0.2, 0, 0] };
      let face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, 0], { rose: true });
      if (T >= e.bravo9 - 0.05) {
        pose = { ...D0, ...auCiel(T, 0.18, 10), y: 0.08 * Math.abs(Math.sin(T * 9)), tete: [0.12, -0.05, 0] };
        if (T >= e.tellement9 - 0.05) pose = { ...D0, bg: [-1.2, 0.5, -0.4], bd: [-1.2, 0.5, -0.4], tete: [0.1, 0, 0.08] };
      }
      const tr0 = e.retour.find((p) => p.id === "boulange")!.t;
      if (T >= tr0 + 0.25) face = F("coeur", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
      return { ...base, p: GONT8, ry: 0.35, pose, face, droite: present(e, "baguette", T) ? "baguette" : "rien" };
    }
    if (T < e.etToi9 - AVANCE) return null;
    const pose: Pose = T >= e.cest9 + 0.4 ? { ...D0, ...applaudit(T, 0) } : { ...D0, bg: [-0.2, 0.15, -0.2], bd: [-1.0, 0.1, -0.8] };
    return { ...base, p: [-2.45, 0, -2.6], ry: 0.2, pose, face: F("joie", "haut", "grand_sourire", [0, 0], { rose: true }), droite: T >= e.cest9 + 0.4 ? "rien" : "baguette" };
  }
  return null;
}

// ------------------------------------------------------------------ TATIE HUGUETTE
export function huguette(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "huguette", T);
  const base = { id: "huguette", role: "huguette" as Role, ouv, ech: 0.94 };
  const D0 = debout(T, 2.1);
  if (s === 3) {
    let ry = 0.75;
    let pose: Pose = { ...D0, bg: [-1.05, -0.12, -0.75], bd: [-1.05, -0.12, -0.75], tete: [0.12, 0, 0.04 * Math.sin(T * 5)] };
    let face = cligne(T, 2, F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.4, 0], { rose: true }));
    let droite: Tient = "tarte";
    if (T >= e.jamais4 - 0.08) {
      const w = Math.sin((T - e.jamais4) * 9);
      pose = { ...D0, bg: [-1.05, -0.12, -0.75], bd: [-1.05, -0.12, -0.75], torse: 0.1, tete: [0.12 + 0.14 * w, 0, 0] };
      face = F("grand", "haut", ouv ? "dents" : "o", [0.4, 0]);
    }
    const enf = e.jamais4b + 0.5; // la tarte au four
    if (T >= enf) {
      ry = melA(0.75, 2.35, k01(T, enf, enf + 0.3));
      const k = k01(T, enf + 0.1, enf + 0.55);
      pose = { ...D0, bg: [-1.05 - 0.25 * k, -0.1, -0.75 + 0.55 * k], bd: [-1.05 - 0.25 * k, -0.1, -0.75 + 0.55 * k], torse: 0.35 * k, tete: [0, 0.1, 0] };
      face = F("normal", "doux", "sourire");
      if (T >= enf + 0.6) {
        droite = "rien";
        const c = k01(T, e.claque4 - 0.16, e.claque4);
        ry = 2.2;
        pose = { ...D0, bd: [mel(-0.9, -1.35, c), 0.1, -0.4], bg: [-0.2, 0.2, -0.4], torse: 0.3 - 0.2 * c, tete: [-0.6, 0, 0] };
      }
    }
    if (T >= e.boum4) {
      const u = T - e.boum4;
      const k = Math.exp(-u / 0.25);
      ry = melA(2.2, 0.35, borne(u / 0.35));
      droite = "rien";
      pose = { ...D0, bg: [-0.15 - 1.6 * k, 0.15 + 0.6 * k, -0.2], bd: [-0.15 - 1.6 * k, 0.15 + 0.6 * k, -0.2], torse: -0.2 * k };
      const cl = u > 0.5 && (u + 0.3) % 0.7 < 0.13;
      face = F(cl ? "ferme" : "rond", "haut", ouv ? "dents" : "droite", [0, 0]);
      if (T >= e.ahoui4 - 0.03) {
        pose = { ...D0, bd: [-1.9, 0.05, -1.15], bg: G.hanche(), tete: [0.1, 0, 0.1] };
        face = F(cl ? "ferme" : "rond", "haut", ouv ? "dents" : "o", [0.3, -0.3]);
      }
      if (T >= e.ca4 - 0.05) {
        pose = { ...D0, bd: [-1.5, 0.05 + 0.18 * Math.sin((T - e.ca4) * 16), -0.9], bg: G.hanche(), tete: [0.25, 0, 0] };
        face = F(cl ? "ferme" : "normal", "plat", ouv ? "dents" : "smirk", [0.4, 0]);
      }
    }
    return { ...base, p: TAT4, ry, pose, face, droite, suie: T >= e.boum4 + 0.05 ? 1 : 0 };
  }
  if (s === 6) {
    if (T >= e.aah7 + 0.6) return null;
    const mot = T >= e.elle7 - 0.1 && T < e.oui7;
    const pose: Pose = mot ? { ...D0, bd: [-1.9, 0.05, -1.0 + 0.15 * Math.sin(T * 9)], bg: G.hanche(), tete: [0.1, 0, 0.06] } : { ...D0, bg: [-0.75, -0.3, -1.4], bd: [-0.75, -0.3, -1.4], tete: [0.15, 0, 0] };
    let face = T < e.elle7 ? F("grand", "inquiet", "o", [0.4, 0]) : cligne(T, 3, F("normal", "haut", ouv ? "dents" : "sourire", [0.4, 0]));
    if (T >= e.devrait7 + 0.35 && T < e.oui7) face = F("points", "haut", "o", [0, -0.5]);
    return { ...base, p: HUG7, ry: 0.4, pose, face };
  }
  if (s === 7) {
    let face = cligne(T, 3, F("normal", "inquiet", "pince", [0.4, 0]));
    let pose: Pose = { ...D0, bg: [-0.75, -0.3, -1.4], bd: [-0.75, -0.3, -1.4], tete: [0.2, 0, 0] };
    if (T >= e.un8) {
      // elle se bouche les oreilles : elle sait ce qui vient
      pose = { ...D0, bg: G.oreille(), bd: G.oreille(), y: -0.04 };
      face = F("plisse", "inquiet", "grimace");
    }
    if (T >= e.pouf8 + 0.7) {
      pose = { ...D0, bg: [-0.75, -0.3, -1.4], bd: [-0.75, -0.3, -1.4], tete: [0.3, 0, 0] };
      face = cligne(T, 3, F("rond", "inquiet", "grimace", [0.4, 0]));
    }
    if (T >= e.finQui8) face = F("grand", "haut", "o", [0.5, 0]);
    return { ...base, p: HUG8, ry: 0.6, pose, face };
  }
  if (s === 8) {
    if (T < e.margot9 - AVANCE) {
      const j = Math.abs(Math.sin(T * 10));
      return { ...base, p: HUG8, ry: 0.55, pose: { ...D0, ...(T < e.bravo9 ? auCiel(T, 0.25, 13) : applaudit(T, 2)), y: 0.16 * j, tete: [0.15, 0, 0] }, face: F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, 0], { rose: true }) };
    }
    if (T < e.etToi9 - AVANCE) return null;
    return { ...base, p: [2.2, 0, -2.3], ry: -0.2, pose: { ...D0, ...(T >= e.cest9 + 0.4 ? applaudit(T, 3) : { bg: [-0.75, -0.3, -1.4] as Mb, bd: [-0.75, -0.3, -1.4] as Mb }) }, face: F("joie", "haut", "grand_sourire", [0, 0], { rose: true }) };
  }
  return null;
}

// ------------------------------------------------------------------ STEEVE
export function steeve(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "steeve", T);
  const base = { id: "steeve", role: "steeve" as Role, ouv };
  const D0 = debout(T, 3.2);
  if (s === 4) {
    // à genoux, bouquet tendu ; puis il se lève, soulagé, et s'en va
    let p: V3 = STE5;
    let ry = 1.0;
    let pose: Pose = { ...D0, ...genou(), bd: [-0.6, 0.12, -0.5], bg: [-0.9, -0.5, -1.65], tete: [0.2, -0.22, 0.05 * Math.sin(T * 3)] } as Pose;
    let face = cligne(T, 1, F("normal", "doux", ouv ? "dents" : "sourire", [0.4, -0.3], { rose: true }));
    if (T >= e.voulais5) face = F("grand", "inquiet", ouv ? "dents" : "o", [0.4, -0.3], { rose: true, sueur: true });
    if (T >= e.je5 + 0.4) face = F("points", "haut", "o", [0.2, -0.6], { rose: true, sueur: true });
    if (T >= e.voila5 - 0.12) {
      const k = k01(T, e.voila5 - 0.12, e.voila5 + 0.25);
      const g = genou();
      pose = { ...D0, y: mel(g.y!, 0, k), jg: [mel(-1.5, 0, k), 0, mel(1.5, 0, k)], jd: [mel(0.1, 0, k), 0, mel(1.45, 0, k)], bd: [mel(-0.6, -0.3, k), 0.1, -0.4], bg: [-0.8, -0.5, -1.6], tete: [0.1, -0.12, 0] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
    }
    if (T >= e.bien5 + 0.2) {
      // il s'en va, léger
      const u = T - e.bien5 - 0.2;
      const x = STE5[0] - 1.5 * u;
      p = [x, 0, STE5[2] - 0.75 * u];
      ry = melA(1.0, -2.0, k01(T, e.bien5 + 0.1, e.bien5 + 0.4));
      pose = { ...marche(T * 7.5, 0.9), bd: [-0.3 + 0.5 * Math.sin(T * 7.5), 0.35, -0.3], tete: [0, -0.1, 0.1 * Math.sin(T * 7.5)] };
    }
    return { ...base, p, ry, pose, face, droite: "bouquet" };
  }
  if (s === 6) {
    if (T >= e.aah7 + 0.6) return null;
    const mot = T >= e.oui7 - 0.1;
    const pose: Pose = mot ? { ...D0, bg: [-2.6, 0.2, -0.4 + 0.2 * Math.sin(T * 9)], bd: [-0.4, 0.2, -0.5], tete: [-0.1, 0, 0] } : { ...D0, bg: [-0.7, 0.2, -1.0], bd: [-0.4, 0.2, -0.5], tete: [-0.15, 0, 0] };
    let face = T < e.elle7 ? F("exorbite", "haut", "o", [-0.4, 0]) : cligne(T, 5, F("rond", "haut", ouv ? "dents" : "grand_sourire", [-0.4, 0]));
    if (T >= e.pourrait7 + 0.3) face = F("points", "haut", "o", [0, -0.5]);
    return { ...base, p: STE7, ry: -0.45, pose, face, droite: "bouquet" };
  }
  if (s === 7) {
    let face = cligne(T, 5, F("rond", "inquiet", "pince", [-0.4, 0]));
    let pose: Pose = { ...D0, bd: [-0.8, 0, -0.9], bg: [-0.3, 0.1, -0.3], tete: [-0.2, 0, 0] };
    if (T >= e.un8 + 0.25) {
      pose = { ...D0, bd: [-1.9, -0.35, -1.5], bg: G.tete(), y: -0.08, torse: 0.12 };
      face = F("plisse", "inquiet", "grimace", [0, 0], { sueur: true });
    }
    if (T >= e.pouf8 + 0.6) {
      pose = { ...D0, bd: [-0.8, 0, -0.9], bg: G.quoi(), tete: [-0.25, 0, 0] };
      face = cligne(T, 5, F("rond", "haut", "o", [-0.5, 0]));
    }
    if (T >= e.finQui8) face = F("grand", "haut", "o", [-0.4, 0]);
    return { ...base, p: STE8, ry: -0.45, pose, face, droite: "bouquet" };
  }
  if (s === 8) {
    if (T < e.margot9 - AVANCE) return { ...base, p: STE8, ry: -0.45, pose: { ...D0, ...auCiel(T, 0.3, 12), y: 0.1 * Math.abs(Math.sin(T * 8 + 1)) }, face: F("joie", "haut", "grand_sourire", [0, 0], { rose: true }), droite: "bouquet" };
    if (T < e.etToi9 - AVANCE) {
      let pose: Pose = { ...D0, bd: [-0.55, 0.12, -0.6], bg: [-0.9, -0.5, -1.65], tete: [0.2, 0, -0.06], torse: 0.05 };
      let face = F("coeur", "doux", ouv ? "dents" : "sourire", [0.4, 0], { rose: true });
      if (T >= e.moi9 + 0.2) {
        pose = { ...pose, y: 0.05 * Math.abs(Math.sin(T * 9)) };
        face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
      }
      return { ...base, p: STE5, ry: 0.85, pose, face, droite: "bouquet" };
    }
    return { ...base, p: [1.5, 0, -4.6], ry: -0.15, pose: { ...D0, ...auCiel(T, 0.25, 9), y: 0.05 * Math.abs(Math.sin(T * 8)) }, face: F("joie", "haut", "grand_sourire", [0, 0], { rose: true }), droite: "bouquet" };
  }
  return null;
}

// ------------------------------------------------------------------ Figurants (leurs gestes aussi restent en plan) : liés à un élément
export function figurants(d: DonneesE, T: number): Act[] {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Act[] = [];
  const fig = (id: string, i: number, lien: IdE, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}) => {
    if (present(e, lien, T)) out.push({ id, role: "fig", look: LOOKS[i % LOOKS.length], p, ry, pose, face, ouv: 0, ...o });
  };
  const w = Math.sin(T * 1.6);
  // le peintre de COIFF : le pinceau suspendu au milieu du mur (il finit… jamais)
  fig("peintre", 4, "coiff", [2.3, 1.72, NORD + 1.05], PI - 0.35, { ...debout(T, 1), bd: [-2.3 + 0.03 * w, 0.25, -0.2], bg: [-0.4, 0.2, -0.8], tete: [-0.5 + 0.1 * w, -0.1, 0] }, F("points", "haut", "o"), { droite: "pinceau" });
  // l'homme au lacet à moitié noué
  fig("lacet", 3, "passants", [2.2, 0, -4.7], -0.5, { ...debout(T, 2), y: -0.42, jg: [-1.5, 0.05, 1.5], jd: [0.1, 0.05, 1.45], torse: 0.55, bg: [-0.9, -0.2, -0.2], bd: [-0.9, -0.2, -0.2], tete: [0.3 * w, -0.35, 0] }, F("points", "haut", "droite", [0, -0.5]));
  // deux passants : trois pas, puis le pied reste en l'air
  for (const [i, x0, z, sens] of [[0, -6.5, -7.6, 1], [5, 7.6, -9.6, -1]] as Array<[number, number, number, 1 | -1]>) {
    if (s > 1 && s < 8) continue;
    const u = (T + i) % 3.4;
    const v = Math.min(u, 2.1) * 0.8 + Math.floor((T + i) / 3.4) * 1.68;
    const x = x0 + sens * (v % 6);
    const arret = u > 2.1;
    fig(`pass${i}`, i, "passants", [x, 0, z], (sens * PI) / 2, arret ? { ...debout(T, i), jg: [-0.95 + 0.04 * w, 0, 0.5], bd: [-0.4, 0.1, -0.4], bg: [0.4, 0.1, -0.2], tete: [0, -0.1, 0] } : marche(v * 3.4, 0.85), F(arret ? "points" : "normal", "haut", arret ? "o" : "sourire"));
  }
  // la file du cinéma
  if (s >= 4)
    for (let i = 0; i < 3; i++) fig(`file${i}`, [1, 2, 5][i], "cine", [7.4 + i * 1.35, 0, -9.7 + 0.35 * i], -0.9 + 0.4 * i, { ...debout(T, i), bg: i === 1 ? G.quoi() : [-0.2, 0.1, -0.3], bd: i === 0 ? [-2.0, 0.1, -1.0] : [-0.2, 0.1, -0.3], tete: [0.3 * Math.sin(T * 1.3 + i * 2), -0.15, 0] }, cligne(T, i, F("normal", "un_haut", i === 1 ? "o" : "droite", [0, -0.4])));
  // le nageur de la PISCI… avec sa bouée
  fig("nageur", 1, "piscine", [14.4, -1.15 + 0.06 * Math.sin(T * 2.4), -7.3], -0.35 + 0.2 * w, { ...debout(T, 3), bg: [-1.2, 0.7, -0.4], bd: [-1.2 + 0.3 * Math.sin(T * 5), 0.7, -0.4] }, cligne(T, 4, F("joie", "haut", "grand_sourire")));
  // l'homme du pont : « Danger, ne pas… » (un pied au-dessus du vide)
  if (s === 5) fig("hesitant", 3, "pont", [PONT.x - 0.3, 0.32, 20.3], 0.15, { ...debout(T, 5), jd: [-0.95 + 0.06 * Math.sin(T * 5), 0, 0.35], bg: [-0.5, 0.95, -0.3], bd: [-0.5, 0.95, -0.3], roulis: 0.05 * Math.sin(T * 3.4), tete: [0, 0.3, 0] }, F("grand", "inquiet", "tremble"));
  // le violoniste (S5, et il revient en S9)
  if ((s === 4 || s === 8) && present(e, "violon", T)) {
    const joue = s === 4 || T > e.jeAussi9;
    out.push({ id: "violoniste", role: "violoniste", p: [VIOL5[0], 0, VIOL5[2]], ry: 0.45, pose: { ...debout(T, 7), roulis: 0.09 * Math.sin(T * 2.6), bg: [-1.35, -0.1, -0.7], bd: [-1.25, 0.15 + (joue ? 0.22 * Math.sin(T * 8) : 0), -1.0], tete: [0.35, 0.12, -0.28] }, face: F("ferme", "inquiet", "sourire", [0, 0], { rose: true }), ouv: 0, droite: "archet", gauche: "violon" });
  }
  // le docteur : tapote l'épaule, radio à la main… et s'en va
  if (s === 5 && T >= e.docteur6 - 0.2) {
    const k = T - e.vous6;
    const part = k > 0;
    const p: V3 = part ? [DOC6[0] + 0.25 * k + 0.9 * k * k, 0, DOC6[2] - 0.55 * k] : DOC6;
    const tape = Math.abs(Math.sin(T * 7));
    out.push({
      id: "docteur", role: "docteur", p, ry: part ? melA(-0.95, 2.0, borne(k / 0.3)) : -0.95, ouv: 0,
      pose: part ? { ...marche(T * 7, 0.95), bg: [-0.3, 0.25, -0.7] } : { ...debout(T, 6), bd: [-1.35 + 0.16 * tape, -0.05, -0.15], bg: [-0.35, 0.3, -0.75], tete: [-0.1, 0, 0.1] },
      face: part ? F("normal", "haut", "sourire") : F("joie", "inquiet", "grand_sourire"), gauche: "radio",
    });
  }
  return out;
}

const memoA = new Map<string, Act[]>();
let memoD: DonneesE | null = null;
export function acteurs(d: DonneesE, T: number): Act[] {
  if (memoD !== d) {
    memoA.clear();
    memoD = d;
  }
  const cle = T.toFixed(4);
  let l = memoA.get(cle);
  if (!l) {
    l = [margot(d, T), gontran(d, T), huguette(d, T), steeve(d, T), ...figurants(d, T)].filter((a): a is Act => !!a);
    if (memoA.size > 300) memoA.clear();
    memoA.set(cle, l);
  }
  return l;
}
export const acteur = (d: DonneesE, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;

// ------------------------------------------------------------------ BULLES « … » : elles restent en l'air un instant, puis retombent au sol
export type Bulle = { texte: string; t0: number; qui: string; sol: V3; rz: number; ry: number; l: number; dec?: V3 };
export function bulles(e: Ev): Bulle[] {
  const b = (texte: string, t0: number, qui: string, sol: V3, l = 2.3, rz = 0.25, ry = 0, dec?: V3): Bulle => ({ texte, t0, qui, sol, l, rz, ry, dec });
  return [
    b("ATTENTION AU…", e.au1 + 0.08, "gontran", [-4.6, 0, -0.8], 1.7, -0.3, 0.2, [-1.12, -1.95, 0.9]),
    b("JAMAIS AVEC…", e.avec3 + 0.1, "gontran", [-8.4, 0, -5.2], 2.1, 0.3, 0.1, [1.15, -0.2, 0.3]),
    b("NE JAMAIS…", e.jamais4b + 0.15, "huguette", [-15.6, 0, -3.6], 2.2, -0.28, 0.2),
    b("DIRE QUE JE…", e.je5 + 0.12, "steeve", [7.1, 0, 1.0], 2.2, 0.26, -0.1, [0.35, -0.3, 0.2]),
    b("ON DEVRAIT…", e.devrait7 + 0.2, "huguette", [8.3, 0, 0.5], 2.2, 0.3, 0.2),
    b("ON POURRAIT…", e.pourrait7 + 0.1, "steeve", [14.7, 0, 0.2], 2.2, -0.28, -0.2, [0.25, -0.12, 0.2]),
    b("C'EST MOI QUI…", e.qui8 + 0.15, "margot", [-3.0, 0, -3.6], 2.5, -0.25, 0),
    b("ON EST TELLEMENT…", e.tellement9 + 0.2, "gontran", [-7.0, 0, -4.4], 2.6, 0.3, 0.1),
    b("JE T'…", e.jet9 + 0.1, "steeve", [7.4, 0, 1.0], 1.7, 0.3, 0.1),
    b("MOI AUSSI, JE…", e.jeAussi9 + 0.12, "margot", [11.3, 0, 1.2], 2.4, -0.3, -0.1),
  ];
}
/** Position d'une bulle à l'instant T (null : pas encore née). */
export function bulleA(d: DonneesE, b: Bulle, T: number): { p: V3; r: V3; k: number } | null {
  const u = T - b.t0;
  if (u < 0) return null;
  const a = acteur(d, b.t0, b.qui);
  if (!a) return null;
  const h = teteDe(a);
  const haut = (a.role === "gontran" ? 1.85 : 1.4) * (a.ech ?? 1);
  const o = b.dec ?? [0, 0, 0.1];
  const q: V3 = [h[0] + o[0], h[1] + haut + o[1], h[2] + o[2]];
  const tient = 0.45;
  if (u > 1.75) return null; // au sol, la bulle se dégonfle
  const k = u > 0.35 ? 1 : 1 - Math.exp(-9 * u) * Math.cos(u * 20);
  if (u < tient) return { p: q, r: [0, b.ry * 0.5, 0.03 * Math.sin(T * 6)], k };
  const c = Math.min(1, (u - tient) / 0.38);
  const reb = u > tient + 0.38 ? 0.21 * Math.max(0, Math.sin(Math.min(PI, (u - tient - 0.38) * 9))) : 0;
  const y1 = b.l * 0.29;
  return { p: [mel(q[0], b.sol[0], c), mel(q[1], y1, c * c) + reb, mel(q[2], b.sol[2], c)], r: [-0.12 * c, b.ry, b.rz * c + 0.6 * Math.sin(PI * c)], k: u > 1.5 ? 1 - (u - 1.5) / 0.25 : 1 };
}

// ------------------------------------------------------------------ LA MINIATURE (pose forcée : caméra au champ FOV_MINI)
export const MINI = { margot: [9.2, 0, 3.0] as V3 };
export function acteursMini(T: number): Act[] {
  return [{ id: "margot", role: "margot", p: MINI.margot, ry: 0.12, pose: { ...debout(T, 0.4), tete: [0, -0.06, 0.05], bg: [0.05, 0, -0.14], bd: [0.05, 0, -0.14] }, face: F("fou", "colere", "hurle", [0, 0], { veine: true }), ouv: 3, hd: true }];
}
