/**
 * « Poirville » (humour) — découpage (copie adaptée de « bourgoui »). Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-homme-poire` ; « ! », « ? », « : » et « ?! » sont des jetons à part) : aucun temps fixe. Un plan toutes les
 * 1 à 4 s, beaucoup de gros plans de visages, coupes franches sur les mots.
 * Zones de l'écran (1080 × 1920) : visages et action entre y ≈ 450 et 1250 (sy ≈ 0,38 à 0,44) ; sous-titres centrés à y = 1344 ; rien
 * d'important sous y = 1250, ni derrière la pastille (en haut à gauche) et le calendrier (en haut à droite).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { BOUTON, BUREAU, ECHOPPE, L, PANNEAU, R, RESTO, acteur, acteurs, fanfare, herosPos, lieuDe, poires, scooters, teteDe, type DonneesB } from "./histoire";
import { k01 } from "./poses";

/** État d'un plan de ce monde : `lieu` (0 place, 1 rue, 2 bureau, 3 marché) et `centre` (zone d'ombres du soleil). */
export type EtatB = EtatConte & { lieu?: number; centre?: V3 };

const BASE: ReglageCine = { chaud: 0.08, sat: 1.16, contraste: 1.06, bloom: 0.24, seuil: 1.9, vignette: 0.2, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;

/** Coup de zoom : resserre le champ de `a` (fraction) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
function S(cam: Cam, cine: ReglageCine, cible: V3): EtatB {
  const lieu = lieuDe(cible);
  const o = L(lieu, 0, 0, 0);
  return { cam, ciel: lieu === 2 ? "#F2D2A8" : "#F6C88E", cine: { ...BASE, ...cine }, lieu, centre: [cible[0], 0, lieu === 0 ? Math.min(cible[2], 0) : lieu === 3 ? Math.min(cible[2], o[2]) : cible[2]] };
}
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(R(c), T, id);
  return a ? teteDe(a) : [0, 2.3, 0];
}
/** Obstacles (vue de dessus) : les autres personnages, les poires, les scooters, le bureau du maire. */
type Obst = { x: number; z: number; r: number };
function obstacles(d: DonneesB, T: number, sauf: string): Obst[] {
  const l: Obst[] = acteurs(d, T)
    .filter((a) => a.id !== sauf)
    .map((a) => ({ x: a.p[0], z: a.p[2], r: 0.8 }));
  for (const q of [...poires(d, T), ...fanfare(d, T)]) if (q.p[1] > -0.5) l.push({ x: q.p[0], z: q.p[2], r: 0.8 * q.ech });
  for (const s of scooters(d, T)) l.push({ x: s.p[0], z: s.p[2], r: 0.9 });
  // (le bureau du maire n'est pas un obstacle : il est plus bas que les caméras)
  void BUREAU;
  return l;
}
/** La caméra en `pos` voit-elle `cible` (dans la pièce pour le bureau, dans la rue, aucun obstacle entre les deux) ? */
function voit(pos: V3, cible: V3, obs: Obst[]): boolean {
  const lieu = lieuDe(cible);
  if (lieu === 2) {
    const o = L(lieu, 0, 0, 0);
    if (pos[0] < o[0] - 4.6 || pos[0] > o[0] + 4.6 || pos[2] < o[2] - 4.1 || pos[2] > o[2] + 3.9) return false;
  }
  if (lieu === 1 && (pos[2] < -5.4 || pos[2] > 5.4)) return false;
  if (lieu === 0 && pos[2] < -10.3 && pos[1] < 3.5) return false;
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
 * `fixe` : pas de recherche d'azimut.
 */
function gros(c: CtxGen, id: string, off: number, d: number, fov: number, o: { h?: number; sy?: number; sx?: number; zoom?: number; cine?: ReglageCine; abs?: boolean; dy?: number; fixe?: boolean } = {}): EtatB {
  const D = R(c);
  // contrôle du rendu : à ×1,3 (comme « bourgoui ») la tête remplissait la moitié du cadre ; ×1,75 → ≈ un tiers
  d *= 1.75;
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
function deux(c: CtxGen, a: string, b: string, az0: number, d: number, fov: number, o: { h?: number; sy?: number; zoom?: number } = {}): EtatB {
  const D = R(c);
  const T0 = c.T - c.t;
  const mil = (T: number): V3 => {
    const ta = tete(c, a, T);
    const tb = tete(c, b, T);
    return [(ta[0] + tb[0]) / 2, (ta[1] + tb[1]) / 2 - 0.3, (ta[2] + tb[2]) / 2];
  };
  const ech = [T0, T0 + c.d * 0.5, T0 + c.d - 0.02].map((T) => ({
    t: mil(T),
    obs: obstacles(D, T, a).filter((x) => {
      const q = acteur(D, T, b);
      return !q || Math.hypot(x.x - q.p[0], x.z - q.p[2]) > 0.01;
    }),
  }));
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
  return S(viser(pos, t, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.44), { focus: dist(pos, t), ouverture: 0.0005, flou: 0.005 }, t);
}
/** Plan large / moyen : caméra en `pos`, visée `cible`. */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; cine?: ReglageCine } = {}): EtatB {
  return S(viser(pos, cible, fov, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, cible), ouverture: 0.00035, flou: 0.004, ...o.cine }, cible);
}
/** Gros plan sur un point fixe (insert) : net, pas de flou. */
function insert(pos: V3, cible: V3, fov: number, sy = 0.44): EtatB {
  return S(viser(pos, cible, fov, 0.5, sy), { focus: dist(pos, cible), ouverture: 0.0004, flou: 0.003 }, cible);
}
const hp = (c: CtxGen, T = c.T) => herosPos(R(c), T).p;
const r1 = (x: number, y: number, z: number) => L(1, x, y, z);
const r2 = (x: number, y: number, z: number) => L(2, x, y, z);
const r3 = (x: number, y: number, z: number) => L(3, x, y, z);
/** Une poire du plan (par identifiant), sinon null. */
const poire = (c: CtxGen, id: string, T = c.T) => poires(R(c), T).find((q) => q.id === id) ?? null;

export const PLANS_POIRVILLE = [
  // ================================================================ 0 — LA RÈGLE (le maire au balcon)
  P("s0p1", "« Dans cette ville, le maire a interdit… » La place, la mairie, le maire au balcon, le panneau ; plan fixe puis lent zoom", 0, 0, (c) => {
    const k = lisse(k01(c.T, 0.5, 1.6));
    return large([0, mel(5.6, 5.4, k), mel(7.0, 3.5, k)], [0, mel(3.3, 3.8, k), -11.5], mel(44, 42, k), { sy: 0.47 });
  }),
  P("s0p2", "« …interdit de parler sans dire » : le panneau du RÈGLEMENT, en plongée par-dessus l'assemblée, lent travelling", 0, 6, (c) => {
    const k = lisse(c.p);
    const p = PANNEAU.p;
    return insert([mel(0.35, 0.15, k), 7.0, mel(-4.0, -4.4, k)], [p[0], p[1], p[2]], 54, 0.45);
  }),
  P("s0p3", "« POIRE ! » Le maire au mégaphone, coup de zoom", 0, 11, (c) => gros(c, "maire", 0.15, 3.0, 36, { sy: 0.42, zoom: zp(c.T, E(c).poire0, 0.14) })),
  P("s0p4", "« Bonjour, POIRE, chers habitants ! » Le maire au balcon, écharpe, chapeau à poire, l'assemblée de dos en bas", 0, 13, (c) => {
    const k = lisse(c.p);
    return large([mel(1.1, 0.8, k), 5.3, mel(-5.6, -6.6, k)], [0, 5.0, -12.0], 44 * zp(c.T, E(c).poire0b, 0.08), { sy: 0.44 });
  }),

  // ================================================================ 1 — LA CORRECTION
  P("s1p1", "« Bonjour monsieur le maire. » Un passant, poli", 1, 0, (c) => gros(c, "v0", 0.45, 3.2, 36, { sy: 0.42 })),
  P("s1p2", "« Non ! » Le maire au mégaphone, coup de zoom", 1, 4, (c) => gros(c, "maire", -0.1, 2.8, 36, { sy: 0.42, zoom: zp(c.T, E(c).non1, 0.16) })),
  P("s1p3", "« On dit : bonjour, POIRE. » Par-dessus l'épaule du passant : le maire, au balcon, le corrige", 1, 6, (c) => {
    const k = lisse(c.p);
    return large([mel(2.6, 2.3, k), 2.0, mel(-3.4, -3.9, k)], [0.3, 4.3, -12.0], 44, { sy: 0.4 });
  }),
  P("s1p4", "« Tu as oublié POIRE. » Le maire, plus près, l'index sur le mégaphone", 1, 11, (c) => gros(c, "maire", 0.2, 2.4, 34, { sy: 0.42, zoom: zp(c.T, E(c).poire1b, 0.1) })),

  // ================================================================ 2 — JOUR 1, LA BOULANGERIE
  P("s2p1", "« Jour un. Bonjour, » La rue : la BOULANGERIE, sa vitrine de viennoiseries ; le héros au comptoir", 2, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-9.4, -9.9, k), 2.3, 3.4), r1(-14.0, 2.4, -5.0), 50, { sy: 0.46 });
  }),
  P("s2p2", "« …je voudrais… » Le héros, aimable", 2, 3, (c) => gros(c, "heros", 0.8, 3.3, 36, { sy: 0.42 })),
  P("s2p4", "« Alarme ! » La poire-alarme entre en roulant, gyrophare rouge, et freine", 2, 9, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-10.6, -10.9, k), 1.4, 1.5), r1(-11.9, 1.1, -3.3), 46, { sy: 0.47 });
  }),
  P("s2p5", "« Poire oubliée ! » Le héros et la poire-alarme, face à face", 2, 11, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-11.6, -11.9, k), 2.0, 2.0), r1(-12.5, 1.6, -3.7), 44, { sy: 0.45 });
  }),

  // ================================================================ 3 — L'AGENT
  P("s3p1", "« INFRACTION ! » L'agent de la Brigade, sifflet, gros plan qui tremble", 3, 0, (c) => {
    const e = E(c);
    const g = gros(c, "agent", 0.2, 2.6, 36, { sy: 0.42, zoom: zp(c.T, e.infraction + 0.05, 0.16) });
    g.cam = { ...g.cam, pos: plus(g.cam.pos, secousse(c.T, 0.03 * Math.max(0, 1 - (c.T - e.infraction) / 0.6))) };
    return g;
  }),
  P("s3p2", "« Vous avez oublié POIRE ! » L'agent pointe le héros (la poire-alarme entre eux)", 3, 2, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-14.4, -14.7, k), 2.0, mel(0.9, 1.2, k)), r1(-12.0, 1.8, -3.0), 46, { sy: 0.45 });
  }),

  // ================================================================ 4 — JOUR 2
  P("s4p1", "« Jour deux. » Retour à la boulangerie", 4, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-7.4, -8.4, k), 2.3, 3.6), r1(-12.4, 2.3, -4.4), 50, { sy: 0.46 });
  }),
  P("s4p2", "« Bonjour, je voudrais… » Le héros, prudent", 4, 2, (c) => gros(c, "heros", 0.8, 3.2, 36, { sy: 0.42 })),
  P("s4p3", "« …une POIRE… » Le lapsus : le héros se fige", 4, 6, (c) => gros(c, "heros", 0.75, 2.6, 34, { sy: 0.42, zoom: zp(c.T, E(c).poire4, 0.1) })),
  P("s4p4", "« …un pain au chocolat ! » Le boulanger, sourcil levé", 4, 8, (c) => gros(c, "boulanger", -0.45, 3.0, 36, { sy: 0.42 })),
  P("s4p5", "« Alarme ! » Plus forte : la poire-alarme revient, gyrophare plus gros", 4, 13, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-11.0, -11.4, k), 1.6, 1.8), r1(-12.2, 1.3, -3.5), 48, { sy: 0.47 });
  }),

  // ================================================================ 5 — LES SCOOTERS
  P("s5p1", "« Vous avez dit chocolat… » Deux agents déboulent sur des scooters cubiques, gyrophares", 5, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-13.6, -14.0, k), 2.0, 2.4), r1(-9.6, 1.4, -1.2), 50, { sy: 0.46 });
  }),
  P("s5p2", "« …sans autorisation fruitière ! » L'agent, sur son scooter, pointe le héros", 5, 4, (c) => gros(c, "agent2", 0.1, 2.8, 36, { sy: 0.42, zoom: zp(c.T, E(c).fruitiere, 0.1) })),

  // ================================================================ 6 — JOUR 3, LE TÉLÉPHONE
  P("s6p1", "« Jour trois. » Le héros devant chez lui, le téléphone à l'oreille", 6, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-1.0, -1.6, k), 2.1, 0.8), r1(-3.0, 2.1, -4.4), 48, { sy: 0.45 });
  }),
  P("s6p2", "« Allô, je voudrais réserver une table… » Le héros au téléphone", 6, 2, (c) => gros(c, "heros", 0.35, 2.6, 36, { sy: 0.42 })),
  P("s6p3", "« …pour deux POIRES. » Il grimace", 6, 8, (c) => gros(c, "heros", 0.15, 2.2, 34, { sy: 0.42, zoom: zp(c.T, E(c).poires6, 0.12) })),

  // ================================================================ 7 — LE RESTAURANT
  P("s7p1", "« Félicitations ! » Le serveur, au téléphone, au pupitre du RESTAURANT", 7, 0, (c) => gros(c, "serveur", 0.2, 3.2, 36, { sy: 0.42 })),
  P("s7p2", "« Vous êtes notre 800e… » La façade : ballons, serpentins", 7, 2, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(7.0, 7.4, k), 2.2, 2.6), r1(9.0, 2.8, -4.6), 50, { sy: 0.45 });
  }),
  P("s7p3", "« …client POIRE ! » Le serveur, aux anges, coup de zoom", 7, 6, (c) => gros(c, "serveur", 0.1, 2.6, 34, { sy: 0.42, zoom: zp(c.T, E(c).poire7, 0.12) })),

  // ================================================================ 8 — LA FANFARE
  P("s8p1", "« Toute la ville était devenue… » La rue : la fanfare de poires arrive vers le héros", 8, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(7.0, 7.6, k), 1.9, -0.9), r1(15.5, 1.4, -1.9), 46, { sy: 0.46 });
  }),
  P("s8p2", "« …complètement folle. » Le héros, consterné, regarde la caméra", 8, 5, (c) => gros(c, "heros", 0, 3.0, 36, { sy: 0.42 })),
  P("s8p3", "« Il y avait même une fanfare de poires. » Les poires-musiciennes défilent : tambours, trompettes", 8, 7, (c) => {
    const f = fanfare(R(c), c.T);
    const q = f[0]?.p ?? r1(16, 0, 0.8);
    const cible: V3 = [q[0] + 0.9, 1.1, q[2] + 0.7];
    return large([cible[0] - 3.6, 1.35, cible[2] + 3.4], cible, 50, { sy: 0.47 });
  }),

  // ================================================================ 9 — L'AMENDE
  P("s9p1", "« Amende : » L'agent tend l'amende géante au héros, elle se déroule jusqu'au sol", 9, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(16.3, 16.6, k), 2.0, mel(3.4, 3.0, k)), r1(16.6, 1.5, -2.85), 46, { sy: 0.45 });
  }),
  P("s9p2", "« …quarante-sept oublis du mot POIRE. » L'amende en gros plan", 9, 2, (c) => {
    const k = lisse(c.p);
    return insert(r1(mel(15.9, 16.1, k), 1.15, mel(-0.6, -0.9, k)), r1(17.05, 0.75, -2.8), 40, 0.44);
  }),
  P("s9p3", "« Mais vous êtes sérieux ?! » Le héros, furieux", 9, 7, (c) => gros(c, "heros", -0.9, 2.8, 36, { sy: 0.42, zoom: zp(c.T, E(c).serieux, 0.1) })),
  P("s9p4", "« Alarme ! » Niveau 3 : trois poires-alarmes et un agent qui accourt", 9, 12, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(12.4, 12.0, k), 2.5, 4.8), r1(16.6, 1.3, -1.6), 52, { sy: 0.47 });
  }),

  // ================================================================ 10 — JOUR 4, LA COURSE
  P("s10p1", "« Jour quatre. » Le héros court sur les pavés, trois poires aux trousses (de face)", 10, 0, (c) => {
    const h = hp(c);
    return large([h[0] + 6.0, 1.7, h[2] + 1.6], [h[0] - 1.6, 1.4, h[2]], 46, { sy: 0.45 });
  }),
  P("s10p2", "« Alors, j'ai décidé… » Le héros, en courant", 10, 2, (c) => gros(c, "heros", 0.25, 3.0, 40, { sy: 0.42 })),
  P("s10p3", "« …d'aller régler ça… » De profil, travelling latéral", 10, 6, (c) => {
    const h = hp(c);
    return large([h[0] - 0.4, 1.7, 5.3], [h[0] - 0.9, 1.4, h[2]], 60, { sy: 0.46 });
  }),
  P("s10p4", "« …avec le maire. » De dos, en hauteur : les poires poursuivent le héros", 10, 9, (c) => {
    const h = hp(c);
    return large([h[0] - 13.5, 3.2, h[2] + 1.2], [h[0] - 2.0, 1.3, h[2]], 36, { sy: 0.47 });
  }),
  P("s10p5", "« Poursuivi par trois poires. » De face, au ras des pavés : les trois poires, gyrophares", 10, 12, (c) => {
    const h = hp(c);
    return large([h[0] + 3.0, 0.9, h[2] + 1.9], [h[0] - 2.4, 1.3, h[2]], 54, { sy: 0.46 });
  }),

  // ================================================================ 11 — LE BUREAU DU MAIRE
  P("s11p1", "« Monsieur le maire, » Le bureau : drapeau, portrait de poire, le gros bouton sous cloche", 11, 0, (c) => {
    const k = lisse(c.p);
    return large(r2(mel(3.9, 3.6, k), 2.6, mel(1.7, 1.4, k)), r2(-0.3, 1.5, -1.6), 50, { sy: 0.46 });
  }),
  P("s11p2", "« …votre règlement est complètement… » Le héros, furieux ; une sirène au loin", 11, 3, (c) => gros(c, "heros", 0.6, 2.8, 36, { sy: 0.42 })),
  P("s11p3", "« …absurde ! » Le maire, assis, se raidit", 11, 7, (c) => gros(c, "maire", 0.8, 2.8, 36, { sy: 0.42 })),

  // ================================================================ 12 — LE BOUTON ROUGE
  P("s12p1", "« VOUS AVEZ DIT ABSURDE… » Le maire, debout, hurle", 12, 0, (c) => {
    const e = E(c);
    const g = gros(c, "maire", 0.25, 2.5, 36, { sy: 0.42, zoom: zp(c.T, e.vous12, 0.16) });
    g.cam = { ...g.cam, pos: plus(g.cam.pos, secousse(c.T, 0.03 * Math.max(0, 1 - (c.T - e.vous12) / 0.6))) };
    return g;
  }),
  P("s12p2", "« …SANS DIRE » Le héros recule", 12, 4, (c) => gros(c, "heros", 0.5, 2.8, 38, { sy: 0.42 }), { continu: true }),
  P("s12p3", "« POIRE ! » Insert : son coude enfonce le gros bouton rouge, la cloche saute", 12, 6, (c) => {
    const b = BOUTON;
    const k = lisse(c.p);
    return insert([b[0] + 1.5, b[1] + 0.55, b[2] - mel(0.9, 1.0, k)], [b[0] - 0.1, b[1] + 0.25, b[2] + 0.1], 46 * zp(c.T, E(c).impact, 0.12), 0.46);
  }),

  // ================================================================ 13 — POIRE MAXIMUM
  P("s13p1", "« Et là… » Le bureau vire au rouge : l'alarme clignote", 13, 0, (c) => {
    const k = lisse(c.p);
    return large(r2(mel(-3.2, -3.5, k), 2.4, mel(1.0, 1.3, k)), r2(0.3, 1.6, -1.6), 48, { sy: 0.45 });
  }),
  P("s13p2", "« …j'ai déclenché le protocole » Explosion cartoon : fumée en blocs, étoiles", 13, 3, () => large(r2(0.8, 2.4, 3.8), r2(0.0, 1.9, -1.6), 62, { sy: 0.46 })),
  P("s13p3", "« POIRE MAXIMUM. » Le héros, couvert de suie, les cheveux en pétard", 13, 6, (c) => gros(c, "heros", 0.2, 2.8, 36, { sy: 0.42, zoom: zp(c.T, E(c).maximum, 0.1) })),
  P("s13p4", "« Toutes les poires de la ville… » La place, en plongée : les poires déferlent", 13, 8, (c) => {
    const k = lisse(c.p);
    return large([mel(9.0, 10.0, k), mel(5.2, 6.0, k), mel(-6.5, -7.2, k)], [-0.6, 0.9, 4.0], 54, { sy: 0.46 });
  }),
  P("s13p5", "« …se sont réveillées. » Derrière le héros : des dizaines de poires-alarmes face à lui", 13, 14, (c) => {
    const k = lisse(c.p);
    return large([0.8, 3.4, mel(-7.4, -7.8, k)], [0.1, 1.0, 3.0], 50, { sy: 0.46 });
  }),

  // ================================================================ 14 — L'INVASION
  P("s14p1", "« ARRÊTEZ… » Le héros, bras en l'air, au milieu du flot", 14, 0, (c) => gros(c, "heros", 0, 3.4, 42, { sy: 0.4, dy: 0.2, zoom: zp(c.T, E(c).arretez, 0.1) })),
  P("s14p2", "« …LES POIRES ! » En plongée : le héros minuscule dans le tourbillon de poires", 14, 2, (c) => {
    const k = lisse(c.p);
    return large([0.4, mel(8.0, 9.5, k), mel(7.0, 8.0, k)], [0.2, 0.4, -0.8], 50, { sy: 0.46 });
  }, { continu: true }),

  // ================================================================ 15 — LES TAXIS
  P("s15p1", "« Attendez… » Le héros, perplexe", 15, 0, (c) => gros(c, "heros", 0.2, 3.0, 36, { sy: 0.42 })),
  P("s15p2", "« …mais ils adorent ça ! » Une habitante, ravie, chevauche une poire-taxi", 15, 2, (c) => gros(c, "v4", 0.2, 3.2, 40, { sy: 0.42 })),
  P("s15p3", "« Ils prennent les poires comme des taxis ! » La place : des habitants à cheval sur les poires, panneaux TAXI", 15, 6, (c) => {
    const k = lisse(c.p);
    return large([mel(9.2, 9.8, k), 5.6, mel(10.4, 9.8, k)], [1.0, 1.2, -1.5], 46, { sy: 0.46 });
  }),

  // ================================================================ 16 — LE TWIST
  P("s16p1", "« C'était une campagne publicitaire ! » Révélation : le magasin géant POIRES DU MAIRE, le maire devant", 16, 0, (c) => {
    const k = lisse(c.p);
    return large(r3(0, mel(2.6, 2.9, k), mel(8.5, 10.0, k)), r3(0, mel(3.6, 4.2, k), -6.0), 52, { sy: 0.45 });
  }),
  P("s16p2", "« Toute la règle ! » Le maire, fier", 16, 5, (c) => gros(c, "maire", 0.15, 3.0, 36, { sy: 0.42 })),
  P("s16p3", "« Pour vendre mes poires ! » Montagnes de cagettes, panneaux PROMO", 16, 9, (c) => {
    const k = lisse(c.p);
    return large(r3(mel(3.2, 3.6, k), 2.2, 3.0), r3(-1.6, 1.9, -4.6), 48, { sy: 0.46 });
  }),
  P("s16p4", "« Achetez mes poires ! » Le maire au mégaphone, coup de zoom", 16, 14, (c) => gros(c, "maire", -0.1, 2.6, 36, { sy: 0.42, zoom: zp(c.T, E(c).achetez, 0.14) })),

  // ================================================================ 17 — ANTI-POIRE EXPRESS
  P("s17p1", "« Alors j'ai ouvert… » L'échoppe ANTI-POIRE EXPRESS, la file de clients ravis", 17, 0, (c) => {
    const k = lisse(c.p);
    return large(r3(mel(10.4, 10.8, k), 2.4, 5.4), r3(7.6, 2.0, -0.6), 50, { sy: 0.46 });
  }),
  P("s17p2", "« …Anti-Poire Express. » L'enseigne et le héros derrière son comptoir de bananes", 17, 3, (c) => {
    const k = lisse(c.p);
    return insert(r3(ECHOPPE.x + 1.7, 3.3, mel(3.4, 3.0, k)), r3(ECHOPPE.x, 2.9, ECHOPPE.z - 0.5), 48, 0.45);
  }),
  P("s17p3", "« Que des bananes. » Le héros, tout sourire, une banane à la main", 17, 5, (c) => gros(c, "heros", 0.25, 2.8, 36, { sy: 0.42 })),
  P("s17p4", "« Il avait transformé… » Un client repart avec ses bananes, ravi", 17, 8, (c) => gros(c, "v1", 1.2, 3.0, 36, { sy: 0.42, abs: true })),
  P("s17p5", "« …toute la ville en publicité… » Le marché en plongée : magasin, cagettes invendues, la file chez le héros", 17, 11, (c) => {
    const k = lisse(c.p);
    return large(r3(4.3, mel(8.5, 9.2, k), mel(13.5, 14.5, k)), r3(4.3, 0.5, -4.0), 58, { sy: 0.46 });
  }),
  P("s17p6", "« …et il a fini ruiné… » Le maire à genoux, larmes de comédie", 17, 16, (c) => gros(c, "maire", 0.25, 2.8, 38, { sy: 0.42, h: 0.25 })),
  P("s17p7", "« …par une banane. » Le maire, minuscule devant sa montagne de poires invendues", 17, 21, (c) => {
    const k = lisse(c.p);
    return large(r3(mel(1.6, 1.9, k), 1.7, mel(3.6, 4.2, k)), r3(-2.6, 1.9, -3.8), 48, { sy: 0.46 });
  }),

  // ================================================================ 18 — ENFIN UNE VILLE NORMALE
  P("s18p1", "« Enfin une ville normale. » Le héros croque sa banane, apaisé", 18, 0, (c) => gros(c, "heros", 0.1, 2.6, 36, { sy: 0.42 })),
  P("s18p2", "« Alarme ! » Une poire-alarme jaillit du bas du cadre, devant le comptoir", 18, 4, (c) => {
    const h = hp(c);
    const cible: V3 = [h[0] + 0.45, 1.85, h[2] + 0.6];
    return large([cible[0] + 0.5, 2.05, cible[2] + 4.0], cible, 44 * zp(c.T, E(c).alarme18, 0.1), { sy: 0.42 });
  }),
  P("s18p3", "« Poire oubliée ! » Le héros, horrifié", 18, 6, (c) => gros(c, "heros", -0.15, 2.4, 34, { sy: 0.42, zoom: zp(c.T, E(c).poire18, 0.12) })),
  P("s18p4", "« Et toi, tu tiendrais combien de jours dans cette ville ? » Plan large final de Poirville : la place, les poires-taxis", 18, 9, (c) => {
    const k = lisse(k01(c.T, c.T - c.t, c.T - c.t + 3.0));
    return large([mel(1.2, 0.8, k), mel(7.0, 8.2, k), mel(15.0, 17.5, k)], [0, mel(2.4, 2.8, k), -7.0], 50, { sy: 0.46 });
  }),
];
void RESTO;
void poire;
void r1;
