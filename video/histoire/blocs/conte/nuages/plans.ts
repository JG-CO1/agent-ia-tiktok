/**
 * « Règle n°8 : chaque regret devient un nuage » (nuages) — découpage. Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts regle-nuages`) :
 * aucun temps fixe. Chaque état donne le `lieu` (0 la ville, 1 l'intérieur aux bocaux), l'étalonnage (pluie grise froide → souvenir → intérieur chaud → or du final),
 * le brouillard, la mise au point sur le visage des gros plans, et `flou: 0` sur les plans où un texte doit se lire (panneau, papiers, étiquette, plaque).
 * Les visages restent entre 12 % et 62 % de la hauteur (sous-titres à 73 %) ; le plan de l'appel (« Pas abonné ? ») garde les visages au-dessus de 54 % et le bas calme.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatN } from "./Decor";
import { E, N, acteur, narrateur, nuageNarr, type DonneesN } from "./histoire";
import { NUAGE_MAISON, PANNEAU8, PLATEAU, posBocal, BOCAL_HEROS, MAISON } from "./monde";
import { centreTete, k01, pt, squelette } from "./poses";

// ------------------------------------------------------------------ Étalonnages
const PLUIE: ReglageCine = { chaud: -0.06, sat: 0.9, contraste: 1.1, bloom: 0.3, seuil: 1.8, vignette: 0.34, ombres: [0.94, 0.98, 1.07], lumieres: [0.98, 1.0, 1.03], grain: 0.03 };
const COLLINE: ReglageCine = { chaud: -0.02, sat: 0.95, contraste: 1.08, bloom: 0.36, seuil: 1.5, vignette: 0.32, ombres: [0.95, 0.98, 1.05], grain: 0.03 };
const DEDANS: ReglageCine = { chaud: 0.1, sat: 1.04, contraste: 1.08, bloom: 0.32, seuil: 1.6, vignette: 0.36, lumieres: [1.06, 1.0, 0.92], ombres: [0.98, 0.95, 1.02], grain: 0.03 };
const SOUVENIR: ReglageCine = { chaud: 0.14, sat: 0.78, contraste: 1.0, bloom: 0.45, seuil: 1.4, vignette: 0.5, lumieres: [1.08, 1.02, 0.9], grain: 0.05 };
const OR: ReglageCine = { chaud: 0.16, sat: 1.12, contraste: 1.06, bloom: 0.4, seuil: 1.6, vignette: 0.26, lumieres: [1.08, 1.0, 0.88], ombres: [1.0, 0.95, 1.02], grain: 0.03 };

const hex = (a: string, b: string, k: number) => {
  const x = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  const c = (i: number) => Math.round(x(a, i) + (x(b, i) - x(a, i)) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** État d'un plan. `dore` 0 → 1 : la pluie grise s'ouvre sur le ciel doré (brouillard, ciel, lumières). */
function S(lieu: number, cam: Cam, cine: ReglageCine = {}, o: { texte?: number; dore?: number; base?: ReglageCine; loin?: number } = {}): EtatN {
  const dore = o.dore ?? 0;
  const base = o.base ?? (lieu === 1 ? DEDANS : PLUIE);
  const fond = hex("#7D8796", "#F1D3A4", dore);
  const loin = o.loin ?? 1;
  const g: ReglageCine = dore > 0 ? Object.fromEntries(Object.keys({ ...base, ...OR }).map((k) => {
    const a = (base as Record<string, unknown>)[k];
    const b = (OR as Record<string, unknown>)[k];
    if (typeof a === "number" && typeof b === "number") return [k, a + (b - a) * dore];
    if (Array.isArray(a) && Array.isArray(b)) return [k, a.map((v, i) => v + (b[i] - v) * dore)];
    return [k, dore > 0.5 ? (b ?? a) : (a ?? b)];
  })) : base;
  return {
    cam,
    lieu,
    dore,
    texte: o.texte,
    ciel: lieu === 1 ? "#3A2E26" : fond,
    brouillard: lieu === 1 ? undefined : [fond, mel(24, 60, dore) * loin, mel(150, 300, dore) * loin],
    cine: { ...g, ...cine },
  };
}
const D = (c: CtxGen) => N(c) as DonneesN;
/** Tête d'un personnage à l'instant du plan. */
function tete(c: CtxGen, lieu: number, id: string): V3 {
  const a = acteur(D(c), c.T, lieu, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : [0, 2.3, 0];
}
const pieds = (c: CtxGen, id: string): V3 => (id === "narr" ? narrateur(D(c), c.T).p : (acteur(D(c), c.T, 0, id)?.p ?? [0, 0, 0]));
/** Centre du papier tenu (narrateur ou mère). */
function papier(c: CtxGen, lieu: number, id: string): { p: V3; t: V3 } | null {
  const a = acteur(D(c), c.T, lieu, id);
  if (!a) return null;
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  return { p: pt(sq.torse, [0, 0.66, 0.72]), t: pt(sq.tete, [0, 0.4, 0]) };
}
/** Plan par-dessus l'épaule sur le papier lu (texte lisible, aucun flou). */
function lecture(c: CtxGen, lieu: number, id: string, f0: number, f1: number, base?: ReglageCine): EtatN {
  const q = papier(c, lieu, id);
  if (!q) return S(lieu, viser([0, 2, 3], [0, 1.5, 0], 40, 0.5, 0.5));
  // plan subjectif : la caméra est DANS la tête du lecteur (les faces intérieures de ses boîtes sont invisibles), elle regarde le papier tenu
  // sous le visage : texte à l'endroit (le haut de l'écran = l'avant du lecteur), vu à ~25° de sa normale, jamais coupé
  const a = acteur(D(c), c.T, lieu, id);
  if (!a) return S(lieu, viser([0, 2, 3], [0, 1.5, 0], 40, 0.5, 0.5));
  const h = centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const fw: V3 = [Math.sin(a.ry), 0, Math.cos(a.ry)];
  const pos: V3 = [h[0] + fw[0] * 0.05, h[1] + 0.05, h[2] + fw[2] * 0.05];
  return S(lieu, viser(pos, q.p, mel(f0, f1, lisse(c.p)), 0.5, 0.42), { flou: 0, ouverture: 0 }, { base });
}
/** Gros plan : visage visé à (sx, sy), mise au point dessus. */
function gros(c: CtxGen, lieu: number, id: string, pos: V3, fov: number, sy = 0.46, sx = 0.5, cine: ReglageCine = {}, o: { dore?: number; base?: ReglageCine } = {}): EtatN {
  const h = tete(c, lieu, id);
  return S(lieu, viser(pos, h, fov, sx, sy), { focus: dist(pos, h), ouverture: 0.0006, flou: 0.006, ...cine }, o);
}
/** Visage d'un personnage vu à l'angle `a` (0 = de face, > 0 = vers sa gauche), à `d` de la tête, `h` au-dessus d'elle ; visage à (sx, sy). */
function face(c: CtxGen, lieu: number, id: string, a: number, d: number, h: number, fov: number, sy = 0.48, o: { sx?: number; dore?: number; base?: ReglageCine; cine?: ReglageCine } = {}): EtatN {
  const ac = acteur(D(c), c.T, lieu, id);
  const t0 = tete(c, lieu, id);
  const ry = ac?.ry ?? 0;
  const pos: V3 = [t0[0] + Math.sin(ry + a) * d, t0[1] + h, t0[2] + Math.cos(ry + a) * d];
  return S(lieu, viser(pos, t0, fov, o.sx ?? 0.5, sy), { focus: dist(pos, t0), ouverture: 0.0006, flou: 0.006, ...o.cine }, { dore: o.dore, base: o.base });
}

export const PLANS: PlanGen[] = [
  // ================================================================ 1 — LA RÈGLE (accroche)
  P("s1p1", "Le narrateur sous la pluie d'objets ; un énorme nuage noir glisse au-dessus de lui (accroche)", 0, 0, (c) => {
    const k = lisse(c.p);
    const n = pieds(c, "narr");
    const app = k01(c.T, 0.05, 0.35) * (1 - k01(c.T, 2.6, 2.95));
    return S(0, viser([mel(1.6, 1.3, k), 1.25, n[2] - mel(6.8, 5.8, k)], [0.6, mel(3.3, 3.6, k), n[2] + 2], 66, 0.5, 0.55), { flou: 0 }, { texte: app });
  }),
  P("s1p2", "Vu de dos : le nuage le suit partout", 0, 9, (c) => {
    const n = pieds(c, "narr");
    const k = lisse(c.p);
    return S(0, viser([n[0] + mel(2.0, 1.6, k), mel(3.0, 3.4, k), n[2] + mel(6.4, 5.6, k)], [n[0] - 0.3, 4.6, n[2] - 2.5], 60, 0.5, 0.5));
  }),
  P("s1p3", "Il pleut des objets sur le parapluie d'un passant", 0, 13, (c) => face(c, 0, "m1", 0.55, 4.6, 0.3, 48, 0.62)),
  P("s1p4", "Le panneau municipal : « RÈGLE N°8 »", 0, 18, (c) => {
    const k = lisse(c.p);
    const look: V3 = [PANNEAU8[0], PANNEAU8[1] + 2.5, PANNEAU8[2]];
    return S(0, viser([mel(3.2, 2.4, k), 2.85, mel(-0.3, -0.9, k)], look, 38, 0.5, 0.42), { flou: 0 });
  }),
  // ================================================================ 2 — LES NUAGES DES AUTRES
  P("s2p1", "Le boulanger devant sa boutique, son nuage au-dessus de la toque", 1, 0, (c) => face(c, 0, "boulanger", mel(0.5, 0.62, lisse(c.p)), mel(5.0, 4.6, lisse(c.p)), 0.35, 44, 0.56)),
  P("s2p2", "Les pains brûlés rebondissent sur la toque", 1, 4, (c) => face(c, 0, "boulanger", mel(0.12, 0.2, lisse(c.p)), 4.1, 1.1, 44, 0.6)),
  P("s2p3", "La voisine sous son parapluie rose", 1, 9, (c) => face(c, 0, "voisine", mel(0.3, 0.45, lisse(c.p)), 5.0, 0.1, 44, 0.56)),
  P("s2p4", "Les lettres jamais envoyées glissent sur le parapluie", 1, 12, (c) => {
    const k = lisse(c.p);
    const v = pieds(c, "voisine");
    const pos: V3 = [v[0] + mel(2.4, 2.1, k), mel(5.6, 5.2, k), v[2] + mel(1.9, 1.5, k)];
    const look: V3 = [v[0] + 0.25, 1.1, v[2]];
    return S(0, viser(pos, look, 50, 0.5, 0.5), { focus: dist(pos, look), ouverture: 0.0005, flou: 0.005 });
  }),
  P("s2p5", "Les enfants, leurs bonbons volés leur tombent dessus", 1, 17, (c) => {
    const k = lisse(c.p);
    const kz = pieds(c, "k1")[2];
    const pos: V3 = [2.45, 1.15, kz - mel(4.4, 3.8, k)];
    const look: V3 = [4.35, 1.9, kz];
    return S(0, viser(pos, look, 54, 0.5, 0.5), { focus: dist(pos, look), ouverture: 0.0005, flou: 0.005 });
  }),
  P("s2p6", "« Ici » : on sort de chez soi et on ouvre son parapluie", 1, 22, (c) => {
    const k = lisse(c.p);
    return S(0, viser([0.4, 2.6, mel(-8.2, -9.6, k)], [0, 2.4, -18], 58, 0.5, 0.5));
  }),
  P("s2p7", "Plongée : la rue entière marche sous les parapluies", 1, 26, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(0.6, -0.4, k), mel(9.5, 13.5, k), mel(-1, -4, k)], [0, 0.5, -16], 58, 0.5, 0.5));
  }),
  // ================================================================ 3 — MON NUAGE
  P("s3p1", "« Moi » : son visage sous la capuche", 2, 0, (c) => {
    return face(c, 0, "narr", 0.25, mel(4.2, 3.7, lisse(c.p)), -0.1, 42, 0.5);
  }),
  P("s3p2", "Contre-plongée : le nuage noir grossit au-dessus de lui", 2, 6, (c) => {
    const n = pieds(c, "narr");
    const k = lisse(c.p);
    return S(0, viser([2.1, 0.5, n[2] - mel(6.8, 6.2, k)], [n[0] - 0.4, 4.0, n[2]], 64, 0.5, 0.42));
  }),
  P("s3p3", "Plongée de face : depuis trois ans, le nuage noir le suit ; la rue s'écarte", 2, 8, (c) => {
    const n = pieds(c, "narr");
    const k = lisse(c.p);
    return S(0, viser([1.4, mel(5.0, 5.6, k), n[2] - mel(9.5, 8.5, k)], [n[0] - 0.8, 3.6, n[2]], 58, 0.5, 0.5));
  }),
  P("s3p4", "Noir, énorme, silencieux : éclairs muets dans le nuage", 2, 14, (c) => {
    const d = D(c);
    const nn = nuageNarr(d, c.T);
    const k = lisse(c.p);
    const pos: V3 = [nn.c[0] - 2.5, mel(5.2, 5.8, k), nn.c[2] - mel(9.5, 8.0, k)];
    return S(0, viser(pos, [nn.c[0], nn.c[1] - 0.6, nn.c[2]], 56, 0.5, 0.42));
  }),
  P("s3p5", "Par-dessus son épaule : les gens changent de trottoir", 2, 17, (c) => {
    const n = pieds(c, "narr");
    return S(0, viser([n[0] + 0.9, 3.0, n[2] + 3.6], [1.2, 1.5, n[2] - 6.5], 54, 0.5, 0.5));
  }),
  P("s3p6", "« Quand je passe » : son visage, seul", 2, 22, (c) => {
    return face(c, 0, "narr", 0.7, 3.9, 0.05, 40, 0.48);
  }),
  // ================================================================ 4 — L'AVERTISSEMENT
  P("s4p1", "Une vieille dame au parapluie noir l'arrête", 3, 0, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(-2.4, -2.0, k), 2.7, -4.8], [4.2, 2.3, -2.7], 46, 0.5, 0.5), { focus: 6.9, ouverture: 0.0003 });
  }),
  P("s4p2", "La dame (par-dessus l'épaule du narrateur)", 3, 5, (c) => face(c, 0, "dame", -0.38, mel(3.8, 3.5, lisse(c.p)), 0.35, 40, 0.48)),
  P("s4p3", "« C'est qu'il pleut ailleurs » : elle montre le ciel", 3, 13, (c) => {
    return face(c, 0, "dame", 0.8, mel(4.2, 3.6, lisse(c.p)), 0.25, 40, 0.52);
  }),
  P("s4p4", "« Ailleurs ? Où ça ? »", 3, 18, (c) => face(c, 0, "narr", 0.75, mel(4.0, 3.6, lisse(c.p)), 0, 40, 0.48)),
  // ================================================================ 5 — LA TRAÎNÉE
  P("s5p1", "Il lève les yeux", 4, 0, (c) => face(c, 0, "narr", 1.1, 3.2, mel(1.5, 1.8, lisse(c.p)), 46, 0.5)),
  P("s5p2", "Son nuage s'étire au-dessus des toits", 4, 4, (c) => {
    const k = lisse(c.p);
    const n = pieds(c, "narr");
    const nn = nuageNarr(D(c), c.T);
    // contre-plongée depuis derrière lui : le nuage au-dessus de sa tête, puis la traînée qui s'étire vers le fond (la colline)
    const look = mel3([nn.c[0] - 0.3, nn.c[1] + 0.3, nn.c[2] - 2.5], [nn.c[0] - 1.2, nn.c[1] + 1.6, nn.c[2] - 9], k);
    return S(0, viser([n[0] - 0.7, mel(1.0, 1.3, k), n[2] + mel(5.6, 5.0, k)], look, 66, 0.5, 0.5));
  }),
  P("s5p3", "Vue aérienne : la longue traînée grise file vers la colline", 4, 10, (c) => {
    const k = lisse(c.p);
    return S(0, viser(mel3([16, 21, 4], [11, 27, -24], k), mel3([2, 7, -22], [0, 9, -70], k), 58, 0.5, 0.5), {}, { loin: 1.6 });
  }),
  P("s5p4", "« Je la suis » : il part en courant", 4, 15, (c) => {
    return face(c, 0, "narr", 0.2, 5.6, -0.8, 50, 0.5, { cine: { ouverture: 0.0003 } });
  }),
  P("s5p5", "Les rues", 4, 18, (c) => {
    const n = pieds(c, "narr");
    return S(0, viser([n[0] - 4.6, 2.2, n[2] - 2.4], [n[0], 2.2, n[2] - 0.5], 56, 0.5, 0.5));
  }),
  P("s5p6", "Le pont de pierre", 4, 20, (c) => {
    const n = pieds(c, "narr");
    return S(0, viser([6.5, 3.6, -55.5], [n[0], 2.0, n[2] - 1], 56, 0.5, 0.5));
  }),
  P("s5p7", "La colline, la maison tout en haut", 4, 22, (c) => {
    const n = pieds(c, "narr");
    return S(0, viser([n[0] + 0.9, n[1] + 1.9, n[2] + 4.6], [0, 12, -118], 52, 0.5, 0.45), {}, { base: COLLINE, loin: 1.5 });
  }),
  P("s5p8", "« Je cours » : le visage, en pleine course", 4, 24, (c) => {
    return face(c, 0, "narr", 0.3, 4.3, 0.1, 44, 0.48, { base: COLLINE });
  }),
  // ================================================================ 6 — LA MAISON
  P("s6p1", "Le nuage s'arrête au-dessus d'une maison", 5, 0, (c) => {
    const k = lisse(c.p);
    return S(0, viser(mel3([8.5, 13.2, -93.5], [7.2, 12.6, -96.5], k), [0, 14.2, -118], 52, 0.5, 0.5), {}, { base: COLLINE, loin: 1.5 });
  }),
  P("s6p2", "« Celle de maman » (par-dessus son épaule)", 5, 5, (c) => {
    const k = lisse(c.p);
    return S(0, viser([-1.4, 11.5, mel(-100.4, -101.2, k)], [0.2, 12.2, -119], 44, 0.5, 0.48), { focus: 16, ouverture: 0.0003 }, { base: COLLINE });
  }),
  P("s6p3", "« Je ne lui parle plus depuis trois ans »", 5, 8, (c) => face(c, 0, "narr", 0.3, mel(4.6, 4.0, lisse(c.p)), -0.1, 40, 0.48, { base: COLLINE })),
  P("s6p4", "La fenêtre éclairée de la maison", 5, 16, (c) => {
    const k = lisse(c.p);
    const look: V3 = [2.55, PLATEAU + 1.85, MAISON.z];
    const pos: V3 = [mel(3.7, 3.1, k), PLATEAU + 1.9, mel(-111.8, -114.2, k)];
    return S(0, viser(pos, look, 40, 0.5, 0.5), { focus: dist(pos, look), ouverture: 0.0006 }, { base: COLLINE });
  }),
  P("s6p5", "Dans son jardin, il pleut sans arrêt", 5, 19, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(5.4, 4.9, k), PLATEAU + 0.75, -108.8], [-0.8, PLATEAU + 2.6, -116], 58, 0.5, 0.5), { focus: 7, ouverture: 0.0003 }, { base: COLLINE });
  }),
  // ================================================================ 7 — LA PLUIE DE PAPIERS
  P("s7p1", "« Il ne pleut pas de l'eau » : il lève la tête", 6, 0, (c) => face(c, 0, "narr", 0.4, 4.4, -1.1, 46, 0.45, { base: COLLINE })),
  P("s7p2", "Des petits papiers lui tombent dans la main", 6, 6, (c) => face(c, 0, "narr", 0.5, mel(3.9, 3.5, lisse(c.p)), -0.4, 46, 0.34, { base: COLLINE })),
  P("s7p3", "« PARDON. » (le papier, en vue subjective)", 6, 11, (c) => lecture(c, 0, "narr", 66, 60, COLLINE)),
  P("s7p4", "Ses larmes", 6, 12, (c) => face(c, 0, "narr", -0.3, 3.8, 0, 40, 0.47, { base: COLLINE })),
  P("s7p5", "« JE REVIENS »", 6, 15, (c) => lecture(c, 0, "narr", 66, 60, COLLINE)),
  P("s7p6", "Tous les mots jamais dits : le ciel plein de papiers", 6, 17, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 0, "narr");
    return S(0, viser(mel3([3.0, PLATEAU + 1.8, -107.0], [4.2, PLATEAU + 4.6, -104.5], k), mel3(h, [0, PLATEAU + 7.5, -116], k), mel(52, 60, k), 0.5, 0.5), {}, { base: COLLINE });
  }),
  // ================================================================ 8 — LES BOCAUX
  P("s8p1", "Chez elle : des étagères jusqu'au plafond", 7, 0, (c) => {
    const k = lisse(c.p);
    return S(1, viser(mel3([3.85, 1.25, 3.55], [3.4, 2.45, 3.45], k), [-2.2, 2.1, -1.6], 66, 0.5, 0.5));
  }),
  P("s8p2", "Des centaines de bocaux, chacun avec sa date", 7, 4, (c) => {
    const k = lisse(c.p);
    const x = mel(-3.2, 0.4, k);
    const pos: V3 = [x, 2.05, -1.35];
    return S(1, viser(pos, [x - 0.4, 1.95, -3.64], 50, 0.5, 0.5), { focus: 2.3, ouverture: 0.0006 });
  }),
  P("s8p3", "Souvenir : elle ramasse les papiers du jardin", 7, 8, (c) => face(c, 0, "mere", mel(0.35, 0.55, lisse(c.p)), 4.4, 0.4, 44, 0.48, { base: SOUVENIR })),
  // « séchés, rangés » : un seul plan fixe (« rangés » tombe à 0,6 s de « séchés ») — elle étend les papiers sur la corde, puis va ranger un bocal sur l'étagère
  P("s8p4", "Elle les fait sécher sur une corde à linge, puis les range dans un bocal", 7, 13, (c) => {
    const pos: V3 = [mel(-1.5, -1.75, lisse(c.p)), 2.55, 3.1];
    const h = tete(c, 1, "mere");
    return S(1, viser(pos, h, 50, 0.5, 0.5), { focus: dist(pos, h), ouverture: 0.0004, flou: 0.004 });
  }),
  P("s8p6", "« Avec une date » : l'étiquette « 14 MARS »", 7, 15, (c) => {
    const b = posBocal(BOCAL_HEROS.rangee, BOCAL_HEROS.j);
    const look: V3 = [b[0] + 0.205, b[1] + 0.27, b[2]];
    const k = lisse(c.p);
    const pos: V3 = [mel(-3.35, -3.6, k), look[1] + 0.06, b[2] - mel(0.18, 0.1, k)];
    return S(1, viser(pos, look, 36, 0.5, 0.44), { flou: 0, expo: 0.85 });
  }),
  P("s8p7", "Par la fenêtre : elle lit un papier, chaque matin", 7, 18, (c) => gros(c, 1, "mere", [mel(7.1, 6.8, lisse(c.p)), 2.35, 0.95], 42, 0.47)),
  P("s8p8", "« Elle lisait mes regrets » (le papier, en vue subjective)", 7, 26, (c) => lecture(c, 1, "mere", 66, 60)),
  // ================================================================ 9 — LE SOLEIL
  P("s9p1", "« Je frappe »", 8, 0, (c) => {
    const pos: V3 = [mel(3.5, 3.3, lisse(c.p)), PLATEAU + 2.2, -115.3];
    const look: V3 = [0.25, PLATEAU + 1.8, -119.4];
    return S(0, viser(pos, look, 54, 0.5, 0.5), { focus: dist(pos, look), ouverture: 0.0005 }, { base: COLLINE });
  }),
  P("s9p2", "Elle ouvre (par-dessus son épaule)", 8, 2, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(-2.4, -2.25, k), PLATEAU + 2.4, mel(-116.3, -116.5, k)], [0.05, PLATEAU + 2.0, -120.5], 46, 0.5, 0.46), { focus: 4.5, ouverture: 0.0005 }, { base: COLLINE });
  }),
  P("s9p3", "« Je dis enfin »", 8, 4, (c) => gros(c, 0, "narr", [mel(2.45, 2.35, lisse(c.p)), PLATEAU + 2.5, -119.82], 50, 0.45, 0.5, {}, { base: COLLINE })),
  P("s9p4", "« Pardon, maman. »", 8, 8, (c) => gros(c, 0, "mere", [mel(-1.75, -1.65, lisse(c.p)), PLATEAU + 2.45, mel(-116.9, -117.1, lisse(c.p))], 40, 0.47, 0.5, {}, { base: COLLINE })),
  P("s9p5", "L'étreinte ; au-dessus d'eux, le nuage se fissure d'or", 8, 10, (c) => {
    const k = lisse(c.p);
    const d = D(c);
    const e = E(d);
    const dore = 0.35 * k01(c.T, e.audessus + 0.6, e.eclate);
    return S(0, viser([mel(1.4, 1.9, k), PLATEAU + mel(1.5, 2.0, k), mel(-110.2, -109.4, k)], [0.1, PLATEAU + mel(4.3, 4.9, k), -119.2], 62, 0.5, 0.42), {}, { base: COLLINE, dore });
  }),
  P("s9p6", "Le nuage éclate en soleil", 8, 15, (c) => {
    const e = E(D(c));
    const k = lisse(c.p);
    const dore = k01(c.T, e.eclate - 0.1, e.eclate + 1.1);
    return S(0, viser([mel(4.8, 4.3, k), PLATEAU + 0.8, mel(-109.2, -109.8, k)], [0, PLATEAU + 6.2, -119], 62, 0.5, 0.5), {}, { base: COLLINE, dore });
  }),
  P("s9p7", "Plan calme : l'étreinte dans la lumière dorée ; la plaque « RÈGLE N°9 » (appel à s'abonner)", 8, 18, (c) => {
    const k = lisse(c.p);
    return S(0, viser([mel(0.9, 0.7, k), PLATEAU + 2.45, mel(-113.5, -113.9, k)], [0.1, PLATEAU + 2.45, -119.3], 48, 0.5, 0.41), { flou: 0 }, { base: COLLINE, dore: 1 });
  }),
  P("s9p8", "« Et toi ? » : la caméra s'élève au-dessus de la maison au soleil", 8, 27, (c) => {
    const k = lisse(c.p);
    return S(0, viser(mel3([0.8, PLATEAU + 2.7, -113.0], [2.5, PLATEAU + 6.5, -105.0], k), mel3([0.1, PLATEAU + 2.4, -119.2], [0, PLATEAU + 4.0, -119], k), 50, 0.5, 0.5), {}, { base: COLLINE, dore: 1 });
  }),
];
