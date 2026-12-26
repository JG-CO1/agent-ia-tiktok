/** « Le marché aux défauts » (marche-defauts) — les plans : coupes sur les mots, personnages entiers ; LE cadre de la main revient à l'identique, du muret à la cuisine. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { suit } from "../physique/mouvement";
import { AGES, DERRIERE, E, EM, H, MURET, RANG, k01, lisse, mel, trajets, type Plan, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.06, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.03, sat: o.sat ?? 1.14, contraste: 1.05, bloom: o.bloom ?? 0.16, seuil: 1.7, vignette: o.vig ?? 0.13, ao: 1.0, expo: o.expo ?? 1.06 } };
}
type C = { t: number; p: number; T: number; d?: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.54, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const e = (c: C) => E(N(c as never));
const J = (c: C) => trajets(N(c as never));
/**
 * LE CADRE DE LA MAIN : Margot à droite du centre, son père derrière elle, sa main entre eux deux. `m` = les pieds de Margot, `ech` = sa taille.
 * Une seule fonction pour le muret, le chemin, la cuisine et le dernier pas : c'est le même plan, chaque fois.
 */
const MAIN = (m: V3, k: number, o: O = {}): EtatA => { const s: V3 = [m[0] + DERRIERE.dx * 0.36, 1.52, m[2] + 0.3]; return v([s[0] + mel(0.35, 0.12, k), 2.05, s[2] + mel(9.7, 9.2, k)], s, 44, 0.5, 0.465, o); };
/** À quel moment du plan regarder Margot : son trajet, sans attendre les acteurs. */
const pied = (c: C, q: keyof ReturnType<typeof trajets>, ech = EM, sol = 0): V3 => suit(J(c)[q], c.T, ech, () => sol).p;
const mi = (c: C, pl: Plan): number => { const [a, b] = H.bornes(N(c as never), pl); return (a + b) / 2; };
const SOIR: O = { chaud: 0.05, sat: 1.06, bloom: 0.15, vig: 0.17 }, FROID: O = { chaud: -0.05, sat: 0.92, bloom: 0.1, vig: 0.06, flou: 0 };

export const PLANS_DEFAUTS: PlanGen[] = [
  // 0. J'AI VENDU MON PIRE DÉFAUT
  P("tire", "le marchand tire sur la petite chose accrochée à la chaussure de Margot : elle s'étire, elle lâche, trois pirouettes, le panier", 0, 0, (c) => { const k = pose({ t: c.t + 0.05 }, 0.9), q = k01(c.T, e(c).clac, e(c).clac + 0.5); return v(plus(m3([1.95, 1.5, 12.6], [0.0, 2.0, 10.75], k), secousse(c.T, 0.035 * Math.exp(-Math.abs(c.T - e(c).clac) / 0.09))), [0.05, mel(1.42, 1.6, q), 0.2], 45, 0.5, mel(0.55, 0.57, q), { flou: 0.02, texte: 1, bloom: 0.2 }); }),
  P("pieces", "trois pièces tombent dans la main de Margot ; la quatrième roule", 0, 4, (c) => { const k = pose(c, 0.7), r = k01(c.T, e(c).roule, e(c).roule + 0.5); return v(m3([-0.7, 2.0, 9.1], [-0.2, 1.8, 8.7], k), [0.06, mel(1.42, 1.3, r), 0.5], 44, 0.5, 0.55, { flou: 0.05, texte: 1 - k01(c.t, 0.5, 0.75) }); }),
  // 1. MA MALADRESSE
  P("coucou", "elle se relève dans le panier, l'étiquette au cou, et nous salue", 1, 0, (c) => { const k = pose(c, 0.8); return v(m3([0.55, 2.35, 2.6], [0.24, 2.05, 1.9], k), [0.08, 1.62, -1.6], 41, 0.5, 0.5, { flou: 0.16 }); }),
  P("gauches", "deux pieds gauches, un G sur chaque chaussure : trois pas, et par terre", 1, 2, (c) => { const k = lisse(c.p); return v(m3([-1.5, 1.75, 3.1], [-0.75, 1.7, 3.2], k), m3([-1.25, 1.42, -1.75], [-0.72, 1.42, -1.6], k), 40, 0.5, 0.5, { flou: 0.12 }); }),
  P("suivait", "le bout du muret : elle marche sur les lacets de Margot ; la main du père est déjà là", 1, 7, (c) => MAIN([mel(0.0, 0.62, k01(c.T, e(c).c("suivait") - 0.2, e(c).trebuche)), 0, 1.5], lisse(c.p), { flou: 0.02 })),
  // 2. LE DIMANCHE DANS MON VILLAGE
  P("marche", "le marché aux défauts : fanions, ballons, étals rayés ; ils arrivent tous les trois", 2, 0, (c) => { const k = lisse(c.p); return v(m3([0.9, 3.3, 13.6], [0.1, 2.5, 11.4], k), m3([0, 2.5, -2.0], [-0.1, 2.0, -0.4], k), 47, 0.5, 0.475, { flou: 0.0 }); }),
  P("etals", "les gens vendent leurs défauts : la gourmandise, le bavardage, la paresse", 2, 5, (c) => { const k = lisse(c.p); return v([mel(-6.6, -4.0, k), 2.35, 8.4], [mel(-5.6, -3.9, k), 1.85, -0.4], 45, 0.5, 0.54, { flou: 0.02 }); }),
  P("colere", "une colère : une bouilloire qui siffle et secoue ses casseroles ; un monsieur la caresse, elle ronronne", 2, 10, (c) => { const k = pose(c, 0.7), x = RANG.x[1]; return v([mel(x - 0.8, x + 0.25, k), 2.4, 8.2], [x + 0.55, 1.72, -0.3], 43, 0.5, 0.54, { flou: 0.05 }); }),
  P("retard", "un retard : l'escargot au réveil arrive après sa propre étiquette", 2, 12, (c) => { const k = pose(c, 0.7), x = RANG.x[2]; return v([mel(x - 1.5, x - 0.1, k), 2.4, 7.2], [x + 0.2, 1.72, -0.3], 43, 0.5, 0.54, { flou: 0.05 }); }),
  P("timidite", "une timidité, cachée derrière son étiquette : elle la baisse d'un doigt, nous voit, la remonte", 2, 14, (c) => { const k = lisse(c.p), x = RANG.x[3]; return v(m3([x + 0.7, 2.5, 4.9], [x + 0.2, 2.3, 3.9], k), [x - 0.05, 1.78, -0.8], 40, 0.5, 0.46, { flou: 0.14 }); }),
  // 3. PREMIER RANG
  P("verre", "un verre : le bras trop long passe, l'eau part ; la main du père n'a pas bougé", 3, 0, (c) => { const k = pose(c, 0.8); return v(m3([0.8, 2.2, 10.0], [0.6, 2.1, 9.5], k), [0.32, 1.5, 0.4], 45, 0.5, 0.52, { flou: 0.02 }); }),
  P("marches", "une marche ratée ; la petite chose dévale l'escalier en boule", 3, 5, (c) => { const k = pose(c, 0.8); return v(m3([0.5, 2.9, 9.8], [0.15, 2.4, 9.4], k), [0, 1.9, 0], 45, 0.5, 0.53, { flou: 0.02 }); }),
  P("photo", "la photo de classe : tout le premier rang tombe comme des dominos ; l'éclair part exactement là", 3, 9, (c) => { const k = lisse(c.p); return v(m3([0.75, 2.1, 15.6], [0.55, 2.0, 15.1], k), [0.6, 1.75, 0], 48, 0.5, 0.53, { flou: 0.0 }); }),
  // 4. NI REPRIS, NI ÉCHANGÉ
  P("sure", "« Vous êtes sûre ? » : le marchand hausse un sourcil", 4, 0, (c) => { const k = pose(c, 0.9); return v(m3([0.9, 2.1, 10.7], [0.4, 2.1, 10.3], k), [0.0, 1.62, 0.2], 44, 0.5, 0.55); }),
  P("ni", "« Ni repris, ni échangé. » : il montre le panneau ; dans le panier, elle lève les yeux, sans comprendre", 4, 4, (c) => { const k = lisse(c.p); return v(m3([-0.8, 2.0, 10.5], [-0.3, 2.1, 10.1], k), m3([0.0, 1.66, 0.0], [0.0, 1.76, 0.0], k), 44, 0.5, mel(0.55, 0.54, k)); }),
  P("part", "« Sûre. » : elle part sans se retourner ; la petite veut la suivre, la ficelle de l'étiquette la retient", 4, 8, (c) => { const k = lisse(c.p); return v(m3([0.7, 2.3, 10.4], [0.2, 2.2, 10.9], k), [0.0, 1.55, 0.4], 45, 0.5, 0.54, { flou: 0.0 }); }),
  // 5. PARFAITE
  P("parfaite", "le lendemain : elle marche droit dans un couloir d'équerre", 5, 0, (c) => { const k = lisse(c.p); return v([0, 1.9, mel(11.2, 10.6, k)], [0, 1.75, 0], 44, 0.5, 0.52, FROID); }),
  P("zverre", "zéro verre : posé au millimètre", 5, 4, (c) => { const k = lisse(c.p); return v([0, 2.3, mel(8.6, 8.2, k)], [0, 1.72, -0.4], 42, 0.5, 0.52, FROID); }),
  P("ztache", "zéro tache : la goutte n'atteint jamais la nappe", 5, 6, (c) => { const k = lisse(c.p); return v([0, 2.3, mel(6.9, 6.6, k)], [0, 1.66, -0.4], 42, 0.5, 0.52, FROID); }),
  P("zmarche", "zéro marche ratée", 5, 8, (c) => { const k = lisse(c.p); return v([0, 2.4, mel(9.9, 9.5, k)], [0, 1.95, 0], 45, 0.5, 0.52, FROID); }),
  // 6. UNE MAIN DERRIÈRE MOI
  P("petite", "à quatre ans, sur un muret : la main de son père, ouverte derrière son dos", 6, 0, (c) => { const a = mi(c, "petite"); return MAIN([suit(J(c).m0, a, AGES[0], () => MURET.h).p[0] - 0.14, 0, 0.12], c.p, { flou: 0 }); }),
  P("huit", "à huit ans : la même main", 6, 3, (c) => { const a = mi(c, "huit"); return MAIN([suit(J(c).m1, a, AGES[1], () => MURET.h).p[0], 0, 0.12], c.p, { flou: 0 }); }),
  P("douze", "à douze ans : la même main", 6, 7, (c) => { const a = e(c).fc("douze"); return MAIN([suit(J(c).m2, a, AGES[2], () => MURET.h).p[0], 0, 0.12], 0.5 * c.p, { flou: 0 }); }),
  P("cas", "« au cas où » : elle vacille, la main s'approche, elle se redresse", 6, 11, (c) => { const a = e(c).fc("douze"); return MAIN([suit(J(c).m2, a, AGES[2], () => MURET.h).p[0] + 0.45 * lisse(c.p), 0, 0.12], 0.5 + 0.5 * c.p, { flou: 0 }); }),
  P("soir", "ce soir-là : elle met la table sans une hésitation ; la main est ouverte dans le vide", 6, 14, (c) => MAIN([mel(0.2, 0.42, k01(c.T, e(c).avance, e(c).avance + 0.6)), 0, 0.24], c.p * 0.5, SOIR)),
  P("poche", "il regarde sa main, et la range dans sa poche", 6, 16, (c) => { const k = lisse(c.p); return v(m3([-0.7, 2.05, 8.0], [-0.55, 2.0, 7.3], k), m3([-0.2, 1.55, 0.7], [-0.38, 1.6, 0.8], k), 44, 0.5, 0.52, SOIR); }),
  // 7. PLUS PERSONNE
  P("personne", "le couloir, elle seule, toute droite, vue de loin", 7, 0, (c) => { const k = lisse(c.p); return v([0, 2.1, mel(10.6, 11.2, k)], [0, 1.9, -3.4], 40, 0.5, 0.53, { chaud: -0.02, sat: 0.92, bloom: 0.12, vig: 0.2, flou: 0, expo: 1.16 }); }),
  // 8. VENDUE
  P("court", "elle court entre les étals qu'on replie", 8, 0, (c) => { const m = pied(c, "court"); return v([0.35 - 0.3 * c.p, 2.2, m[2] + 9.6], [m[0] * 0.5, 1.75, m[2]], 46, 0.5, 0.54, { ...SOIR, flou: 0 }); }),
  P("panier", "« Trop tard. Vendue. » : le panier vide, l'étiquette rouge", 8, 5, (c) => { const k = pose(c, 1.1); return v(m3([-0.7, 2.3, 10.6], [0.1, 2.15, 10.2], k), [0.0, 1.62, 0.1], 44, 0.5, 0.55, { ...SOIR, flou: 0.04 }); }),
  P("monsieur", "« Un monsieur. » : grand comme ça", 8, 8, (c) => { const k = lisse(c.p); return v(m3([0.8, 2.1, 10.5], [0.5, 2.05, 10.1], k), m3([0.0, 1.75, 0.2], [0.03, 1.65, 0.3], k), 44, 0.5, 0.55, { ...SOIR, flou: 0.03 }); }),
  P("montre", "« sa montre. » : c'est celle de son père", 8, 13, (c) => { const k = pose(c, 0.7); return v(m3([0.3, 2.0, 9.2], [0.05, 1.9, 8.75], k), [0.02, 1.62, 0.3], 46, 0.5, 0.5, { ...SOIR, flou: 0.05 }); }),
  // 9. CLING
  P("rentre", "elle rentre en courant ; tout au bout du couloir, la nuit à la fenêtre", 9, 0, (c) => { const m = pied(c, "rentre"); return v([-0.25, 2.0, m[2] + 8.6], [m[0], 1.62, m[2]], 44, 0.5, 0.54, { chaud: 0.02, bloom: 0.16, vig: 0.2, flou: 0 }); }),
  P("filet", "la porte de la cuisine : un filet de lumière", 9, 3, (c) => { const k = lisse(c.p); return v(m3([0.9, 2.1, 9.4], [0.6, 2.0, 8.9], k), [0.35, 1.62, 0], 44, 0.5, 0.54, { ...SOIR, vig: 0.2, flou: 0 }); }),
  P("cling", "une assiette sort en roulant, tourne sur sa tranche, se couche : cling", 9, 6, (c) => { const k = lisse(c.p); return v(m3([-0.2, 2.5, 8.4], [0.1, 2.3, 7.8], k), m3([0.4, 1.3, 0.3], [0.4, 1.26, 0.3], k), 44, 0.5, 0.49, { ...SOIR, vig: 0.2, flou: 0.02 }); }),
  // 10. SEPT ASSIETTES
  P("ouvre", "elle pousse la porte", 10, 0, (c) => { const k = pose(c, 0.8); return v(m3([0.5, 2.0, 8.0], [0.2, 1.95, 7.2], k), [0.05, 1.6, -0.6], 44, 0.5, 0.54, { ...SOIR, flou: 0 }); }),
  P("effet", "tout ralentit : son père par terre au milieu des tessons suspendus ; la huitième assiette monte et lui revient dans la main, entière", 10, 2, (c) => { const q = e(c), k = lisse(Math.min(1, (c.T - q.c("effet")) / Math.max(0.5, q.retombe - q.c("effet")))); return v(m3([-0.9, 1.9, 9.8], [0.75, 1.75, 8.9], k), m3([0.05, 1.55, 0.9], [0.12, 1.4, 0.9], k), 45, 0.5, mel(0.53, 0.52, k), { ...SOIR, bloom: 0.2, flou: 0.0 }); }),
  // 11. CHEZ DES GENS
  P("gens", "« Je voulais pas qu'elle parte chez des gens. » : de face, un peu honteux", 11, 0, (c) => { const k = lisse(c.p); return v(m3([0.15, 1.75, 7.6], [0.0, 1.65, 6.9], k), [0.0, 1.22, 0.9], 42, 0.5, 0.5, { ...SOIR, flou: 0.05 }); }),
  P("tienne", "« C'est la tienne. » : il la tend à deux mains", 11, 8, (c) => { const k = pose(c, 0.9); return v(m3([0.4, 1.95, 8.9], [0.0, 1.85, 8.4], k), [-0.62, 1.4, 1.1], 43, 0.5, 0.53, { ...SOIR, flou: 0.03 }); }),
  // 12. IL M'A RATTRAPÉE
  P("reprise", "elle la serre contre elle", 12, 0, (c) => { const k = lisse(c.p); return v(m3([0.5, 2.0, 8.4], [0.1, 1.95, 7.9], k), [-0.4, 1.5, 1.4], 44, 0.5, 0.5, { ...SOIR, flou: 0.05 }); }),
  P("pas", "un seul pas : ses deux pieds s'emmêlent ; tout s'arrête presque", 12, 3, (c) => MAIN([pied(c, "pas")[0], 0, 1.35], 0.4 * c.p, SOIR)),
  P("rattrape", "la main arrive exactement là où elle a toujours été", 12, 7, (c) => MAIN([0.5, 0, 1.35], 0.4 + 0.6 * lisse(c.p), SOIR)),
  // 13. ET TOI ?
  P("question", "le dimanche d'après, tous les trois ; elle trébuche, ils la soulèvent, et nous regardent", 13, 0, (c) => { const k = lisse(c.p), z = pied(c, "qM")[2]; return v(m3([0.4, 2.3, 10.9 + z], [-0.12, 1.95, 9.6 + z], k), [-0.1, 1.6, z], 45, 0.5, 0.5, { flou: 0.02 }); }),
];
