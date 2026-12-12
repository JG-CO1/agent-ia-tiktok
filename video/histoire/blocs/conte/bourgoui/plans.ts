/**
 * « Bourg-les-Oui » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts humour-bourg-oui` ;
 * « ! », « ? » et « : » sont des jetons à part) : aucun temps fixe. Un plan toutes les 2 à 4 s (souvent moins), beaucoup de gros plans de visages,
 * coupes franches sur les mots ; les « Oui. » en rafale sont des coupes `continu` (sous le garde-fou des 0,7 s, voulu).
 * Zones de l'écran (1080 × 1920) : visages et action entre y ≈ 480 et 1180 (sy ≈ 0,25 à 0,61) ; sous-titres centrés à y = 1344 ; rien d'important
 * sous y = 1500. Le « NON ! » bascule, dans le même plan, sur le plan large FIGÉ de la place (silence, vent, une feuille).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { GATEAU_COMPTOIR, L, MAIRE0, PANNEAU, PILE_COMPTOIR, PUPITRE, R, SCENE_FETE, acteur, acteurs, chevre, maloPos, mairePos, teteDe, type DonneesB } from "./histoire";
import { k01 } from "./poses";

/** État d'un plan de ce monde : `lieu` (0 place, 1 rue, 2 boulangerie, 3 librairie) et `centre` (zone d'ombres du soleil). */
export type EtatB = EtatConte & { lieu?: number; centre?: V3 };

const BASE: ReglageCine = { chaud: 0.08, sat: 1.15, contraste: 1.06, bloom: 0.24, seuil: 1.9, vignette: 0.2, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;
/** Décor d'un point (d'après l'origine des plateaux). */
const lieuDe = (p: V3) => (p[0] > 40 ? 1 : p[0] < -40 ? (p[2] > 20 ? 3 : 2) : 0);

/** Coup de zoom : resserre le champ de `a` (fraction) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
function S(cam: Cam, cine: ReglageCine, cible: V3): EtatB {
  const lieu = lieuDe(cible);
  return { cam, ciel: lieu >= 2 ? "#F2D2A8" : "#F6C88E", cine: { ...BASE, ...cine }, lieu, centre: [cible[0], 0, lieu === 0 ? Math.min(cible[2], 0) : cible[2]] };
}
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(R(c), T, id);
  return a ? teteDe(a) : [0, 2.3, 0];
}
/** Obstacles (vue de dessus) : les autres personnages et la chèvre. */
type Obst = { x: number; z: number; r: number };
function obstacles(d: DonneesB, T: number, sauf: string): Obst[] {
  const l: Obst[] = acteurs(d, T)
    .filter((a) => a.id !== sauf)
    .map((a) => ({ x: a.p[0], z: a.p[2], r: a.role === "fillette" ? 0.55 : a.inv?.costume ? 1.2 : 0.8 }));
  const ch = chevre(d, T);
  if (ch && sauf !== "chevre") l.push({ x: ch.p[0], z: ch.p[2], r: 0.5 });
  // la tour de tomes sur le comptoir, le gâteau qui sort du comptoir
  if (T < d.e.pileVers) l.push({ x: PILE_COMPTOIR[0], z: PILE_COMPTOIR[2], r: 0.55 });
  if (T >= d.e.gateau1 - 0.2 && T < d.e.gateauVers) l.push({ x: GATEAU_COMPTOIR[0], z: GATEAU_COMPTOIR[2], r: 0.55 });
  return l;
}
/** La caméra en `pos` voit-elle `cible` (dans la pièce pour un intérieur, aucun personnage entre les deux) ? */
function voit(pos: V3, cible: V3, obs: Obst[]): boolean {
  const lieu = lieuDe(cible);
  if (lieu >= 2) {
    const o = L(lieu, 0, 0, 0);
    if (pos[0] < o[0] - 4.6 || pos[0] > o[0] + 4.6 || pos[2] < o[2] - 4.2 || pos[2] > o[2] + 3.9) return false;
  }
  if (lieu === 1 && (pos[2] < -5.6 || pos[2] > 5.6)) return false;
  const dx = cible[0] - pos[0];
  const dz = cible[2] - pos[2];
  const L2 = dx * dx + dz * dz;
  const Ln = Math.sqrt(L2);
  for (const o of obs) {
    const u = Math.max(0, Math.min(1 - 0.45 / Math.max(Ln, 0.5), ((o.x - pos[0]) * dx + (o.z - pos[2]) * dz) / (L2 || 1e-6)));
    if (Math.hypot(o.x - (pos[0] + dx * u), o.z - (pos[2] + dz * u)) < o.r) return false;
  }
  return true;
}
/**
 * Gros plan : caméra placée depuis la tête de `id`, à l'azimut (lacet du personnage + `off`, ou monde si `abs`), à `d`, hauteur relative `h`.
 * L'azimut est choisi au début du plan (le plus proche qui voit la tête sans obstacle sur tout le plan), puis la caméra suit la tête.
 */
function gros(c: CtxGen, id: string, off: number, d: number, fov: number, o: { h?: number; sy?: number; sx?: number; zoom?: number; cine?: ReglageCine; abs?: boolean; dy?: number; fixe?: boolean } = {}): EtatB {
  const D = R(c);
  // contrôle du rendu : à 3,5–4 m la tête (0,8) remplissait 60 % de la largeur ; ×1,3 → ≈ 45 %
  d *= 1.3;
  const T0 = c.T - c.t;
  const a0 = acteur(D, T0, id) ?? acteur(D, c.T, id);
  const base = (o.abs || !a0 ? 0 : a0.ry) + off;
  const h = o.h ?? 0.12;
  const instants = [T0, T0 + c.d * 0.5, T0 + c.d - 0.02];
  const ech = instants.map((T) => ({ t: tete(c, id, T), obs: obstacles(D, T, id) }));
  let az = base;
  let meilleur = -1;
  for (const k of o.fixe ? [0] : [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8]) {
    const z = base + k * 0.15;
    const n = ech.filter(({ t, obs }) => voit([t[0] + Math.sin(z) * d, t[1] + h, t[2] + Math.cos(z) * d], t, obs)).length;
    if (n > meilleur) {
      meilleur = n;
      az = z;
    }
    if (n === ech.length) break;
  }
  const t0 = tete(c, id, c.T);
  const t: V3 = [t0[0], t0[1] + (o.dy ?? 0), t0[2]];
  const pos: V3 = [t[0] + Math.sin(az) * d, t[1] + h, t[2] + Math.cos(az) * d];
  return S(viser(pos, t, fov * (o.zoom ?? 1), o.sx ?? 0.5, o.sy ?? 0.42), { focus: dist(pos, t), ouverture: 0.0007, flou: 0.006, ...o.cine }, t);
}
/**
 * Plan à deux : visée entre les têtes de `a` et `b`, caméra à `d` du milieu, azimut (monde) cherché autour de `az0` pour que rien ne
 * masque ni l'un ni l'autre sur tout le plan.
 */
function deux(c: CtxGen, a: string, b: string, az0: number, d: number, fov: number, o: { h?: number; sy?: number } = {}): EtatB {
  const D = R(c);
  const T0 = c.T - c.t;
  const mil = (T: number): V3 => {
    const ta = tete(c, a, T);
    const tb = tete(c, b, T);
    return [(ta[0] + tb[0]) / 2, (ta[1] + tb[1]) / 2 - 0.3, (ta[2] + tb[2]) / 2];
  };
  const ech = [T0, T0 + c.d * 0.5, T0 + c.d - 0.02].map((T) => ({ t: mil(T), obs: obstacles(D, T, a).filter((x) => { const q = acteur(D, T, b); return !q || Math.hypot(x.x - q.p[0], x.z - q.p[2]) > 0.01; }) }));
  let az = az0;
  let meilleur = -1;
  for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7]) {
    const z = az0 + k * 0.15;
    const n = ech.filter(({ t, obs }) => voit([t[0] + Math.sin(z) * d, t[1] + (o.h ?? 0.4), t[2] + Math.cos(z) * d], t, obs)).length;
    if (n > meilleur) {
      meilleur = n;
      az = z;
    }
    if (n === ech.length) break;
  }
  const t = mil(c.T);
  const pos: V3 = [t[0] + Math.sin(az) * d, t[1] + (o.h ?? 0.4), t[2] + Math.cos(az) * d];
  return S(viser(pos, t, fov, 0.5, o.sy ?? 0.44), { focus: dist(pos, t), ouverture: 0.0005, flou: 0.005 }, t);
}
/** Tête de la chèvre (monde) et son lacet (corps + tête), d'après la géométrie de `figureChevre` (cou en [0, 0,98, 0,42], tête +[0, 0,32, 0,18]). */
function teteChevre(c: CtxGen, T: number): { t: V3; lacet: number } | null {
  const ch = chevre(R(c), T);
  if (!ch) return null;
  const [lacet0, tangage] = [ch.ry, ch.tete[1]];
  const lacet = lacet0 + ch.tete[0];
  const yN = 0.32 * Math.cos(tangage) - 0.18 * Math.sin(tangage);
  const zN = 0.32 * Math.sin(tangage) + 0.18 * Math.cos(tangage);
  return {
    t: [ch.p[0] + Math.sin(lacet0) * 0.42 + Math.sin(lacet) * zN, ch.p[1] + ch.saut + 0.98 + yN, ch.p[2] + Math.cos(lacet0) * 0.42 + Math.cos(lacet) * zN],
    lacet,
  };
}
/**
 * Gros plan sur la chèvre : caméra devant sa tête (lacet + `off`), à `d`, hauteur relative `h` ; azimut cherché pour qu'aucun personnage ne
 * la masque (le costume de Malo compte pour 0,75 m : elle le broute, elle est donc dans son rayon habituel).
 */
function grosChevre(c: CtxGen, off: number, d: number, fov: number, o: { h?: number; sy?: number; dy?: number } = {}): EtatB {
  const D = R(c);
  const T0 = c.T - c.t;
  const h = o.h ?? 0.25;
  const ech = [T0, T0 + c.d * 0.5, T0 + c.d - 0.02].map((T) => ({
    q: teteChevre(c, T),
    obs: obstacles(D, T, "chevre").map((x) => (x.r > 1 ? { ...x, r: 0.75 } : x)),
  }));
  const q0 = teteChevre(c, c.T);
  if (!q0) return insert([1.75, 1.3, 3.5], [1.75, 1.0, 1.0], 36, 0.45);
  const base = q0.lacet + off;
  let az = base;
  let meilleur = -1;
  for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8]) {
    const z = base + k * 0.15;
    const n = ech.filter(({ q, obs }) => q && voit([q.t[0] + Math.sin(z) * d, q.t[1] + h, q.t[2] + Math.cos(z) * d], q.t, obs)).length;
    if (n > meilleur) {
      meilleur = n;
      az = z;
    }
    if (n === ech.length) break;
  }
  const t: V3 = [q0.t[0], q0.t[1] + (o.dy ?? -0.15), q0.t[2]];
  const pos: V3 = [t[0] + Math.sin(az) * d, q0.t[1] + h, t[2] + Math.cos(az) * d];
  return S(viser(pos, t, fov, 0.5, o.sy ?? 0.44), { focus: dist(pos, t), ouverture: 0.0006, flou: 0.006 }, t);
}
/** Plan large / moyen : caméra en `pos`, visée `cible`. */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; cine?: ReglageCine } = {}): EtatB {
  return S(viser(pos, cible, fov, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, cible), ouverture: 0.00035, flou: 0.004, ...o.cine }, cible);
}
/** Gros plan sur un point fixe (insert) : net, pas de flou. */
function insert(pos: V3, cible: V3, fov: number, sy = 0.44): EtatB {
  return S(viser(pos, cible, fov, 0.5, sy), { focus: dist(pos, cible), ouverture: 0.0004, flou: 0.003 }, cible);
}
const malo = (c: CtxGen, T = c.T) => maloPos(R(c), T).p;
/** La place vue de face, de loin : panneau, mairie, pupitre, l'assemblée. */
const PLACE_LARGE = (k: number): EtatB => large([mel(0, 0, k), mel(3.4, 3.2, k), mel(8.6, 5.2, k)], [0, mel(3.6, 3.9, k), -8.6], mel(52, 48, k), { sy: 0.47 });
/** Le figé : plan large de toute la place, autour de Malo (en hauteur, légèrement de biais). */
const PLACE_FIGEE: EtatB = large([3.2, 5.6, 13.4], [0, 1.4, -1.4], 50, { sy: 0.5, cine: { flou: 0.002 } });

export const PLANS_BOURGOUI = [
  // ================================================================ 0 — LA RÈGLE (le maire au pupitre)
  P("s0p1", "« Dans cette ville, il est interdit de dire non. » La place, le maire au pupitre, le panneau signé ; plan fixe puis lent zoom", 0, 0, (c) => PLACE_LARGE(lisse(k01(c.T, 0.9, 2.5)))),
  P("s0p2", "« Une seule règle à Bourg-les-Oui » : le panneau, en légère contre-plongée, lent travelling avant", 0, 9, (c) => {
    const k = lisse(c.p);
    const p = PANNEAU.p;
    return insert([mel(0.5, 0.3, k), mel(2.6, 2.9, k), mel(-1.0, -2.6, k)], [p[0], p[1] - 0.15, p[2]], 52, 0.42);
  }),
  P("s0p3", "« Ici, on dit oui. Toujours. » Le maire, bras ouverts, puis le poing sur le pupitre", 0, 15, (c) => gros(c, "maire", 0.18, 4.4, 36, { sy: 0.42, zoom: zp(c.T, E(c).toujours, 0.14) })),
  P("s0p4", "« Signé, le maire. » La signature manuscrite en gros plan", 0, 20, (c) => {
    const k = lisse(c.p);
    const p = PANNEAU.p;
    const cible: V3 = [p[0] + 0.75, p[1] - 0.95, p[2]];
    return insert([cible[0] + mel(0.3, 0.15, k), cible[1] - 0.3, cible[2] + mel(7.2, 6.4, k)], cible, 34, 0.45);
  }),
  P("s0p5", "« Écharpe » : l'écharpe tricolore", 0, 23, (c) => gros(c, "maire", -0.12, 2.0, 36, { sy: 0.44, dy: -0.45, h: 0.45 })),
  P("s0p6", "« pupitre » : le pupitre MAIRIE", 0, 24, (c) => {
    const k = lisse(c.p);
    const cible: V3 = [PUPITRE[0], 0.95, PUPITRE[2] + 0.35];
    return insert([mel(0.35, 0.2, k), 1.25, cible[2] + mel(3.1, 2.7, k)], cible, 36, 0.46);
  }),
  P("s0p7", "« sourire de dentifrice » : très gros plan, le sourire brille (éclat)", 0, 25, (c) => {
    const t = tete(c, "maire");
    const k = lisse(c.p);
    const pos: V3 = [t[0] + 0.15, t[1] + 0.02, t[2] + mel(3.0, 2.6, k)];
    const cible: V3 = [t[0] + 0.05, t[1] - 0.08, t[2]];
    return S(viser(pos, cible, 32 * zp(c.T, E(c).dentifrice, 0.08), 0.5, 0.46), { focus: dist(pos, cible), ouverture: 0.0008, flou: 0.006 }, cible);
  }),

  // ================================================================ 1 — LA BOULANGERIE
  P("s1p1", "« Jour un. » La rue : Malo arrive devant la BOULANGERIE", 1, 0, (c) => {
    const k = lisse(c.p);
    return large(L(1, mel(-6.6, -7.2, k), 2.0, 4.6), L(1, -11.0, 2.7, -5.6), 54, { sy: 0.47 });
  }),
  P("s1p2", "« Je veux juste une baguette. » Malo, vu de derrière le comptoir", 1, 2, (c) => gros(c, "malo", 0.42, 3.9, 36, { sy: 0.42 })),
  P("s1p3", "« Une baguette ? » Le boulanger, sourcil levé", 1, 7, (c) => gros(c, "boulanger", -0.2, 4.0, 34, { sy: 0.42, zoom: zp(c.T, E(c).uneB, 0.08) })),
  P("s1p4", "« Et un croissant ? » Les deux, de profil au-dessus du comptoir", 1, 10, () => large(L(2, 2.4, 2.75, 3.0), L(2, -0.2, 2.2, -1.8), 40, { sy: 0.42 })),
  P("s1p5", "« Et deux ? » Le boulanger, plus près", 1, 14, (c) => gros(c, "boulanger", 0.25, 3.3, 34, { sy: 0.42, zoom: zp(c.T, E(c).deux, 0.12) })),
  P("s1p6", "« …le gâteau de mariage de ma cousine ? » Le gâteau à trois étages surgit sur le comptoir", 1, 19, (c) => {
    const k = lisse(c.p);
    const g = L(2, -1.15, 1.9, -0.95);
    return insert([g[0] - mel(2.7, 2.4, k), 1.7, g[2] + mel(2.7, 2.4, k)], g, 44, 0.42);
  }),
  P("s1p7", "« Oui. » Malo, impassible ; la baguette", 1, 26, (c) => gros(c, "malo", 0.45, 3.6, 34, { sy: 0.4 })),
  P("s1p8", "« Oui. » Le boulanger ravi tend les croissants", 1, 27, (c) => gros(c, "boulanger", 0.3, 3.4, 34, { sy: 0.42 }), { continu: true }),
  P("s1p9", "« Oui. » Malo, plus près", 1, 28, (c) => gros(c, "malo", 0.4, 2.9, 32, { sy: 0.4 }), { continu: true }),
  P("s1p10", "« Oui. » Le gâteau glisse dans ses bras", 1, 29, () => large(L(2, -2.7, 2.5, -2.9), L(2, 0.2, 1.75, 0.5), 44, { sy: 0.45 }), { continu: true }),

  // ================================================================ 2 — LA LIBRAIRIE
  P("s2p1", "« Jour deux. » Malo (gâteau, croissants) arrive devant la LIBRAIRIE", 2, 0, (c) => {
    const k = lisse(c.p);
    return large(L(1, mel(1.8, 1.2, k), 2.0, 4.6), L(1, -2.4, 2.7, -5.6), 54, { sy: 0.47 });
  }),
  P("s2p2", "« La librairie. » Dedans : murs de livres, Malo entre avec son gâteau", 2, 2, (c) => {
    const k = lisse(c.p);
    return large(L(3, mel(2.6, 2.2, k), 2.6, 3.6), L(3, -0.2, 1.9, -1.4), 48, { sy: 0.46 });
  }),
  P("s2p3", "« Tu prends l'encyclopédie complète ? » Le libraire à lunettes", 2, 4, (c) => gros(c, "libraire", -0.25, 4.0, 34, { sy: 0.42 })),
  P("s2p4", "« Quarante tomes. » La tour de tomes sur le comptoir, de bas en haut", 2, 9, (c) => {
    const k = lisse(c.p);
    const p = PILE_COMPTOIR;
    const cible: V3 = [p[0], p[1] + mel(0.8, 2.2, k), p[2]];
    return insert([p[0] - 2.6, 1.5, p[2] + 2.5], cible, 48, 0.44);
  }),
  P("s2p5", "« En japonais. » Les dos des tomes en gros plan", 2, 11, (c) => {
    const k = lisse(c.p);
    const p = PILE_COMPTOIR;
    const cible: V3 = [p[0], p[1] + 1.4, p[2] + 0.22];
    return insert([p[0] - mel(0.5, 0.65, k), cible[1] + 0.1, p[2] + 2.6], cible, 34, 0.45);
  }),
  P("s2p6", "« Je ne lis pas le japonais. » Malo, inquiet", 2, 13, (c) => gros(c, "malo", 0.4, 3.6, 34, { sy: 0.4 })),
  P("s2p7", "« Oui. » La tour de tomes vole sur son dos", 2, 19, () => large(L(3, -3.5, 2.6, -0.9), L(3, -0.5, 2.3, 0.6), 50, { sy: 0.45 })),

  // ================================================================ 3 — LE CAFÉ
  P("s3p1", "« Jour trois. » Malo, chargé, longe les façades", 3, 0, (c) => gros(c, "malo", 0.5, 4.6, 46, { sy: 0.4, dy: -0.5, h: 0.3 })),
  P("s3p2", "« Le café. » La terrasse, l'enseigne CAFÉ", 3, 2, (c) => {
    const k = lisse(c.p);
    return large(L(1, mel(7.4, 6.8, k), 2.6, 4.8), L(1, 7.0, 2.4, -4.6), 52, { sy: 0.47 });
  }),
  P("s3p3", "« Tu offres la tournée à toute la ville ? » Le serveur, plateau à la main", 3, 4, (c) => gros(c, "serveur", -0.3, 4.0, 34, { sy: 0.42 })),
  P("s3p4", "« …à toute la ville ? » Panoramique en plongée sur la terrasse : tout le monde attend", 3, 9, (c) => {
    const k = lisse(c.p);
    return large(L(1, mel(2.0, 2.5, k), 4.3, 5.6), L(1, mel(5.0, 7.0, k), 1.5, -4.2), 42, { sy: 0.47 });
  }),
  P("s3p5", "« Oui. » Malo, résigné", 3, 13, (c) => gros(c, "malo", 0.1, 3.8, 34, { sy: 0.4, h: 0.55 })),
  P("s3p6", "« Mon portefeuille s'envole. » Il s'ouvre, les billets s'échappent, il bat des ailes vers le ciel", 3, 14, (c) => {
    // la caméra suit le portefeuille (même trajectoire que dans monde.ts)
    const m = malo(c);
    const e = E(c);
    const vol = Math.max(0, c.T - e.envole);
    const monte = Math.min(1, Math.max(0, (c.T - e.porte3 + 0.15) / 0.5));
    const cible: V3 = [m[0] + 0.5 + 0.3 * monte + 1.6 * vol, 1.0 + 1.2 * lisse(monte) + 1.5 * vol, m[2] + 0.5 * monte + 0.6 * vol];
    return large([m[0] - 1.6, 1.4, m[2] + 4.6], cible, 50, { sy: 0.44 });
  }),
  P("s3p7", "« Merci Malo ! » Toute la terrasse lève les verres en chœur", 3, 17, (c) => {
    const k = lisse(c.p);
    return large(L(1, mel(5.0, 5.3, k), 2.9, 2.2), L(1, 10.4, 1.6, -4.0), 54 * zp(c.T, E(c).merci, 0.08), { sy: 0.47 });
  }),

  // ================================================================ 4 — LA FÊTE DU RADIS
  P("s4p1", "« Jour quatre. » La fête : banderole FÊTE DU RADIS, guirlandes, la foule", 4, 0, (c) => {
    const k = lisse(c.p);
    return large(L(1, mel(28.4, 27.8, k), 3.6, 5.2), L(1, 29.4, 3.0, -4.2), 54, { sy: 0.45 });
  }),
  P("s4p2", "« Tu veux bien être la mascotte… » Le maire, écharpe, sourire", 4, 2, (c) => gros(c, "maire", 0.25, 4.0, 34, { sy: 0.42 })),
  P("s4p3", "« …de la fête du radis ? » Malo (gâteau, tomes), méfiant", 4, 10, (c) => gros(c, "malo", -0.3, 3.8, 34, { sy: 0.4, h: 0.55 })),
  P("s4p4", "« Oui. » Le maire, ravi (coup de zoom)", 4, 14, (c) => gros(c, "maire", 0.1, 3.4, 32, { sy: 0.42, zoom: zp(c.T, E(c).oui4 + 0.05, 0.1) })),
  P("s4p5", "« Me voilà en radis géant… » Malo en costume sur la scène, contre-plongée ; les canons tirent", 4, 15, (c) => {
    const m = malo(c);
    const k = lisse(c.p);
    return large([m[0] - 0.9, mel(2.0, 1.6, k), m[2] + mel(6.0, 5.4, k)], [m[0], 2.3, m[2]], 46, { sy: 0.44 });
  }),
  P("s4p6", "« …sous les confettis. » Plan large depuis la foule, pluie de confettis", 4, 20, (c) => {
    const k = lisse(c.p);
    return large(L(1, mel(27.4, 28.0, k), 3.0, 4.8), L(1, SCENE_FETE.x, 2.8, -3.4), 52, { sy: 0.46 });
  }),

  // ================================================================ 5 — LA CHÈVRE
  P("s5p1", "« Jour cinq. » Malo arrive sur la place, il porte TOUT, il titube", 5, 0, (c) => gros(c, "malo", 0.3, 5.0, 46, { sy: 0.38, dy: -0.6, h: 0.3 })),
  P("s5p2", "« Je porte un gâteau… » Plan en pied : la pile de tout", 5, 2, (c) => {
    const m = malo(c);
    const k = lisse(c.p);
    return large([m[0] + mel(-2.2, -1.6, k), 1.8, m[2] + 4.6], [m[0], 2.0, m[2]], 46, { sy: 0.45 });
  }),
  P("s5p3", "« …quarante livres… » De profil : la tour de tomes qui balance", 5, 6, (c) => {
    const m = malo(c);
    return large([m[0] - 3.0, 2.8, m[2] + 2.2], [m[0], 2.5, m[2] - 0.3], 46, { sy: 0.44 });
  }),
  P("s5p4", "« …et un costume de radis. » Malo en gros plan, en sueur", 5, 10, (c) => gros(c, "malo", 0.2, 3.4, 34, { sy: 0.4, h: 0.55 })),
  P("s5p5", "« Tu veux bien garder ma chèvre ? » La fillette, à sa hauteur", 5, 13, (c) => gros(c, "fillette", -0.8, 3.0, 36, { sy: 0.44, h: 0.05, abs: true })),
  P("s5p6", "« …ma chèvre ? » La chèvre, adorable", 5, 18, (c) => grosChevre(c, 0.3, 2.6, 36, { h: 0.2, sy: 0.44, dy: 0.1 })),
  P("s5p7", "« Juste dix ans. » La fillette, grand sourire", 5, 20, (c) => gros(c, "fillette", -0.55, 2.7, 34, { sy: 0.44, h: 0.05, abs: true }), { continu: true }),
  P("s5p8", "« La chèvre mange mon costume. » De 3/4, à sa hauteur : tête tournée, elle croque le bas du costume, sous le gâteau", 5, 23, (c) => grosChevre(c, -0.85, 2.4, 46, { h: 0.0, sy: 0.44, dy: -0.05 })),
  P("s5p9", "« Elle me regarde. » La chèvre lève les yeux en mâchouillant (vue de 3/4 face, en légère plongée)", 5, 28, (c) => grosChevre(c, -0.25, 2.3, 36, { h: 0.55, sy: 0.45 })),
  P("s5p10", "« Et là, je craque. » Malo, rouge, l'œil qui tique ; lent zoom", 5, 31, (c) => gros(c, "malo", 0.05, mel(3.6, 2.8, lisse(c.p)), 34, { sy: 0.4, h: 0.5 })),
  P("s5p11", "« NON ! » Très gros plan qui tremble ; puis plan large FIGÉ de toute la place (silence, une feuille tombe)", 5, 35, (c) => {
    const e = E(c);
    if (c.T >= e.gel0) return PLACE_FIGEE;
    const g = gros(c, "malo", 0.0, 3.2, 40, { sy: 0.4, h: 0.7, zoom: zp(c.T, e.non, 0.18) });
    g.cam = { ...g.cam, pos: plus(g.cam.pos, secousse(c.T, 0.05 * Math.max(0, 1 - (c.T - e.non) / 0.5))) };
    return g;
  }),

  // ================================================================ 6 — LE SILENCE, LE CHŒUR, LE MAIRE
  P("s6p1", "« Silence. » Visages choqués : le maire", 6, 0, (c) => gros(c, "maire", 0.0, 3.2, 34, { sy: 0.42 })),
  P("s6p2", "« Toute la ville… » Visages choqués de l'anneau", 6, 1, (c) => gros(c, "v2", 0.0, 3.6, 34, { sy: 0.42, abs: false })),
  P("s6p3", "« …me fixe. » Plongée : toutes les têtes tournées vers Malo", 6, 5, () => large([0.0, 9.6, 6.8], [0, 0.8, -0.6], 50, { sy: 0.5 }), { continu: true }),
  P("s6p4", "« Il a dit non ! » Le chœur : bras en l'air, bouches ouvertes, tous vers Malo", 6, 6, (c) => {
    const k = lisse(c.p);
    // depuis l'intérieur de l'anneau, côté fillette : la moitié gauche du chœur, Malo (costume) en amorce à droite
    return large([mel(1.4, 1.6, k), 1.5, mel(2.6, 2.4, k)], [-3.8, 2.3, -1.4], 52 * zp(c.T, E(c).ilA, 0.08), { sy: 0.45 });
  }),
  P("s6p5", "« Enfin ! » Le maire, aux anges, larmes de joie", 6, 11, (c) => gros(c, "maire", 0.25, 3.6, 34, { sy: 0.42, zoom: zp(c.T, E(c).enfin, 0.12) })),
  P("s6p6", "« Douze ans que j'attends ça ! » Il fonce vers Malo", 6, 13, (c) => deux(c, "maire", "malo", -0.5, 5.2, 44, { sy: 0.44 })),
  P("s6p7", "« Chaque année, on me demande si je reste maire… » Le maire, accablé", 6, 19, (c) => gros(c, "maire", -0.6, 2.3, 38, { sy: 0.4, h: -0.3, fixe: true })),
  P("s6p8", "« …et je dois dire oui ! » Coup de zoom", 6, 28, (c) => gros(c, "maire", -0.2, 3.0, 32, { sy: 0.42, zoom: zp(c.T, E(c).oui6, 0.14) })),

  // ================================================================ 7 — LE NOUVEAU MAIRE
  P("s7p1", "« Le règlement est clair : » Les deux face à face, la foule autour", 7, 0, (c) => deux(c, "maire", "malo", -0.2, 5.0, 44, { sy: 0.44 })),
  P("s7p2", "« …celui qui dit non… » Malo comprend", 7, 5, (c) => gros(c, "malo", 0.25, 3.2, 34, { sy: 0.4 })),
  P("s7p3", "« …devient maire. » La foule, « ooooh »", 7, 9, (c) => gros(c, "v4", 0.0, 4.4, 40, { sy: 0.44 })),
  P("s7p4", "« Tu veux mon écharpe ? » Le maire retire l'écharpe et la tend", 7, 11, (c) => gros(c, "maire", 0.3, 3.0, 38, { sy: 0.4, dy: -0.3, h: 0.25 })),
  P("s7p5", "« Et par réflexe… » Malo lutte", 7, 16, (c) => gros(c, "malo", -0.15, mel(3.3, 2.7, lisse(c.p)), 34, { sy: 0.4 })),
  P("s7p6", "« oui. » L'écharpe passe sur Malo, la foule exulte", 7, 19, (c) => {
    const a = mairePos(R(c), c.T);
    const m = malo(c);
    const cible: V3 = [(a[0] + m[0]) / 2 + 0.2, 2.0, (a[2] + m[2]) / 2];
    return large([cible[0] - 1.4, 2.2, cible[2] + 4.6], cible, 44, { sy: 0.45 });
  }),
  P("s7p7", "« Premier décret : » Malo au pupitre, confettis ; le panneau se retourne", 7, 20, (c) => {
    const k = lisse(c.p);
    return large([0, mel(3.0, 3.3, k), mel(3.4, 2.6, k)], [0, 3.6, -8.4], 50, { sy: 0.47 });
  }),
  P("s7p8", "« interdit de dire oui. » Le panneau, signé Malo", 7, 23, (c) => {
    const k = lisse(c.p);
    const p = PANNEAU.p;
    return insert([mel(-0.4, -0.2, k), 3.0, mel(-1.2, -2.4, k)], [p[0], p[1] - 0.15, p[2]], 52, 0.42);
  }),
  P("s7p9", "« La chèvre est ma première adjointe. » La chèvre et sa mini-écharpe", 7, 27, (c) => grosChevre(c, 0.2, 2.6, 38, { h: 0.2, sy: 0.45, dy: 0 })),
  P("s7p10", "« Et toi… » Malo, maire, regarde l'objectif", 7, 33, (c) => gros(c, "malo", 0.0, 3.6, 34, { sy: 0.42, abs: true })),
  P("s7p11", "« …combien de jours sans dire non ? » Plan large chaleureux : Malo au pupitre, panneau, chèvre, foule — tenu jusqu'à la fin", 7, 38, (c) => {
    const k = lisse(k01(c.T, c.T - c.t, c.T - c.t + 3.5));
    return large([mel(0.5, 0.2, k), mel(2.8, 3.0, k), mel(3.0, 4.0, k)], [0.3, mel(3.2, 3.4, k), -8.0], 50, { sy: 0.47 });
  }),
];
void mel3;
void MAIRE0;
