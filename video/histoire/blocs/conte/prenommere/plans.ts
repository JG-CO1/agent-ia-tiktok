/**
 * « Règle n°10 : après le coucher du soleil, ne prononce jamais le prénom de ta mère » (prenommere) — découpage. Chaque plan démarre sur un MOT de
 * la voix (indices de `npx tsx scripts/mots.ts regle-prenom-mere`) : aucun temps fixe. Chaque état donne le `lieu` (0 la ville, 1 la bibliothèque,
 * 2 la maison), `fb` (le souvenir de la scène 7), l'étalonnage (coucher de soleil, crépuscule, bibliothèque, matin, soir, nuit, souvenir chaud,
 * soirs du perron), la mise au point et `flou: 0` sur les plans où un texte doit se lire (accroche, panneaux, post-it, carton brodé).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la ville, la place, le pont, la rivière) et MOYENS (personnages EN PIED, ≈ 15 % d'air) ;
 * gros plans réservés aux émotions clés (« Rose. », « Ses yeux brillent », le carton « SACHA », « Sacha, c'est moi »). Visages entre y ≈ 450 et
 * 1150 ; sous-titres à y = 1344 ; pendant l'appel à s'abonner (« Deviens habitant… Règle n°11, demain. »), plans calmes, le bas-centre ne montre
 * que les pavés, le panneau « RÈGLE N°11 » au loin.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatP } from "./Decor";
import { E, N, acteur, ambiance, type DonneesP } from "./histoire";
import { PANNEAU10, PANNEAU11, PERRON, RY_PANNEAU10, solY, yPont } from "./monde";
import { repereBebe, teteDe } from "./persos";
import { k01, pt } from "./poses";

// ------------------------------------------------------------------ Étalonnages
const COUCHANT: ReglageCine = { chaud: 0.1, sat: 1.12, contraste: 1.06, bloom: 0.42, seuil: 1.35, vignette: 0.3, lumieres: [1.06, 1.0, 0.92], ombres: [0.96, 0.94, 1.06], grain: 0.025 };
const SOIR: ReglageCine = { chaud: 0.02, sat: 1.05, contraste: 1.07, bloom: 0.5, seuil: 1.15, vignette: 0.36, expo: 1.1, lumieres: [1.06, 1.0, 0.9], ombres: [0.9, 0.94, 1.12], grain: 0.03 };
const BIBLIO: ReglageCine = { chaud: 0.06, sat: 0.95, contraste: 1.1, bloom: 0.42, seuil: 1.2, vignette: 0.45, expo: 1.15, lumieres: [1.06, 1.02, 0.9], ombres: [0.9, 0.96, 1.1], grain: 0.04 };
const MATIN: ReglageCine = { chaud: 0.1, sat: 1.05, contraste: 1.05, bloom: 0.36, seuil: 1.45, vignette: 0.32, lumieres: [1.07, 1.0, 0.9], grain: 0.03 };
const SOIR4: ReglageCine = { chaud: 0.0, sat: 0.92, contraste: 1.08, bloom: 0.42, seuil: 1.2, vignette: 0.46, expo: 1.15, lumieres: [1.05, 1.0, 0.9], ombres: [0.88, 0.94, 1.14], grain: 0.04 };
const NUIT: ReglageCine = { chaud: -0.1, sat: 0.9, contraste: 1.1, bloom: 0.55, seuil: 1.0, vignette: 0.46, expo: 1.3, lumieres: [1.06, 1.0, 0.9], ombres: [0.86, 0.94, 1.16], grain: 0.04 };
const OR: ReglageCine = { chaud: 0.02, sat: 1.0, contraste: 1.08, bloom: 0.6, seuil: 0.95, vignette: 0.4, expo: 1.28, lumieres: [1.1, 1.0, 0.86], ombres: [0.88, 0.94, 1.14], grain: 0.035 };
const SOUVENIR: ReglageCine = { chaud: 0.24, sat: 0.82, contraste: 1.05, bloom: 0.45, seuil: 1.15, vignette: 0.56, expo: 1.15, lumieres: [1.12, 1.0, 0.84], ombres: [1.0, 0.92, 0.9], grain: 0.07 };
const PERRON_S: ReglageCine = { chaud: 0.06, sat: 1.02, contraste: 1.07, bloom: 0.55, seuil: 1.0, vignette: 0.4, expo: 1.22, lumieres: [1.08, 1.0, 0.88], ombres: [0.9, 0.94, 1.12], grain: 0.035 };

const PI_ = Math.PI;
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesP;

/** Étalonnage de base selon le lieu et l'heure. */
function base(d: DonneesP, T: number, lieu: number, fb: boolean): ReglageCine {
  const e = E(d);
  if (fb) return SOUVENIR;
  if (lieu === 1) return BIBLIO;
  if (lieu === 2) return T >= e.soir4 - 0.2 ? SOIR4 : MATIN;
  if (T < e.s2) return T < e.soleil + 0.6 ? COUCHANT : { ...COUCHANT, chaud: 0.04, bloom: 0.48, seuil: 1.2, expo: 1.06 };
  if (T < e.s5) return SOIR;
  if (T >= e.s9) return T < e.deviens ? PERRON_S : OR;
  return T > E(d).toutes + 0.3 ? OR : NUIT;
}
/** État d'un plan. */
function S(c: CtxGen, lieu: number, cam: Cam, cine: ReglageCine = {}, o: { texte?: number; fb?: boolean; fx?: EtatP["fx"] } = {}): EtatP {
  const d = D(c);
  const fb = !!o.fb;
  let ciel = lieu === 1 ? "#120E10" : lieu === 2 ? "#1A1410" : "#1A2040";
  let brouillard: [string, number, number] | undefined;
  if (lieu === 0) {
    const a = ambiance(d, c.T);
    ciel = a.hor;
    brouillard = fb ? ["#2A2030", 50, 300] : a.brume;
  }
  return { cam, lieu, fb, texte: o.texte, ciel, brouillard, fx: o.fx, cine: { ...base(d, c.T, lieu, fb), ...cine } };
}
/** Tête d'un personnage (monde). */
function tete(c: CtxGen, lieu: number, id: string, fb = false, T = c.T): V3 {
  const a = acteur(D(c), T, lieu, id, fb);
  return a ? teteDe(a) : [0, 2.3, 0];
}
function pied(c: CtxGen, lieu: number, id: string, fb = false, T = c.T): V3 | null {
  const a = acteur(D(c), T, lieu, id, fb);
  return a ? a.p : null;
}
/** Caméra fixe ou en travelling simple, mise au point sur le sujet. */
function vue(c: CtxGen, lieu: number, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: { texte?: number; fb?: boolean; fx?: EtatP["fx"] } = {}): EtatP {
  return S(c, lieu, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
/** Plan MOYEN : personnages en pied (centre des pieds + `haut`), caméra à `d` dans la direction monde `az` (0 = côté +z), `h` au-dessus du centre. */
type OptM = { fov?: number; h?: number; sy?: number; fb?: boolean; haut?: number; sx?: number; cine?: ReglageCine; fx?: EtatP["fx"]; texte?: number };
function moyen(c: CtxGen, lieu: number, ids: string[], az: number, d: number, o: OptM = {}): EtatP {
  const ps = ids.map((id) => pied(c, lieu, id, o.fb)).filter((p): p is V3 => !!p);
  const m: V3 = ps.length ? [ps.reduce((a, p) => a + p[0], 0) / ps.length, Math.min(...ps.map((p) => p[1])), ps.reduce((a, p) => a + p[2], 0) / ps.length] : [0, 0, 0];
  return cadre(c, lieu, m, az, d, o);
}
/** Plan autour d'un point au sol FIXE `m` (pieds) : visée à `haut` au-dessus, caméra à `d` dans la direction `az`, `h` plus haut que la visée. */
function cadre(c: CtxGen, lieu: number, m0: V3, az: number, d: number, o: OptM = {}): EtatP {
  const m: V3 = [m0[0], m0[1] + (o.haut ?? 1.35), m0[2]];
  const pos: V3 = [m[0] + Math.sin(az) * d, m[1] + (o.h ?? 0.6), m[2] + Math.cos(az) * d];
  return S(c, lieu, viser(pos, m, o.fov ?? 44, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, m), ouverture: 0.0004, flou: 0.005, ...o.cine }, { fb: o.fb, fx: o.fx, texte: o.texte });
}
/** GROS PLAN sur un visage : caméra à `d` de la tête, dans la direction monde `az`, `h` au-dessus ; visage à (0,5 ; sy). */
function gros(c: CtxGen, lieu: number, id: string, az: number, d: number, o: { fov?: number; h?: number; sy?: number; fb?: boolean; cine?: ReglageCine; fx?: EtatP["fx"] } = {}): EtatP {
  const t = tete(c, lieu, id, o.fb);
  const pos: V3 = [t[0] + Math.sin(az) * d, t[1] + (o.h ?? 0.1), t[2] + Math.cos(az) * d];
  return S(c, lieu, viser(pos, t, o.fov ?? 40, 0.5, o.sy ?? 0.42), { focus: dist(pos, t), ouverture: 0.0007, flou: 0.007, ...o.cine }, { fb: o.fb, fx: o.fx });
}
const k = (c: CtxGen) => lisse(c.p);
/** Le couple sur le pont (milieu des pieds de Sacha et de Rose) ; axe Sacha → Rose ≈ 0,42 rad. */
const PONT_C: V3 = [-0.05, yPont(20.3), 20.3];

export const PLANS_PRENOMMERE = [
  // ================================================================ 1 — LA RÈGLE
  P("s1p1", "La ville sur sa colline au soleil couchant, vue de la rive sud ; « RÈGLE N°10… » ; le soleil passe derrière la colline, la cloche, les réverbères s'allument", 0, 0, (c) => {
    const q = k(c);
    const texte = k01(c.T, 0.05, 0.35) * (1 - k01(c.T, 2.95, 3.3));
    return vue(c, 0, [mel(-4, -2.5, q), mel(8.5, 7.2, q), mel(36, 31, q)], [0, mel(12, 10.5, q), -24], 50, 0.5, { flou: 0, ouverture: 0 }, { texte });
  }),
  P("s1p2", "« Personne n'a le droit de prononcer le prénom de sa mère » : le panneau « RÈGLE N°10 » sur la place", 0, 11, (c) => {
    const q = k(c);
    const a = RY_PANNEAU10;
    const pc: V3 = [PANNEAU10[0], 2.65, PANNEAU10[2]];
    const dd = mel(9.0, 8.2, q);
    return vue(c, 0, [pc[0] + Math.sin(a) * dd, 3.0, pc[2] + Math.cos(a) * dd], [pc[0], 2.4, pc[2]], 44, 0.42, { flou: 0, ouverture: 0 });
  }),
  P("s1p3", "« Sinon, jusqu'au matin, elle ne se souvient plus de toi » : l'ado appelle sa mère par son prénom ; « ? » ; elle passe son chemin", 0, 22, (c) => {
    return cadre(c, 0, [0.4, 0, 9.0], 0.1 - 0.06 * k(c), mel(10.6, 10.0, k(c)), { h: 0.8 });
  }),
  // ================================================================ 2 — LES SURNOMS
  P("s2p1", "« J'ai grandi ici. Je connais la règle par cœur » : Sacha traverse le vieux pont au crépuscule", 1, 0, (c) => {
    return moyen(c, 0, ["sacha"], PI_ + 0.05, 10, { h: 1.6 });
  }),
  P("s2p2", "« Le soir, les mères deviennent… » : le bas de la rue, les mères et leurs enfants, la terrasse du café", 1, 9, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(6.0, 5.6, q), 4.0, mel(17.0, 16.6, q)], [0.2, 1.6, 6.6], 46, 0.46);
  }),
  P("s2p3", "« La patronne, ma reine, madame soupe » : travelling le long des trois mères", 1, 14, (c) => {
    const d = D(c);
    const e = E(d);
    const x = c.T < e.reine - 0.15 ? mel(-3.2, -2.6, k01(c.T, e.patronne - 0.3, e.reine - 0.15)) : c.T < e.soupe - 0.15 ? mel(-2.6, 0.0, k01(c.T, e.reine - 0.35, e.reine + 0.1)) : mel(0.0, 3.2, k01(c.T, e.soupe - 0.35, e.soupe + 0.15));
    return vue(c, 0, [x + 0.9, 2.9, 16.0], [x + 0.6, 1.4, 6.4], 44, 0.45);
  }),
  P("s2p4", "« Pour appeler sa mère, on tapote deux fois sur son cœur » : la terrasse du café, la mère se retourne en souriant", 1, 20, (c) => {
    return cadre(c, 0, [8.1, 0, 8.9], -1.2, mel(9.6, 9.0, k(c)), { h: 0.9 });
  }),
  // ================================================================ 3 — LA BIBLIOTHÈQUE
  P("s3p1", "« Personne ne sait d'où vient la règle » : la vieille bibliothèque, Sacha adolescent lit sous la lampe verte", 2, 0, (c) => {
    const q = k(c);
    return vue(c, 1, [mel(6.6, 6.0, q), 3.8, mel(5.5, 5.0, q)], [0.0, 1.3, -1.0], 46, 0.46);
  }),
  P("s3p2", "« Un soir, la vieille bibliothécaire m'a murmuré » : elle traverse les rayonnages et se penche vers lui", 2, 7, (c) => {
    const q = k(c);
    return vue(c, 1, [mel(-5.0, -4.6, q), 3.0, mel(5.2, 4.8, q)], [0.9, 1.4, -0.2], 48, 0.46);
  }),
  P("s3p3", "« Le prénom d'une mère, c'est la femme qu'elle était avant toi » : sur le mur nu, l'ombre d'une mère ; derrière elle, l'ombre de la jeune femme qu'elle était", 2, 14, (c) => {
    const q = k(c);
    return vue(c, 1, [mel(-0.3, -0.5, q), 4.9, mel(5.5, 5.2, q)], [1.3, 1.9, -3.0], 50, 0.45, { flou: 0.003 });
  }),
  P("s3p4", "« Si tu l'appelles la nuit, c'est elle qui revient » : le doigt sur la bouche ; Sacha, les yeux ronds (vus depuis le mur des ombres)", 2, 26, (c) => {
    const q = k(c);
    return vue(c, 1, [-1.2, 3.6, mel(-5.4, -5.2, q)], [0.8, 1.3, 0.1], 58, 0.47);
  }),
  // ================================================================ 4 — MA MÈRE
  P("s4p1", "« Ma mère, elle, oublie déjà tout » : des post-it partout dans la cuisine (« SEL », « THÉ », « TON FILS = SACHA »), Rose perdue au milieu", 3, 0, (c) => {
    const q = k(c);
    return vue(c, 2, mel3([4.8, 3.0, 7.2], [4.2, 2.9, 6.4], q), [-2.6, 1.5, -1.4], 46, 0.46, { flou: 0, ouverture: 0 });
  }),
  P("s4p2", "« Le matin, elle me reconnaît encore, parfois » : il entre ; elle sourit et pose la main sur sa joue", 3, 6, (c) => {
    return cadre(c, 2, [-0.2, 0, -0.35], 0.05, mel(7.9, 7.4, k(c)), { h: 1.0, fov: 48, sy: 0.48 });
  }),
  P("s4p3", "« Le soir, elle cherche son prénom dans les tiroirs » : la commode, les tiroirs vidés, les papiers qui volent", 3, 13, (c) => {
    const q = k(c);
    return vue(c, 2, [mel(0.6, 0.2, q), 3.3, mel(3.6, 3.0, q)], [2.5, 1.2, -3.6], 48, 0.52, { flou: 0.002 });
  }),
  // ================================================================ 5 — LE PONT
  P("s5p1", "« Cette nuit, elle a disparu. Je la retrouve » : la porte ouverte sur la nuit ; Sacha sort et court", 4, 0, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(4.0, 3.4, q), 3.6, mel(12.4, 12.0, q)], [mel(PERRON.x + 0.8, PERRON.x + 2.0, q), 1.6, mel(4.6, 5.6, q)], 44, 0.46);
  }),
  P("s5p2", "« Sur le vieux pont, en chemise de nuit, perdue » : le pont de pierre, les lanternes, la rivière noire ; Rose au milieu", 4, 11, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(-9.6, -9.0, q), 6.2, mel(24.2, 23.6, q)], [0.0, 2.0, 20.4], 44, 0.47);
  }),
  P("s5p3", "« Elle répète : qui je suis ? Qui je suis ? » : Rose voûtée, les mains qui tremblent ; Sacha approche", 4, 17, (c) => {
    return cadre(c, 0, PONT_C, -1.3, mel(10, 9.2, k(c)), { h: 3.4, sy: 0.47 });
  }),
  // ================================================================ 6 — ROSE
  P("s6p1", "« Alors je brise la règle. Je dis son prénom » : Sacha face à elle, il tend la main", 5, 0, (c) => {
    return cadre(c, 0, PONT_C, 1.4, mel(9.4, 8.8, k(c)), { h: 3.2, sy: 0.47 });
  }),
  P("s6p2", "« Rose. » (gros plan)", 5, 9, (c) => gros(c, 0, "sacha", 1.6 + 0.06 * k(c), 4.4, { sy: 0.42, cine: { expo: 1.55 } })),
  P("s6p3", "« Toutes les fenêtres du quartier s'allument » : très grand plan large, la cascade de lumière sur toute la colline", 5, 10, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(5, 4, q), mel(20, 22, q), mel(66, 64, q)], [0, 9, -18], 50, 0.5, { flou: 0, ouverture: 0 });
  }),
  P("s6p4", "« Ma mère se redresse » : Rose en pied, le dos se déroule", 5, 16, (c) => {
    return moyen(c, 0, ["rose"], -1.75, mel(10, 9.5, k(c)), { h: 3.0, sy: 0.47 });
  }),
  P("s6p5", "« Ses yeux brillent » (gros plan)", 5, 20, (c) => gros(c, 0, "rose", 2.96 - 0.05 * k(c), 4.0, { sy: 0.42 })),
  P("s6p6", "« Elle me regarde comme un inconnu »", 5, 23, (c) => {
    return cadre(c, 0, PONT_C, -1.1, mel(9.8, 9.3, k(c)), { h: 3.2, sy: 0.47 });
  }),
  // ================================================================ 7 — LE SECRET
  P("s7p1", "« Dans sa tête, elle a vingt-cinq ans » : fondu lumineux doux, Rose âgée devient Rose jeune, même place, même pose", 6, 0, (c) => {
    const e = E(D(c));
    const fl = 0.35 * Math.max(0, 1 - Math.abs(c.T - e.vingt) / 0.45);
    return moyen(c, 0, ["rose"], -1.85, mel(8.6, 8.0, k(c)), { h: 3.0, sy: 0.47, fx: { flash: ["#FFE6B8", Math.round(fl * 100) / 100] } });
  }),
  P("s7p2", "« Elle me confie un secret » : Rose jeune se penche et lui murmure à l'oreille", 6, 7, (c) => {
    return cadre(c, 0, PONT_C, 1.75, mel(9.2, 8.6, k(c)), { h: 3.0, sy: 0.47 });
  }),
  P("s7p3", "Souvenir : « Demain, une jeune fille va déposer un bébé devant sa porte » : une nuit, la jeune fille en capuche pose le couffin sur le perron et s'enfuit", 6, 13, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(-0.4, -1.0, q), 3.4, mel(12.6, 12.0, q)], [-9.0, 1.4, 5.2], 44, 0.46, {}, { fb: true, fx: { teinte: ["#FFB060", 0.08] } });
  }),
  P("s7p4", "Souvenir : « Elle l'élèvera comme le sien » : Rose jeune ouvre, prend le bébé dans ses bras et sourit", 6, 24, (c) => {
    return cadre(c, 0, [PERRON.x + 0.35, PERRON.h * 3, PERRON.z - 3 * PERRON.p], 0.35, mel(8.6, 8.0, k(c)), { h: 1.2, fb: true, fx: { teinte: ["#FFB060", 0.08] } });
  }),
  P("s7p5", "Souvenir : « Elle l'appellera Sacha » : le petit carton brodé « SACHA » sur la couverture (gros plan)", 6, 29, (c) => {
    const d = D(c);
    const a = acteur(d, c.T, 0, "roseJ", true);
    if (!a) return vue(c, 0, [-7.6, 2, 7], [-7.6, 1.4, 3.6], 40, 0.45, {}, { fb: true });
    const M = repereBebe(a);
    const cc = pt(M, [0.12, 0.0, 0.17]);
    const n = pt(M, [0.12, 0.0, 1.17]);
    const nn: V3 = [n[0] - cc[0], n[1] - cc[1], n[2] - cc[2]];
    const dd = mel(1.9, 1.6, k(c));
    const pos: V3 = [cc[0] + nn[0] * dd, cc[1] + nn[1] * dd + 0.35, cc[2] + nn[2] * dd];
    return S(c, 0, viser(pos, [cc[0], cc[1] + 0.12, cc[2]], 34, 0.5, 0.44), { flou: 0, ouverture: 0, expo: 1.05, bloom: 0.3, seuil: 1.5 }, { fb: true, fx: { teinte: ["#FFB060", 0.06] } });
  }),
  // ================================================================ 8 — SACHA
  P("s8p1", "« Sacha, c'est moi » (gros plan) : les larmes", 7, 0, (c) => gros(c, 0, "sacha", 1.3 - 0.06 * k(c), 4.4, { sy: 0.42, cine: { expo: 1.55 } })),
  P("s8p2", "« Personne ne me l'avait jamais dit » : Rose jeune et Sacha sur le pont", 7, 3, (c) => {
    return cadre(c, 0, PONT_C, -1.4, mel(9.4, 8.9, k(c)), { h: 3.4, sy: 0.47 });
  }),
  P("s8p3", "« Son prénom gardait la seule femme qui s'en souvenait encore » : le pont, les lanternes, la ville allumée", 7, 9, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(-14.5, -13.5, q), mel(6.8, 7.6, q), mel(33.5, 32.5, q)], [0, 4.0, 14], 46, 0.48);
  }),
  // ================================================================ 9 — CHAQUE SOIR
  P("s9p1", "« Depuis, chaque soir » : un soir, sur le perron, Rose et Sacha assis côte à côte", 8, 0, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(-2.4, -1.8, q), 3.6, mel(13.8, 13.2, q)], [-8.0, 1.6, 3.6], 44, 0.46);
  }),
  P("s9p2", "« Je dis Rose. Elle ne me reconnaît pas » : un autre soir ; elle sourit", 8, 3, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(-6.6, -7.0, q), 2.3, mel(10.6, 10.0, q)], [-8.0, 1.35, 3.6], 44, 0.46);
  }),
  P("s9p3", "« Mais elle se souvient qu'elle m'a choisi » : un autre soir ; elle lui prend la main, ils lèvent les yeux vers les fenêtres", 8, 11, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(-10.4, -10.8, q), 1.5, mel(10.2, 9.8, q)], [-7.6, 2.6, 2.6], 44, 0.5);
  }),
  P("s9p4", "Plan calme (appel à s'abonner) : la place de nuit, le perron petit en haut à gauche, la rue qui monte ; au loin « RÈGLE N°11 »", 8, 18, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(-1.6, -1.4, q), 6.0, mel(23.0, 22.4, q)], [-2.0, 6.2, -14], 46, 0.5, { flou: 0, ouverture: 0 });
  }),
  P("s9p5", "Plan calme : « Règle n°11, demain » : le panneau en haut de la rue en pente", 8, 25, (c) => {
    const q = k(c);
    const z = mel(-24, -27, q);
    return vue(c, 0, [0.8, solY(0.8, z) + 3.0, z], [PANNEAU11[0], PANNEAU11[1] + 2.6, PANNEAU11[2]], 44, 0.42, { flou: 0, ouverture: 0 });
  }),
  P("s9p6", "« Et toi, tu aurais prononcé son prénom ? » : la ville de nuit, toutes les fenêtres allumées ; la caméra s'élève au-dessus de la rivière", 8, 28, (c) => {
    const q = k(c);
    return vue(c, 0, [mel(2, 3, q), mel(9, 15, q), mel(40, 50, q)], [-2, mel(6, 8, q), -12], 48, 0.5, { flou: 0, ouverture: 0 });
  }),
];
