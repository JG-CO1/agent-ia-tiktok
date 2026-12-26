/** « Règle n°38 » (regle-cle) — les plans : une caméra par morceau de phrase, à hauteur d'enfant ; la porte et les gens tiennent entiers dans le cadre. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, viser, type Cam } from "../cam";
import { PEL, PPE } from "./acteurs";
import { BUS, E, HV, N, PAN, PASV, PSE, RAD, VX, k01, lisse, mel, type V3 } from "./histoire";
import { SERRURE, SONNETTE } from "./objets";
import { XE, XP, maisonDe, pointPorte, zElio, zPorte } from "./portes";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.16, contraste: 1.07, bloom: o.bloom ?? 0.14, seuil: 1.9, vignette: o.vig ?? 0.14, ao: 1.0, expo: o.expo ?? 1.04 } } as EtatA; }
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.47, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
type C = { t: number; p: number; T: number; d: number; data: unknown };
const pose = (c: C, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const RUE: O = { chaud: 0.04, sat: 1.2, vig: 0.12 }, SOIR: O = { chaud: 0.1, sat: 1.18, vig: 0.16, bloom: 0.18 }, ECO: O = { chaud: 0.05, sat: 1.18, vig: 0.13 }, NUI: O = { chaud: -0.01, sat: 1.16, vig: 0.18, bloom: 0.2, expo: 1.12, flou: 0.12 }, OR: O = { chaud: 0.08, sat: 1.16, vig: 0.2, bloom: 0.2, expo: 1.08 };

export const PLANS_CLE: PlanGen[] = [
  // ------ l'accroche
  P("traverse", "Elio traverse, une porte bleue traverse derrière lui", 0, 0, (c) => { const k = lisse(Math.min(1, c.p * 1.05)); return v([mel(-0.9, 0.55, k), mel(1.5, 1.7, k), mel(9.4, 8.2, k)], [0.12, 1.72, zElio(N(c), c.T) - 0.9], 46, 0.5, 0.56, { ...RUE, texte: 1, flou: 0.08 }); }),
  P("pieds", "Ses deux petits pieds de bois ; puis il court, elle court", 0, 3, (c) => {
    const d = N(c), e = E(d);
    if (c.T < e.court) { const z = zPorte(d, c.T); return v([XP - 0.75, 0.5, z + 3.1], [XP - 0.3, 0.72, z + 0.25], 50, 0.5, 0.5, { ...RUE, texte: 1, flou: 0.25 }); }
    const u = c.T - e.court, z = zElio(d, c.T) - 0.9, k = lisse(Math.min(1, u / 0.9)); return v([mel(-1.9, 1.5, k), mel(0.85, 1.25, k), z + 7.6], [0.1, 1.7, z], 48, 0.5, 0.56, { ...RUE, texte: 1 - k01(c.T, e.fc("pieds") - 0.4, e.fc("pieds") - 0.12), flou: 0.08 });
  }),
  // ------ la règle
  P("panneau", "Règle n°38", 1, 0, (c) => { const k = pose(c, 1.0), q = lisse(c.p); return v([mel(5.6, 6.9, k) + 0.3 * q, mel(1.2, 1.7, k), mel(7.4, 6.5, k) - 0.6 * q], [PAN[0] + 0.02, 2.05, PAN[2] + 0.3], 47, 0.5, 0.5, RUE); }),
  P("monsieur", "Il jette une vieille clé et regarde à gauche, à droite", 1, 7, (c) => v(m3([8.3, 1.6, 3.9], [8.9, 1.7, 3.0], lisse(c.p)), [9.15, 1.7, -4.9], 45, 0.5, 0.48, { ...RUE, flou: 0.3 })),
  P("portail", "Un portail de jardin l'attendait au coin de la rue", 1, 13, (c) => { const k = k01(c.T, E(N(c)).sort - 0.5, E(N(c)).sort); return v([mel(10.4, 11.9, k), 1.75, mel(4.6, 4.9, k)], [mel(10.7, 12.1, k), 1.75, -4.6], 47, 0.5, 0.49, { ...RUE, flou: 0.15 }); }),
  // ------ la prof
  P("prof", "Ma prof a jeté la clé des toilettes", 2, 0, (c) => v(m3([17.3, 1.75, 2.4], [17.8, 1.85, 1.8], lisse(c.p)), [BUS[0] - 0.5, 1.75, BUS[2] + 0.4], 46, 0.5, 0.49, { ...RUE, flou: 0.25 })),
  P("arret", "Elles l'attendent à l'arrêt de bus", 2, 8, (c) => { const k = pose(c, 0.8); return v([mel(19.8, 18.3, k), mel(1.3, 1.75, k), mel(4.2, 4.0, k) - 0.4 * lisse(c.p)], [BUS[0] - 0.05, 1.95, BUS[2] + 0.4], 47, 0.5, 0.5, RUE); }),
  // ------ il a jeté la sienne
  P("lance", "Moi, j'ai jeté la clé de notre ancienne maison", 3, 0, (c) => { const e = E(N(c)), k = k01(c.T, e.lache, e.lache + 0.9); return v([mel(-1.2, 0.9, lisse(c.p)), mel(1.6, 1.1, k), 7.6], [0.05, mel(1.55, 2.35, k), 0.2], mel(45, 50, k), 0.5, 0.52, SOIR); }),
  P("demenage", "On venait de déménager", 3, 9, (c) => v(m3([1.9, 2.2, 7.0], [1.2, 2.1, 6.4], lisse(c.p)), [0.62, 1.95, -2.2], 50, 0.5, 0.5, { ...SOIR, flou: 0.06 })),
  P("colere", "J'étais en colère", 3, 13, (c) => v(m3([-0.5, 1.35, 5.9], [-0.1, 1.45, 5.3], pose(c, 0.9)), [0.05, 1.28, -0.3], 45, 0.5, 0.47, { ...SOIR, flou: 0.35 })),
  // ------ et lundi, elle était là
  P("seuil", "Et lundi, elle était là", 4, 0, (c) => { const k = k01(c.T, E(N(c)).voit - 0.35, E(N(c)).voit); return v([mel(-9.6, -8.5, k), 1.75, mel(3.4, 4.5, k)], [mel(-9.1, -8.5, k), 1.85, -5.0], 46, 0.5, 0.5, RUE); }),
  P("serrure", "La clé dessus, et une algue", 4, 5, (c) => { const s = pointPorte(N(c), c.T, SERRURE), q = lisse(c.p); return v([s[0] - 0.75 + 0.25 * q, s[1] + 0.35, s[2] + mel(2.5, 2.1, q)], [s[0] - 0.1, s[1] + 0.02, s[2]], 42, 0.54, 0.44, { ...RUE, flou: 0.6 }); }),
  P("ecole", "Elle m'a suivi à l'école", 4, 9, (c) => { const z = 1.2 * c.t; return v([mel(0.5, -0.15, lisse(c.p)), 1.7, 5.0 + 0.55 * z], [0.08, 1.8, -5.2 + z], 45, 0.5, 0.5, { ...ECO, flou: 0.15 }); }),
  P("feu", "Elle m'a attendu au feu rouge", 4, 14, (c) => v(m3([0.7, 1.45, 5.2], [1.15, 1.6, 4.5], pose(c, 1.1)), [1.05, 1.9, -4.8], 47, 0.5, 0.5, RUE)),
  P("cantine", "Elle a fait la queue à la cantine", 4, 20, (c) => v(m3([-1.4, 1.95, 8.5], [-0.2, 2.0, 7.9], lisse(c.p)), [-0.62, 1.9, 0], 46, 0.5, 0.5, { ...ECO, flou: 0.12 })),
  P("ascenseur", "Elle a pris l'ascenseur", 4, 28, (c) => v([0, 1.9, mel(8.4, 7.4, lisse(c.p))], [0, 2.1, -1.0], 46, 0.5, 0.5, { ...ECO, flou: 0.08 })),
  // ------ elle a frappé
  P("nuit", "Et hier soir", 5, 0, (c) => v(m3([-0.9, 1.75, 11.0], [-0.55, 1.8, 10.7], lisse(c.p)), [-0.22, 1.85, 3.4], 49, 0.5, 0.5, NUI)),
  P("coups", "Elle a frappé", 5, 3, (c) => { const k = k01(c.T, E(N(c)).toc[0] - 0.05, E(N(c)).toc[1]); return v([mel(1.0, 0.45, k), mel(1.5, 1.6, k), mel(10.9, 10.4, k)], [-0.12, 1.85, 3.4], 47, 0.5, 0.5, NUI); }),
  P("ouvre", "J'ai ouvert", 6, 0, (c) => v(m3([2.5, 1.9, 8.2], [1.9, 1.9, 7.3], lisse(c.p)), [0.15, 1.85, 0.5], 46, 0.5, 0.5, { ...NUI, bloom: 0.26, chaud: 0.03 })),
  P("chambre", "Derrière, il y avait ma chambre", 6, 2, (c) => v(m3([0.12, 1.75, -5.9], [0.45, 1.85, -6.7], lisse(c.p)), [0.02, 1.8, -0.4], 56, 0.5, 0.5, { ...OR, flou: 0.06 })),
  P("fusees", "Mes fusées bleues sur les murs", 6, 6, (c) => v(m3([0.35, 1.5, -5.4], [0.05, 1.8, -5.1], lisse(c.p)), [1.72, 2.05, -0.8], 50, 0.5, 0.52, { ...OR, flou: 0.1 })),
  P("petit", "Et un petit garçon", 6, 11, (c) => v(m3([0.95, 1.85, 2.9], [0.72, 1.8, 1.7], lisse(c.p)), [-0.62, 1.4, -2.9], 47, 0.5, 0.49, { ...OR, flou: 0.15 })),
  P("noir", "Assis dans le noir", 6, 15, (c) => v(m3([-0.55, 1.35, -0.35], [-0.8, 1.3, -0.85], lisse(c.p)), [PPE[0], 1.05, PPE[2] + 0.3], 48, 0.5, 0.48, { ...OR, flou: 0.4 })),
  // ------ un bruit dans le mur
  P("maison", "C'est ta maison ?", 7, 0, (c) => v(m3([-1.55, 1.6, 0.0 - 0.45], [-1.75, 1.55, -0.6], lisse(c.p)), [(PPE[0] + PEL[0]) / 2 - 0.02, 1.32, PPE[2]], 62, 0.5, 0.47, { ...OR, flou: 0.25 })),
  P("bruit", "La nuit, y'a un bruit dans le mur", 7, 4, (c) => v(m3([-0.55, 1.45, -0.7], [-0.8, 1.4, -1.0], lisse(c.p)), [PPE[0] - 0.25, 1.25, PPE[2]], 58, 0.5, 0.47, { ...OR, flou: 0.35 })),
  // ------ par cœur
  P("ecoute", "J'ai écouté", 8, 0, (c) => v(m3([0.6, 1.75, -0.5], [0.8, 1.7, -0.75], lisse(c.p)), [RAD[0] - 0.02, 1.28, RAD[2] + 0.5], 58, 0.5, 0.49, { ...OR, flou: 0.12 })),
  P("coeur", "Ce bruit, je le connais par cœur", 8, 2, (c) => { const e = E(N(c)), k = k01(c.T, e.ferme - 0.35, e.ferme + 0.35); return v([mel(0.5, 0.45, k), mel(1.85, 1.95, k), mel(-2.7, -4.2, k)], [mel(0.3, -0.05, k), mel(1.35, 1.72, k), RAD[2] + 0.6], 46, 0.5, 0.46, { ...OR, flou: 0.35 }); }),
  // ------ bonne nuit, radiateur
  P("radiateur", "C'est le radiateur", 9, 0, (c) => v(m3([1.5, 1.6, -0.7], [1.25, 1.65, -0.9], lisse(c.p)), [RAD[0] - 0.02, 1.28, RAD[2] + 0.5], 57, 0.5, 0.49, { ...OR, flou: 0.15 })),
  P("dire", "Il fait ça pour dire bonne nuit", 9, 3, (c) => v(m3([0.35, 1.6, -1.2], [0.7, 1.55, -1.7], lisse(c.p)), [RAD[0] - 0.05, 1.35, RAD[2] + 0.5], 60, 0.5, 0.48, { ...OR, flou: 0.25 })),
  P("bonnenuit", "Bonne nuit, radiateur", 9, 10, (c) => v(m3([1.35, 1.35, -1.1], [1.1, 1.45, -1.5], lisse(c.p)), [RAD[0] + 0.02, 1.28, RAD[2] + 0.5], 60, 0.5, 0.48, { ...OR, flou: 0.25 })),
  // ------ la clé, puis l'effet
  P("donne", "La clé, je la lui ai donnée", 10, 0, (c) => { const k = k01(c.T, E(N(c)).cle - 0.5, E(N(c)).cle + 0.15); return v(m3([0.2, 1.75, -6.9], [0.1, 1.6, -5.9], k), [-0.05, mel(1.35, 1.3, k), -1.8], 48, 0.5, 0.49, { ...OR, flou: 0.25 }); }),
  P("effet", "Derrière la porte, toute la maison se déplie, et s'en va", 10, 6, (c) => { const e = E(N(c)), m = maisonDe(N(c), c.T), k = k01(c.T, e.c("effet"), e.complete), q = k01(c.T, e.part, e.fc("effet")), x = m ? m.p[0] : -8.4; return v([mel(-9.6, -9.1, k) + 1.2 * q, mel(1.6, 2.5, k), mel(12.5, 17.2, k) - 0.4 * q], [mel(-9.3, -8.6, k) + 0.62 * (x + 8.4), mel(2.0, 4.1, k), -0.6], mel(46, 50, k), 0.5, 0.5, { ...NUI, bloom: 0.24, flou: 0.05, expo: 1.14 }); }),
  // ------ ce soir
  P("soir", "Ce soir, dans ma nouvelle chambre", 11, 3, (c) => v(m3([0.75, 3.35, 4.6], [0.55, 3.1, 3.9], lisse(c.p)), [0.3, 1.75, -2.7], 47, 0.5, 0.5, NUI)),
  P("assis", "Un bruit dans le mur", 11, 10, (c) => v(m3([-0.1, 2.5, 3.6], [0.15, 2.4, 3.2], lisse(c.p)), [0.42, 1.85, -2.7], 48, 0.5, 0.5, NUI)),
  P("chute", "Bonne nuit, radiateur", 11, 14, (c) => v(m3([0.3, 2.9, 2.2], [0.05, 2.8, 1.5], lisse(c.p)), [-0.12, 1.5, -2.9], 46, 0.5, 0.47, { ...NUI, flou: 0.2 })),
  // ------ l'appel, demain, la question
  P("abonne", "Abonne-toi : dring", 12, 0, (c) => { const s = pointPorte(N(c), c.T, SONNETTE, false), k = lisse(c.p); return v([s[0] - 0.55 + 0.15 * k, s[1] + 0.12, s[2] + mel(3.5, 3.15, k)], s, 44, 0.66, 0.36, { ...RUE, flou: 0.4 }); }),
  P("demain", "Demain, règle n°39", 12, 6, (c) => { const k = pose(c, 0.9); return v([mel(7.7, 6.6, k), mel(1.3, 1.7, k), mel(7.0, 6.2, k) - 0.4 * lisse(c.p)], [PAN[0] - 0.1, 2.05, PAN[2] + 0.3], 47, 0.5, 0.5, RUE); }),
  P("question", "Et toi, c'est quoi la maison qui te manque ?", 12, 9, (c) => v(m3([0.75, HV + 2.75, 7.0], [0.45, HV + 2.6, 6.3], lisse(c.p)), [-0.05, HV + 0.95, 0.4], 47, 0.5, 0.46, { ...NUI, chaud: 0.04, flou: 0.05 })),
];
void XE; void PSE; void PASV; void VX;
