/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — les plans : coupes sur les mots, personnages entiers, un mouvement franc autour de chaque coupe. La caméra reste dans la cabine ou sur le palier, porte ouverte. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { teteDe } from "./acteurs";
import { E } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; chaud?: number; sat?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.25, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.18, contraste: 1.08, bloom: 0.15, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.46, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const G42: { pos: V3; s: V3 } = { pos: [-0.1, 1.95, 7.3], s: [0.1, 1.45, -0.4] };

export const PLANS_ASCENSEUR: PlanGen[] = [
  // 1. C'EST SON COSTUME ?!
  P("s1p1", "le petit noyé dans l'immense costume bleu ; au premier plan, le bouton 10 allumé", 0, 0, (c) => { const k = pose(c, 0.75); return v(m3([-0.28, 1.25, 1.75], [-1.75, 1.75, 1.35], k), m3([-0.5, 0.98, -2.8], [-0.42, 1.12, -2.5], k), mel(48, 52, k), mel(0.36, 0.55, k), mel(0.54, 0.52, k), { flou: mel(0.4, 0.15, k), texte: 1 - k01(c.T, 1.12, 1.3) }); }),
  P("s1p2", "les portes s'ouvrent derrière lui : sa fille, plus grande que lui", 0, 5, (c) => { const k = lisse(c.p); return v(m3([-0.35, 1.3, -6.7], [-0.12, 1.75, -7.0], pose(c, 1.1)), [-0.1, 1.1, -1.2], mel(48, 50, k), 0.5, 0.5, { flou: 0.12 }); }),
  // 2. CINQ MINUTES PLUS TÔT
  P("s2p1", "« J'te jure » : la main levée", 1, 0, (c) => v(plus(G42.pos, [0, 0, -0.5 * pose(c, 0.8)]), G42.s, 50, 0.5, 0.5, { flou: 0.2 })),
  P("s2p2", "le même cadre : papa, quarante-deux ans, l'écran bleu ; il ne la voit pas", 1, 2, (c) => v(plus(G42.pos, [0.25 * lisse(c.p), 0, -0.5 - 0.7 * lisse(c.p)]), G42.s, 50, 0.5, 0.5, { flou: 0.1, chaud: 0.0, sat: 1.08 })),
  P("s2p3", "costume, cravate, téléphone", 1, 9, (c) => { const e = E(N(c)), a = c.T < e.cravate - 0.06, b = !a && c.T < e.tel - 0.06, w = a ? (c.T - e.c("s2p3")) : b ? c.T - e.cravate + 0.06 : c.T - e.tel + 0.06, k = 1 - (1 - Math.min(1, w / 0.7)) ** 3; return a ? v(m3([0.4, 1.5, 2.6], [0.1, 1.6, 2.2], k), [-0.4, 1.5, -2.5], 47, 0.5, 0.47, { flou: 0.2, chaud: 0.0 }) : b ? v(m3([-0.75, 1.75, 1.15], [-0.5, 1.95, 0.75], k), [-0.38, 1.92, -2.4], 46, 0.5, 0.46, { flou: 0.45, chaud: 0.0 }) : v(m3([0.7, 1.75, 2.4], [0.35, 1.8, 1.9], k), [-0.42, 1.5, -2.4], 48, 0.5, 0.47, { flou: 0.35, chaud: 0.0 }); }),
  P("s2p4", "« Il m'avait même pas dit bonjour » : elle baisse la main", 1, 12, (c) => v(m3([0.55, 1.75, 6.9], [0.38, 1.65, 6.3], lisse(c.p)), [0.47, 1.35, 0.6], 50, 0.5, 0.5, { flou: 0.4, chaud: 0.0, sat: 1.05 })),
  // 3. C'EST DES ÂGES
  P("s3p1", "la tour : la cabine monte comme une étincelle", 2, 0, (c) => { const k = lisse(Math.min(1, c.t / 1.25)); return v(m3([3.4, 3.2, 27], [2.6, 9, 33], k), m3([0, 8.5, 0], [0, 17, 0], k), 52, 0.5, 0.5, { flou: 0.02 }); }),
  P("s3p2", "« faut faire gaffe » : ÉTAGES perd deux lettres", 2, 5, (c) => { const e = E(N(c)); return v(plus(m3([0.5, 1.9, 9.1], [0.2, 2.1, 8.5], pose(c, 0.9)), secousse(c.T, 0.03 * fen(c.T, e.lettres + 0.6, e.lettres + 0.66, e.lettres + 0.8, e.lettres + 1.1))), [0.32, 2.35, 0], 51, 0.5, 0.49, { flou: 0.05 }); }),
  P("s3p3", "une mamie entre ; un bébé ressort, le chapeau à voilette de travers", 2, 8, (c) => { const k = k01(c.t, 0.66, 1.05); return v(m3([0.6, 2.0, 7.9], [0.5, 1.15, 5.2], k), m3([0.4, 2.35, 0], [0.38, 1.05, 0], k), 53, 0.5, mel(0.49, 0.47, k), { flou: 0.03 }); }),
  P("s3p4", "un facteur entre ; il ressort, cheveux blancs, ravi", 2, 11, (c) => v(m3([-0.7, 1.6, 7.7], [-0.45, 1.7, 7.3], lisse(c.p)), [0.36, 2.25, 0], 54, 0.5, 0.49, { flou: 0.03 })),
  P("s3p5", "un ado entre ; il ressort avec du ventre et un pull de Noël", 2, 15, (c) => v(m3([1.1, 2.1, 7.8], [0.75, 2.0, 7.2], lisse(c.p)), [0.42, 2.25, 0], 54, 0.5, 0.49, { flou: 0.03 })),
  // 4. LE DIX
  P("s4p1", "papa marche, les yeux dans l'écran", 3, 0, (c) => { const k = lisse(c.p); return v(m3([-0.95, 1.7, 3.6], [-0.2, 1.7, 2.6], k), m3([-0.7, 1.55, -2.3], [0.72, 1.55, -3.2], k), 47, 0.5, 0.47, { flou: 0.15, chaud: 0.0, sat: 1.08 }); }),
  P("s4p2", "sa main part toute seule vers le tableau", 3, 5, (c) => v(m3([0.4, 1.75, 1.35], [0.6, 1.75, 0.95], lisse(c.p)), [1.25, 1.55, -3.7], 48, 0.5, 0.47, { flou: 0.12, chaud: 0.0 })),
  P("s4p3", "le dix : le pouce glisse, il ne regarde pas", 3, 9, (c) => effetCam(c)),
  // 5. LE PETIT
  P("s5p1", "DING : la lumière d'or fait le tour, le miroir le montre à trente, vingt, quinze, dix ans", 4, 0, (c) => effetCam(c)),
  P("s5p2", "les portes s'ouvrent : un petit qui flotte dans le costume de papa", 4, 4, (c) => v(m3([0.4, 1.55, 6.7], [0.3, 1.45, 6.0], lisse(c.p)), [0.26, 1.2, -0.2], 47, 0.5, 0.52, { flou: 0.15 })),
  P("s5p3", "« T'es qui, toi ? »", 4, 13, (c) => { const q = teteDe(N(c), c.T, "petit"); return v(plus(q, m3([0.55, 0.35, 2.6], [0.4, 0.3, 2.25], pose(c, 1))), plus(q, [0, -0.12, 0]), 44, 0.5, 0.42, { flou: 0.6 }); }),
  // 6. LA VOISINE
  P("s6p1", "« Tu… quoi ? » : bouche bée", 5, 0, (c) => v(m3([-0.35, 1.75, -6.7], [-0.1, 1.7, -6.3], pose(c, 0.9)), [0.05, 1.2, -0.6], 49, 0.5, 0.5, { flou: 0.15 })),
  P("s6p2", "« je suis… la voisine » : elle ment très mal", 5, 5, (c) => v(m3([0.35, 1.7, 7.1], [0.0, 1.6, 6.5], lisse(c.p)), [0.06, 1.25, 0.9], 47, 0.5, 0.52, { flou: 0.25 })),
  P("s6p3", "« Tu veux jouer ? Chez moi, y'a personne »", 5, 12, (c) => v(m3([-0.75, 1.45, 6.7], [-0.4, 1.35, 6.1], lisse(c.p)), [0.06, 1.2, 0.9], 47, 0.5, 0.52, { flou: 0.3 })),
  P("s6p4", "« Ils travaillent tous » : il hausse les épaules, les manches claquent", 5, 20, (c) => v(m3([0.5, 1.4, 5.7], [0.3, 1.3, 5.3], lisse(c.p)), [0.14, 1.15, 0.5], 47, 0.5, 0.52, { flou: 0.45 })),
  // 7. ON A TOUT FAIT
  P("s7p1", "« on a joué » : la course dans le couloir", 6, 0, (c) => { const q = teteDe(N(c), c.T, "petit"); return v([mel(0.6, -0.35, c.p), 1.35, q[2] + 5.6], [0.05, 1.15, q[2] - 0.6], 48, 0.5, 0.53, { flou: 0.15 }); }),
  P("s7p2", "on a TOUT fait : bataille d'oreillers, plumes au ralenti", 6, 4, (c) => { const e = E(N(c)); return v(plus(m3([-0.5, 1.5, 11.6], [0.15, 1.45, 11.1], lisse(c.p)), secousse(c.T, 0.05 * fen(c.T, e.bataille - 0.02, e.bataille + 0.03, e.bataille + 0.08, e.bataille + 0.3))), [0, 1.25, 6], 48, 0.5, 0.53, { flou: 0.12 }); }),
  P("s7p3", "les glissades, à plat ventre sur la veste", 6, 8, (c) => { const q = teteDe(N(c), c.T, "petit"), k = pose(c, 1.3); return v([mel(0.5, 0.1, k), mel(1.0, 1.25, k), mel(11.4, 13.4, k)], [mel(0.05, 0.0, k), 0.95, q[2] - 1.3], 48, 0.5, 0.5, { flou: 0.1 }); }),
  P("s7p4", "la cabane en cartons, trois étages, une chaussette pour drapeau", 6, 13, (c) => v(m3([-1.1, 1.3, 14.9], [-0.55, 1.6, 15.5], pose(c, 1.1)), [0, 2.45, 7.6], 48, 0.5, 0.48, { flou: 0.05 })),
  P("s7p5", "la cravate en lasso", 6, 17, (c) => v(m3([-0.1, 1.55, 16.7], [0.2, 1.5, 16.1], lisse(c.p)), [0.18, 1.4, 9.2], 47, 0.5, 0.52, { flou: 0.1 })),
  // 8. SON RIRE
  P("s8p1", "il rit la tête en arrière : le couloir s'allume, porte après porte", 7, 0, (c) => { const k = lisse(c.p); return v(m3([0.45, 1.25, 1.15], [0.1, 1.55, 0.45], k), m3([-0.2, 1.05, 5.4], [-0.1, 1.45, 5.4], k), mel(46, 50, k), 0.5, mel(0.5, 0.52, k), { flou: 0.04 }); }),
  P("s8p2", "elle s'arrête de courir pour l'écouter", 7, 6, (c) => v(m3([-0.2, 1.55, -1.1], [0.12, 1.5, -0.8], lisse(c.p)), [0.12, 1.2, 5], 47, 0.5, 0.52, { flou: 0.3 })),
  // 9. PROMIS
  P("s9p1", "dos à dos dans la cabane, une lampe de poche", 8, 0, (c) => v(m3([0.5, 1.45, 6.7], [0.25, 1.35, 6.2], lisse(c.p)), [0, 1.05, 0], 46, 0.5, 0.52, { flou: 0.3, vig: 0.22 })),
  P("s9p2", "« avec mes enfants » : elle ne dit rien", 8, 5, (c) => v(m3([-0.55, 1.3, 6.3], [-0.3, 1.25, 5.8], lisse(c.p)), [0.03, 1.0, 0], 46, 0.5, 0.52, { flou: 0.4, vig: 0.22 })),
  P("s9p3", "« Promis » : il crache dans sa main et la tend", 8, 13, (c) => v(m3([0.35, 1.35, 6.0], [0.2, 1.3, 5.6], lisse(c.p)), [0, 0.95, 0.1], 46, 0.5, 0.52, { flou: 0.35, vig: 0.22 })),
  P("s9p4", "« Aïe »", 8, 14, (c) => { const e = E(N(c)), k = k01(c.T, e.serre - 0.45, e.serre - 0.05), q = teteDe(N(c), c.T, "maya"); return v(m3(plus(q, [-0.75, 0.05, 2.75]), [0.12, 1.3, 5.6], k), m3(plus(q, [-0.12, -0.18, 0]), [0, 0.95, 0.1], k), mel(44, 46, k), 0.5, mel(0.44, 0.52, k), { flou: mel(0.6, 0.35, k), vig: 0.22 }); }),
  // 10. IL ÉTAIT TARD
  P("s10p1", "la tour, le soir", 9, 0, (c) => { const k = lisse(Math.min(1, c.t / 1.3)); return v(m3([-3.4, 11, 34], [-2.6, 8, 31], k), m3([0, 18, 0], [0, 15, 0], k), 52, 0.5, 0.5, { flou: 0.02 }); }),
  P("s10p2", "il bâille contre son bras ; elle appuie sur le quarante-deux", 9, 3, (c) => v(m3([0.35, 1.7, 1.6], [0.1, 1.65, 1.1], lisse(c.p)), [-0.36, 1.35, -3.9], 49, 0.5, 0.51, { flou: 0.15 })),
  P("s10p3", "« J'avais pas envie » : les portes se ferment sur lui", 9, 8, (c) => v(m3([-0.35, 1.9, 8.4], [0.0, 1.95, 7.6], lisse(c.p)), [0.22, 1.85, 0.3], 48, 0.5, 0.48, { flou: 0.12 })),
  // 11. IL REVIENT
  P("s11p1", "les portes s'ouvrent : la cravate de travers, l'épi tout droit", 10, 0, (c) => v(m3([0.3, 1.8, 7.6], [0.35, 1.75, 6.6], pose(c, 1.5)), [0.3, 1.55, 0], 48, 0.5, 0.51, { flou: 0.1 })),
  P("s11p2", "du chocolat sur la joue", 10, 4, (c) => { const k = pose(c, 1.2); return v(m3([-0.35, 2.3, 3.6], [-0.55, 2.35, 3.2], k), m3([-0.42, 2.0, -0.35], [-0.42, 2.15, -0.35], k), 45, 0.5, 0.44, { flou: 0.45 }); }),
  P("s11p3", "son téléphone sonne", 10, 9, (c) => v(m3([-0.25, 1.75, 7.0], [0.05, 1.7, 6.4], lisse(c.p)), [0.3, 1.5, 0.1], 48, 0.5, 0.51, { flou: 0.15 })),
  P("s11p4", "il l'a regardé… il l'a rangé", 10, 14, (c) => { const e = E(N(c)), k = k01(c.T, e.accroupi - 0.3, e.accroupi + 0.5); return v(m3(m3([0.65, 1.7, 6.6], [0.45, 1.7, 6.2], c.p), [0.35, 1.45, 5.9], k), m3([0.3, 1.5, 0.1], [0.3, 1.3, 0.3], k), 47, 0.5, 0.51, { flou: 0.25 }); }),
  P("s11p5", "« Dis… tu veux jouer ? »", 10, 21, (c) => v(m3([0.05, 1.5, 6.4], [0.2, 1.4, 5.8], lisse(c.p)), [0.34, 1.25, 0.3], 49, 0.5, 0.52, { flou: 0.35 })),
  // 12. ET TOI ?
  P("s12p1", "tous les boutons s'allument ; il reste une place entre eux", 11, 0, (c) => v(m3([0.3, 1.8, 5.2], [0.06, 1.7, 3.9], lisse(Math.min(1, c.p * 1.1))), m3([0.04, 1.6, -2.4], [0.04, 1.68, -2.4], c.p), 52, 0.5, 0.5, { flou: 0.05 })),
];
/** Le pouce sur le dix, puis, au « ding », le tour de lumière. */
function effetCam(c: { T: number; t: number; data: unknown }): EtatA {
  const e = E(N(c as never)), T = c.T;
  if (T < e.ding) { const k = lisse((T - e.c("s4p3")) / 0.7); return v(m3([1.75, 1.5, -2.1], [1.9, 1.35, -2.5], k), [1.93, 1.36, -4.45], 46, 0.5, 0.47, { flou: 0.3, chaud: 0.0 }); }
  const w = T - e.ding, k = lisse(w / 1.75), s = 0.05 * fen(w, 0, 0.04, 0.12, 0.5); return v(plus(m3([-2.12, 1.75, 2.6], [-2.0, 1.5, 2.2], k), secousse(T, s)), m3([-0.26, 1.62, -2.7], [-0.26, 1.35, -2.7], k), 54, 0.5, 0.48, { flou: 0.04 });
}
