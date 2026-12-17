/**
 * « Règle n°12 de la ville : chacun doit tenir son ombre en laisse » (ombres) — découpage. Chaque plan démarre sur un MOT de la voix
 * (indices de `npx tsx scripts/mots.ts regle-ombre`) : aucun temps fixe. Chaque état donne `fb` (le souvenir de la chambre, scène 7),
 * l'étalonnage (soleil rasant doré, coucher orange, dernier rayon rouge, crépuscule bleu, nuit, souvenir doré), la mise au point et
 * `flou: 0` sur les plans où un texte doit se lire (accroche, panneaux).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la place, les quais, le canal, les toits) et MOYENS (personnages EN PIED, leurs
 * ombres au sol) ; trois gros plans seulement (les mains sur la laisse, le visage qui comprend, le nœud au poignet). Visages entre y ≈ 450
 * et 1150 ; sous-titres à y = 1344 ; pendant l'appel à s'abonner (« Pas abonné ? La ville t'efface. Règle n°13, demain. »), plans calmes :
 * le quai de nuit, puis le panneau « RÈGLE N°13 / DEMAIN » en haut, les pavés et l'eau vides en bas au centre.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import type { EtatO } from "./Decor";
import { E, MERE_PORTE, N, acteur, ambiance, mainD, ombre, phase, teteDe, type DonneesO } from "./histoire";
import { BERCEAU, CH, PANNEAU12, PANNEAU13, RY_PANNEAU12, RY_PANNEAU13, SEUL, VITRINE } from "./monde";
import { k01 } from "./poses";

// ------------------------------------------------------------------ Étalonnages
const JOUR: ReglageCine = { chaud: 0.14, sat: 1.12, contraste: 1.06, bloom: 0.34, seuil: 1.4, vignette: 0.26, lumieres: [1.08, 1.0, 0.88], ombres: [0.98, 0.94, 1.04], grain: 0.02 };
const COUCHER: ReglageCine = { chaud: 0.12, sat: 1.14, contraste: 1.07, bloom: 0.46, seuil: 1.15, vignette: 0.3, expo: 1.04, lumieres: [1.1, 0.98, 0.86], ombres: [0.96, 0.9, 1.08], grain: 0.025 };
const CREP: ReglageCine = { chaud: -0.02, sat: 1.1, contraste: 1.06, bloom: 0.58, seuil: 0.95, vignette: 0.34, expo: 1.16, lumieres: [1.08, 1.0, 0.94], ombres: [0.9, 0.9, 1.14], grain: 0.025 };
const NUIT: ReglageCine = { chaud: -0.03, sat: 1.0, contraste: 1.08, bloom: 0.6, seuil: 0.95, vignette: 0.38, expo: 1.32, lumieres: [1.06, 1.0, 0.92], ombres: [0.88, 0.92, 1.14], grain: 0.03 };
const SOUVENIR: ReglageCine = { chaud: 0.24, sat: 0.9, contraste: 1.04, bloom: 0.5, seuil: 1.1, vignette: 0.5, expo: 1.12, lumieres: [1.12, 1.0, 0.84], ombres: [1.0, 0.92, 0.86], grain: 0.05 };
const DORE: EtatO["fx"] = { teinte: ["#FFB060", 0.08] };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesO;
const k = (c: CtxGen) => lisse(c.p);

function base(d: DonneesO, T: number, fb: boolean): ReglageCine {
  if (fb) return SOUVENIR;
  const p = phase(d, T);
  return p < 0.45 ? JOUR : p < 1.6 ? COUCHER : p < 2.6 ? CREP : NUIT;
}
type Opt = { texte?: number; fb?: boolean; fx?: EtatO["fx"] };
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatO {
  const d = D(c);
  const fb = !!o.fb;
  const a = ambiance(d, c.T, fb);
  return { cam, fb, texte: o.texte, ciel: fb ? "#20182E" : a.hor, brouillard: a.brume, fx: o.fx, cine: { ...base(d, c.T, fb), ...cine } };
}
function pied(c: CtxGen, id: string, fb = false, T = c.T): V3 {
  const a = acteur(D(c), T, id, fb);
  return a ? [a.p[0], Math.max(0, a.p[1]), a.p[2]] : [0, 0, 0];
}
function tete(c: CtxGen, id: string, fb = false, T = c.T): V3 {
  const a = acteur(D(c), T, id, fb);
  return a ? teteDe(a) : [0, 2.4, 0];
}
/** Caméra fixe ou en travelling simple, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatO {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
type OptM = { fov?: number; h?: number; sy?: number; haut?: number; sx?: number; cine?: ReglageCine } & Opt;
/** Plan autour d'un point `m0` (pieds) : visée à `haut` au-dessus, caméra à `d` dans la direction monde `az` (0 = côté +z), `h` plus haut. */
function cadre(c: CtxGen, m0: V3, az: number, d: number, o: OptM = {}): EtatO {
  const m: V3 = [m0[0], m0[1] + (o.haut ?? 1.35), m0[2]];
  const pos: V3 = [m[0] + Math.sin(az) * d, m[1] + (o.h ?? 0.6), m[2] + Math.cos(az) * d];
  return S(c, viser(pos, m, o.fov ?? 44, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, m), ouverture: 0.0004, flou: 0.005, ...o.cine }, o);
}
/** Plan MOYEN : personnages en pied (milieu des pieds). */
function moyen(c: CtxGen, ids: string[], az: number, d: number, o: OptM = {}): EtatO {
  const ps = ids.map((id) => pied(c, id, o.fb));
  const m: V3 = [ps.reduce((a, p) => a + p[0], 0) / ps.length, Math.min(...ps.map((p) => p[1])), ps.reduce((a, p) => a + p[2], 0) / ps.length];
  return cadre(c, m, az, d, o);
}
/** GROS PLAN sur un visage. */
function gros(c: CtxGen, id: string, az: number, d: number, o: { fov?: number; h?: number; sy?: number; cine?: ReglageCine; fb?: boolean } = {}): EtatO {
  const t = tete(c, id, o.fb);
  const pos: V3 = [t[0] + Math.sin(az) * d, t[1] + (o.h ?? 0.1), t[2] + Math.cos(az) * d];
  return S(c, viser(pos, t, o.fov ?? 40, 0.5, o.sy ?? 0.42), { focus: dist(pos, t), ouverture: 0.0007, flou: 0.007, ...o.cine }, { fb: o.fb });
}
/** Lissage d'une cible rapide (moyenne sur une fenêtre passée), pour une caméra qui suit sans à-coups. */
function suivi(f: (T: number) => V3, T: number, lag = 0.25): V3 {
  const n = 6;
  const s: V3 = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const p = f(T - (lag * i) / (n - 1));
    s[0] += p[0] / n;
    s[1] += p[1] / n;
    s[2] += p[2] / n;
  }
  return s;
}
/** Pieds de l'ombre du narrateur (repli : le narrateur). */
const pOmbre = (d: DonneesO, T: number): V3 => ombre(d, T, "o-fils")?.O ?? acteur(d, T, "fils")?.p ?? [0, 0, 0];
const milieu = (c: CtxGen): V3 => {
  const a = pied(c, "mere");
  const b = pied(c, "fils");
  return [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2];
};

export const PLANS_OMBRES = [
  // ================================================================ 1 — LA RÈGLE
  P("s1p1", "« Règle n°12 de la ville » (accroche) : la place au soleil rasant doré ; chaque passant tient au bout d'une laisse rouge son ombre plate et noire, qui trotte, flaire, tire", 0, 0, (c) => {
    const q = k(c);
    const texte = k01(c.T, 0.05, 0.35);
    return vue(c, [mel(17.5, 16.5, q), mel(9.2, 8.8, q), 10.8], [15.5, 0.6, -1.0], 48, 0.5, { flou: 0, ouverture: 0 }, { texte });
  }),
  P("s1p2", "« Chacun doit tenir son ombre en laisse » : le panneau « RÈGLE N°12 » ; à côté, la fleuriste et son ombre qui flaire les seaux de fleurs", 0, 6, (c) => {
    const q = k(c);
    const a = RY_PANNEAU12;
    const dd = mel(11.8, 11.3, q);
    const look: V3 = [PANNEAU12[0] + 0.7, 2.4, PANNEAU12[2] + 0.2];
    return vue(c, [PANNEAU12[0] + Math.sin(a) * dd + 1.0, 3.0, PANNEAU12[2] + Math.cos(a) * dd], look, 46, 0.42, { flou: 0, ouverture: 0 });
  }),
  P("s1p3", "« Une ombre qui s'échappe ne revient jamais » : contre-jour doré sur le canal ; une ombre a cassé sa laisse et file sur le quai puis sur l'eau, vers le soleil ; son propriétaire tend le bras", 0, 13, (c) => {
    const q = k(c);
    return vue(c, [mel(3.6, 3.0, q), 2.6, -1.6], [mel(-4.5, -5.5, q), 1.0, -8.4], 50, 0.5);
  }),
  // ================================================================ 2 — LE COUCHER
  P("s2p1", "« Au coucher du soleil, les ombres s'allongent » : la place vue d'en haut ; les ombres s'étirent vers l'est", 1, 0, (c) => {
    const q = k(c);
    return vue(c, [mel(25.0, 24.0, q), mel(11.0, 12.0, q), 9.6], [12.5, 0, -2.0], 46, 0.5);
  }),
  P("s2p2", "« … et tirent comme des chiens » : sur le quai, deux passants penchés en arrière, tirés par leur ombre au bout de la laisse tendue", 1, 7, (c) => {
    const q = k(c);
    return vue(c, [mel(-2.2, -2.8, q), 6.4, 3.0], [-3.4, 0.6, -7.8], 48, 0.48);
  }),
  P("s2p3", "« Les vieux s'accrochent aux lampadaires » : un vieux monsieur à l'horizontale, cramponné au réverbère, son ombre tire vers l'est", 1, 12, (c) => {
    const q = k(c);
    return vue(c, [mel(-12.4, -11.6, q), 2.8, 2.6], [-11.6, 1.7, -5.4], 46, 0.46);
  }),
  P("s2p4", "« Les enfants se font traîner sur des rues entières » : travelling ; trois enfants glissent assis sur les pavés, tirés par leur ombre, ravis", 1, 17, (c) => {
    const d = D(c);
    const kx = suivi((T) => acteur(d, T, "kt1")?.p ?? [-40, 0, -8.7], c.T, 0.3);
    return vue(c, [kx[0] + 6.5, 2.6, 0.2], [kx[0] + 0.6, 0.7, -8.6], 46, 0.5);
  }),
  // ================================================================ 3 — MA MÈRE
  P("s3p1", "« Mon ombre à moi n'a jamais tiré » : le narrateur marche sur le quai, son ombre sage à ses pieds", 2, 0, (c) => {
    return moyen(c, ["fils"], mel(0.75, 0.62, k(c)), 8.4, { h: 1.2 });
  }),
  P("s3p2", "« Pourtant, chaque soir, ma mère tenait ma laisse avec moi » : la mère et le fils en pied ; elle tient la laisse à deux mains", 2, 7, (c) => {
    return moyen(c, ["fils", "mere"], mel(0.32, 0.22, k(c)), 8.6, { h: 1.0 });
  }),
  P("s3p3", "« … à deux mains » (gros plan) : les mains de la mère sur la laisse rouge, à côté du poignet du fils", 2, 15, (c) => {
    const d = D(c);
    const f = acteur(d, c.T, "fils");
    const m = acteur(d, c.T, "mere");
    const a = f ? mainD(f) : ([-15, 1.2, -8] as V3);
    const b = m ? mainD(m) : a;
    const look: V3 = [(a[0] + b[0]) / 2, 1.7, (a[2] + b[2]) / 2];
    const q = k(c);
    // de face, à hauteur de poitrine : les deux visages en haut, les quatre mains sur la laisse en dessous
    const pos: V3 = [look[0] + mel(3.2, 2.9, q), look[1] + 0.2, look[2] + mel(1.0, 0.8, q)];
    return S(c, viser(pos, look, 36, 0.5, 0.5), { focus: dist(pos, look), ouverture: 0.0008, flou: 0.006 });
  }),
  P("s3p4", "« Et elle, elle n'avait pas d'ombre » : plan large en plongée ; tout le quai a une ombre allongée au bout d'une laisse, sauf elle", 2, 20, (c) => {
    const q = k(c);
    return vue(c, [mel(-15.2, -15.8, q), mel(11.2, 11.8, q), 3.4], [-15.0, 0.0, -8.0], 46, 0.48);
  }),
  P("s3p5", "« Je croyais que la sienne s'était enfuie » : contre-jour ; la mère se tourne vers le soleil couchant, au bout du canal", 2, 26, (c) => {
    const q = k(c);
    return vue(c, [mel(-5.0, -5.6, q), 2.9, -4.6], [-15.2, 1.6, -9.0], 44, 0.44);
  }),
  // ================================================================ 4 — LA LAISSE CASSE
  P("s4p1", "« Le soir de la fête, j'étais seul sur la place » : la place en fête (guirlandes, danseurs, accordéon) ; le narrateur seul au milieu", 3, 0, (c) => {
    const q = k(c);
    return vue(c, [mel(24.5, 23.5, q), mel(7.8, 7.2, q), -9.4], [SEUL[0], 1.0, SEUL[2]], 46, 0.5);
  }),
  P("s4p2", "« Au dernier rayon, ma laisse a cassé » : le soleil passe derrière les toits ; son ombre tire de plus en plus fort ; la laisse claque", 3, 10, (c) => {
    const q = k(c);
    return vue(c, [mel(5.6, 6.2, q), 4.0, 6.6], [SEUL[0] + 3.2, 0.7, SEUL[2] - 0.2], 46, 0.48);
  }),
  P("s4p3", "« Mon ombre s'est arrachée du trottoir » : l'ombre se cabre, se décolle des pavés et se dresse, noire, devant lui", 3, 17, (c) => {
    const q = k(c);
    return vue(c, [mel(21.6, 21.0, q), 1.6, 10.0], [SEUL[0] + 2.4, 1.5, SEUL[2]], 46, 0.46);
  }),
  P("s4p4", "« … et elle a filé à travers la ville » : l'ombre file, de profil, vers les quais ; il court derrière elle", 3, 23, (c) => {
    const d = D(c);
    const o = suivi((T) => pOmbre(d, T), c.T, 0.25);
    return vue(c, [5.0, 5.8, 9.6], [mel(o[0], 6.0, 0.35), 0.4, mel(o[2], -2.0, 0.35)], 48, 0.5);
  }),
  // ================================================================ 5 — LA POURSUITE
  P("s5p1", "« Je l'ai poursuivie sur les toits » : crépuscule bleu ; l'ombre court sur les pans d'ardoise, de toit en toit ; il court sur le quai", 4, 0, (c) => {
    const d = D(c);
    const o = suivi((T) => pOmbre(d, T), c.T, 0.25);
    return vue(c, [o[0] + 3.0, 9.6, -0.6], [o[0] - 1.0, 8.4, -12.5], 46, 0.46);
  }),
  P("s5p2", "« … le long du canal, sous le pont » : l'ombre glisse sur l'eau et passe sous l'arche du pont", 4, 6, (c) => {
    const q = k(c);
    return vue(c, [mel(-21.2, -21.8, q), 2.6, 9.0], [-25.5, -1.0, 0.0], 50, 0.5);
  }),
  P("s5p3", "« Dans une vitrine, j'ai enfin vu sa forme entière » : l'ombre atteint la vitrine éclairée de la mercerie et s'y dresse", 4, 13, (c) => {
    const q = k(c);
    return vue(c, [VITRINE.x + mel(6.4, 5.4, q), 2.6, mel(-2.6, -3.2, q)], [VITRINE.x + 0.6, 1.8, VITRINE.z + 0.6], 46, 0.46);
  }),
  P("s5p4", "« Des cheveux longs. Une robe. » (plan clé) : de face, sur la vitre éclairée, la silhouette noire d'une femme aux longs cheveux, en robe ; le narrateur devant", 4, 22, (c) => {
    const q = k(c);
    return vue(c, [VITRINE.x + mel(1.5, 1.3, q), 3.7, mel(-2.8, -3.2, q)], [VITRINE.x - 0.05, 2.85, VITRINE.z], 40, 0.42, { flou: 0.002 });
  }),
  P("s5p5", "« Ce n'était pas moi » (gros plan) : le visage du narrateur, éclairé par la vitrine, qui comprend", 4, 27, (c) => {
    return gros(c, "fils", Math.PI - 0.35, mel(3.6, 3.3, k(c)), { sy: 0.4, fov: 38, h: 0.15 });
  }),
  // ================================================================ 6 — À SA PLACE
  P("s6p1", "« Elle s'est arrêtée devant chez nous » : l'ombre quitte la vitrine et file sur le quai jusqu'à la porte turquoise", 5, 0, (c) => {
    const d = D(c);
    const o = suivi((T) => pOmbre(d, T), c.T, 0.3);
    return vue(c, [MERE_PORTE[0] + 9.0, 7.4, 2.6], [mel(o[0], MERE_PORTE[0] + 3, 0.4), 0.6, -9.6], 46, 0.5);
  }),
  P("s6p2", "« Aux pieds de ma mère. Exactement à sa place. » (plan clé) : la mère devant sa porte ; l'ombre vient se glisser à ses pieds et s'ajuste exactement à sa silhouette, dans un frisson doré", 5, 6, (c) => {
    return cadre(c, MERE_PORTE, mel(0.42, 0.32, k(c)), 8.2, { h: 2.4, haut: 1.0 });
  }),
  P("s6p3", "« Ma mère s'est agenouillée, et elle m'a tout avoué » : elle s'agenouille devant lui, la main sur sa joue", 5, 15, (c) => {
    return moyen(c, ["mere", "fils"], mel(-0.5, -0.6, k(c)), 7.2, { h: 0.6, haut: 1.0 });
  }),
  // ================================================================ 7 — NÉ SANS OMBRE (souvenir doré)
  P("s7p1", "Souvenir : « Je suis né sans ombre » : la chambre dorée ; sous la lampe, le bébé dans son berceau n'a aucune ombre", 6, 0, (c) => {
    const q = k(c);
    return vue(c, [CH[0] - mel(3.8, 3.5, q), 3.2, CH[2] + mel(6.6, 6.0, q)], [CH[0] + 0.1, 1.0, BERCEAU[2] + 0.3], 44, 0.5, {}, { fb: true, fx: DORE });
  }),
  P("s7p2", "Souvenir : « Ici, un enfant sans ombre, la ville l'efface » : la jeune mère, inquiète, penchée sur le berceau", 6, 5, (c) => {
    const q = k(c);
    return vue(c, [CH[0] - mel(3.1, 2.8, q), 2.9, CH[2] + mel(5.4, 4.9, q)], [CH[0] + 0.2, 1.2, BERCEAU[2] + 0.3], 44, 0.46, {}, { fb: true, fx: DORE });
  }),
  P("s7p3", "Souvenir : « … elle m'a donné la sienne » (plan clé) : agenouillée, elle décolle son ombre du plancher, la soulève dans un scintillement doré et la pose sous le berceau", 6, 13, (c) => {
    const q = k(c);
    return vue(c, [CH[0] - mel(3.4, 3.0, q), mel(4.6, 4.3, q), CH[2] + mel(6.4, 5.8, q)], [CH[0] + 0.2, 0.7, BERCEAU[2] + 0.5], 44, 0.5, {}, { fb: true, fx: DORE });
  }),
  P("s7p4", "« Depuis, c'est elle qui vit à moitié effacée » : retour à la nuit ; la mère, pâle et translucide, agenouillée devant son fils", 6, 24, (c) => {
    return moyen(c, ["mere", "fils"], mel(-0.5, -0.62, k(c)), 7.2, { h: 0.7, haut: 1.0 });
  }),
  // ================================================================ 8 — GARDE-LA
  P("s8p1", "« Elle a renoué la laisse à mon poignet » : plan rapproché ; agenouillée, elle noue la laisse rouge au poignet de son fils", 7, 0, (c) => {
    // légère plongée (différente du plan suivant, à hauteur d'yeux) : les deux en pied, le nœud au centre
    return moyen(c, ["mere", "fils"], mel(-0.56, -0.64, k(c)), mel(6.6, 6.2, k(c)), { h: 2.6, haut: 1.2, fov: 42 });
  }),
  P("s8p2", "« Elle a dit : garde-la. Moi, je t'ai. » : elle se relève, la main sur sa joue ; il lui sourit", 7, 8, (c) => {
    return moyen(c, ["mere", "fils"], mel(-0.5, -0.62, k(c)), 7.0, { h: 0.7 });
  }),
  P("s8p3", "« Depuis, je marche toujours tout près d'elle » : travelling ; ils marchent collés l'un à l'autre le long du quai", 7, 16, (c) => {
    const d = D(c);
    const m = suivi((T) => {
      const a = acteur(d, T, "mere")?.p ?? [0, 0, 0];
      const b = acteur(d, T, "fils")?.p ?? a;
      return [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2] as V3;
    }, c.T, 0.3);
    return vue(c, [m[0] + 3.2, 2.2, m[2] + 7.4], [m[0], 1.2, m[2]], 44, 0.46);
  }),
  P("s8p4", "« … pour que notre ombre nous couvre tous les deux » (plan clé) : vue d'en haut ; sous la lanterne, une seule ombre les couvre tous les deux", 7, 23, (c) => {
    const m = milieu(c);
    const q = k(c);
    return vue(c, [m[0] + mel(3.0, 2.4, q), mel(9.6, 10.2, q), m[2] + 6.4], [m[0] + 0.5, 0, m[2] + 0.9], 46, 0.5);
  }),
  // ================================================================ 9 — DEMAIN
  P("s9p1", "Plan calme (appel à s'abonner) : « Pas abonné ? La ville t'efface. » ; le quai de nuit ; sous un réverbère, un passant sans ombre s'efface doucement", 8, 0, (c) => {
    const q = k(c);
    // du sud-ouest : le réverbère juste à gauche du passant qui s'efface ; la vitrine reste hors champ
    return vue(c, [mel(-39.3, -38.7, q), 2.1, 1.6], [-35.8, 1.5, -6.7], 44, 0.42, { flou: 0, ouverture: 0 });
  }),
  P("s9p2", "Plan calme : « Règle n°13, demain » : le panneau « RÈGLE N°13 / DEMAIN » sur le quai, lisible ; les pavés vides en bas", 8, 6, (c) => {
    const q = k(c);
    const a = RY_PANNEAU13;
    const dd = mel(11.0, 10.6, q);
    return vue(c, [PANNEAU13[0] + Math.sin(a) * dd, 3.4, PANNEAU13[2] + Math.cos(a) * dd], [PANNEAU13[0], 3.0, PANNEAU13[2]], 44, 0.36, { flou: 0, ouverture: 0 });
  }),
  P("s9p3", "« Et toi… » : la mère et le fils marchent côte à côte sous les réverbères, une seule ombre pour deux", 8, 9, (c) => {
    return moyen(c, ["mere", "fils"], mel(1.4, 1.5, k(c)), 7.6, { h: 1.0 });
  }),
  P("s9p4", "« … tu lui aurais rendu son ombre ? » : la ville de canaux de nuit ; la caméra s'élève lentement au-dessus de l'eau", 8, 16, (c) => {
    const m = milieu(c);
    const q = k(c);
    return vue(c, [m[0] + mel(9.0, 11.0, q), mel(3.2, 11.0, q), mel(2.0, 3.0, q)], [m[0] - 4.0, mel(2.0, 3.6, q), -8.4], 48, 0.5);
  }),
];
void E;
void PANNEAU12;
