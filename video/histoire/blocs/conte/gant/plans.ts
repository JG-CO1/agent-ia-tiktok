/** « Règle n°35 » (regle-gant) — les plans : une caméra par morceau de phrase, au ras de la neige quand il tire, posée quand on parle de la main. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, viser, type Cam } from "../cam";
import { unDe } from "./acteurs";
import { E, J_CHAINE, J_G3, J_SOIR, MAN, PAN, PAN2, RACK, k01, lisse, mel, parcouru, N, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.16, contraste: 1.07, bloom: o.bloom ?? 0.14, seuil: 1.9, vignette: o.vig ?? 0.14, ao: 1.0, expo: o.expo ?? 1.04 } } as EtatA; }
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.47, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
type C = { t: number; p: number; T: number; d: number; data: unknown };
const pose = (c: C, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const ou = (c: C, id = "ines"): V3 => unDe(N(c), id, c.T)?.p ?? [0, 0, 0];
const NEIGE: O = { chaud: 0.05, sat: 1.2 }, CUIS: O = { chaud: 0.08, sat: 1.16, vig: 0.2, bloom: 0.16, expo: 1.08 }, FOIRE: O = { chaud: 0.06, sat: 1.22, vig: 0.18, bloom: 0.24, expo: 1.1 }, SOIR: O = { chaud: 0.05, sat: 1.2, vig: 0.17, bloom: 0.22, expo: 1.1 };

export const PLANS_GANT: PlanGen[] = [
  // ------ l'accroche
  P("saut", "Le gant saute de la grille et l'arrache", 0, 0, (c) => { const p = ou(c), k = pose(c, 0.9), s: V3 = [p[0] + 0.42, 1.12, p[2]]; return v([p[0] + mel(2.6, 1.5, k), mel(0.42, 0.62, k), p[2] + mel(4.4, 5.5, k)], s, 47, 0.5, 0.525, { ...NEIGE, texte: 1, flou: 0.3 }); }),
  P("dedans", "Elle regarde dedans : personne", 0, 3, (c) => v(m3([3.5, 2.75, 6.3], [3.15, 2.7, 5.7], lisse(c.p)), [2.8, 1.42, 2.2], 40, 0.5, 0.48, { ...NEIGE, texte: 1, flou: 0.4 })),
  P("tire", "Il la tire de plus belle", 0, 8, (c) => { const p = ou(c), k = c.p; return v([p[0] + mel(3.0, 2.3, k), mel(0.7, 0.9, k), p[2] + mel(5.2, 4.6, k)], [p[0] + 0.35, 1.12, p[2] + 0.35], 46, 0.5, 0.53, { ...NEIGE, texte: 1 - k01(c.t, 0.15, 0.4), flou: 0.3 }); }),
  // ------ la règle
  P("panneau", "Règle n°35", 1, 0, (c) => { const k = pose(c, 1.1), q = lisse(c.p); return v([PAN[0] + mel(-1.7, 0.35, k) + 0.3 * q, mel(0.9, 1.25, k), PAN[2] + mel(8.6, 7.6, k) - 0.35 * q], [PAN[0] + 0.05, 2.35, PAN[2] + 1.0], 47, 0.5, 0.48, NEIGE); }),
  P("interdit", "Tout seul sur sa pointe", 1, 7, (c) => { const k = lisse(c.p); return v([mel(-7.6, -6.1, k), mel(2.0, 1.85, k), mel(4.6, 3.6, k)], [mel(-6.6, -6.0, k), 1.42, 0], 42, 0.5, 0.47, { ...NEIGE, flou: 0.35 }); }),
  P("guide", "C'est lui qui te guide", 1, 14, (c) => { const k = lisse(c.p); return v([mel(-1.0, 0.7, k), mel(1.4, 1.7, k), mel(8.0, 9.7, k)], [0.1, 1.45, mel(0.4, 2.6, k)], 45, 0.5, 0.58, NEIGE); }),
  // ------ le rouge
  P("rouge", "Nez à nez", 2, 0, (c) => v(m3([-0.5, 1.75, -4.9], [-0.15, 1.6, -4.3], lisse(c.p)), [1.62, 1.15, 0.35], 42, 0.5, 0.555, { ...NEIGE, flou: 0.4 })),
  P("grille", "Accroché à la grille du parc", 2, 6, (c) => { const k = lisse(c.p); return v([mel(6.4, 5.2, k), mel(2.3, 1.9, k), mel(5.6, 5.0, k)], [mel(1.9, 1.7, k), 1.15, 0.3], 43, 0.5, 0.55, NEIGE); }),
  P("doigt", "Un doigt dedans, et il tire", 2, 12, (c) => { const e = E(N(c)), p = ou(c), k = k01(c.T, e.tire + 0.04, e.tire + 0.5), a: V3 = m3([0.05, 1.5, -4.2], [0.25, 1.4, -3.8], k01(c.T, e.c("doigt"), e.tire)), b: V3 = [p[0] - 0.4, 0.95, -4.2]; return v(m3(a, b, k), m3([1.62, 1.12, 0.35], [p[0] + 0.45, 1.05, p[2]], k), mel(42, 47, k), 0.5, 0.5, { ...NEIGE, flou: 0.35 }); }),
  // ------ d'habitude
  P("poche", "Une poche", 3, 0, (c) => { const e = E(N(c)), k = k01(c.T, e.c("poche"), e.plonge); return v(m3([-0.7, 1.1, 7.7], [0.3, 1.75, 7.0], k), m3([0.1, 1.4, 0.8], [0.55, 1.6, 0.5], k), 45, 0.5, 0.48, NEIGE); }),
  P("manteau", "Un porte-manteau", 3, 7, (c) => v(m3([-2.2, 1.4, 10.4], [-2.8, 1.6, 9.8], pose(c, 0.9)), [-3.2, 1.55, 2.6], 44, 0.5, 0.53, NEIGE)),
  P("ville", "Toute la ville", 3, 9, (c) => { const p = ou(c), k = lisse(c.p); return v([p[0] + mel(5.6, 9.4, k), mel(5.2, 8.6, k), p[2] + mel(2.0, 1.3, k)], [p[0] + 0.5, 1.2, p[2]], mel(46, 53, k), 0.5, mel(0.56, 0.6, k), { ...NEIGE, flou: 0.1 }); }),
  // ------ il cherche
  P("ecole", "La vieille école", 4, 0, (c) => v(m3([3.4, 1.5, 7.2], [2.7, 1.7, 6.5], pose(c, 1.2)), [-0.62, 1.45, -0.1], 46, 0.5, 0.53, NEIGE)),
  P("pont", "Le pont", 4, 3, (c) => { const p = ou(c); return v([p[0] + mel(2.6, 2.1, c.p), 1.5, 6.3], [p[0] + 0.45, 1.2, 0.1], 46, 0.5, 0.565, NEIGE); }),
  P("foire0", "La place de la foire : il tremble", 4, 5, (c) => { const e = E(N(c)), k = k01(c.T, e.toc3, e.tremble + 1.3), q = pose(c, 1.2); return v([mel(mel(4.2, 3.0, q), 1.9, k), mel(2.0, 1.45, k), mel(mel(8.6, 7.8, q), 6.7, k)], [mel(-0.3, -0.05, k), mel(1.85, 1.3, k), 0.5], mel(48, 44, k), 0.5, mel(0.52, 0.5, k), { ...NEIGE, sat: 1.12 }); }),
  P("repart", "Il repart plus vite", 4, 14, (c) => { const p = ou(c), k = pose(c, 1.0); return v([p[0] + mel(1.0, 2.0, k), 0.75, p[2] + mel(4.8, 5.6, k)], [p[0] + 0.3, 1.12, p[2] + 0.3], 46, 0.5, 0.585, { ...NEIGE, sat: 1.12, flou: 0.3 }); }),
  // ------ chez moi
  P("portail", "Chez moi", 5, 0, (c) => { const e = E(N(c)), k = k01(c.T, e.c("portail"), e.freine + 0.2), q = k01(c.T, e.moi - 0.3, e.fc("portail")); return v([mel(-2.4, 1.1, k) + 0.3 * q, 1.7, mel(8.0, 7.4, k) - 0.6 * q], [mel(-2.0, 0.05, k), mel(1.75, 1.6, q), 0], 47, 0.5, 0.53, { chaud: 0.06, sat: 1.18, vig: 0.17, bloom: 0.18, expo: 1.08 }); }),
  P("cuisine", "Devant papi", 5, 6, (c) => { const k = lisse(c.p); return v([mel(1.2, 0.7, k), mel(2.4, 2.2, k), mel(8.8, 8.2, k)], [-0.45, 1.6, -0.4], 46, 0.5, 0.53, CUIS); }),
  // ------ jamais la main
  P("piscine", "À la piscine, un bâton", 6, 0, (c) => v(m3([-1.5, 1.45, 9.2], [-0.8, 1.35, 8.7], lisse(c.p)), [0.0, 1.0, 0.5], 46, 0.5, 0.48, { chaud: 0.02, sat: 1.18, bloom: 0.16 })),
  P("photo", "Sur la photo, à personne", 6, 7, (c) => v(m3([0.3, 1.95, 14.2], [0.05, 1.85, 13.3], pose(c, 0.9)), [0, 1.8, 0], 41, 0.5, 0.53, { chaud: 0.12, sat: 1.05, vig: 0.24, flou: 0.05 })),
  P("pieton", "Même pas pour traverser", 6, 9, (c) => v(m3([0.4, 1.5, 5.6], [0.15, 1.7, 5.0], lisse(c.p)), [0.18, 1.45, -2.9], 45, 0.5, 0.53, { chaud: 0.14, sat: 1.08, vig: 0.2 })),
  // ------ trop grande
  P("table", "Il trotte sur la toile cirée", 7, 0, (c) => { const k = lisse(c.p); return v([mel(1.0, 0.1, k), mel(2.5, 2.35, k), mel(7.0, 6.5, k)], [-0.12, 1.5, -0.5], 46, 0.5, 0.52, CUIS); }),
  P("glisse", "Dans sa main", 7, 7, (c) => { const k = lisse(c.p); return v([mel(-1.3, -0.8, k), mel(3.1, 3.0, k), mel(6.6, 6.0, k)], [-0.14, 1.5, -0.6], 46, 0.5, 0.5, { ...CUIS, flou: 0.22 }); }),
  P("trop", "Bien trop grande", 7, 14, (c) => { const k = lisse(c.p); return v([mel(1.3, 0.8, k), mel(2.1, 2.15, k), mel(5.8, 5.2, k)], [0.42, 1.62, -0.7], 46, 0.5, 0.52, CUIS); }),
  // ------ L'EFFET
  P("foire", "La foire se rallume autour de la table", 8, 3, (c) => { const e = E(N(c)); if (c.T < e.bascule) return v([0.8, 2.15, 5.2], [0.42, 1.62, -0.7], 46, 0.5, 0.52, CUIS); /* même cadre que la fin de « trop » : pas de saut */ const k = k01(c.T, e.bascule, e.pousse + 0.3); return v([mel(0.6, 0.12, k), mel(1.45, 1.6, k), mel(8.2, 11.2, k)], [mel(0.22, 0.16, k), mel(2.0, 2.3, k), 0.6], 46, 0.5, mel(0.46, 0.485, k), { ...FOIRE, flou: 0.12, focus: mel(6.4, 8.2, k) }); }),
  P("seconde", "Une seconde", 8, 14, (c) => { const k = lisse(c.p); return v([mel(0.55, 0.3, k), mel(0.52, 0.46, k), mel(11.0, 10.4, k)], [0.1, 1.42, 3.1], 45, 0.5, 0.6, { ...FOIRE, flou: 0.3, sat: 1.12, vig: 0.24 }); }),
  // ------ trois heures
  P("retrouve", "Et tu l'as retrouvé ?", 9, 0, (c) => { const k = lisse(c.p); return v([mel(2.0, 1.6, k), 2.3, mel(6.8, 6.5, k)], [-0.06, 1.6, -0.7], 46, 0.5, 0.51, CUIS); }),
  P("heures", "Derrière les gaufres, du sucre partout", 9, 5, (c) => { const k = lisse(c.p); return v([mel(-1.1, 0.1, k), mel(1.5, 1.35, k), mel(7.7, 7.1, k)], [-0.32, 1.3, 0.3], 43, 0.5, 0.545, FOIRE); }),
  P("moinon", "Moi, non", 9, 12, (c) => { const k = lisse(c.p); return v([mel(-1.3, -0.9, k), mel(1.35, 1.25, k), mel(6.3, 5.8, k)], [-0.3, 1.05, 1.0], 42, 0.5, 0.52, { ...FOIRE, sat: 1.1 }); }),
  // ------ je lâche personne
  P("personne", "Ses deux mains à plat", 10, 0, (c) => { const k = lisse(c.p); return v([mel(0.3, 0.5, k), mel(2.5, 2.35, k), mel(6.2, 5.3, k)], [0.24, 1.6, -0.9], 46, 0.5, 0.49, CUIS); }),
  P("lache", "Je lâche personne", 10, 5, (c) => { const k = lisse(c.p); return v([mel(-2.0, -1.6, k), mel(2.35, 2.25, k), mel(6.8, 6.3, k)], [-0.12, 1.6, -0.7], 46, 0.5, 0.52, CUIS); }),
  // ------ la main
  P("autre", "Pas l'autre gant", 11, 0, (c) => { const k = lisse(c.p); return v([mel(-0.5, -0.9, k), mel(2.2, 2.1, k), mel(6.8, 6.4, k)], [-0.25, 1.6, -0.75], 47, 0.5, 0.52, CUIS); }),
  P("cherche", "Ça cherche la main", 11, 7, (c) => { const k = lisse(c.p); return v([mel(1.3, 0.8, k), mel(1.95, 1.9, k), mel(6.9, 6.5, k)], [-0.1, 1.58, -0.7], 46, 0.5, 0.52, { ...CUIS, flou: 0.22 }); }),
  P("lamain", "Elle a pris la sienne", 11, 11, (c) => { const e = E(N(c)), k = k01(c.T, e.c("lamain"), e.ferme + 0.7); return v([mel(-0.35, -0.42, k), mel(2.7, 2.8, k), mel(6.9, 6.0, k)], [-0.13, 1.6, -0.8], 46, 0.5, 0.48, { ...CUIS, flou: 0.25 }); }),
  // ------ on a traversé
  P("soir", "On a traversé la rue", 12, 0, (c) => { const d = N(c), z = -8.5 + parcouru(J_SOIR(d), c.T), k = lisse(c.p); return v([mel(-1.3, 0.8, k), mel(1.35, 1.6, k), z + mel(8.7, 7.9, k)], [0.2, 1.45, z], 45, 0.5, 0.53, SOIR); }),
  P("chaine", "Toute la ville", 12, 10, (c) => { const d = N(c), z = -8 + parcouru(J_CHAINE(d), c.T), k = lisse(c.p); return v([mel(0.6, -0.2, k), mel(2.6, 4.9, k), z + mel(7.4, 9.2, k)], [0, mel(1.6, 1.5, k), z - mel(0.4, 2.2, k)], 47, 0.5, mel(0.53, 0.54, k), { ...SOIR, flou: 0.1 }); }),
  // ------ abonnement, demain, question
  P("abonne", "La moufle fait signe", 13, 0, (c) => { const k = pose(c, 1.0); return v([mel(-1.9, -0.7, k), mel(1.6, 1.9, k), mel(12.2, 11.5, k)], [0.05, 1.5, 2.6], 45, 0.5, 0.595, { ...SOIR, focus: 9 }); }),
  P("demain", "Règle n°36", 13, 6, (c) => { const k = pose(c, 0.9), q = lisse(c.p); return v([PAN2[0] + mel(1.9, 0.35, k) - 0.2 * q, mel(1.5, 1.7, k), mel(12.6, 12.0, k) - 0.35 * q], [0.05, 2.55, 2.0], 45, 0.5, 0.5, SOIR); }),
  P("question", "Quelle main tu lâcheras jamais ?", 13, 9, (c) => { const k = lisse(c.p); return v([mel(-0.9, 0.35, k), mel(1.9, 2.0, k), mel(9.8, 8.9, k)], [0.2, 1.62, 1.2], 44, 0.5, 0.535, { ...SOIR, flou: 0.28 }); }),
];
void MAN; void RACK; void J_G3;
