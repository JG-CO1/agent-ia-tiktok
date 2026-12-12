/**
 * « Règle n°9 : chaque mensonge fait pousser une fleur sur ta tête » (fleurs) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts regle-fleurs`) : aucun temps fixe. Chaque état donne le `lieu` (0 la ville, 1 la cuisine, 2 la chambre de nuit, 3 la chambre
 * de la mère, 4 le cabinet), l'étalonnage (printemps, cuisine chaude, nuit bleue, aube, cabinet froid, matin doré), la mise au point sur les visages des
 * gros plans et `flou: 0` sur les plans où un texte doit se lire (accroche, étiquettes, réveil, panneau).
 * Les visages restent entre 12 % et 62 % de la hauteur (sous-titres à 73 %) ; pendant l'appel à s'abonner (« Abonne-toi… demain. »), plan calme :
 * mère et fils petits dans le haut-milieu de l'image, le bas-centre ne montre que les pavés de la rue.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatF } from "./Decor";
import { N, acteur, bout, etiquetteMonde, fleursVase, marcheRue, type DonneesF } from "./histoire";
import { CHEVET, PANNEAU10, solY } from "./monde";
import { centreTete, k01, pt, squelette } from "./poses";

// ------------------------------------------------------------------ Étalonnages
const PRINTEMPS: ReglageCine = { chaud: 0.05, sat: 1.1, contraste: 1.06, bloom: 0.32, seuil: 1.6, vignette: 0.28, lumieres: [1.04, 1.0, 0.95], ombres: [0.97, 0.98, 1.04], grain: 0.025 };
const CUISINE: ReglageCine = { chaud: 0.12, sat: 1.06, contraste: 1.07, bloom: 0.38, seuil: 1.4, vignette: 0.34, lumieres: [1.07, 1.0, 0.9], ombres: [0.98, 0.96, 1.02], grain: 0.03 };
const NUIT: ReglageCine = { chaud: -0.12, sat: 0.88, contraste: 1.08, bloom: 0.42, seuil: 1.2, vignette: 0.42, expo: 1.2, lumieres: [1.04, 0.98, 0.92], ombres: [0.9, 0.95, 1.12], grain: 0.04 };
const AUBE: ReglageCine = { chaud: 0.02, sat: 0.98, contraste: 1.06, bloom: 0.38, seuil: 1.3, vignette: 0.4, lumieres: [1.06, 1.0, 0.92], ombres: [0.94, 0.96, 1.08], grain: 0.035 };
const CABINET: ReglageCine = { expo: 0.78, chaud: -0.04, sat: 1.02, contraste: 1.06, bloom: 0.3, seuil: 1.6, vignette: 0.3, lumieres: [1.0, 1.01, 1.03], grain: 0.025 };
const MATIN: ReglageCine = { chaud: 0.14, sat: 1.1, contraste: 1.05, bloom: 0.38, seuil: 1.5, vignette: 0.26, lumieres: [1.08, 1.0, 0.88], ombres: [1.0, 0.96, 1.03], grain: 0.025 };
const BASE = [PRINTEMPS, CUISINE, NUIT, AUBE, CABINET];
const FOND = ["#BFD9F2", "#3A2E26", "#0E1224", "#2A2634", "#DDE6EA"];

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** État d'un plan. */
function S(lieu: number, cam: Cam, cine: ReglageCine = {}, o: { texte?: number; matin?: number; base?: ReglageCine } = {}): EtatF {
  const matin = o.matin ?? 0;
  const base = o.base ?? (matin > 0 ? MATIN : BASE[lieu] ?? PRINTEMPS);
  const fond = lieu === 0 ? (matin > 0 ? "#F4D9B0" : "#CFE2F4") : FOND[lieu];
  return {
    cam,
    lieu,
    matin,
    texte: o.texte,
    ciel: fond,
    brouillard: lieu === 0 ? [fond, 50, 240] : undefined,
    cine: { ...base, ...cine },
  };
}
const D = (c: CtxGen) => N(c) as DonneesF;
/** Tête d'un personnage à l'instant du plan. */
function tete(c: CtxGen, lieu: number, id: string): V3 {
  const a = acteur(D(c), c.T, lieu, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : [0, 2.3, 0];
}
/** Visage d'un personnage vu à l'angle `a` (0 = de face, > 0 = vers sa gauche), à `d` de la tête, `h` au-dessus d'elle ; visage à (sx, sy). */
function face(c: CtxGen, lieu: number, id: string, a: number, d: number, h: number, fov: number, sy = 0.48, o: { sx?: number; cine?: ReglageCine; haut?: number } = {}): EtatF {
  const ac = acteur(D(c), c.T, lieu, id);
  const t0 = tete(c, lieu, id);
  const vise: V3 = [t0[0], t0[1] + (o.haut ?? 0), t0[2]];
  const ry = ac?.ry ?? 0;
  const pos: V3 = [t0[0] + Math.sin(ry + a) * d, t0[1] + h, t0[2] + Math.cos(ry + a) * d];
  return S(lieu, viser(pos, vise, fov, o.sx ?? 0.5, sy), { focus: dist(pos, vise), ouverture: 0.0006, flou: 0.006, ...o.cine });
}
/** Caméra fixe/travelling simple, mise au point sur le sujet. */
function vue(lieu: number, pos: V3, look: V3, fov: number, sy = 0.5, cine: ReglageCine = {}, o: { texte?: number; matin?: number } = {}): EtatF {
  return S(lieu, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.0004, flou: 0.004, ...cine }, o);
}
/** Gros plan lisible sur l'étiquette héros i du jardin de la mère (texte net, aucun flou). */
function etiquette(c: CtxGen, i: number): EtatF {
  const a = acteur(D(c), c.T, 0, "mere");
  if (!a) return vue(0, [0, 2, 3], [0, 2, 0], 40);
  const H = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).tete;
  const q = etiquetteMonde(H, i);
  const k = lisse(c.p);
  const n = Math.hypot(...q.n) || 1;
  const nn: V3 = [q.n[0] / n, q.n[1] / n, q.n[2] / n];
  const d = mel(2.15, 1.9, k);
  const pos: V3 = [q.c[0] + nn[0] * d + 0.12 * (i % 2 ? 1 : -1), q.c[1] + nn[1] * d + 0.15, q.c[2] + nn[2] * d];
  return S(0, viser(pos, q.c, 30, 0.5, 0.42), { flou: 0, ouverture: 0 });
}
/** Gros plan lisible sur l'étiquette d'une fleur du vase (scène 8). */
function etiquetteVase(c: CtxGen, i: number): EtatF {
  const fv = fleursVase().find((x) => x.etiq === i)!;
  const b = bout(fv);
  const cc: V3 = [b[0] + 0.03, b[1] - 0.2, b[2] + 0.07];
  const k = lisse(c.p);
  const pos: V3 = [cc[0] + 0.06 * (i - 1), cc[1] + 0.15, cc[2] + mel(1.2, 1.05, k)];
  return S(3, viser(pos, cc, 30, 0.5, 0.42), { flou: 0, ouverture: 0 });
}

export const PLANS: PlanGen[] = [
  // ================================================================ 1 — LA RÈGLE (accroche)
  P("s1p1", "La place au printemps ; « RÈGLE N°9 / CHAQUE MENSONGE FAIT POUSSER UNE FLEUR » ; le monsieur moustachu au premier plan", 0, 0, (c) => {
    const app = k01(c.T, 0.05, 0.35) * (1 - k01(c.T, 2.75, 3.05));
    const st = face(c, 0, "monsieur", mel(0.3, 0.22, lisse(c.p)), mel(5.4, 4.6, lisse(c.p)), 0.2, 46, 0.58);
    return { ...st, texte: app, cine: { ...st.cine, flou: 0, ouverture: 0 } };
  }),
  P("s1p2", "« Chaque mensonge » : une fleur rouge POUSSE sur la tête du monsieur (gros plan)", 0, 6, (c) => {
    const app = k01(c.T, 0.05, 0.35) * (1 - k01(c.T, 2.75, 3.05));
    const st = face(c, 0, "monsieur", 0.18, mel(4.0, 3.5, lisse(c.p)), 0.1, 40, 0.5, { haut: 0.45 });
    return { ...st, texte: app, cine: { ...st.cine, flou: 0, ouverture: 0 } };
  }),
  P("s1p3", "« Une phrase et… pop » : la fillette ; une fleur jaune éclôt sur sa tête", 0, 15, (c) => face(c, 0, "fillette", 0.25, mel(3.6, 2.8, lisse(c.p)), 0.3, 40, 0.5, { haut: 0.3 })),
  // ================================================================ 2 — LES HABITANTS
  P("s2p1", "Le cabinet du dentiste : le patient terrifié dans le fauteuil", 1, 0, (c) => {
    const k = lisse(c.p);
    return vue(4, [mel(1.6, 1.2, k), 3.0, mel(4.2, 3.8, k)], [0.3, 1.9, -0.7], 46, 0.5);
  }),
  P("s2p2", "« Ça ne fera pas mal » : une tulipe rouge pousse sur la tête du dentiste", 1, 6, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 4, "dentiste");
    return vue(4, [mel(1.3, 1.1, k), 3.3, mel(2.4, 2.0, k)], [h[0], h[1] + 0.35, h[2]], 40, 0.46);
  }),
  P("s2p3", "La cour : les élèves rendent leur cahier à la maîtresse", 1, 11, (c) => {
    const k = lisse(c.p);
    return vue(0, [mel(11.2, 10.6, k), 2.5, mel(-13.2, -13.8, k)], [4.5, 1.3, -16.6], 46, 0.5);
  }),
  P("s2p4", "« J'ai fait mes devoirs » : les pâquerettes poussent en rafale", 1, 17, (c) => {
    const k = lisse(c.p);
    return vue(0, [mel(6.2, 5.9, k), 2.7, mel(-21.8, -21.4, k)], [4.5, 1.8, -15.9], mel(40, 37, k), 0.5);
  }),
  P("s2p5", "Le maire sur le perron, une haie entière taillée sur la tête", 1, 21, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 0, "maire");
    return vue(0, [mel(8.2, 9.0, k), 2.6, mel(1.0, 0.6, k)], [h[0], h[1] + mel(0.2, 0.8, k), h[2]], 42, 0.5);
  }),
  P("s2p6", "« Ici, personne n'a besoin de détecteur » : la place vue d'en haut, toutes ces têtes fleuries", 1, 28, (c) => {
    const k = lisse(c.p);
    return vue(0, [mel(-5, -3, k), mel(8.5, 11, k), mel(13, 12, k)], [1.5, 0, -3], 56, 0.5);
  }),
  // ================================================================ 3 — MA MÈRE
  P("s3p1", "« Moi, j'ai le crâne lisse » : le narrateur dans la cuisine, la main sur la tête", 2, 0, (c) => face(c, 1, "narr", 0.75, mel(3.6, 3.2, lisse(c.p)), 0.1, 40, 0.46)),
  P("s3p2", "« Je n'ai jamais menti » : fier", 2, 6, (c) => face(c, 1, "narr", 0.45, 2.9, 0.15, 40, 0.46)),
  P("s3p3", "« Ma mère, elle, cache sa tête sous un immense chapeau »", 2, 10, (c) => face(c, 1, "mere", -0.55, mel(4.6, 4.0, lisse(c.p)), -0.1, 42, 0.5, { haut: 0.35 })),
  P("s3p4", "« Chaque matin, elle se lève avant moi » : la cuisine au soleil", 2, 20, (c) => {
    const k = lisse(c.p);
    return vue(1, [mel(-4.6, -4.2, k), 3.4, mel(3.6, 3.2, k)], [0.3, 1.4, -0.6], 52, 0.5);
  }),
  P("s3p5", "« Les mains qui sentent la terre » : ses mains, le petit pot de terre", 2, 27, (c) => {
    const k = lisse(c.p);
    return vue(1, [mel(1.9, 1.6, k), 3.1, mel(2.0, 1.7, k)], [0.1, 1.1, -0.45], 34, 0.5);
  }),
  P("s3p6", "« À l'école, on l'appelle la jardinière » : devant la grille, les élèves la montrent du doigt", 2, 33, (c) => {
    const k = lisse(c.p);
    return vue(0, [mel(1.9, 1.3, k), 1.8, mel(-0.6, -1.4, k)], [0.8, 2.4, -8.9], 46, 0.46);
  }),
  // ================================================================ 4 — LE CHAPEAU
  P("s4p1", "« J'ai honte » : le narrateur", 3, 0, (c) => face(c, 0, "narr", 0.25, mel(3.6, 3.1, lisse(c.p)), 0.1, 40, 0.46)),
  P("s4p2", "« Ce matin, devant la grille » : la mère et le fils devant l'école", 3, 2, (c) => {
    const k = lisse(c.p);
    return vue(0, [mel(0.5, 0.3, k), 3.4, mel(-0.6, -1.8, k)], [0.3, 2.0, -10.5], 48, 0.5);
  }),
  P("s4p3", "« Je lui arrache son chapeau » : le chapeau s'envole", 3, 9, (c) => {
    const k = lisse(c.p);
    return vue(0, [mel(-6.4, -6.8, k), 2.9, mel(-9.8, -9.4, k)], [0.2, 2.6, -8.7], 40, 0.46);
  }),
  P("s4p4", "« Toute l'école recule » : vu de derrière la mère", 3, 12, (c) => {
    const k = lisse(c.p);
    return vue(0, [1.35, mel(4.0, 4.3, k), mel(-11.3, -11.6, k)], [0.9, 1.2, -4.6], 60, 0.5);
  }),
  P("s4p5", "« Sur sa tête, il y a un jardin » : la révélation", 3, 15, (c) => face(c, 0, "mere", 0.12, mel(5.2, 3.8, lisse(c.p)), 0.8, 42, 0.5, { haut: 0.5 })),
  P("s4p6", "« Des centaines de fleurs » : on tourne autour du jardin", 3, 23, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 0, "mere");
    const ang = mel(-0.7, 0.5, k);
    const pos: V3 = [h[0] + Math.sin(ang) * 3.3, h[1] + 1.5, h[2] + Math.cos(ang) * 3.3];
    const vise: V3 = [h[0], h[1] + 0.7, h[2]];
    return S(0, viser(pos, vise, 44, 0.5, 0.46), { focus: dist(pos, vise), ouverture: 0.0006, flou: 0.006 });
  }),
  // ================================================================ 5 — LES ÉTIQUETTES
  P("s5p1", "« Et sur chaque tige, une petite étiquette » : parmi les tiges", 4, 0, (c) => {
    const k = lisse(c.p);
    const h = tete(c, 0, "mere");
    const pos: V3 = [h[0] + mel(1.6, 1.2, k), h[1] + 1.3, h[2] + mel(2.3, 1.9, k)];
    const vise: V3 = [h[0] + 0.05, h[1] + 0.85, h[2]];
    return S(0, viser(pos, vise, 42, 0.5, 0.45), { focus: dist(pos, vise), ouverture: 0.0007, flou: 0.006 });
  }),
  P("s5p2", "Étiquette : « J'AI DÉJÀ MANGÉ »", 4, 7, (c) => etiquette(c, 0)),
  P("s5p3", "Étiquette : « JE NE SUIS PAS FATIGUÉE »", 4, 10, (c) => etiquette(c, 1)),
  P("s5p4", "Étiquette : « TON PÈRE RENTRE BIENTÔT »", 4, 15, (c) => etiquette(c, 2)),
  P("s5p5", "Étiquette : « TOUT VA BIEN, MON CŒUR »", 4, 19, (c) => etiquette(c, 3)),
  P("s5p6", "« Tous ses mensonges » : le narrateur comprend", 4, 24, (c) => face(c, 0, "narr", -0.6, mel(3.4, 3.0, lisse(c.p)), 0.15, 38, 0.46)),
  P("s5p7", "« Tous pour moi » : la mère, douce, les yeux mouillés", 4, 27, (c) => face(c, 0, "mere", -0.25, mel(4.4, 3.9, lisse(c.p)), 0.35, 40, 0.48)),
  // ================================================================ 6 — LA NUIT
  P("s6p1", "« Ce soir-là, je n'arrive pas à dormir » : la chambre bleue de nuit", 5, 0, (c) => {
    const k = lisse(c.p);
    return vue(2, [-4.5, mel(2.6, 2.4, k), mel(-0.9, -1.3, k)], [-2.4, 1.3, -3.9], 44, 0.5);
  }),
  P("s6p2", "« À six heures » : le réveil « 6:00 »", 5, 7, (c) => {
    const k = lisse(c.p);
    const r: V3 = [CHEVET[0] - 0.1, 0.89, CHEVET[2] + 0.02];
    const n: V3 = [Math.sin(0.5), 0, Math.cos(0.5)];
    const d = mel(1.5, 1.3, k);
    return S(2, viser([r[0] + n[0] * d, r[1] + 0.25, r[2] + n[2] * d], r, 34, 0.5, 0.45), { flou: 0, ouverture: 0 });
  }),
  P("s6p3", "« Ma porte grince » : la porte s'ouvre, la lumière chaude du couloir", 5, 10, (c) => vue(2, [-2.6, 1.7, -2.2], [4.6, 1.5, 1.45], 46, 0.5)),
  P("s6p4", "« Maman entre sur la pointe des pieds »", 5, 13, (c) => {
    const k = lisse(c.p);
    const m = tete(c, 2, "mere");
    return vue(2, [mel(-1.2, -1.8, k), 1.6, mel(-3.4, -3.7, k)], [m[0], m[1] - 0.6, m[2]], 50, 0.5);
  }),
  P("s6p5", "« Avec des ciseaux de jardin » : les ciseaux dans sa main", 5, 20, (c) => {
    const a = acteur(D(c), c.T, 2, "mere");
    if (!a) return vue(2, [0, 1.6, 0], [-1, 1, -1], 40);
    const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
    const main = pt(sq.coudeD, [0, -0.45, 0]);
    const hd = pt(sq.tete, [0, 0.3, 0]);
    const vise = mel3(main, hd, 0.35);
    const pos: V3 = [vise[0] - 3.2, vise[1] + 0.5, vise[2] - 2.0];
    return S(2, viser(pos, vise, 42, 0.5, 0.5), { focus: dist(pos, main), ouverture: 0.0007, flou: 0.006 });
  }),
  P("s6p6", "« Elle se penche sur mon oreiller »", 5, 25, (c) => {
    const k = lisse(c.p);
    return vue(2, [-4.2, mel(3.2, 3.5, k), mel(-1.2, -1.6, k)], [-1.7, 1.7, -3.5], 46, 0.5);
  }),
  // ================================================================ 7 — LES CISEAUX
  P("s7p1", "« Et elle coupe » : la tête de l'enfant, ses petites fleurs, les ciseaux", 6, 0, (c) => vue(2, [-4.6, 2.3, -1.4], [-1.9, 1.5, -3.6], 46, 0.48)),
  P("s7p2", "« Une fleur » : clic", 6, 3, (c) => {
    const h = tete(c, 2, "narr");
    const f: V3 = [h[0] + 0.05, h[1] + 0.3, h[2] - 0.3];
    const k = lisse(c.p);
    return vue(2, [f[0] - 1.25, f[1] + mel(1.35, 1.2, k), f[2] + mel(1.5, 1.3, k)], f, 36, 0.45);
  }),
  P("s7p3", "« Deux » : clic", 6, 5, (c) => {
    const h = tete(c, 2, "narr");
    const f: V3 = [h[0] + 0.05, h[1] + 0.3, h[2] - 0.3];
    const k = lisse(c.p);
    return vue(2, [f[0] - mel(1.2, 1.1, k), f[1] + 1.2, f[2] + mel(1.25, 1.1, k)], f, 36, 0.45);
  }, { continu: true }),
  P("s7p4", "« Trois » : clic ; « Mes mensonges » : il fait semblant de dormir, un œil entrouvert", 6, 6, (c) => {
    const h = tete(c, 2, "narr");
    const k = lisse(c.p);
    return vue(2, [h[0] - 1.6, h[1] + mel(1.7, 1.55, k), h[2] + 0.45], [h[0] + 0.05, h[1] + mel(0.3, 0.1, k), h[2] - mel(0.3, 0, k)], 38, 0.46);
  }),
  P("s7p6", "« Depuis toujours, elle les coupe pendant que je dors, pour que personne ne se moque de moi » : la chambre, la mère penchée", 6, 9, (c) => {
    const k = lisse(c.p);
    return vue(2, [mel(4.2, 3.7, k), 3.2, mel(3.8, 3.3, k)], [-1.9, 1.4, -3.3], 46, 0.5);
  }),
  P("s7p7", "La mère, tendre, vue depuis l'oreiller", 6, 18, (c) => {
    const m = tete(c, 2, "mere");
    const pos: V3 = [-3.9, 2.35, -2.5];
    return S(2, viser(pos, m, 34, 0.5, 0.42), { focus: dist(pos, m), ouverture: 0.0006, flou: 0.006 });
  }),
  P("s7p8", "« Dans sa chambre, il y a un vase »", 6, 26, (c) => {
    const k = lisse(c.p);
    return vue(3, [mel(3.4, 2.8, k), 2.4, mel(1.6, 1.0, k)], [0.75, 1.6, -3.8], 44, 0.5);
  }),
  P("s7p9", "« Il déborde » : le vase plein de petites fleurs coupées", 6, 34, (c) => {
    const k = lisse(c.p);
    return vue(3, [mel(1.5, 1.35, k), mel(2.5, 2.4, k), mel(-0.4, -0.8, k)], [0.75, 1.75, -3.6], 40, 0.5);
  }),
  // ================================================================ 8 — LE VASE
  P("s8p1", "Étiquette : « J'AI PAS PEUR »", 7, 0, (c) => etiquetteVase(c, 0)),
  P("s8p2", "Étiquette : « JE L'AI PAS FAIT EXPRÈS »", 7, 4, (c) => etiquetteVase(c, 1)),
  P("s8p3", "Étiquette : « PAPA ME MANQUE PAS »", 7, 10, (c) => etiquetteVase(c, 2)),
  P("s8p4", "« Elle a gardé tous les miens » : la mère dépose le bouquet du soir dans le vase", 7, 15, (c) => {
    const k = lisse(c.p);
    return vue(3, [mel(0.6, 0.45, k), 2.6, mel(2.3, 1.8, k)], [0.3, 1.6, -3.6], 44, 0.5);
  }),
  P("s8p5", "« Elle a porté tous les siens » : elle remet son chapeau, il lui prend la main", 7, 21, (c) => {
    const k = lisse(c.p);
    return vue(3, [mel(-1.6, -1.3, k), 2.9, mel(3.3, 2.9, k)], [0.4, 1.5, -2.9], 48, 0.5);
  }),
  P("s8p6", "Plan calme : la rue en pente au matin, mère et fils main dans la main ; au loin « RÈGLE N°10 » (appel à s'abonner)", 7, 27, (c) => {
    const k = lisse(c.p);
    const z = marcheRue(D(c), c.T);
    const pos: V3 = [0.4, solY(0, z - 14) + mel(5.4, 5.8, k), z - 14];
    const look: V3 = [0, solY(0, z) + 1.4, z];
    return S(0, viser(pos, look, 44, 0.5, 0.42), { flou: 0, ouverture: 0 }, { matin: 1 });
  }),
  P("s8p7", "« Et toi ? » : la caméra s'élève au-dessus de la rue fleurie", 7, 35, (c) => {
    const k = lisse(c.p);
    const z = marcheRue(D(c), c.T);
    const pos: V3 = [0.4, solY(0, z - 14) + mel(5.8, 6.4, k), z - mel(14, 16.5, k)];
    const look: V3 = [0, solY(0, z) + 1.4, z];
    return S(0, viser(pos, look, 44, 0.5, 0.42), { flou: 0, ouverture: 0 }, { matin: 1 });
  }),
];
