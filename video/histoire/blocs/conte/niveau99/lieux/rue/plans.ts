/** Lieu « rue » : les caméras. `EP1` = Short n°1 (vertical), `FILM` = film 16:9. Mêmes gestes, mêmes instants : seule la caméra change. PUR. */
import type { CtxGen } from "../../../../types";
import { lisse, mel, type V3 } from "../../../fleurs/poses";
import { N, PE, PF, bornes, ou, r, viser, vise, vue, type ActeurM, type Cam, type EtatA, type PlanLong } from "../../commun";
import { P_CAM } from "./cendre";
import { ELIO_PLACE } from "./geo";
import { P_BAS, P_BF, P_DIT, P_MERE, P_PETIT, P_SEUL, P_SOIR, P_VLEND, poingSoir } from "./jeu-film";
import { jeu } from "./lieu";
import { P_VIDE, qui } from "./jeu";

const im = (T: number) => Math.round(T * 30) / 30;
const de = (c: CtxGen, id: string) => qui(jeu(N(c), im(c.T)), id);
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Brume douce de la rue : le bout s'éclaircit, la tour reste lisible. */
const air = (e: EtatA, c = "#DDE7F0", a = 26, b = 330): EtatA => ({ ...e, brouillard: [c, a, b] });

export const EP1: PlanLong[] = [
  PE("rue", "v-rue-four", "Le boulanger, il porte son four sur le dos : il descend la rue, le four fume, son 30 au-dessus", "boulanger", (c) => {
    const b = de(c, "boulanger"), k = lisse(c.p), q = lisse((c.p - 0.3) / 0.5), s = plus(b.p, [0.8 * q, 2.05, mel(-0.35, 0, q)]); // Nino, qui l'attend, reste hors champ : il apparaît entier au plan suivant
    return air(vue(viser(plus(b.p, m([5.9, 2.5, 4.9], [5.2, 2.5, 5.4], k)), s, 48, 0.48, 0.47), s, { flou: 0.2 }));
  }),
  PE("rue", "v-rue-pain", "Mais il sait plus pourquoi il aimait le pain : il sent sa miche, il la croque, rien ; Nino, lui, sent", "saitplus", (c) => {
    const k = lisse(c.p), s: V3 = plus(m(ou(de(c, "boulanger"), "pieds"), ou(de(c, "nino"), "pieds"), 0.5), [0, 1.95, 0]);
    return air(vue(viser(plus(s, m([1.5, 1.0, 9.8], [0.7, 0.7, 8.9], k)), s, 40, 0.5, 0.45), s, { flou: 0.3 }));
  }),
  PE("rue", "v-rue-zero", "Moi, j'suis niveau zéro. J'arrive pas à oublier : Nino, seul jaune, les forts passent, pâles", "vide", (c) => {
    const k = lisse(c.p), s: V3 = plus(P_VIDE, [0, mel(1.9, 1.99, k), 0]); // de plus loin, champ plus serré : les quatre niveaux des forts tiennent, aucun derrière un autre
    return air(vue(viser(plus(P_VIDE, m([0.07, 2.33, 10.67], [0.05, 1.92, 12], k)), s, 35.2, 0.46, mel(0.56, 0.5, k)), s, { flou: 0.28 }));
  }),
];
// ================================================================= Le film (16:9)
const D = (c: CtxGen) => N(c);
const de2 = (a: ActeurM) => ou(a, "pieds");
/** Position et visée qui glissent de l'une à l'autre. */
const glisse = (a: Cam, b: Cam, k: number, k2 = k): Cam => ({ pos: m(a.pos, b.pos, k), look: m(a.look, b.look, k2), fov: mel(a.fov, b.fov, k) });
/** Les trois matins : UN cadre, qui avance à peine d'un matin à l'autre. */
const cadreMatin = (c: CtxGen): EtatA => { const [, b] = bornes(D(c), "voisine"), a = r(D(c), "matins"), k = (c.T - a) / (b - a); return seuil(k); };
/** Le seuil de la voisine, vu de la rue : le cadre des trois matins, repris quand elle retrouve le prénom. */
const seuil = (k: number): EtatA => { const s: V3 = plus(m(P_MERE, P_PETIT, 0.5), [0, 1.68, 0]); return air(vue(vise([mel(-3.7, -3.0, k), 2.5, mel(-2.7, -2.95, k)], s, 33, 0.5, 0.5), s, { flou: 0.35 })); };

export const FILM: PlanLong[] = [
  PF("rue", "rue-ville", "Dans ma ville, tout le monde a un chiffre : du ciel plein de lumières jusqu'à la rue, douze chiffres, un seul 0", "ville", (c) => {
    const n = de(c, "nino"), t = c.p * c.d, k = lisse(t / 2.55), s = plus(n.p, [0, 2.35, 0]), haut: Cam = { pos: [4.5, 40, 34], look: [1.5, 47, -100], fov: 46 }, bas = vise([mel(0.9, 0.2, c.p), mel(5.2, 4.7, c.p), mel(2.4, 1.5, c.p)], s, 42, 0.5, 0.56);
    const vers: V3 = plus(bas.pos, m([0, 0, 0], [(bas.look[0] - bas.pos[0]) * 12, (bas.look[1] - bas.pos[1]) * 12, (bas.look[2] - bas.pos[2]) * 12], 1)); // même direction, point visé au loin : la bascule reste régulière
    return air(vue(glisse(haut, { ...bas, look: vers }, k), s, { flou: 0.05, focus: 40 }), "#D4E2F0", 40, 360);
  }),
  PF("rue", "rue-four", "Le boulanger, niveau 30, porte son four sur le dos : il descend la rue, le four fume", "boulanger", (c) => {
    const b = de(c, "boulanger"), k = lisse(c.p), q = lisse((c.p - 0.28) / 0.36), s = plus(b.p, [-0.6 * q, 2.0, mel(-0.3, 0.5, q)]);
    return air(vue(vise(plus(b.p, m([5.9, 2.5, 6.0], [6.0, 2.2, 5.4], k)), s, 40, mel(0.5, 0.53, q), 0.48), s, { flou: 0.25 }));
  }),
  PF("rue", "rue-pain", "Mais il sait plus pourquoi il aimait le pain : il le sent, il croque, rien ; Nino, lui, sent", "saitplus", (c) => {
    const k = lisse(c.p), s: V3 = plus(m(de2(de(c, "boulanger")), de2(de(c, "nino")), 0.42), [0, 2.05, 0]);
    return air(vue(vise(plus(s, m([2.0, 0.6, 8.0], [1.0, 0.3, 7.0], k)), s, 38, 0.5, 0.48), s, { flou: 0.35 }));
  }),
  PF("rue", "rue-voiture", "Ma voisine, niveau 44, soulève une voiture d'une main : le ballon repart jusqu'à son fils", "voisine", (c) => {
    const k = lisse(c.p), s: V3 = [mel(1.3, 1.6, k), mel(2.1, 2.3, k), -5.4];
    return air(vue(vise(m([-3.0, 2.5, 3.9], [-2.0, 2.3, 4.6], k), s, 40, 0.5, 0.5), s, { flou: 0.2 }));
  }),
  PF("rue", "rue-matin-1", "Tous les matins, son fils lui dit bonjour : elle s'accroupit, polie", "matins", cadreMatin),
  PF("rue", "rue-matin-2", "Et tous les matins : même cadre, il pleut, le bonnet est bleu", [1, 128], cadreMatin),
  PF("rue", "rue-matin-3", "Elle lui demande comment il s'appelle : même cadre, bonnet lilas, le sourire tombe", [1, 134], cadreMatin),
  PF("rue", "rue-vague", "Plus t'es fort, plus t'es vide : derrière Nino, la rue perd ses couleurs par vagues", "vide", (c) => {
    const n = de(c, "nino"), k = lisse(c.p), s = plus(n.p, [0, mel(1.75, 1.95, k), 0]);
    return air(vue(vise(plus(P_DIT, m([1.3, 2.4, 6.6], [0.5, 3.1, 8.4], k)), s, 40, 0.5, 0.54), s, { flou: 0.05 }));
  }),
  PF("rue", "rue-retiens", "Alors retiens bien tout ce que j'vais te raconter : il vient vers nous, la main sur la tempe", "retiens", (c) => {
    const n = de(c, "nino"), k = lisse(c.p), s = plus(n.p, [0, 1.62, 0]);
    return air(vue(vise(plus(n.p, m([-2.7, 1.6, 6.6], [-1.9, 1.45, 6.0], k)), s, 40, 0.5, 0.5), s, { flou: 0.4 }));
  }),
  PF("rue", "rue-sauvegarde", "Abonne-toi, t'es ma sauvegarde : il nous tend une petite bille étiquetée ; à la fin, moi, j'vais oublier", "abonne", (c) => {
    const n = de(c, "nino"), k = lisse(c.p), s = plus(n.p, [-0.05, 1.6, 0.2]);
    return air(vue(vise(plus(n.p, m([1.9, 2.2, 6.9], [-0.1, 2.0, 5.9], k)), s, 38, 0.5, 0.5), s, { flou: 0.4 }));
  }),
  PF("rue", "rue-zero-seul", "J'ai onze ans, et j'ai jamais rien donné : la bille sort à moitié, et rentre", "zero", (c) => {
    const n = de(c, "nino"), k = lisse(c.p), s = plus(n.p, [0, 1.6, 0.2]);
    return air(vue(vise(plus(n.p, m([2.4, 2.1, 7.0], [0.8, 1.9, 5.7], k)), s, 40, 0.5, 0.5), s, { flou: 0.3 }));
  }),
  PF("rue", "rue-zero-cercle", "À l'école, ils m'appellent Zéro : le cercle, et le 0 à la craie sur son cartable", "ecole", (c) => {
    const n = de(c, "nino"), k = lisse(c.p), s = plus(n.p, [0.1, 1.5, -0.6]);
    return air(vue(vise(plus(n.p, m([-1.9, 2.9, 7.0], [-1.0, 2.5, 6.3], k)), s, 42, 0.5, 0.5), s, { flou: 0.15 }));
  }),
  PF("rue", "rue-minus", "Mon frère, lui, il m'appelait Minus. Mais c'était pas pareil : Elio efface le 0", "frere", (c) => {
    const k = lisse(c.p), s: V3 = m([7.6, 2.0, 1.2], [8.95, 2.0, 1.0], k);
    return air(vue(vise(m([5.0, 2.7, 8.0], [7.7, 2.4, 7.6], k), s, 40, 0.5, 0.5), s, { flou: 0.25 }));
  }),
  PF("rue", "rue-lendemain", "Le lendemain, toute la rue était là : au-dessus de la foule et de ses chiffres, jusqu'à Nino sur le perron", "lendemain", (c) => {
    const k = lisse(c.p), s: V3 = [0, mel(1.9, 2.3, k), mel(4.6, 7.0, k)];
    return air(vue(vise(m([0.9, 8.5, -14.4], [0.0, 7.6, -12.4], k), s, 43, 0.5, 0.42), s, { flou: 0.05 }));
  }),
  PF("rue", "rue-qui-vient", "J'ai demandé : qui vient avec moi ?", "demande", (c) => {
    const n = de(c, "nino"), k = lisse(c.p), s = plus(n.p, [0, 1.75, 0]);
    return air(vue(vise(m([-1.2, 2.5, 1.2], [-0.4, 2.3, 2.4], k), s, 38, 0.5, 0.5), s, { flou: 0.25 }));
  }),
  PF("rue", "rue-pieds", "Ils ont regardé leurs pieds : les têtes tombent, trente paires de chaussures", "pieds", (c) => {
    const k = lisse((c.p - 0.36) / 0.5), p = m([-1.25, 3.9, 9.3], [-0.7, 0.6, 6.2], k);
    return air(vue({ pos: p, look: m([0.4, 2.5, 0], [0.1, 0.42, 1.2], k), fov: 42 }, [0, 1, 2.5], { flou: 0.12 }));
  }),
  PF("rue", "rue-vit-la", "Il vit dans la tour. Y'a trois gardiens : la voisine parle et montre", [1, 450], (c) => {
    const k = lisse(c.p), s = plus(P_VLEND, [0, 1.95, 0]);
    return air(vue(vise(m([-3.7, 2.5, 8.3], [-3.2, 2.4, 7.9], k), s, 43, 0.55, 0.49), s, { flou: 0.3 }));
  }),
  PF("rue", "rue-gardiens", "20. 40. 60 : dans la tour, les trois étages s'allument l'un après l'autre", "g20", (c) => {
    const k = lisse(c.p), p = m([0, 23, 6], [0, 24, 0], k);
    return air(vue({ pos: p, look: [0, mel(40, 41, k), -190], fov: mel(31, 29, k) }, [0, 3, -60], { flou: 0.02, focus: 60 }), "#A6BAD6", 70, 760);
  }),
  PF("rue", "rue-oublie", "Oublie, petit. Oublier : la voisine, gentille, une main sur son épaule", "oubliepetit", (c) => {
    const k = lisse(c.p), s: V3 = plus(m(P_BAS, P_VLEND, 0.5), [0, 1.78, 0]);
    return air(vue(vise(m([-0.9, 2.5, 9.6], [-0.2, 2.3, 9.3], k), s, 45, 0.5, 0.5), s, { flou: 0.4 }));
  }),
  PF("rue", "rue-conseil", "C'est marrant, comme conseil : ils repartent tous, il reste seul au milieu de la rue", "marrant", (c) => {
    const k = lisse(c.p), s = plus(P_SEUL, [0, 1.75, 0]);
    return air(vue(vise(plus(P_SEUL, m([1.0, 2.7, 5.9], [0.3, 3.1, 6.9], k)), s, 42, 0.5, 0.54), s, { flou: 0.15 }));
  }),
  PF("rue", "rue-fort", "Ici, c'est comme ça qu'on devient fort : il serre les poings, la tour derrière lui", "ici", (c) => {
    const k = lisse(c.p), s = plus(P_SEUL, [0, 1.65, 0]);
    return air(vue(vise(plus(P_SEUL, m([-2.4, 1.15, 6.5], [-1.2, 1.0, 5.9], k)), s, 40, 0.5, 0.54), s, { flou: 0.3 }));
  }),
  PF("rue", "rue-couleurs", "Depuis, dans ma rue, on se rend nos souvenirs : les couleurs reviennent de porte en porte", "depuis", (c) => {
    const k = lisse(c.p), s: V3 = m([-0.2, 2.3, -6.5], [-0.3, 2.3, -11], k);
    return air(vue(vise(m([1.4, 4.0, 7.2], [0.6, 3.7, 4.6], k), s, 44, 0.5, 0.5), s, { flou: 0.1 }));
  }),
  PF("rue", "rue-rire", "Un par un : le boulanger croque son pain, et pleure de rire", [4, 332], (c) => {
    const k = lisse(c.p), s = plus(P_BF, [0.35, 2.0, 0]);
    return air(vue(vise(plus(P_BF, m([3.7, 2.3, 7.9], [2.7, 2.1, 7.3], k)), s, 38, 0.47, 0.5), s, { flou: 0.4 }));
  }),
  PF("rue", "rue-prenom", "Ma voisine a appelé son fils par son prénom : elle crie, il court, elle le soulève", "voisinefin", (c) => {
    return seuil(1 - 0.6 * lisse(c.p));
  }),
  PF("rue", "rue-elio", "Et moi, tous les soirs : Elio, éteint, debout, le poing tendu ; les enfants le tapent en passant", "reponds", (c) => {
    const k = lisse(c.p), s: V3 = [ELIO_PLACE[0] + 1.25, ELIO_PLACE[1] + 1.95, ELIO_PLACE[2]];
    return air(vue(vise(plus(s, m([-0.9, 0.7, 8.8], [-0.1, 0.5, 8.1], k)), s, 40, 0.5, 0.5), s, { flou: 0.2 }), "#F0E2DC", 30, 330);
  }),
  PF("rue", "rue-reponds", "Mon poing dans le vide. Et toi, tu sais ce qu'il faut répondre : le cadre de tous les poings, la place vide est la nôtre ; il attend", [4, 355], (c) => {
    const q = poingSoir(D(c), c.T), t0 = r(D(c), "ettoi") - 0.15, k = lisse((c.T - t0) / 1.5), u = lisse((c.T - t0 - 1.5) / 4.8), prof = q.m.cam(c.p, "large"), a = mel(0, 1.42, k), R = mel(mel(7.3, 7.0, k), 5.9, u), s: V3 = [mel(q.point[0], P_SOIR[0] - 0.35, k), P_SOIR[1] + mel(2.0, 1.62, k), P_SOIR[2]];
    if (k <= 0) return air(vue(prof, q.point, { flou: 0.25, chaud: 0.05 }), "#8FA2CC", 30, 300);
    const tourne = vise([s[0] - R * Math.sin(a), s[1] + mel(0.4, 0.85, k), s[2] + R * Math.cos(a)], s, 38, 0.5, mel(0.46, 0.5, k)), w = lisse((c.T - t0) / 0.35);
    return air(vue(glisse(prof, tourne, w), q.point, { flou: mel(0.25, 0.4, k), chaud: 0.05 }), "#8FA2CC", 30, 300);
  }),
];

/** Version 2 : les trois plans des phrases ajoutées. `x` = secondes après le début (imprimé) du mot d'ancrage. */
const plusTard = (p: PlanLong, x: number): PlanLong => ({ ...p, dt: x + 0.06 } as PlanLong);
const AJOUTS: PlanLong[] = [
  plusTard(PF("rue", "rue-cendre", "Lui, c'est Cendre : toutes les têtes sont baissées, sauf une", [1, 449], (c) => {
    const k = lisse(c.p), s = plus(P_VLEND, [-0.1, 2.25, 0]);
    return air(vue(vise(m([0.55, 2.45, 7.75], [0.75, 2.5, 7.35], k), s, 46, 0.58, 0.46), s, { flou: 0.45 }));
  }), 0.63),
  plusTard(PF("rue", "rue-cendre-nuit", "Là où il passe, y'a plus rien qui brille : la nuit, il descend la rue, et tout s'éteint derrière lui", [1, 449], (c) => {
    const q = P_CAM(lisse(c.p)), n = de(c, "n99"), s: V3 = [n.p[0], n.p[1] + 2.5, n.p[2]];
    return air(vue(vise(q.pos, s, mel(40, 44, lisse(c.p)), 0.5, 0.5), s, { flou: 0.12 }), "#31477E", 30, 260);
  }), 2.21),
  plusTard(PF("rue", "rue-non", "Non : il relève la tête", [1, 462], (c) => {
    const n = de(c, "nino"), k = lisse(c.p), s = plus(ou(n, "tete"), [0.15, -0.1, 0]);
    return air(vue(vise(plus(n.p, m([1.15, 1.0, -3.3], [0.95, 0.95, -2.75], k)), s, 38, 0.5, 0.45), s, { flou: 0.5 }));
  }), 0.68),
];
export const V2: PlanLong[] = [...FILM, ...AJOUTS];
