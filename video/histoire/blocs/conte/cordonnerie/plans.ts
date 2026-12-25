/** « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { E, EMP } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; chaud?: number; sat?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
type C = { t: number; p: number; T: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
/** Où est quelqu'un (pieds) : la caméra court avec lui. */
const de = (c: C, id: string): V3 => acteurs(N(c as never), c.T).find((a) => a.id === id)?.p ?? [0, 0, 0];
const manon = (c: C): V3 => de(c, "manon");
const SOUV: O = { sat: 0.74, chaud: 0.2, vig: 0.24 };

export const PLANS_CORDONNERIE: PlanGen[] = [
  // 1. MES PIEDS ?!
  P("s1p1", "ses chaussures la tirent dans la pente, talons en avant ; une dame et son chien s'écartent", 0, 0, (c) => { const M = manon(c), k = pose(c, 0.55); return v(plusV(plusV(M, m3([-2.9, 5.7, 9.8], [-2.3, 1.55, 5.0], k)), secousse(c.T, 0.012)), plusV(M, m3([1.6, 1.9, -1.5], [0.3, 1.05, 0.3], k)), mel(52, 50, k), 0.5, 0.47, { flou: 0.05, texte: 1 - k01(c.T, E(N(c)).c("s1p2") - 0.1, E(N(c)).c("s1p2") + 0.1) }); }),
  P("s1p2", "au ras du sol : les baskets trottent, Manon suit derrière", 0, 3, (c) => { const M = manon(c), k = lisse(c.p); return v(plusV(plusV(M, m3([0.75, 0.0, 4.3], [0.35, 0.05, 3.7], k)), secousse(c.T, 0.01)), plusV(M, [0.02, 1.1, 0.2]), 53, 0.5, 0.45, { flou: 0.25 }); }),
  P("s1p3", "« et moi, je suis dedans » : bras croisés, elle dévale quand même", 0, 6, (c) => { const M = manon(c), k = pose(c, 0.8); return v(plusV(M, m3([1.8, 1.7, 5.5], [1.6, 1.7, 4.9], k)), plusV(M, [0, 1.05, 0.2]), 49, 0.5, 0.46, { flou: 0.2 }); }),
  // 2. À GAUCHE
  P("s2p1", "les baskets prennent à gauche, le haut du corps part tout droit", 1, 0, (c) => { const M = manon(c), e = E(N(c)), k = k01(c.T, e.vire - 0.4, e.suitV + 0.1), X = Math.min(3.2, M[0]); const z = M[2] + 5.5 + 0.5 * Math.log(1 + Math.exp((1.7 - M[2]) / 0.5)); return v(m3([X * 0.75 - 2.4, 2.1, z], [-1.7, 2.0, z], k), [X, 1.12, M[2]], 45, 0.5, 0.46, { flou: 0.08 }); }),
  P("s2p2", "« j'ai pas l'choix » : elle hausse les épaules, les pieds trottent", 1, 9, (c) => { const M = manon(c), k = lisse(c.p); return v(plusV(M, m3([-0.9, 1.75, 5.6], [-0.35, 1.7, 5.0], k)), plusV(M, [0, 1.1, 0]), 48, 0.5, 0.46, { flou: 0.4 }); }),
  // 3. MA GRANDE SŒUR
  P("s3p1", "les vieilles baskets serrées contre elle ; elle renifle… oh là là", 2, 0, (c) => v(m3([1.1, 2.0, 6.6], [0.55, 1.85, 5.9], pose(c, 1.4)), [0.42, 1.35, 0.6], 49, 0.5, 0.46, { flou: 0.15 })),
  P("s3p2", "la valise, une main dans les cheveux, un signe à la porte", 2, 6, (c) => { const k = k01(c.T, E(N(c)).part + 0.1, E(N(c)).coucou + 0.4); return v(m3([-0.1, 2.05, 6.9], [-0.9, 2.1, 7.3], k), m3([-0.2, 1.4, 0.5], [0.3, 1.35, -0.5], k), 54, 0.5, 0.46, { flou: 0.1 }); }),
  P("s3p3", "le vélo beaucoup trop grand : dring !", 2, 13, (c) => v(m3([2.6, 1.9, 6.4], [1.9, 1.85, 6.0], lisse(c.p)), [0.2, 1.65, 0.3], 49, 0.5, 0.46, { flou: 0.12 })),
  P("s3p4", "les baskets trouées : un orteil fait coucou", 2, 18, (c) => v(m3([0.25, 1.9, 5.0], [0.1, 1.7, 4.2], pose(c, 1.1)), [0.5, 0.95, -0.2], 48, 0.5, 0.46, { flou: 0.5, focus: mel(4.6, 3.4, pose(c, 1.1)) })),
  // 4. LE CORDONNIER
  P("s4p1", "un seul coup de marteau ; toute la boutique sursaute", 3, 0, (c) => { const e = E(N(c)); return v(plusV(m3([1.5, 2.6, 6.4], [0.75, 2.35, 5.9], pose(c, 0.9)), secousse(c.T, 0.035 * fen(c.T, e.coup, e.coup + 0.02, e.coup + 0.08, e.coup + 0.3))), [0.52, 1.6, -0.2], 53, 0.5, 0.47, { flou: 0.03 }); }),
  P("s4p2", "« Des chaussures, ça se souvient » : il renifle la semelle, ferme les yeux, sourit", 3, 4, (c) => v(m3([-0.2, 2.1, 6.3], [0.25, 2.1, 5.9], lisse(c.p)), [0.53, 1.65, -0.1], 52, 0.5, 0.46, { flou: 0.2 })),
  P("s4p3", "des pas de lumière montent de la semelle", 3, 11, (c) => v(m3([0.9, 1.9, 5.7], [0.35, 1.85, 6.1], lisse(c.p)), [0.52, 1.8, 0], 53, 0.5, 0.46, { flou: 0.08 })),
  // 5. TOUS SES SECRETS
  P("s5p1", "carnet et crayon : elle saute de joie", 4, 0, (c) => v(m3([0.4, 1.75, 8.6], [-0.2, 1.75, 8.0], pose(c, 1.4)), [-0.7, 1.75, 1.2], 49, 0.5, 0.48, { flou: 0.1 })),
  P("s5p2", "les baskets démarrent sans elle", 4, 7, (c) => { const M = manon(c), k = lisse(c.p); return v([M[0] * 0.92 + mel(1.6, 3.0, k), mel(1.7, 1.85, k), M[2] + mel(6.0, 5.6, k)], [M[0] + 0.15, 1.3, M[2]], 49, 0.5, 0.46, { flou: 0.12 }); }),
  // 6. LE CINÉMA, L'AMOUREUX
  P("s6p1", "le cinéma ? elles s'arrêtent pas", 5, 0, (c) => { const M = manon(c), k = lisse(c.p); return v([M[0] + mel(2.8, 2.2, k), mel(2.0, 1.9, k), 6.7], [M[0] + 0.1, 1.55, -0.2], 51, 0.5, 0.48, { flou: 0.02 }); }),
  P("s6p2", "l'amoureux tend une fleur… elles accélèrent", 5, 6, (c) => { const M = manon(c), e = E(N(c)), k = k01(c.T, e.accel + 0.05, e.fc("s6p2")), X = Math.min(M[0], 12.0); return v([X + mel(1.5, 1.0, k), 1.9, mel(7.0, 5.9, k)], [mel(X + 0.4, 12.36, k), 1.4, -0.2], 50, 0.5, 0.46, { flou: 0.1 }); }),
  // 7. DERRIÈRE UN ARBRE
  P("s7p1", "elles ralentissent, sur la pointe… arrêt sec derrière l'arbre", 6, 0, (c) => { const M = manon(c), X = Math.min(3.4, M[0]), e = E(N(c)); return v(plusV([mel(-0.9, -1.55, lisse(c.p)), 1.95, -3.2], secousse(c.T, 0.02 * fen(c.T, e.arret, e.arret + 0.02, e.arret + 0.08, e.arret + 0.25))), [X * 0.8 + 0.15, 1.3, 2.2], 50, 0.5, 0.46, { flou: 0.1 }); }),
  P("s7p2", "contrechamp : en face, SON école ; un bonnet jaune, seul sur le banc", 6, 7, (c) => v(m3([-1.6, 1.75, 6.8], [-1.95, 2.45, 7.8], pose(c, 1.1)), m3([-0.5, 1.6, 1.6], [-0.78, 1.8, 0.2], pose(c, 1.1)), 50, 0.5, 0.46, { flou: 0.0 })),
  // 8. DEUX PIEDS, CREUSÉS
  P("s8p1", "elle baisse les yeux", 7, 0, (c) => v(m3([-1.7, 1.75, -3.3], [-1.2, 2.2, -2.8], lisse(c.p)), m3([0.2, 1.35, 2.0], [0.15, 1.1, 1.8], lisse(c.p)), 49, 0.5, 0.46, { flou: 0.25 })),
  P("s8p2", "deux empreintes dans l'herbe ; les baskets s'y posent, clic, clac", 7, 6, (c) => { const e = E(N(c)), k = k01(c.T, e.c("s8p2"), e.cle2 + 0.2); return v(m3([-1.0, 2.9, -2.5], [-0.75, 3.05, -2.1], k), m3([EMP[0], 0.8, 1.6], [EMP[0], 0.7, 1.2], k), 48, 0.5, 0.45, { flou: 0.15 }); }),
  // 9. AU CP
  P("s9p1", "la récré, couleurs passées : toute seule sur le banc rouge", 8, 0, (c) => v(m3([0.7, 2.1, -14.6], [0.1, 1.9, -14.0], lisse(c.p)), [-1.25, 1.2, -8.2], 48, 0.5, 0.47, { flou: 0.2, ...SOUV })),
  P("s9p2", "« ça va aller » : elle sourit, elle s'en va ; la caméra reste", 8, 8, (c) => { const k = k01(c.T, E(N(c)).sEnVa + 0.2, E(N(c)).fc("s9p2")); return v(m3([-0.5, 1.85, -15.2], [-0.95, 1.65, -13.8], k), m3([-0.05, 1.3, -8.7], [-0.6, 1.15, -8.5], k), 49, 0.5, 0.46, { flou: 0.35, ...SOUV }); }),
  // 10. TOUS LES MATINS
  P("s10p1", "elle partait pas : elle revient sur la pointe, derrière l'arbre", 9, 0, (c) => { const A = de(c, "anais"); return v([mel(-1.9, -1.5, lisse(c.p)), 1.95, -3.2], [A[0] * 0.85 + 0.1, 1.4, 2.0], 50, 0.5, 0.46, { flou: 0.1, ...SOUV }); }),
  P("s10p2", "elle restait là", 9, 3, (c) => v(m3([-1.5, 1.85, -3.3], [-1.2, 1.8, -2.9], lisse(c.p)), [0.42, 1.4, 1.0], 48, 0.5, 0.46, { flou: 0.25, ...SOUV })),
  P("s10p3", "L'EFFET : les saisons tournent, elle est là ; les empreintes d'or ; puis quelqu'un joue avec sa sœur", 9, 6, (c) => {
    const e = E(N(c)), a = k01(c.T, e.c("s10p3"), e.recule), b = lisse(k01(c.T, e.recule - 0.1, e.fille + 0.35)), k = k01(c.T, e.fille + 0.3, e.fc("s10p3"));
    const p0 = m3([-1.2, 1.8, -2.9], [-0.95, 2.6, -3.0], lisse(a)), q0 = m3([0.2, 1.3, 1.0], [0.55, 1.05, 0.9], lisse(a)), p1 = m3([-0.45, 2.85, -13.8], [-0.5, 2.6, -14.2], lisse(k));
    const pos: V3 = [mel(p0[0], p1[0], b), mel(p0[1], p1[1], b) + 0.55 * Math.sin(Math.PI * b), mel(p0[2], p1[2], b)]; return v(pos, m3(q0, [-0.38, 1.1, -6.5], b), mel(50, 51, b), 0.5, mel(0.46, 0.49, b), { flou: mel(0.12, 0.02, b), sat: mel(0.9, 1.2, a), chaud: 0.08, vig: 0.18 });
  }),
  // 11. AU TÉLÉPHONE
  P("s11p1", "« Je l'ai appelée » : l'écran, dans sa main", 10, 0, (c) => v(m3([-0.7, 1.85, 3.2], [-0.62, 1.82, 3.0], lisse(c.p)), [-0.7, 1.5, -4], 46, 0.5, 0.44, { flou: 0.3, focus: 3.1 })),
  P("s11p2", "adossée à l'arbre : « Pourquoi tu m'l'as jamais dit ? »", 10, 3, (c) => v(m3([-0.4, 1.75, 7.2], [0.35, 1.7, 6.2], lisse(c.p)), [0.95, 1.3, 0.8], 47, 0.5, 0.46, { flou: 0.2 })),
  P("s11p3", "l'arbre partage l'image : « T'aurais regardé l'arbre »", 10, 10, (c) => v(m3([0.4, 1.8, 8.3], [0.2, 1.8, 8.0], lisse(c.p)), [0.1, 1.45, 0.2], 50, 0.5, 0.45, { flou: 0.08 })),
  P("s11p4", "« Fallait que tu regardes les autres »", 10, 13, (c) => v(m3([0.2, 1.8, 8.0], [-0.1, 1.78, 7.7], lisse(c.p)), [0.1, 1.45, 0.2], 50, 0.5, 0.45, { flou: 0.12 })),
  // 12. LE PETIT DU CP
  P("s12p1", "ce matin : un petit, tout seul sur le banc ; derrière l'arbre, Manon", 11, 0, (c) => v(m3([-0.1, 2.35, -13.6], [-0.35, 2.15, -12.9], lisse(c.p)), m3([-0.75, 1.4, -7.0], [-0.82, 1.35, -7.4], lisse(c.p)), 47, 0.5, 0.48, { flou: 0.04 })),
  P("s12p2", "les baskets se tournent ; elle regarde ses pieds, puis le petit", 11, 10, (c) => { const e = E(N(c)), k = k01(c.T, e.tourne2 + 0.15, e.tourne2 + 0.75); return v(m3([-0.95, 1.25, -2.6], [-1.05, 1.75, -2.9], k), m3([0.14, 0.95, 1.1], [0.14, 1.3, 1.1], k), 49, 0.5, 0.47, { flou: 0.2 }); }),
  P("s12p3", "« je les ai laissées faire » : elle passe la grille", 11, 15, (c) => { const M = manon(c); return v([mel(0.3, -0.1, lisse(c.p)), mel(2.4, 2.2, lisse(c.p)), -13.8], [mel(-0.98, -0.72, lisse(c.p)), 1.2, mel(M[2], -8.4, 0.4)], 50, 0.5, 0.47, { flou: 0.04 }); }),
  // 13. LA QUESTION
  P("s13p1", "sur le banc rouge, les baskets battent la mesure ; derrière l'arbre, les empreintes d'or", 12, 0, (c) => v(m3([-0.75, 3.55, -15.1], [-0.85, 3.4, -14.3], lisse(c.p)), m3([-0.42, 1.82, -8.2], [-0.42, 1.8, -8.4], lisse(c.p)), 48, 0.5, 0.47, { flou: 0.06 })),
];
