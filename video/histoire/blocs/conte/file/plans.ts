/**
 * « Le dernier de la file » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-dernier-file`) : aucun temps fixe. Règles : on DÉZOOME ; un plan toutes les 1,5 à 3 s (comédie à gags) ;
 * surtout des plans LARGES (personnages en pied) et MOYENS ; gros plans réservés aux gags (le bébé qui rit, Monsieur Pigeon et son ticket).
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y ≈ 1344 ; pieds au plus à 65 % de la hauteur.
 * Caméras toujours DANS le lieu (rue : entre les façades ; intérieurs : entre les murs, sous le plafond).
 * À chaque ticket doré qui fait DING : une petite lueur dorée sur l'image (même instant que le son). Mise au point : distance caméra → point
 * visé ; `flou: 0` sur les plans où un texte doit se lire (panneau du GUICHET HUMAIN, écran PIGEON).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { R, acteur, bernard, chien, dings, poussette, pigeons, teteDe, type DonneesE } from "./histoire";
import { L, NORD, SALLE_C, SALLE_H, SALLE_M, SUD } from "./monde";
import { lisse } from "./poses";

export type EtatE = EtatConte;

const BASE: ReglageCine = { chaud: 0.06, sat: 1.2, contraste: 1.06, bloom: 0.22, seuil: 1.6, vignette: 0.14, ao: 1.0 };
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesE => R(c);

/** Caméra toujours dans le lieu (selon l'origine la plus proche). */
function borne(p: V3): V3 {
  const salles = [
    { o: L(1, 0, 0, 0), s: SALLE_M },
    { o: L(2, 0, 0, 0), s: SALLE_H },
    { o: L(3, 0, 0, 0), s: SALLE_C },
  ];
  for (const { o, s } of salles) {
    const x = p[0] - o[0];
    const z = p[2] - o[2];
    if (Math.abs(x) < 60 && Math.abs(z) < 60) return [o[0] + Math.max(s.x0 + 0.8, Math.min(s.x1 - 0.8, x)), Math.max(0.6, Math.min(s.h - 0.8, p[1])), o[2] + Math.max(s.z0 + 1, Math.min(15.5, z))];
  }
  return [p[0], Math.max(0.6, p[1]), Math.max(NORD + 1, Math.min(SUD - 1, p[2]))];
}
/** Lueur dorée brève à chaque DING (0,1 → 0 en 0,3 s ; plus forte pour l'« édition limitée »). */
function lueur(c: CtxGen): FxConte | undefined {
  let k = 0;
  for (const g of dings(E(c))) {
    const u = c.T - g.t;
    if (u >= 0 && u < 0.6) k = Math.max(k, (g.gros ? 0.16 : 0.09) * Math.exp(-u / 0.14));
  }
  return k > 0.01 ? { flash: ["#FFD24A", k] } : undefined;
}
/** Coup de zoom comique : resserre le champ (fraction `a`) à l'instant t0, puis relâche doucement. */
function zp(T: number, t0: number, a = 0.12): number {
  const u = T - t0;
  if (u < 0) return 1;
  return 1 - a * Math.min(1, u / 0.06) * (u < 0.5 ? 1 : Math.exp(-(u - 0.5) / 0.6));
}
let ctxCourant: CtxGen | null = null;
function S(cam: Cam, cine: ReglageCine): EtatE {
  const fx = ctxCourant ? lueur(ctxCourant) : undefined;
  return { cam, ciel: "#8FCBF2", cine: { ...BASE, ...cine }, ...(fx ? { fx } : {}) };
}
/** Plan large ou moyen : caméra en `pos` (bornée), visée `cible` (placée à `sy` de la hauteur de l'image). */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; flou?: number } = {}): EtatE {
  const p = borne(pos);
  return S(viser(p, cible, fov, o.sx ?? 0.5, (o.sy ?? 0.46) - 0.03), { ouverture: 0.00025, flou: o.flou ?? 0.003 });
}
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, o: { sy?: number; zoom?: number; flou?: number } = {}): EtatE {
  const k = lisse(c.p);
  return large(mel3(a, b, k), mel3(ca, cb, k), fov * (o.zoom ?? 1), { sy: o.sy, flou: o.flou });
}
/** Pieds d'un acteur ou d'une bête (chien, poussette, pigeon). */
function pieds(c: CtxGen, id: string, T = c.T): V3 {
  const d = D(c);
  if (id === "chien") {
    const q = chien(d, T);
    if (q) return [q.p[0], 0, q.p[2]];
  }
  if (id === "poussette") {
    const q = poussette(d, T);
    if (q) return [q.p[0], 0, q.p[2]];
  }
  if (id === "pigeon") {
    const q = pigeons(d, T)[0];
    if (q) return [q.p[0], q.p[1], q.p[2]];
  }
  const a = acteur(d, T, id);
  return a ? [a.p[0], 0, a.p[2]] : [bernard(d, T).p[0], 0, bernard(d, T).p[2]];
}
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : [0, 2.3, -4];
}
/** Plan à deux (ou plus), en pied : caméra au sud du milieu des personnages (décalage `dx`, recul, hauteur `h`). */
function groupe(c: CtxGen, ids: string[], o: { dx?: number; recul?: number; h?: number; fov?: number; sy?: number; cy?: number; T?: number; zoom?: number; glisse?: number; dz?: number } = {}): EtatE {
  const ps = ids.map((id) => pieds(c, id, o.T ?? c.T));
  const m: V3 = [ps.reduce((s, p) => s + p[0], 0) / ps.length, 0, ps.reduce((s, p) => s + p[2], 0) / ps.length + (o.dz ?? 0)];
  const k = lisse(c.p);
  const g = (o.glisse ?? 0.4) * (k - 0.5);
  const pos: V3 = [m[0] + (o.dx ?? 0) + g, o.h ?? 2.6, m[2] + (o.recul ?? 10.5) - Math.abs(g) * 0.5];
  return large(pos, [m[0] + g * 0.3, o.cy ?? 1.4, m[2]], (o.fov ?? 46) * (o.zoom ?? 1), { sy: o.sy ?? 0.5 });
}
/** Plan moyen sur UN personnage (ou une bête) : caméra à `cam` de ses pieds, visée à `vise` de ses pieds (pieds pris à l'instant `T`). */
function seul(c: CtxGen, id: string, cam: V3, vise: V3, fov = 44, o: { sy?: number; T?: number; zoom?: number; flou?: number } = {}): EtatE {
  const p = pieds(c, id, o.T ?? c.T);
  return large([p[0] + cam[0], cam[1], p[2] + cam[2]], [p[0] + vise[0], vise[1], p[2] + vise[2]], fov * (o.zoom ?? 1), { sy: o.sy ?? 0.5, flou: o.flou });
}
/** Gros plan (gag) : net, flou léger. */
function insert(pos: V3, cible: V3, fov: number, sy = 0.44, flou = 0.002): EtatE {
  return S(viser(borne(pos), cible, fov, 0.5, sy), { ouverture: 0.0004, flou });
}
/** Enveloppe : mémorise le contexte (pour la lueur des DING). */
const F = (f: (c: CtxGen) => EtatE) => (c: CtxGen) => {
  ctxCourant = c;
  const r = f(c);
  ctxCourant = null;
  return r;
};
const r0 = (x: number, y: number, z: number): V3 => L(0, x, y, z);
const r1 = (x: number, y: number, z: number): V3 => L(1, x, y, z);
const r2 = (x: number, y: number, z: number): V3 => L(2, x, y, z);
const r3 = (x: number, y: number, z: number): V3 => L(3, x, y, z);
void tete;

export const PLANS_FILE = [
  // ================================================================ S1 — LA BOULANGERIE
  P("s0p1", "« Bonjour ! Une baguette… » La grand-rue de Ticketville, la boulangerie jaune : Bernard, premier au comptoir, tout content", 0, 0, F((c) =>
    trav(c, r0(-3.0, 2.8, 4.6), r0(-2.2, 2.7, 4.0), r0(1.2, 1.7, -7.6), r0(1.6, 1.6, -7.6), 46, { sy: 0.48 }),
  )),
  P("s0p2", "« Pardon ! Ticket doré ! » L'homme doré déboule (whoosh), se glisse devant Bernard et brandit son ticket : DING", 0, 7, F((c) =>
    groupe(c, ["bernard", "dore"], { recul: 10.5, dx: -1.2, h: 2.6, fov: 46, cy: 1.5, glisse: 0.6 }),
  )),
  P("s0p3", "« Ticket doré, priorité absolue ! » La boulangère tend la baguette à l'homme doré, devant Bernard", 0, 12, F((c) => large(r0(-2.4, 2.7, 3.6), r0(2.8, 1.5, -7.5), 46, { sy: 0.5 }))),
  P("s0p4", "« Monsieur Bernard, vous attendez. » Bernard, dépité ; la boulangère le montre du doigt", 0, 17, F((c) => seul(c, "bernard", [3.6, 2.5, 9.2], [0.9, 1.35, -0.2], 44, { T: E(c).monsieur1 + 0.5 }))),

  // ================================================================ S2 — LE CHIEN ET LA MOUETTE
  P("s1p1", "« Bon. À moi ? » Bernard s'avance, plein d'espoir ; contrechamp depuis le comptoir, la rue derrière lui", 1, 0, F((c) => large(r0(7.0, 2.6, 3.2), r0(-0.2, 1.4, -7.2), 46, { sy: 0.5 }))),
  P("s1p2", "« Non. Le chien a un ticket doré. » Le gros chien roux se glisse devant lui, le ticket dans la gueule (DING)… la mouette se pose sur sa tête (DING)", 1, 6, F((c) =>
    trav(c, r0(0.0, 2.3, 3.6), r0(0.6, 2.4, 3.2), r0(0.9, 1.6, -7.0), r0(1.2, 1.8, -7.0), 48, { sy: 0.52 }),
  )),
  P("s1p3", "« Le chien aussi ?! Il ne sait même pas lire ! » Bernard explose, montre le chien du doigt", 1, 15, F((c) => seul(c, "bernard", [1.8, 2.5, 9.6], [0.9, 1.35, -0.2], 44, { T: E(c).aussi2 + 0.3 }))),

  // ================================================================ S3 — LA MAIRIE
  P("s2p1", "« Bonjour, je viens pour ma carte d'identité. » La mairie : damier, colonnes, horloge, le guichet ÉTAT CIVIL", 2, 0, F((c) =>
    trav(c, r1(1.4, 3.0, 8.6), r1(2.2, 2.9, 7.8), r1(5.8, 2.4, -5.0), r1(6.0, 2.3, -5.0), 48, { sy: 0.47 }),
  )),
  P("s2p2", "« Ticket ? Non ? » L'agente aux grosses lunettes, tampon à la main", 2, 7, F((c) => large(r1(1.6, 2.6, 5.2), r1(6.4, 1.4, -4.6), 44, { sy: 0.5 }))),
  P("s2p3", "« Alors le bébé passe avant vous. Et sa tétine aussi. » La poussette roule toute seule et passe devant ; la tétine saute sur le comptoir (DING)", 2, 13, F((c) =>
    large(r1(1.6, 2.4, 6.8), r1(4.6, 1.3, -4.0), 46, { sy: 0.5 }),
  )),
  P("s2p4", "« Il n'a même pas de prénom ! » Bernard furieux, le doigt sur le bébé", 2, 21, F((c) => seul(c, "bernard", [0.8, 2.5, 9.6], [0.8, 1.35, -0.2], 44, { T: E(c).prenom + 0.3 }))),
  P("s2p5", "GROS PLAN (gag) « Ni de dents ! » Le bébé éclate de rire : gencives", 2, 30, F((c) => {
    const p = pieds(c, "poussette");
    return insert([p[0] - 0.8, 1.8, p[2] + 3.8], [p[0] + 0.1, 1.3, p[2] + 0.1], 40, 0.45);
  })),

  // ================================================================ S4 — L'HÔPITAL
  P("s3p1", "« Au secours ! » Bernard déboule dans la salle d'attente, casserole coincée sur la tête", 3, 0, F((c) => {
    const b = bernard(D(c), c.T).p;
    return large([b[0] + 2.2, 2.6, b[2] + 10.0], [b[0] + 1.0, 1.4, b[2]], 46, { sy: 0.5 });
  })),
  P("s3p2", "« J'ai une casserole coincée sur la tête ! » Il tape dessus : BONG ; « C'est urgent ! »", 3, 5, F((c) => {
    const st = seul(c, "bernard", [-0.8, 2.5, 9.4], [0.7, 1.4, -0.4], 44, { T: E(c).tete4 });
    return { ...st, cam: { ...st.cam, fov: st.cam.fov * zp(c.T, E(c).bong4, 0.1) } };
  })),
  P("s3p3", "« Monsieur Pigeon ? » L'infirmière appelle ; l'écran affiche PIGEON", 3, 14, F((c) => large(r2(10.5, 2.8, 5.5), r2(7.9, 2.4, -6.2), 46, { sy: 0.5, flou: 0 }))),
  P("s3p4", "GROS PLAN (gag) « Ticket doré ? » Monsieur Pigeon, sur sa chaise, montre son ticket (DING)", 3, 17, F((c) => {
    const st = S(viser(borne(r2(-1.6, 1.5, -4.0)), r2(-0.6, 1.0, -7.5), 40, 0.5, 0.47), { ouverture: 0.0004, flou: 0.002, bloom: 0.1, seuil: 2.4 });
    return st;
  })),
  P("s3p5", "« Cabinet numéro un ! » Monsieur Pigeon saute de sa chaise et file au cabinet, en passant devant Bernard", 3, 20, F((c) =>
    trav(c, r2(0.4, 2.3, 6.0), r2(6.0, 2.3, 6.0), r2(1.0, 1.0, -4.0), r2(8.0, 1.0, -4.0), 46, { sy: 0.5 }),
  )),
  P("s3p6", "« Et ses quarante cousins ! » La nuée entre par la fenêtre et passe au-dessus de Bernard, plié en deux", 3, 24, F((c) => large(r2(4.0, 2.2, 6.5), r2(6.2, 2.6, -4.5), 50, { sy: 0.5 }))),
  P("s3p7", "« UN PIGEON ?! » Bernard, plumes sur la casserole, bras au ciel (coup de zoom)", 3, 29, F((c) => {
    const st = seul(c, "bernard", [-0.4, 2.5, 9.2], [0.4, 1.4, -0.2], 44);
    return { ...st, cam: { ...st.cam, fov: st.cam.fov * zp(c.T, E(c).unpigeon + 0.05, 0.14) } };
  })),

  // ================================================================ S5 — L'ESCARGOT, LA MARIÉE, LA NOCE
  P("s4p1", "« Allez, allez, allez… » Bernard trépigne ; devant lui, un gros escargot avance (ticket doré planté sur la coquille)", 4, 0, F((c) => large(r2(5.6, 2.7, 6.2), r2(8.2, 1.35, -4.3), 46, { sy: 0.5 }))),
  P("s4p2", "« Patience. Monsieur Escargot est prioritaire. » L'infirmière ; l'escargot s'endort en plein milieu (Zzz, DING)", 4, 3, F((c) => large(r2(11.0, 2.6, 6.0), r2(8.4, 1.3, -4.8), 46, { sy: 0.5 }))),
  P("s4p3", "« Re-pardon ! » L'homme doré revient… déguisé en MARIÉE, en courant", 4, 8, F((c) =>
    trav(c, r2(5.0, 2.7, 6.8), r2(6.0, 2.7, 6.2), r2(5.6, 1.4, -4.0), r2(6.6, 1.4, -4.2), 46, { sy: 0.5 }),
  )),
  // Correctif (lot 30, 20/12) : Bernard était coupé au bord gauche ; caméra décalée vers lui et champ un peu plus large : les deux en entier.
  P("s4p4", "« Ticket doré, édition limitée ! » Le GRAND ticket brandi (gros DING)", 4, 10, F((c) => seul(c, "dore", [-0.5, 2.6, 10.4], [-0.6, 1.6, -0.2], 48, { T: E(c).ticket5 }))),
  P("s4p5", "« Encore vous ?! Déguisé en mariée ?! » Bernard face à la mariée", 4, 15, F((c) => groupe(c, ["bernard", "dore"], { recul: 10.0, dx: -0.6, h: 2.6, fov: 46, cy: 1.5 }))),
  P("s4p6", "« Et j'ai invité toute la noce ! » La noce entre en file indienne (cloches, confettis) et repousse Bernard au bout", 4, 22, F((c) =>
    large(r2(11.0, 3.4, 1.0), [pieds(c, "bernard")[0] - 2.0, 1.4, r2(0, 0, -4.2)[2]], 48, { sy: 0.45 }),
  )),

  // ================================================================ S6 — IL CRAQUE
  P("s5p1", "« Trois heures ! » Retour à la boulangerie : une file immense (la mariée, le chien et la mouette, le bébé, les pigeons, l'escargot, la noce)… Bernard tout au bout ; l'horloge s'emballe", 5, 0, F((c) =>
    trav(c, r0(-22.5, 3.0, 1.5), r0(-22.0, 2.9, 1.0), r0(-12.0, 1.6, -7.4), r0(-12.4, 1.6, -7.4), 48, { sy: 0.5 }),
  )),
  P("s5p2", "« J'attends depuis trois heures pour une baguette ! » Bernard, le dernier", 5, 3, F((c) => seul(c, "bernard", [2.2, 2.5, 9.6], [1.0, 1.35, -0.2], 44))),
  P("s5p3", "« MAIS… » Il bondit : la casserole saute au-dessus de sa tête (coup de zoom)", 5, 11, F((c) => {
    const st = seul(c, "bernard", [1.0, 2.4, 10.2], [0.6, 1.9, -0.2], 46);
    return { ...st, cam: { ...st.cam, fov: st.cam.fov * zp(c.T, E(c).saut6, 0.1) } };
  })),
  P("s5p4", "« … QUI EST LE DERNIER DANS CETTE VILLE ?! » Toute la file se retourne et le montre du doigt (coup de zoom sur « ville »)", 5, 15, F((c) => {
    const st = large(r0(-18.6, 2.6, 1.8), r0(-13.6, 1.5, -7.4), 46, { sy: 0.5 });
    return { ...st, cam: { ...st.cam, fov: st.cam.fov * zp(c.T, E(c).ville6, 0.12) } };
  })),

  // ================================================================ S7 — LA PLAINTE, LE GUICHET HUMAIN
  P("s6p1", "« Je viens porter plainte ! » Le hall du CENTRE ADMINISTRATIF ; Bernard entre à grands pas", 6, 0, F((c) =>
    large(r3(7.5, 3.0, 2.5), (() => { const b = pieds(c, "bernard"); return [b[0] + 1.0, 1.35, b[2]] as V3; })(), 46, { sy: 0.5 }),
  )),
  P("s6p2", "« Ah, monsieur Bernard ! On vous attendait. » La directrice, bras ouverts", 6, 12, F((c) => large(r3(1.4, 2.8, 6.8), r3(1.75, 1.45, -5.3), 46, { sy: 0.5 }))),
  P("s6p3", "« Félicitations ! » Roulement de tambour, confettis ; la directrice applaudit", 6, 19, F((c) => large(r3(1.2, 3.0, 7.4), r3(1.4, 2.0, -5.2), 48, { sy: 0.47 }))),
  P("s6p4", "« … notre nouveau guichet officiel. » Le guichet se referme autour de lui ; le panneau s'allume : GUICHET HUMAIN — PRIORITÉ ABSOLUE (fanfare)", 6, 25, F((c) =>
    S(viser(r3(0, 3.0, 5.4), r3(0, 2.9, -5.2), 46, 0.5, 0.44), { ouverture: 0.0002, flou: 0 }),
  )),
  P("s6p5", "« Priorité absolue ! » Le gros tampon officiel : BAM sur le comptoir", 6, 27, F((c) => S(viser(r3(4.6, 2.8, 4.6), r3(1.2, 2.3, -5.2), 46, 0.5, 0.44), { ouverture: 0.0002, flou: 0 }))),
  P("s6p6", "« Le quoi ? » Toute la ville entre en courant et fait la queue devant LUI", 6, 30, F((c) => S(viser(r3(2.5, 7.5, 13.5), r3(0.0, 1.6, -3.5), 48, 0.5, 0.45), { ouverture: 0.0002, flou: 0.002 }))),
  P("s6p7", "« Bonjour, guichet ! Une baguette, s'il vous plaît. » La mariée, première de la file (DING)", 6, 33, F((c) => S(viser(r3(6.2, 5.4, 3.0), r3(0.0, 2.3, -4.4), 46, 0.5, 0.46), { ouverture: 0.0002, flou: 0 }))),

  // ================================================================ S8 — LA FUITE, LA SORTIE
  P("s7p1", "« Non, non, non ! Je m'en vais ! » Il s'enfuit dans la grand-rue (sirène) ; toute la ville lui court après", 7, 0, F((c) => {
    const b = bernard(D(c), c.T).p;
    return large([b[0] + 7.5, 2.6, 10.5], [b[0] - 1.5, 1.4, 0.5], 48, { sy: 0.5 });
  })),
  P("s7p2", "« Adieu, Ticketville ! » Le panneau SORTIE DE TICKETVILLE, l'arche… et une file immense", 7, 8, F((c) => large(r0(45.0, 3.2, 8.6), r0(70.0, 3.4, -1.6), 48, { sy: 0.46, flou: 0.001 }))),
  P("s7p3", "« Sortie de la ville ? Prenez un ticket ! » L'agente de la sortie ; le distributeur crache le ticket N° 9000 (crrr)", 7, 11, F((c) => large(r0(57.8, 4.6, 9.2), r0(61.6, 1.3, -0.6), 48, { sy: 0.5 }))),
  P("s7p4", "« Vous êtes le numéro neuf mille ! » La file à perte de vue ; l'écran passe au numéro suivant (ding) ; la ville le double et passe l'arche", 7, 23, F((c) => large(r0(52.5, 5.5, 8.5), r0(67.0, 1.6, 0.4), 50, { sy: 0.46 }))),
  P("s7p5", "« Même pour partir, je dois attendre ?! » À genoux, le ticket N° 9000 à la main (trombone triste)", 7, 27, F((c) => large(r0(60.4, 3.4, 9.0), r0(62.6, 1.0, 0.3), 46, { sy: 0.5 }))),
  P("s7p6", "« Et toi, qui t'a déjà doublé dans une file ? » Bernard se tourne vers nous (plan moyen)", 7, 34, F((c) => large(r0(62.2, 2.05, 7.0), r0(62.6, 1.1, 0.5), 42, { sy: 0.47 }))),
];
void r0;
