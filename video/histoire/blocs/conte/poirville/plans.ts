/**
 * « Poirville » (humour) — découpage (copie adaptée de « bourgoui »). Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-homme-poire` ; « ! », « ? », « : » et « ?! » sont des jetons à part) : aucun temps fixe.
 * Règle de cadrage (retour du propriétaire) : on DÉZOOME. Un plan toutes les 2 à 4 s environ ; surtout des plans LARGES (la ville, les
 * façades, la mairie, le ciel) et MOYENS (personnages EN PIED, de l'air au-dessus de la tête), via `moyen()` ; gros plans (`gros()`,
 * `insert()`) seulement pour un gag précis (≈ 1 plan sur 6 au plus).
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres centrés à y = 1344 (les pieds et le sol peuvent passer
 * derrière, jamais un visage) ; rien d'important derrière la pastille (en haut à gauche) ni le calendrier (en haut à droite).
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
function obstacles(d: DonneesB, T: number, sauf: string | string[]): Obst[] {
  const exclus = typeof sauf === "string" ? [sauf] : sauf;
  const l: Obst[] = acteurs(d, T)
    .filter((a) => !exclus.includes(a.id))
    .map((a) => ({ x: a.p[0], z: a.p[2], r: 0.8 }));
  for (const q of [...poires(d, T), ...fanfare(d, T)]) if (q.p[1] > -0.5) l.push({ x: q.p[0], z: q.p[2], r: 0.8 * q.ech });
  for (const s of scooters(d, T)) l.push({ x: s.p[0], z: s.p[2], r: 0.9 });
  // les arbres du décor (monde.ts : place, rue, marché) : leur feuillage masquerait tout
  for (const [x, z] of [[-8.6, -9.6], [8.6, -9.6], [-12.2, 6], [12.2, 6], [-12.6, -2], [12.6, -2.5]]) l.push({ x, z, r: 1.3 });
  for (const x of [-11, 3, 21, 33, 45, 57]) {
    const a = L(1, x, 0, 4.9);
    l.push({ x: a[0], z: a[2], r: 1.3 });
  }
  for (const [x, z] of [[-10, 1.5], [12.6, 3.5], [-12.4, 7.5]]) {
    const a = L(3, x, 0, z);
    l.push({ x: a[0], z: a[2], r: 1.3 });
  }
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
  // façades qui ferment la place (x = ±14,5 ; z = 14,5) et le marché (x = ±15,5 ; z = 12,5 ; magasin à z = -8)
  if (lieu === 0 && (Math.abs(pos[0]) > 13.3 || pos[2] > 13.6)) return false;
  if (lieu === 3) {
    const o = L(3, 0, 0, 0);
    if (Math.abs(pos[0] - o[0]) > 14.6 || pos[2] > o[2] + 11.8 || pos[2] < o[2] - 7.2) return false;
  }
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
/** Sujet d'un plan moyen : un personnage (identifiant) ou un point au sol qui peut bouger. */
type Sujet = string | ((T: number) => V3 | null);
function pieds(c: CtxGen, s: Sujet, T: number): V3 | null {
  if (typeof s !== "string") return s(T);
  const a = acteur(R(c), T, s);
  return a ? a.p : null;
}
/**
 * Plan MOYEN / d'ensemble : les sujets EN PIED, de l'air au-dessus des têtes. La visée est le milieu des corps (pieds + `haut`, posé à
 * l'écran en `sy` ≈ 0,48 : visages vers y ≈ 500–700) ; la distance tient une hauteur de champ `V` (≈ 4,8 m : un personnage occupe ≈ 60 %
 * du cadre) et la largeur du groupe. Azimut = lacet du 1er sujet + `az0` (ou monde si `abs`), cherché pour que rien ne masque les
 * sujets sur tout le plan ; si le décor manque de recul, la caméra se rapproche et ouvre le champ d'autant.
 */
function moyen(c: CtxGen, sujets: Sujet[], az0: number, o: { fov?: number; V?: number; h?: number; sy?: number; sx?: number; abs?: boolean; zoom?: number; fixe?: boolean; haut?: number; cine?: ReglageCine } = {}): EtatB {
  const D = R(c);
  const T0 = c.T - c.t;
  const ids = sujets.filter((s): s is string => typeof s === "string");
  const centre = (T: number) => {
    const ps = sujets.map((s) => pieds(c, s, T)).filter((p): p is V3 => !!p);
    if (!ps.length) return null;
    const m: V3 = [ps.reduce((a, p) => a + p[0], 0) / ps.length, Math.min(...ps.map((p) => p[1])), ps.reduce((a, p) => a + p[2], 0) / ps.length];
    const r = Math.max(...ps.map((p) => Math.hypot(p[0] - m[0], p[2] - m[2])));
    return { m: [m[0], m[1] + (o.haut ?? 1.4), m[2]] as V3, r };
  };
  const fov = o.fov ?? 44;
  const tf = Math.tan((fov * Math.PI) / 360);
  const ech = [T0, T0 + c.d * 0.5, T0 + c.d - 0.02].map((T) => ({ c: centre(T), obs: obstacles(D, T, ids) }));
  const rMax = Math.max(0, ...ech.map((e) => e.c?.r ?? 0));
  const d0 = Math.max((o.V ?? 4.8) / (2 * tf), (rMax + 1.0) / ((tf * 9) / 16));
  const a0 = ids.length && typeof sujets[0] === "string" ? (acteur(D, T0, sujets[0]) ?? acteur(D, c.T, sujets[0])) : null;
  const base = (o.abs || !a0 ? 0 : a0.ry) + az0;
  const h = o.h ?? 0.5;
  let best = { n: -1, az: base, f: 1 };
  for (const f of [1, 0.88, 0.76, 0.66]) {
    for (const k of o.fixe ? [0] : [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
      const z = base + k * 0.15;
      const n = ech.filter(({ c: q, obs }) => q && voit([q.m[0] + Math.sin(z) * d0 * f, q.m[1] + h, q.m[2] + Math.cos(z) * d0 * f], q.m, obs)).length;
      if (n > best.n) best = { n, az: z, f };
      if (n === ech.length) break;
    }
    if (best.n === ech.length) break;
  }
  const q = centre(c.T) ?? ech[0].c ?? { m: [0, 1.4, 0] as V3, r: 0 };
  const d = d0 * best.f;
  const fov2 = Math.min(76, (360 / Math.PI) * Math.atan(tf / best.f));
  const pos: V3 = [q.m[0] + Math.sin(best.az) * d, q.m[1] + h, q.m[2] + Math.cos(best.az) * d];
  return S(viser(pos, q.m, fov2 * (o.zoom ?? 1), o.sx ?? 0.5, o.sy ?? 0.48), { focus: dist(pos, q.m), ouverture: 0.0004, flou: 0.004, ...o.cine }, q.m);
}
/** Plan large : caméra en `pos`, visée `cible`. */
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
  P("s0p1", "« Dans cette ville, le maire a interdit de parler sans dire » La place entière : mairie, maire au balcon, panneau, assemblée ; lente avancée", 0, 0, (c) => {
    const k = lisse(c.p);
    return large([0, mel(4.4, 4.0, k), mel(9.5, 6.0, k)], [0, mel(3.6, 3.4, k), -11.5], 50, { sy: 0.45 });
  }),
  P("s0p3", "« POIRE ! Bonjour, POIRE, chers habitants ! » Le maire en pied au balcon, mégaphone, coup de zoom", 0, 11, (c) =>
    moyen(c, ["maire"], 0, { abs: true, fov: 40, V: 7.0, h: -0.6, sy: 0.5, fixe: true, zoom: zp(c.T, E(c).poire0, 0.1) * zp(c.T, E(c).poire0b, 0.06) }),
  ),

  // ================================================================ 1 — LA CORRECTION
  P("s1p1", "« Bonjour monsieur le maire. » Un passant, poli, en pied", 1, 0, (c) => {
    // passe 2 : depuis l'allée entre les deux groupes d'habitants : le passant en pied, de dos, la mairie et le maire derrière
    const k = lisse(c.p);
    return large([mel(-0.7, -0.5, k), 2.9, mel(3.4, 3.0, k)], [2.45, 1.5, -6.5], 50, { sy: 0.5, sx: 0.7 });
  }),
  P("s1p2", "« Non ! On dit : bonjour, POIRE. » GAG : le maire hurle dans son mégaphone, coup de zoom", 1, 4, (c) => gros(c, "maire", -0.1, 2.8, 36, { sy: 0.42, zoom: zp(c.T, E(c).non1, 0.16) })),
  P("s1p4", "« Tu as oublié POIRE. » Plan d'ensemble : le passant de trois quarts dos, le maire au balcon qui le corrige", 1, 11, (c) => {
    const k = lisse(c.p);
    return large([mel(1.4, 1.0, k), 6.6, mel(2.6, 1.6, k)], [0.3, 3.4, -11.0], 46, { sy: 0.46 });
  }),

  // ================================================================ 2 — JOUR 1, LA BOULANGERIE
  P("s2p1", "« Jour un. Bonjour, je voudrais… » La rue : la BOULANGERIE, le boulanger et le héros en pied au comptoir", 2, 0, (c) =>
    moyen(c, ["heros", "boulanger"], 0.15, { abs: true, fov: 46, V: 5.6, sy: 0.56 }),
  ),
  P("s2p4", "« Alarme ! Poire oubliée ! » La poire-alarme entre en roulant, freine face au héros (en pied)", 2, 9, (c) =>
    moyen(c, ["heros", () => r1(-11.7, 0, -3.35)], 0.35, { abs: true, fov: 46 }),
  ),

  // ================================================================ 3 — L'AGENT
  P("s3p1", "« INFRACTION ! Vous avez oublié POIRE ! » L'agent déboule, sifflet, pointe le héros ; la poire-alarme entre eux", 3, 0, (c) => {
    const e = E(c);
    const g = moyen(c, ["agent", "heros"], -1.0, { abs: true, fov: 46, sy: 0.52, zoom: zp(c.T, e.infraction + 0.05, 0.1) });
    g.cam = { ...g.cam, pos: plus(g.cam.pos, secousse(c.T, 0.03 * Math.max(0, 1 - (c.T - e.infraction) / 0.6))) };
    return g;
  }),

  // ================================================================ 4 — JOUR 2
  P("s4p1", "« Jour deux. Bonjour, je voudrais… » Retour à la boulangerie, le héros arrive", 4, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-7.6, -8.6, k), 2.6, 4.6), r1(-12.6, 1.6, -4.4), 50, { sy: 0.47 });
  }),
  P("s4p3", "« …une POIRE… un pain au chocolat ! » Le lapsus : le héros se fige, le boulanger lève un sourcil", 4, 6, (c) => {
    // passe 2 : depuis l'autre trottoir, le plus loin possible ; boulanger et héros en pied, enseigne BOULANGERIE au-dessus
    const k = lisse(c.p);
    return large(r1(mel(-14.6, -14.3, k), 2.3, 5.1), r1(-14.35, 1.55, -4.35), 46 * zp(c.T, E(c).poire4, 0.08), { sy: 0.46 });
  }),
  P("s4p5", "« Alarme ! Vous avez dit chocolat… » La poire-alarme revient ; deux agents déboulent sur des scooters cubiques", 4, 13, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(-14.8, -14.4, k), 3.6, 5.0), r1(mel(-11.6, -11.2, k), 1.2, -2.4), 54, { sy: 0.48 });
  }),

  // ================================================================ 5 — LES SCOOTERS
  P("s5p2", "« …sans autorisation fruitière ! » L'agent, sur son scooter, pointe le héros", 5, 4, (c) => {
    // passe 2 : face aux deux agents, scooters entiers, la rue derrière
    const k = lisse(c.p);
    return large(r1(mel(-16.8, -16.4, k), 2.5, 4.2), r1(-9.8, 1.25, -1.2), 46 * zp(c.T, E(c).fruitiere, 0.08), { sy: 0.47 });
  }),

  // ================================================================ 6 — JOUR 3, LE TÉLÉPHONE
  P("s6p1", "« Jour trois. Allô, je voudrais réserver une table pour deux POIRES. » Le héros en pied devant chez lui, au téléphone ; lente avancée", 6, 0, (c) => {
    // passe 2 : depuis l'autre trottoir, avancée limitée : le héros reste en pied jusqu'à la fin du plan
    const h = hp(c);
    const k = lisse(c.p);
    return large([h[0] + 1.4, 2.3, mel(5.1, 4.5, k)], [h[0], 1.45, h[2]], mel(48, 45, k) * zp(c.T, E(c).poires6, 0.08), { sy: 0.46 });
  }),

  // ================================================================ 7 — LE RESTAURANT
  P("s7p1", "« Félicitations ! Vous êtes notre 800e client POIRE ! » La façade du RESTAURANT, le serveur au pupitre, ballons et serpentins", 7, 0, (c) => {
    // passe 2 : la façade RESTAURANT entière depuis l'autre trottoir, le serveur en pied au pupitre
    const k = lisse(c.p);
    return large(r1(mel(7.6, 7.9, k), 2.4, 5.1), r1(9.0, 1.8, -4.6), mel(48, 45, k) * zp(c.T, E(c).poire7, 0.08), { sy: 0.44 });
  }),

  // ================================================================ 8 — LA FANFARE
  P("s8p1", "« Toute la ville était devenue complètement folle. » La rue : le héros, consterné, regarde la caméra ; la fanfare arrive", 8, 0, (c) => {
    const k = lisse(c.p);
    return large(r1(mel(4.0, 4.6, k), 3.0, 2.5), r1(12.0, 1.2, -2.0), 52, { sy: 0.5 });
  }),
  P("s8p3", "« Il y avait même une fanfare de poires. Amende : » Les poires-musiciennes défilent : tambours, trompettes", 8, 7, (c) => {
    const f = fanfare(R(c), Math.min(c.T, E(c).deroule - 0.2));
    const q: V3 = f.length ? [f.reduce((a, x) => a + x.p[0], 0) / f.length, 0, f.reduce((a, x) => a + x.p[2], 0) / f.length] : r1(16, 0, 0.8);
    const cible: V3 = [q[0], 1.0, q[2]];
    return large([cible[0] - 5.0, 2.0, Math.min(5.3, cible[2] + 5.2)], cible, 50, { sy: 0.47 });
  }),

  // ================================================================ 9 — L'AMENDE
  P("s9p2", "« …quarante-sept oublis du mot POIRE. » GAG : l'amende géante déroulée jusqu'au sol, en gros plan", 9, 2, (c) => {
    const k = lisse(c.p);
    return insert(r1(mel(15.9, 16.1, k), 1.35, mel(-0.1, -0.4, k)), r1(17.0, 0.8, -2.8), 46, 0.47);
  }),
  P("s9p3", "« Mais vous êtes sérieux ?! Alarme ! » Le héros et l'agent en pied ; trois poires-alarmes et un agent accourent", 9, 7, (c) => {
    const k = lisse(c.p);
    return large(r1(16.5, mel(3.0, 3.4, k), mel(5.0, 5.3, k)), r1(16.5, 1.2, -2.0), 54, { sy: 0.47 });
  }),

  // ================================================================ 10 — JOUR 4, LA COURSE
  P("s10p1", "« Jour quatre. Alors, j'ai décidé… » Le héros court sur les pavés, trois poires aux trousses (de face)", 10, 0, (c) => {
    const h = hp(c);
    return large([h[0] + 7.5, 2.2, h[2] + 2.6], [h[0] - 2.0, 1.3, h[2]], 46, { sy: 0.47 });
  }),
  P("s10p3", "« …d'aller régler ça avec le maire. » De profil, travelling latéral : le héros et les poires", 10, 6, (c) => {
    const h = hp(c);
    // passe 2 : en poursuite, de trois quarts dos derrière les trois poires (champ 50) ; poires et héros entiers
    return large([h[0] - 16.0, 3.4, -2.0], [h[0] - 3.6, 1.0, 0.2], 48, { sy: 0.5 });
  }),
  P("s10p5", "« Poursuivi par trois poires. » De face, au ras des pavés : le héros et les trois poires, gyrophares", 10, 12, (c) => {
    const h = hp(c);
    return large([h[0] + 7.2, 1.5, h[2] + 3.0], [h[0] - 1.8, 1.3, h[2]], 52, { sy: 0.49 });
  }),

  // ================================================================ 11 — LE BUREAU DU MAIRE
  P("s11p1", "« Monsieur le maire, votre règlement est complètement absurde ! » Le bureau : le héros debout, le maire assis, le bouton sous cloche", 11, 0, (c) => {
    const k = lisse(c.p);
    return large(r2(4.55, mel(2.3, 2.5, k), -1.5), r2(0.1, 1.4, mel(-1.45, -1.55, k)), 76, { sy: 0.49 });
  }),

  // ================================================================ 12 — LE BOUTON ROUGE
  P("s12p1", "« VOUS AVEZ DIT ABSURDE SANS DIRE » GAG : le maire, debout, hurle", 12, 0, (c) => {
    const e = E(c);
    const g = gros(c, "maire", 0.75, 2.5, 36, { sy: 0.42, zoom: zp(c.T, e.vous12, 0.16) });
    g.cam = { ...g.cam, pos: plus(g.cam.pos, secousse(c.T, 0.03 * Math.max(0, 1 - (c.T - e.vous12) / 0.6))) };
    return g;
  }),
  P("s12p3", "« POIRE ! Et là… » GAG : son coude enfonce le gros bouton rouge POIRE MAXIMUM, la cloche saute, l'alarme rougit le bureau", 12, 6, (c) => {
    // de côté (comme s11p1, plus serré) : le héros, le bouton rouge et le maire dans le même cadre ;
    // un insert plus serré laissait le dos du héros en aplat devant la caméra.
    const k = lisse(c.p);
    // passe 2 : de côté et en hauteur, au-dessus du dos du héros penché : le bouton à côté de son coude, le maire, le bureau
    return large(r2(4.5, mel(3.4, 3.3, k), mel(-1.0, -1.1, k)), r2(0.5, 1.3, -1.6), 66 * zp(c.T, E(c).impact, 0.14), { sy: 0.5 });
  }),

  // ================================================================ 13 — POIRE MAXIMUM
  P("s13p2", "« …j'ai déclenché le protocole POIRE MAXIMUM. » Explosion cartoon ; le héros couvert de suie", 13, 3, (c) => {
    const k = lisse(c.p);
    return large(r2(mel(0.8, 1.2, k), 2.5, 3.8), r2(0.0, 1.6, -1.4), 62, { sy: 0.47 });
  }),
  P("s13p4", "« Toutes les poires de la ville se sont réveillées. » La place, en plongée : les poires déferlent vers le héros", 13, 8, (c) => {
    const k = lisse(c.p);
    return large([mel(9.0, 10.0, k), mel(5.2, 6.0, k), mel(-6.5, -7.2, k)], [-0.6, 0.9, 4.0], 54, { sy: 0.46 });
  }),

  // ================================================================ 14 — L'INVASION
  P("s14p1", "« ARRÊTEZ LES POIRES ! » Le héros en pied, bras en l'air, puis la grue monte : minuscule dans le tourbillon", 14, 0, (c) => {
    const k = lisse(c.p);
    return large([0.3, mel(3.0, 8.8, k), mel(7.0, 8.6, k)], [0.2, mel(1.4, 0.4, k), -0.6], 50, { sy: 0.47 });
  }),

  // ================================================================ 15 — LES TAXIS
  P("s15p1", "« Attendez… mais ils adorent ça ! » Le héros perplexe, les habitants passent à cheval sur les poires", 15, 0, (c) => {
    const k = lisse(c.p);
    // passe 2 : plus haut et plus loin : le héros en pied au milieu des habitants qui passent à cheval sur les poires
    return large([mel(-3.8, -3.4, k), 6.6, mel(8.6, 8.0, k)], [0.5, 1.2, -1.4], 50, { sy: 0.47 });
  }),
  P("s15p3", "« Ils prennent les poires comme des taxis ! » La place : des habitants à cheval sur les poires, panneaux TAXI", 15, 6, (c) => {
    const k = lisse(c.p);
    return large([mel(6.0, 6.6, k), 11.0, mel(10.2, 9.6, k)], [0.5, 0.8, -2.0], 50, { sy: 0.47 });
  }),

  // ================================================================ 16 — LE TWIST
  P("s16p1", "« C'était une campagne publicitaire ! Toute la règle ! » Révélation : le magasin géant POIRES DU MAIRE, le maire devant", 16, 0, (c) => {
    const k = lisse(c.p);
    return large(r3(0, mel(2.6, 2.9, k), mel(8.5, 10.0, k)), r3(0, mel(3.6, 4.2, k), -6.0), 52, { sy: 0.45 });
  }),
  P("s16p3", "« Pour vendre mes poires ! Achetez mes poires ! » Le maire en pied au mégaphone, cagettes et panneaux PROMO", 16, 9, (c) =>
    moyen(c, ["maire"], 0.45, { abs: true, fov: 44, sy: 0.52, zoom: zp(c.T, E(c).achetez, 0.1) }),
  ),

  // ================================================================ 17 — ANTI-POIRE EXPRESS
  P("s17p1", "« Alors j'ai ouvert Anti-Poire Express. » L'échoppe, son enseigne, la file de clients ravis", 17, 0, (c) => {
    const k = lisse(c.p);
    return large(r3(mel(11.0, 10.6, k), 8.0, mel(9.5, 9.0, k)), r3(7.4, 1.2, -1.2), 50, { sy: 0.47 });
  }),
  P("s17p3", "« Que des bananes. Il avait transformé… » Le héros derrière son comptoir de bananes, un client repart ravi", 17, 5, (c) => {
    // passe 2 : en hauteur, de trois quarts : l'échoppe entière, le héros derrière son comptoir, les clients en pied
    const k = lisse(c.p);
    return large(r3(mel(11.0, 10.7, k), 5.2, 10.6), r3(8.3, 1.2, -0.4), 50, { sy: 0.47 });
  }),
  P("s17p5", "« …toute la ville en publicité… » Le marché en plongée : magasin, cagettes invendues, la file chez le héros", 17, 11, (c) => {
    const k = lisse(c.p);
    return large(r3(4.3, mel(8.5, 9.2, k), mel(11.0, 11.6, k)), r3(4.3, 0.5, -4.0), 60, { sy: 0.46 });
  }),
  P("s17p6", "« …et il a fini ruiné par une banane. » Le maire à genoux, larmes de comédie, devant sa montagne de poires invendues", 17, 16, (c) => {
    // passe 2 : le maire en pied, à genoux, devant la montagne de poires invendues (pas un gag de visage)
    const k = lisse(c.p);
    return large(r3(mel(0.6, 0.3, k), 2.6, 6.6), r3(-2.0, 1.6, -3.6), 46, { sy: 0.47 });
  }),

  // ================================================================ 18 — ENFIN UNE VILLE NORMALE
  P("s18p1", "« Enfin une ville normale. » GAG : le visage du héros, apaisé, qui croque sa banane", 18, 0, (c) => gros(c, "heros", 0.1, 2.6, 36, { sy: 0.42 })),
  P("s18p2", "« Alarme ! Poire oubliée ! » Le héros derrière son comptoir ; une poire-alarme jaillit du bas du cadre", 18, 4, (c) => {
    const h = hp(c);
    const k = lisse(c.p);
    return large([h[0] - 0.4, 2.0, h[2] + 5.6], [h[0] + 0.2, mel(1.5, 1.6, k), h[2] + 0.5], 46 * zp(c.T, E(c).alarme18, 0.08) * zp(c.T, E(c).poire18, 0.08), { sy: 0.46 });
  }),
  P("s18p4", "« Et toi, tu tiendrais combien de jours dans cette ville ? » Plan large final de Poirville : la place, les poires-taxis", 18, 9, (c) => {
    const k = lisse(k01(c.T, c.T - c.t, c.T - c.t + 3.0));
    return large([mel(0.6, 0.9, k), mel(8.0, 9.5, k), mel(4.5, 6.0, k)], [0, 2.5, -9.5], 54, { sy: 0.46 });
  }),
];
void BOUTON; void RESTO;
void poire;
void r1;
void ECHOPPE;
void PANNEAU;
