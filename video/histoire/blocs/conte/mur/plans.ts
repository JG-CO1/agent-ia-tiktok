/** « Le mur » — 39 plans, coupes sur les mots ; plans moyens et larges par défaut, personnages entiers. Rien d'important entre 62 % et 78 % (sous-titres). */
import type { EtatA } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import { pt } from "../fleurs/poses";
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import { rosaCouchee } from "./acteurs";
import { CAM0, E, FENTE, balle } from "./histoire";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
// Étalonnages : l'or du soir, le bleu de l'attente, le matin laiteux du jardin, l'éclat de la fête
const OR: Et = { chaud: 0.04, sat: 1.14, contraste: 1.05, bloom: 0.11, seuil: 1.7, vignette: 0.28, expo: 1.08, lumieres: [1.03, 1, 0.95], ombres: [0.98, 0.95, 1.08] };
const FROID: Et = { chaud: -0.03, sat: 1.1, contraste: 1.05, bloom: 0.1, seuil: 1.7, vignette: 0.32, expo: 1.12, ombres: [0.92, 0.96, 1.12] };
const BLEU: Et = { chaud: -0.02, sat: 1.12, contraste: 1.05, bloom: 0.13, seuil: 1.6, vignette: 0.36, expo: 1.14, lumieres: [1.02, 1, 0.98], ombres: [0.92, 0.94, 1.14] };
const MATIN: Et = { chaud: 0.02, sat: 1.1, contraste: 1.03, bloom: 0.1, seuil: 1.7, vignette: 0.28, expo: 1.06, ombres: [0.97, 1, 1.05] };
const FETE: Et = { chaud: 0.05, sat: 1.16, contraste: 1.05, bloom: 0.13, seuil: 1.65, vignette: 0.24, expo: 1.06, lumieres: [1.03, 1, 0.95] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran ; `gros` = arrière-plan très flou. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number } = {}): EtatA => ({
  cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.44), texte: o.texte ?? 0,
  cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.0095 : 0.0036), ...et },
});
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vif = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2.4;
const l3 = mel3;

/** Le cadre du décompte, repris à l'identique le soir où rien ne revient. */
const camCompte = (p: number): [V3, V3] => [[mel(-0.75, -0.5, lisse(p)), 1.35, mel(11.9, 11.5, lisse(p))], [0.0, 1.18, 7.4]];
/** Le cadre de l'attente : lui, le mur entier derrière, la fente au ras du sol. */
const camAttend = (p: number): [V3, V3] => [[mel(0.75, 0.6, p), mel(1.0, 1.1, p), mel(13.1, 12.6, p)], [-0.05, 1.7, 7.4]];
/** Trois saisons, le même cadre : du haut du mur, son visage levé. */
const camSoirs = (T: number): [V3, V3] => [[1.25 + 0.08 * Math.sin(T * 0.8), 6.95, 0.75], [-0.3, 1.0, 5.3]];

export const PLANS_MUR: PlanGen[] = [
  P("crete", "Sur la crête : le ballon vole vers nous, un garçon d'un côté, deux gants de l'autre", 0, 0, (c) => { const k = vif(c.t / 0.9); return { cam: { ...CAM0, pos: plus(CAM0.pos, [mel(0, -0.95, k), mel(0, 0.75, k), mel(0, 0.1, k)]), fov: 60 }, texte: c.T < 0.9 ? 1 : 1 - lisse((c.T - 0.9) / 0.14), cine: { focus: 7.5, ouverture: 0.0002, flou: 0.0014, ...OR } } as EtatA; }),
  P("personne", "Le mur immense, le toit, deux volets clos ; le ballon retombe", 0, 3, (c) => { const k = vif(c.p); return v([mel(-1.9, -1.2, k), mel(1.1, 1.5, k), mel(13.6, 12.6, k)], [0.55, mel(4.0, 3.3, k), 1.2], 56, OR, { sy: 0.44, flou: 0.0022 }); }),
  P("renvoie", "Il tire par-dessus nos têtes, et ça revient dans ses bras", 0, 6, (c) => { const k = lisse(c.p); return v([mel(1.05, 0.7, k), mel(0.95, 1.15, k), mel(0.95, 1.25, k)], [0, 1.22, 5.6], 50, OR, { sy: 0.45 }); }),
  P("seul", "Il se fait une passe, il se tape dans les mains", 1, 0, (c) => { const k = lisse(c.p); return v([mel(2.5, 2.1, k), 1.55, mel(1.0, 1.35, k)], [-0.35, 1.2, 4.55], 47, OR, { sy: 0.45 }); }),
  P("pote", "Le camion emporte le meilleur pote, une main à la fenêtre", 1, 5, (c) => { const k = lisse(c.p); return v([mel(-3.0, -2.75, k), mel(1.7, 1.9, k), mel(2.9, 3.3, k)], [0.75, 1.65, 10.5], 51, { ...OR, chaud: 0.02 }, { sy: 0.47, flou: 0.0024, focus: 6 }); }),
  P("tape", "Il tape, il tape ; le lampadaire s'allume ; il arme trop fort", 1, 11, (c) => { const k = lisse(c.p); return v([mel(4.1, 3.2, k), mel(1.7, 1.25, k), mel(10.4, 10.9, k)], [mel(-0.35, -0.2, k), mel(2.3, 2.7, k), 2.4], 52, OR, { sy: 0.47, flou: 0.0022 }); }),
  P("haut", "Vu du ciel : le ballon passe la crête, son visage le suit", 1, 17, (c) => { const k = lisse(c.p); return v([0.95, mel(12.6, 12.0, k), mel(3.1, 2.4, k)], [0.1, 0.6, mel(2.9, 2.3, k)], 50, OR, { sx: 0.52, sy: 0.46, flou: 0.001 }); }),
  P("compte", "Il s'éloigne du mur, puis il compte sur ses doigts", 2, 0, (c) => { const [p, s] = camCompte(c.p); return v(p, l3([0, 1.3, 6.2], s, lisse(c.t / 1.2)), 48, OR, { sy: 0.45 }); }),
  P("revenu", "Le ballon lui tombe dans les bras ; un œil brille dans la fente ; « j'te jure »", 2, 5, (c) => {
    const e = E(D(c)), j = lisse((c.T - e.oeil - 0.42) / 0.45), [p, s] = camAttend(lisse(c.p));
    return v(l3(p, [0.35, 1.75, 10.65], j), l3(s, [0.02, 1.62, 7.45], j), mel(47, 44, j), OR, { sy: mel(0.52, 0.43, j), flou: mel(0.0016, 0.005, j) });
  }),
  P("vide", "On monte le long du mur : la maison, les volets clos, et lui qui saute pour voir", 3, 3, (c) => { const k = lisse(c.p); return v([mel(-2.5, -1.8, k), mel(2.2, 7.4, k), mel(12.8, 13.4, k)], [mel(-0.4, 0.2, k), mel(2.6, 6.3, k), -1], 58, OR, { sy: 0.46, flou: 0.0012 }); }),
  P("herbe", "De l'herbe jusque-là", 3, 10, (c) => { const k = lisse(c.p); return v([mel(-1.5, -1.15, k), 1.45, mel(9.6, 9.35, k)], [0.3, 1.2, 5.2], 46, OR, { sy: 0.45 }); }),
  P("retire", "Au ras du sol : le pied gauche, le lacet défait, il retire", 3, 12, (c) => { const k = vif(c.p); return v([mel(-0.75, -0.95, k), mel(0.32, 0.42, k), mel(2.3, 1.9, k)], [-0.05, 1.12, 5.2], 54, OR, { sy: 0.46 }); }),
  P("lobe", "Le lob : il frôle le lampadaire et meurt sur son pied gauche", 3, 14, (c) => {
    const e = E(D(c)), b = balle(D(c), c.T)!.p, k = lisse((c.T - e.ding + 0.1) / 0.6);
    return v([mel(3.6, 2.7, k), mel(1.0, 1.5, k), mel(11.6, 11.2, k)], [mel(b[0] * 0.6, -0.35, k), mel(4.6, 2.2, k), mel(2.6, 5.2, k)], mel(56, 52, k), OR, { sy: 0.45, flou: 0.0016 });
  }),
  P("propre", "« Franchement ? Propre. »", 3, 19, (c) => { const k = lisse(c.p); return v([mel(-1.45, -1.05, k), mel(1.25, 1.5, k), mel(1.55, 1.95, k)], [0, 1.22, 5.85], 46, OR, { sy: 0.45 }); }),
  P("soirs", "Tous les soirs : le tir, le retour, l'or du couchant", 4, 0, (c) => { const [p, s] = camSoirs(c.T); return v(p, s, 47, OR, { sy: 0.47, flou: 0.0016 }); }),
  P("pluie", "Sous la pluie, même cadre", 4, 5, (c) => { const [p, s] = camSoirs(c.T); return v(p, s, 47, FROID, { sy: 0.47, flou: 0.0016 }); }),
  P("neige", "Dans la neige, même cadre", 4, 8, (c) => { const [p, s] = camSoirs(c.T); return v(p, s, 47, { ...FROID, expo: 0.98 }, { sy: 0.47, flou: 0.0016 }); }),
  P("creve", "Le ballon se dégonfle comme une crêpe ; il le renvoie quand même", 4, 11, (c) => { const e = E(D(c)), k = lisse((c.T - e.jette + 0.4) / 0.4); return v([mel(1.0, 1.2, k), mel(0.95, 1.0, k), mel(10.3, 11.6, k)], [0, mel(0.8, 1.9, k), 6.6], mel(45, 52, k), OR, { sy: 0.46 }); }),
  P("rustine", "Il revient gonflé, roule jusqu'à nous et montre son étoile", 4, 18, (c) => {
    const e = E(D(c)), k = lisse((c.T - e.bond1 - 0.35) / 0.8);
    return v([mel(0.75, 0.5, k), mel(1.35, 0.72, k), mel(13.0, 11.9, k)], [mel(0, -0.12, k), mel(2.9, 0.85, k), mel(6, 8.4, k)], mel(54, 50, k), OR, { sy: mel(0.46, 0.42, k), flou: 0.003, focus: mel(6.5, 2.4, k) });
  }),
  P("tire", "Un soir, il tire encore", 5, 0, (c) => { const k = lisse(c.p); return v([mel(-3.4, -2.6, k), mel(1.1, 0.8, k), mel(9.9, 10.4, k)], [mel(0.2, 0.3, k), mel(1.9, 3.1, k), 3.2], 52, BLEU, { sy: 0.46, flou: 0.002 }); }),
  P("trois", "Le même décompte, sûr de lui", 5, 5, (c) => { const [p, s] = camCompte(c.p); return v(p, s, 48, BLEU, { sy: 0.45 }); }),
  P("rien", "Les bras tendus : rien. Il attend, le lampadaire hésite", 5, 8, (c) => { const [p, s] = camAttend(lisse(c.p)); return v(l3(p, [0.7, 1.7, 14.6], lisse((c.t - 0.9) / 2.2)), l3(s, [-0.1, 2.5, 6.4], lisse((c.t - 0.9) / 2.2)), 47, BLEU, { sy: 0.5, flou: 0.0016 }); }),
  P("normal", "L'oreille contre les briques", 6, 0, (c) => { const k = lisse(c.p); return v([mel(1.9, 1.65, k), mel(1.75, 1.7, k), mel(2.75, 2.6, k)], [-0.45, 1.6, 0.95], 44, BLEU, { sy: 0.42, gros: true, flou: 0.006 }); }),
  P("grimpe", "Les doigts dans les briques ; la caméra passe la crête avec lui", 6, 3, (c) => { const e = E(D(c)), k = lisse((c.T - e.c.grimpe) / (e.crete - e.c.grimpe + 0.1)); return v([mel(2.2, 1.35, k), mel(1.0, 9.2, k), mel(4.2, 4.1, k)], [mel(-0.3, -0.1, k), mel(2.6, 5.4, k), mel(0.5, -0.7, k)], mel(52, 56, k), BLEU, { sy: 0.45, flou: 0.0014 }); }),
  P("fauteuil", "Un fauteuil roulant renversé, une roue tourne encore ; il saute", 7, 0, (c) => { const k = lisse(c.p); return v([mel(3.4, 2.7, k), mel(1.55, 1.75, k), mel(-9.9, -9.4, k)], [mel(0.75, 0.6, k), mel(2.9, 2.2, k), -3.2], 57, MATIN, { sx: 0.5, sy: 0.46, flou: 0.0018, focus: 5 }); }),
  P("traces", "Vu du ciel : deux ans de traces, comme un schéma d'entraîneur", 7, 6, (c) => { const k = lisse(c.t / 2.3), q = lisse((c.t - 2.0) / 2.0); return v([mel(-1.6, -2.4, k), mel(4.6, 17.0, k) - 1.4 * q, mel(-1.6, -5.4, k)], [mel(1.4, mel(0.3, 0.05, q), k), 0, mel(-3.6, -5.35, k)], mel(56, 58, k), MATIN, { sy: 0.47, flou: 0.0006 }); }),
  P("terre", "Elle est par terre, couchée dans l'herbe ; il s'agenouille", 8, 0, (c) => { const k = lisse(c.p); return v([mel(-0.3, -0.75, k), mel(2.9, 2.55, k), mel(-0.95, -1.15, k)], [-1.75, mel(0.85, 0.75, k), -5.6], 55, MATIN, { sy: 0.44, flou: 0.002 }); }),
  P("oeil", "Elle ouvre un œil", 8, 8, (c) => { const r = rosaCouchee(D(c), c.T), f = pt(r.sq.tete, [0, 0.4, 0.4]), n = pt(r.sq.tete, [mel(-0.5, -0.35, lisse(c.p)), 0.05, mel(3.0, 2.6, lisse(c.p))]); return v(n, f, 40, MATIN, { sy: 0.4, gros: true, flou: 0.006 }); }),
  P("gaucher", "« C'est toi… le gaucher ? »", 8, 11, (c) => { const k = lisse(c.p); return v([mel(-0.75, -0.95, k), mel(2.05, 1.85, k), mel(-1.7, -2.0, k)], [-1.85, 0.8, -5.55], 50, MATIN, { sy: 0.42, flou: 0.003 }); }),
  P("rosa", "Madame Rosa : les gants, le but, la planche", 9, 0, (c) => { const k = lisse(c.p); return v([mel(-0.2, 0.0, k), mel(1.25, 1.35, k), mel(-1.5, -2.1, k)], [-0.6, 1.5, -7.5], 49, MATIN, { sy: 0.42, flou: 0.002 }); }),
  P("gardienne", "La vieille photo : elle plonge, et la couleur revient", 9, 4, (c) => { const e = E(D(c)), k = lisse(c.t / Math.max(0.3, e.couleur - c.T + c.t)), q = lisse((c.T - e.couleur) / 0.5); return v([mel(0.25, 0.05, k), 1.6, mel(8.4, 7.2, k) - 0.6 * q], [mel(0.05, 0.35, q), 1.85, -0.4], 48, { ...MATIN, sat: 1.15, chaud: 0.03 * q }, { sy: 0.46, flou: 0.002 }); }),
  P("vu", "Du haut du mur : les gens passent, et de l'autre côté, elle est seule", 9, 9, (c) => { const k = lisse(c.p); return v([mel(-9.2, -8.4, k), mel(12.4, 11.8, k), -1.75], [0.1, 0, -1.65], 47, MATIN, { sy: 0.47, flou: 0.0008 }); }),
  P("moi", "« Moi, si. »", 9, 15, (c) => { const k = lisse(c.p); return v([mel(0.5, 0.62, k), 1.75, mel(-4.0, -4.3, k)], [0.92, 1.5, -7.2], 42, MATIN, { sy: 0.41, gros: true, flou: 0.006 }); }),
  P("pas", "Le ballon est resté dans l'herbe, entre eux deux", 9, 17, (c) => { const k = lisse(c.p); return v([mel(-0.35, -0.15, k), mel(1.35, 1.6, k), mel(-1.2, -0.6, k)], [-0.1, 1.15, -7.1], 50, { ...MATIN, chaud: 0 }, { sy: 0.43, flou: 0.002 }); }),
  P("boum", "Le mur explose brique par brique ; derrière, le jardin en fête", 10, 0, (c) => {
    const e = E(D(c)), u = c.T - e.boum, k = lisse((u - 0.45) / 1.3), s = u > 0 ? secousse(c.T, 0.05 * Math.exp(-u / 0.35)) : ([0, 0, 0] as V3), r = vif(u / 0.35) * 0.5 * (u > 0 ? 1 : 0);
    return v(plus([mel(1.05, 0.95, k), mel(1.45, 1.7, k), mel(12.6 - 0.3 * lisse(c.t / 1.0) + r, 10.6, k)], s), [mel(-0.1, 0.1, k), mel(2.5, 1.9, k), mel(0, -3, k)], mel(52, 46, k), { ...FETE, expo: 1.06 * (1 + 0.16 * Math.max(0, u > 0 ? Math.exp(-u / 0.2) : 0)) }, { sy: 0.46, flou: 0.0014 });
  }),
  P("allez", "« Allez, tire ! »", 10, 4, (c) => { const k = lisse(c.p); return v([mel(0.75, 0.5, k), mel(1.2, 1.3, k), mel(-0.7, -1.2, k)], [0.05, 1.45, -6.2], 46, FETE, { sy: 0.45 }); }),
  P("chat", "« Même mon chat, il tire plus fort ! »", 10, 7, (c) => { const k = lisse(c.p); return v([mel(-1.1, -0.8, k), mel(0.8, 1.0, k), mel(-0.9, -1.4, k)], [mel(0.45, 0.4, k), 2.0, -7.0], 50, FETE, { sy: 0.44, flou: 0.0026 }); }),
  P("arrete", "L'arrêt : le fauteuil dérape sur une roue, le gant sort le ballon de la lucarne", 10, 15, (c) => { const e = E(D(c)), k = lisse(c.p), s = secousse(c.T, 0.035 * (c.T > e.arret ? Math.exp(-(c.T - e.arret) / 0.2) : 0)); return v(plus([mel(-0.9, 0.1, k), mel(1.0, 1.15, k), mel(-1.2, -2.0, k)], s), [mel(-0.1, 0.75, k), 1.72, -7.3], 50, FETE, { sy: 0.45, flou: 0.0026 }); }),
  P("question", "Côte à côte sur ce qui reste du mur ; ils se retournent vers nous", 11, 0, (c) => { const k = lisse(c.t / 3.2); return v([mel(0.3, 0.12, k), mel(1.75, 1.85, k), mel(5.4, 6.3, k)], [0.12, mel(1.35, 1.45, k), 0], 47, { ...OR, expo: 1.12 }, { sy: 0.44, flou: 0.002 }); }),
];
void FENTE;
