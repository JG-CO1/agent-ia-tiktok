/**
 * « Règle n°17 de la ville : personne n'a le droit de tenir son propre parapluie » (parapluie) — découpage.
 * Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts regle-parapluie`) : aucun temps fixe.
 * Étalonnage par période (gris, matin, souvenir, école, tempête bleu nuit, éclaircie dorée, final), mise au point sur le sujet,
 * `flou: 0` sur les plans où un texte doit se lire (accroche, panneau « RÈGLE N°17 », affiche « RÈGLE N°18 »).
 * Cadrage : surtout des plans LARGES et MOYENS (personnages EN PIED) ; trois gros plans seulement (le pansement vu d'en dessous,
 * le visage de Lila pendant le silence, la main de Noé sur le manche). Avant S7, Noé n'est jamais net de face : caché derrière Lila
 * (caméra dans l'axe, basse), de dos, ou flou à l'arrière-plan. Visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import type { EtatP } from "./Decor";
import { E, N, acteur, ambiance, eclair, para, periode, pointPansement, teteDe, type DonneesP } from "./histoire";
import { AFFICHE18, H_P17, L_A18, L_P17, PANNEAU17, STOP } from "./monde";
import { HUIT, FLEURISTE } from "./monde";

// ------------------------------------------------------------------ Étalonnages
const GRIS: ReglageCine = { chaud: -0.03, sat: 1.06, contraste: 1.07, bloom: 0.38, seuil: 1.12, vignette: 0.32, expo: 1.1, lumieres: [1.0, 1.0, 1.02], ombres: [0.9, 0.95, 1.1], grain: 0.03 };
const MATIN: ReglageCine = { chaud: 0.04, sat: 1.1, contraste: 1.06, bloom: 0.42, seuil: 1.1, vignette: 0.3, expo: 1.08, lumieres: [1.06, 1.0, 0.95], ombres: [0.92, 0.94, 1.06], grain: 0.025 };
const SOUV: ReglageCine = { chaud: 0.14, sat: 0.92, contraste: 1.03, bloom: 0.55, seuil: 1.0, vignette: 0.5, expo: 1.12, lumieres: [1.1, 1.02, 0.88], ombres: [1.0, 0.95, 0.88], grain: 0.045 };
const ECOLE: ReglageCine = { chaud: -0.04, sat: 1.02, contraste: 1.07, bloom: 0.32, seuil: 1.15, vignette: 0.34, expo: 1.1, lumieres: [1.0, 1.0, 1.02], ombres: [0.9, 0.95, 1.1], grain: 0.03 };
const TEMP: ReglageCine = { chaud: -0.06, sat: 1.12, contraste: 1.1, bloom: 0.65, seuil: 0.95, vignette: 0.45, expo: 1.3, lumieres: [1.08, 1.0, 0.92], ombres: [0.82, 0.9, 1.22], grain: 0.035 };
const ECL: ReglageCine = { chaud: 0.08, sat: 1.1, contraste: 1.07, bloom: 0.55, seuil: 1.0, vignette: 0.38, expo: 1.18, lumieres: [1.1, 1.0, 0.9], ombres: [0.9, 0.9, 1.1], grain: 0.03 };
const FINAL: ReglageCine = { chaud: 0.08, sat: 1.1, contraste: 1.05, bloom: 0.48, seuil: 1.08, vignette: 0.3, expo: 1.08, lumieres: [1.08, 1.0, 0.92], ombres: [0.94, 0.92, 1.02], grain: 0.025 };
const NET: ReglageCine = { flou: 0, ouverture: 0 };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesP;
const k = (c: CtxGen) => lisse(c.p);
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

function base(d: DonneesP, T: number): ReglageCine {
  const p = periode(d, T);
  return p === "gris" ? GRIS : p === "matin" ? MATIN : p === "souvenir" ? SOUV : p === "ecole" ? ECOLE : p === "tempete" ? TEMP : p === "eclaircie" ? ECL : FINAL;
}
type Opt = { texte?: number };
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatP {
  const d = D(c);
  const a = ambiance(d, c.T);
  const ec = periode(d, c.T) === "tempete" ? eclair(d, c.T) : 0;
  return { cam, texte: o.texte, ciel: a.hor, brouillard: a.brume, fx: ec > 0.02 ? { flash: ["#DCE6FF", Math.round(ec * 0.3 * 100) / 100] } : undefined, cine: { ...base(d, c.T), ...cine } };
}
/** Caméra fixe, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatP {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
/** Travelling de `a` vers `b` (caméra), visée fixe. */
function trv(c: CtxGen, a: V3, b: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatP {
  return vue(c, mv(a, b, k(c)), look, fov, sy, cine, o);
}
/** Travelling avec une visée qui glisse de `la` à `lb`. */
function trv2(c: CtxGen, a: V3, b: V3, la: V3, lb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatP {
  const q = k(c);
  return vue(c, mv(a, b, q), mv(la, lb, q), fov, sy, cine, o);
}
/** Lissage d'une cible rapide (moyenne sur une fenêtre passée), pour une caméra qui suit sans à-coups. */
function suivi(f: (T: number) => V3, T: number, lag = 0.3): V3 {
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
const tete = (d: DonneesP, T: number, id: string, repli: V3): V3 => {
  const a = acteur(d, T, id);
  return a ? teteDe(a) : repli;
};
const pieds = (d: DonneesP, T: number, id: string, repli: V3): V3 => acteur(d, T, id)?.p ?? repli;
/** Milieu d'un duo de figurants (i). */
const duo = (d: DonneesP, T: number, i: number, repli: V3): V3 => {
  const a = acteur(d, T, `du${i}a`);
  const b = acteur(d, T, `du${i}b`);
  return a && b ? [(a.p[0] + b.p[0]) / 2, 0, (a.p[2] + b.p[2]) / 2] : repli;
};
const sommet = (d: DonneesP, T: number, id: string, repli: V3): V3 => para(d, T, id)?.sommet ?? repli;

const H17 = H_P17 + L_P17 / (1024 / 720) / 2;
const H18 = 1.3 + L_A18 / (720 / 960) / 2;

export const PLANS_PARAPLUIE = [
  // ================================================================ 1 — LA RÈGLE (gris, bruine)
  P("s1p1", "« Règle n°17 de la ville » (accroche) : la rue étroite sous la bruine, vue d'en haut ; des couples marchent sous des parapluies croisés", 0, 0, (c) =>
    trv(c, [-4.5, 3.3, 0.4], [-5.7, 3.1, 0.3], [-30, 1.0, 0.2], 46, 0.6, { ...NET, seuil: 1.25 }, { texte: 1 })),
  P("s1p2", "« Personne n'a le droit de tenir son propre parapluie » : un couple marche ; chacun tient le parapluie de l'autre (les deux bras se croisent)", 0, 6, (c) => {
    const d = D(c);
    const m = suivi((T) => duo(d, T, 1, [-25, 0, 2.8]), c.T, 0.4);
    return vue(c, [m[0] - 7.4, 1.8, m[2] - 3.4], [m[0], 1.7, m[2]], 46, 0.5);
  }),
  P("s1p3", "« Quelqu'un doit le tenir pour toi » : le panneau « RÈGLE N°17 : NE TIENS JAMAIS TON PARAPLUIE » sur le trottoir", 0, 15, (c) =>
    trv(c, [-27.4, 2.3, 1.7], [-27.2, 2.4, 1.3], [-27.0, H17, -5.6], 40, 0.38, NET)),
  P("s1p4", "« Et si tu te retournes pour voir qui » : un passant se retourne vers la dame qui tient son parapluie, derrière lui", 0, 21, (c) =>
    trv(c, [-25.0, 2.0, 5.6], [-25.4, 2.0, 5.2], [-31.2, 1.9, -1.6], 46, 0.47)),
  P("s1p5", "« Ton parapluie s'envole pour toujours » : le parapluie arraché tournoie et monte dans le ciel gris ; le passant, bouche bée", 0, 29, (c) => {
    const d = D(c);
    const s = suivi((T) => sommet(d, T, "v1", [-30.6, 3.3, -1.6]), c.T, 0.35);
    const look = mv([-30.8, 2.2, -1.6], s, Math.min(1, k(c) * 1.2));
    return vue(c, [-27.0, 1.4, 4.2], look, 52, 0.42);
  }),
  // ================================================================ 2 — PAR DEUX
  P("s2p1", "« Alors, quand il pleut, on marche par deux » : la rue, en hauteur ; tous les passants vont par deux, parapluies croisés", 1, 0, (c) =>
    trv(c, [-4.0, 5.6, 3.3], [-5.2, 5.0, 3.0], [-26, 1.0, -0.6], 48, 0.52)),
  P("s2p2", "« Le boulanger abrite la fleuriste » : devant leurs boutiques, ils marchent côte à côte ; il tient le parapluie de la fleuriste, elle tient le sien", 1, 8, (c) => {
    const d = D(c);
    const m = suivi((T) => {
      const a = pieds(d, T, "boul", [FLEURISTE.cx - 3, 0, -3]);
      const b = pieds(d, T, "fleur", [FLEURISTE.cx - 3, 0, -3]);
      return [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2];
    }, c.T, 0.4);
    return vue(c, [m[0] + 5.6, 1.8, m[2] + 5.4], [m[0], 1.9, m[2]], 46, 0.47);
  }),
  P("s2p3", "« Les jumeaux du numéro huit s'abritent l'un l'autre » : devant leur porte (la plaque 8), deux enfants tournent en rond sous leurs deux parapluies", 1, 13, (c) =>
    trv(c, [HUIT.cx + 1.6, 1.5, -3.4], [HUIT.cx + 1.2, 1.5, -3.1], [HUIT.cx, 1.35, 3.4], 44, 0.48)),
  P("s2p4", "« En tournant en rond » (plongée) : vus d'en haut, les deux parapluies tournent comme une toupie", 1, 21, (c) =>
    trv(c, [HUIT.cx + 0.7, 7.0, 0.1], [HUIT.cx + 0.5, 7.6, 0.4], [HUIT.cx, 0.4, 3.2], 44, 0.5)),
  // ================================================================ 3 — LE PARAPLUIE JAUNE (matin)
  P("s3p1", "« Moi, depuis mes cinq ans, dès qu'il pleut » : Lila, ciré rouge et cartable, marche vers nous ; quelqu'un la suit, caché derrière elle", 2, 0, (c) => {
    const d = D(c);
    const h = suivi((T) => pieds(d, T, "lila", [0, 0, 1.6]), c.T, 0.3);
    return vue(c, [h[0] - 6.4, 1.15, h[2] + 0.25], [h[0], 1.45, h[2]], 42, 0.5, { ouverture: 0.0007, flou: 0.006 });
  }),
  P("s3p2", "« Un parapluie jaune s'ouvre au-dessus de ma tête » : une main derrière elle lève le parapluie jaune, qui s'ouvre d'un coup", 2, 8, (c) => {
    const d = D(c);
    const h = suivi((T) => pieds(d, T, "lila", [0, 0, 1.6]), c.T, 0.3);
    return vue(c, [h[0] - 6.0, 0.95, h[2] + 0.35], [h[0], 2.0, h[2]], 48, 0.45, { ouverture: 0.0007, flou: 0.006 });
  }),
  P("s3p3", "« Avec le pansement que j'ai collé dessus » (gros plan, vu d'en dessous) : sous la toile jaune, un pansement avec un petit cœur dessiné", 2, 16, (c) => {
    const d = D(c);
    const q = para(d, c.T, "jaune");
    const h = tete(d, c.T, "lila", [-5, 1.9, 1.6]);
    const pp = q ? pointPansement(q) : add(h, [0, 1.2, 0.3]);
    const cam: V3 = [h[0] - 0.12, h[1] + 0.32, h[2] - 0.34];
    return vue(c, mv(cam, add(cam, [0.05, 0.08, 0.06]), k(c)), pp, 48, 0.42, NET);
  }),
  P("s3p4", "« Cette année-là » (souvenir bref) : Lila à cinq ans, sur la pointe des pieds, colle le pansement sous le parapluie jaune", 2, 22, (c) =>
    trv(c, [-9.8, 0.55, 3.0], [-9.5, 0.58, 2.9], [-6.2, 1.2, 2.2], 46, 0.5, { ouverture: 0.0009, flou: 0.007 })),
  // ================================================================ 4 — L'ÉCOLE (Noé de dos, ou flou)
  P("s4p1", "« Mon grand frère, Noé, lui » : la cour de l'école sous la pluie ; un grand garçon trempé entre, de dos", 3, 0, (c) => {
    const d = D(c);
    const n = suivi((T) => pieds(d, T, "noe", [32, 0, 1.2]), c.T, 0.4);
    return vue(c, [n[0] - 5.6, 2.3, n[2] + 2.4], [n[0] + 3.5, 1.3, n[2] - 0.6], 48, 0.5);
  }),
  P("s4p2", "« Est toujours trempé » : de dos, la capuche dégouline, les cheveux collés ; un vieux parapluie noir FERMÉ pend à son poignet", 3, 5, (c) => {
    const d = D(c);
    const n = suivi((T) => pieds(d, T, "noe", [36, 0, 0.6]), c.T, 0.4);
    return vue(c, [n[0] - 5.4, 2.2, n[2] + 1.9], [n[0], 1.8, n[2]], 46, 0.47);
  }),
  P("s4p3", "« À l'école, on l'appelle l'éponge » : sous le préau, les élèves le montrent du doigt et rient", 3, 8, (c) =>
    trv(c, [35.3, 1.6, -2.6], [35.6, 1.6, -2.9], [37.6, 1.3, -8.6], 48, 0.48)),
  P("s4p4", "« Moi, j'avais honte » : Lila, avec deux copines sous le préau ; elle baisse les yeux", 3, 13, (c) => {
    const d = D(c);
    const h = tete(d, c.T, "lila", [41.5, 1.9, -8.6]);
    return trv(c, [h[0] - 2.8, 1.5, h[2] + 5.4], [h[0] - 2.6, 1.5, h[2] + 5.0], [h[0], h[1] - 0.7, h[2]], 44, 0.45);
  }),
  P("s4p5", "« Je faisais semblant de ne pas le connaître » : elle tourne la tête ; au fond, flou, son frère trempé passe seul vers la porte", 3, 16, (c) =>
    trv(c, [36.6, 1.7, -11.2], [36.9, 1.7, -11.0], [43.0, 1.3, -6.6], 46, 0.47, { ouverture: 0.0008, flou: 0.006 })),
  // ================================================================ 5 — LA TEMPÊTE (nuit bleue)
  P("s5p1", "« Mardi soir, une tempête est tombée » : la rue la nuit, la pluie en biais, un éclair ; au loin, un petit parapluie jaune avance", 4, 0, (c) =>
    trv(c, [-7.5, 4.2, -2.2], [-8.5, 4.0, -2.0], [-30, 1.6, 1.0], 50, 0.5)),
  P("s5p2", "« Sur la ville » (très haut) : les toits sous l'orage, les lampadaires orange, un éclair", 4, 6, (c) =>
    trv(c, [-21, 21, 8.5], [-22.5, 22, 8.0], [-29, 0, 0], 50, 0.5)),
  P("s5p3", "« Les parapluies s'envolaient de partout » : les parapluies des couples s'arrachent et tournoient au-dessus de la rue", 4, 9, (c) =>
    trv2(c, [-8.0, 1.6, 2.6], [-8.6, 1.7, 2.4], [-24, 4.0, 0], [-26, 5.5, -0.5], 52, 0.5)),
  P("s5p4", "« Le mien tremblait, mais il tenait » : Lila avance contre le vent ; le parapluie jaune tremble au-dessus d'elle, tenu par une main qu'on ne voit pas", 4, 14, (c) => {
    const d = D(c);
    const h = suivi((T) => pieds(d, T, "lila", [-20, 0, 0.9]), c.T, 0.3);
    return vue(c, [h[0] + 6.2, 1.15, h[2] + 0.3], [h[0], 1.75, h[2]], 46, 0.47, { ouverture: 0.0007, flou: 0.006 });
  }),
  // ================================================================ 6 — LA TOUX (le silence)
  P("s6p1", "« Derrière moi, quelqu'un toussait » : Lila s'arrête net sous le parapluie jaune ; elle tourne un peu la tête", 5, 0, (c) =>
    trv(c, [STOP[0] + 6.2, 1.2, STOP[2] + 0.35], [STOP[0] + 5.7, 1.2, STOP[2] + 0.3], [STOP[0], 1.75, STOP[2]], 44, 0.47, { ouverture: 0.0007, flou: 0.006 })),
  P("s6p2", "« Une toux que je connaissais par cœur » (gros plan) : le visage de Lila, les yeux grands ouverts ; elle a compris", 5, 4, (c) => {
    const d = D(c);
    const h = tete(d, c.T, "lila", [STOP[0], 1.9, STOP[2]]);
    return trv(c, add(h, [2.75, -0.05, 1.95]), add(h, [2.5, -0.03, 1.78]), add(h, [0, -0.1, 0]), 32, 0.42, { ouverture: 0.0006, flou: 0.006 });
  }),
  // ================================================================ 7 — ELLE SE RETOURNE
  P("s7p1", "« Alors je me suis retournée » : lentement, Lila pivote, dos à nous", 6, 0, (c) =>
    trv(c, [STOP[0] + 5.2, 1.25, STOP[2] + 0.25], [STOP[0] + 4.7, 1.25, STOP[2] + 0.22], [STOP[0], 1.7, STOP[2]], 44, 0.47, { ouverture: 0.0008, flou: 0.007 })),
  P("s7p2", "« Noé » (de trois-quarts face, Lila de dos au bord du cadre) : c'est son grand frère, trempé, qui tient le parapluie jaune au-dessus d'elle", 6, 5, (c) => {
    const d = D(c);
    const n = tete(d, c.T, "noe", [STOP[0] - 1.25, 2.3, STOP[2]]);
    return trv(c, [STOP[0] + 2.3, 2.3, STOP[2] - 4.3], [STOP[0] + 2.05, 2.3, STOP[2] - 3.95], [n[0], n[1] - 0.25, n[2]], 36, 0.42, { expo: 1.5 });
  }),
  P("s7p3", "« Les mains bleues de froid » : de profil, Noé, le bras levé qui tient le parapluie au-dessus de sa sœur ; son vieux parapluie noir fermé au poignet", 6, 9, (c) =>
    trv(c, [STOP[0] + 2.6, 1.7, STOP[2] + 5.9], [STOP[0] + 2.4, 1.7, STOP[2] + 5.6], [STOP[0] - 0.7, 1.9, STOP[2]], 48, 0.47)),
  P("s7p4", "« Et dans son poing, le manche de mon parapluie jaune » (gros plan) : la main bleue serrée sur le manche, puis, en remontant, le pansement au cœur", 6, 14, (c) => {
    const d = D(c);
    const q = para(d, c.T, "jaune");
    const m: V3 = q?.manche ?? [STOP[0] - 0.9, 1.9, STOP[2]];
    const pp = q ? pointPansement(q) : add(m, [0, 1.2, 0.3]);
    const u = lisse(Math.min(1, Math.max(0, (c.p - 0.35) / 0.55)));
    const cam = mv(add(m, [1.3, -0.5, 2.3]), add(pp, [0.5, -1.15, 0.95]), u);
    return vue(c, cam, mv(m, pp, u), 40, 0.45, { ouverture: 0.0006, flou: 0.005 });
  }),
  P("s7p5", "« Fallait pas te retourner, Lila » : face à face, sous le parapluie jaune ; Noé lui parle doucement", 6, 24, (c) =>
    trv(c, [STOP[0] + 1.9, 1.8, STOP[2] - 4.6], [STOP[0] + 1.7, 1.8, STOP[2] - 4.2], [STOP[0] - 0.7, 1.95, STOP[2]], 44, 0.45)),
  P("s7p6", "« Le parapluie s'est envolé » : le vent l'arrache ; le parapluie jaune tournoie et disparaît dans l'orage, sous un éclair", 6, 29, (c) => {
    const d = D(c);
    const e = E(d);
    const s = suivi((T) => (T < e.envol7 ? [STOP[0] - 0.5, 3.0, STOP[2]] : sommet(d, T, "jaune", [STOP[0] - 3, 8, STOP[2] - 1.5])), c.T, 0.4);
    const look = mv([STOP[0] - 0.6, 2.0, STOP[2]], s, Math.min(1, k(c) * 1.1));
    return vue(c, [STOP[0] + 6.0, 1.2, STOP[2] + 4.4], look, 52, 0.45);
  }),
  // ================================================================ 8 — DEPUIS SEPT ANS (souvenirs, même cadre)
  P("s8p1", "« Depuis sept ans, il marchait » (souvenir) : Lila à cinq ans sous le parapluie jaune ; Noé, dix ans, la suit, trempé", 7, 0, (c) => cote8(c, 0.62)),
  P("s8p2", "« Derrière moi sous la pluie » (souvenir) : même rue, même parapluie ; Lila a neuf ans, Noé quatorze", 7, 5, (c) => cote8(c, 0.82)),
  P("s8p3", "« Il se laissait tremper » (souvenir) : même rue ; Lila a douze ans, Noé dix-sept, la tête basse sous la pluie", 7, 10, (c) => cote8(c, 1.0)),
  P("s8p4", "« Pour que moi, je reste au sec » : de face, Lila au sec sous le jaune ; derrière elle, Noé trempé", 7, 14, (c) => {
    const d = D(c);
    const h = suivi((T) => pieds(d, T, "lila", [-4, 0, 2.4]), c.T, 0.3);
    return vue(c, [h[0] - 6.6, 1.6, h[2] + 2.7], [h[0] + 0.7, 1.85, h[2]], 46, 0.47);
  }),
  // ================================================================ 9 — LE PARAPLUIE NOIR (éclaircie)
  P("s9p1", "« Ce soir-là, j'ai ouvert son vieux parapluie noir » : Lila prend le parapluie noir au poignet de Noé et l'ouvre", 8, 0, (c) =>
    trv(c, [STOP[0] + 1.2, 1.7, STOP[2] - 5.4], [STOP[0] + 1.0, 1.7, STOP[2] - 5.1], [STOP[0] - 0.5, 1.7, STOP[2]], 48, 0.47)),
  P("s9p2", "« Et pour la première fois » (contre-plongée) : sur la pointe des pieds, elle tient le parapluie noir au-dessus de son grand frère", 8, 8, (c) =>
    trv(c, [STOP[0] + 2.8, 0.9, STOP[2] - 4.9], [STOP[0] + 2.5, 0.95, STOP[2] - 4.6], [STOP[0] - 0.6, 2.2, STOP[2]], 48, 0.45)),
  P("s9p3", "« C'est moi qui l'ai tenu au-dessus de mon frère » : ils rentrent ensemble sous la pluie dorée ; tout là-haut, un minuscule parapluie jaune", 8, 13, (c) => {
    const d = D(c);
    const m = suivi((T) => pieds(d, T, "lila", [-15, 0, 0.9]), c.T, 0.4);
    return vue(c, [m[0] - 8.5, 2.2, m[2] + 1.8], [m[0] + 6, 4.2, m[2] - 1.4], 50, 0.5);
  }),
  // ================================================================ 10 — L'APPEL (plans calmes)
  P("s10p1", "« Deviens habitant de la ville : abonne-toi » : la rue dorée ; les couples sous leurs parapluies croisés ; Lila et Noé au milieu", 9, 0, (c) =>
    trv(c, [-2.0, 2.6, 2.8], [-2.8, 2.5, 2.6], [-16, 1.6, 0.2], 46, 0.5)),
  P("s10p2", "« Règle n°18, demain » : l'affiche « RÈGLE N°18 » sur son panneau, au bord du trottoir", 9, 7, (c) =>
    trv(c, [AFFICHE18[0] - 0.3, 2.0, 1.4], [AFFICHE18[0] - 0.2, 2.1, 1.0], [AFFICHE18[0], H18, AFFICHE18[2]], 42, 0.36, NET)),
  P("s10p3", "« Et toi, qui tient ton parapluie » : la rue, de loin ; des dizaines de parapluies croisés", 9, 10, (c) =>
    trv(c, [6.0, 3.4, -1.4], [5.0, 3.3, -1.2], [-14, 1.2, 0.6], 48, 0.52)),
  P("s10p4", "« Depuis toujours ? » : la caméra s'élève au-dessus des toits ; la pluie dorée ; les parapluies deviennent des points de couleur", 9, 16, (c) =>
    trv2(c, [4.0, 3.0, 3.2], [5.0, 12.5, 5.8], [-5, 1.3, 1.0], [-18, 0.5, 0], 50, 0.5)),
];

/** S8 : même cadre de côté pour les trois âges (la caméra accompagne le duo ; `ech` = taille de Noé). */
function cote8(c: CtxGen, ech: number): EtatP {
  const d = D(c);
  const m = suivi((T) => {
    const a = pieds(d, T, "lila", [-6, 0, 2.4]);
    const b = pieds(d, T, "noe", [-5, 0, 2.4]);
    return [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2];
  }, c.T, 0.35);
  return vue(c, [m[0] - 0.55, 1.2 * ech + 0.4, 6.9], [m[0] - 0.35, 1.5 * ech + 0.3, m[2]], 54, 0.5);
}
void PANNEAU17;
