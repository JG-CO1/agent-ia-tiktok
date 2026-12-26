/**
 * Lieu « nuit » : les décors fixes. La nuit = le décor même du soir (`../enterrement`, en lecture : cercueil fermé posé bas, chevalet, pelle plantée), plus le coin de la petite tombe :
 * la margelle où maman a rangé une paire de moufles par hiver, la porte du dos de la chapelle entrouverte, la borne où Armand s'assoit. Les dimanches : le même coin aux quatre saisons. PUR.
 */
import { bx, cy, fondre, liste, type ListeO } from "../../../atelier/dessin";
import { PI, mel, tr, type M4, type V3 } from "../../../fleurs/poses";
import { MOUFLE, PIERRE, PIERRE2, PETITE, PORTE_DOS, arrosoir, cimetiere, moufles } from "../../commun";
import { fixe as fixeSoir } from "../enterrement/decor";
import { fixe as fixeMaison } from "../maison/decor";
import type { Ou } from "./coupe";

// ------------------------------------------------------------------ La margelle et ses moufles
export const N_PAIRES = 12;
/** Taille de la paire `i` : de la main d'un bébé à la sienne. */
export const tailleP = (i: number): number => mel(0.35, 1, i / (N_PAIRES - 1));
const XP: number[] = (() => { const R: number[] = []; let x = 3.86; for (let i = 0; i < N_PAIRES; i++) { const w = 0.94 * tailleP(i) + 0.07; R.push(x - w / 2); x -= w; } return R; })();
/** La margelle : dessus en pente douce vers nous, au pied du mur de lierre ; elle part de la petite pierre et file vers l'ouest. */
export const MARG = { x0: XP[N_PAIRES - 1] - 0.75, x1: 4.06, z: -32.82, y: 0.36, a: 0.3 };
const usee = (i: number): string => { const k = i / (N_PAIRES - 1), a = [0xc2, 0x78, 0x72], b = [0xc8, 0x30, 0x2e]; return "#" + a.map((v, j) => Math.round(mel(v, b[j], Math.min(1, k * 1.25))).toString(16).padStart(2, "0")).join(""); };
/** Repère d'une paire posée (doigts vers le mur, manchettes vers nous). */
export const repereP = (i: number): M4 => tr(null, [XP[i], MARG.y + 0.005, MARG.z], [MARG.a, PI + 0.06 * Math.sin(i * 5), 0], undefined, "XYZ");
export const xPaire = (i: number): number => XP[i];
/** Milieu d'une paire, en monde. */
export const lieuP = (i: number): V3 => [XP[i], MARG.y + 0.12, MARG.z];
export function paires(L: ListeO, n: number, de = 0): void { for (let i = de; i < n; i++) moufles(L, repereP(i), tailleP(i), i === N_PAIRES - 1 ? MOUFLE : usee(i)); }
export function margelle(L: ListeO, neige = false): void {
  const l = MARG.x1 - MARG.x0, cx = (MARG.x0 + MARG.x1) / 2; bx(L, [cx, 0.14, MARG.z], [l, 0.28, 0.86], PIERRE2, "pierre", undefined, null, undefined, "margelle");
  const n = 7; for (let i = 0; i < n; i++) bx(L, [MARG.x0 + (i + 0.5) * l / n, MARG.y - 0.055, MARG.z], [l / n - 0.03, 0.11, 0.98], neige ? "#EEF3F8" : i % 2 ? PIERRE : "#AAA294", neige ? "neige" : "beton", [MARG.a, 0, 0], null, undefined, i % 3 === 1 ? "margelle" : false);
}

// ------------------------------------------------------------------ Le coin de la petite tombe
/** La borne de pierre où Armand s'assoit (dessus à 0,5) ; où est posé l'arrosoir ; où sont les fleurs et la cuillère. */
export const BORNE: V3 = [8.45, 0, -30.4], H_BORNE = 0.5, ARROSOIR: V3 = [2.3, 0, -28.6], FLEURS: V3 = [5.42, 0.06, -31.78], CUILL: V3 = [5.16, 0.075, -31.08];
function coinPetite(L: ListeO): void {
  bx(L, [BORNE[0], H_BORNE / 2, BORNE[2]], [1.05, H_BORNE, 0.9], PIERRE2, "pierre", [0, 0.2, 0], null, undefined, "borne"); arrosoir(L, tr(null, ARROSOIR, [0, 2.5, 0], 0.9), "#5E8E9A");
  // une petite paire de cisailles et une brosse : quelqu'un entretient ce carré
  const M = tr(null, [3.05, 0.03, -28.9], [0, 0.6, 0]); for (const s of [-1, 1]) { bx(L, [s * 0.05, 0.03, 0.2], [0.05, 0.03, 0.42], "#C8CED6", "metal", [0, s * 0.12, 0], M, undefined, false); bx(L, [s * 0.09, 0.04, -0.2], [0.06, 0.06, 0.36], "#C2452F", "lisse", [0, -s * 0.2, 0], M, undefined, false); }
}
/** La petite porte du dos : le battant ouvert contre le mur, et la lumière chaude de la sacristie derrière. */
function porteDos(L: ListeO): void {
  const [x, , z] = PORTE_DOS; bx(L, [x, 1.85, z + 0.88], [2.0, 3.7, 0.04], "#C98A48", "bois", undefined, null, undefined, false); bx(L, [x, 0.03, z + 0.4], [2.0, 0.06, 0.9], "#A89E8A", "beton", undefined, null, undefined, false);
  for (const y of [1.3, 2.2, 3.0]) { bx(L, [x + 0.35, y, z + 0.74], [1.1, 0.06, 0.22], "#7A4E2C", "bois", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, [x - 0.05 + 0.24 * i, y + 0.17, z + 0.74], [0.12, 0.26, 0.12], ["#C8A050", "#E8E0CC", "#7A8A5A", "#B85A3A"][(i + Math.round(y * 3)) % 4], i % 2 ? "lisse" : "metal", undefined, null, undefined, false); }
  const G = tr(null, [x + 1.06, 0, z - 0.02], [0, -2.35, 0]); bx(L, [-0.95, 1.85, 0], [1.9, 3.7, 0.12], "#6A4228", "bois", undefined, G, undefined, "battant"); for (const y of [0.8, 2.9]) bx(L, [-0.95, y, -0.07], [1.7, 0.12, 0.03], "#2A2624", "metal", undefined, G, undefined, false);
}

const memo = new Map<Ou, ListeO>();
export function fixe(ou: string): ListeO { const o = ou as Ou; let L = memo.get(o); if (!L) memo.set(o, (L = construire(o))); return L; }
function construire(o: Ou): ListeO {
  if (o === "cuisine") return fixeMaison("cuisine");
  const L = liste();
  if (o === "nuit") { fondre(L, fixeSoir("soir")); margelle(L); paires(L, N_PAIRES); coinPetite(L); porteDos(L); return L; }
  // les dimanches de maman, avant : sa tombe à elle n'existe pas encore ; la rangée de moufles est plus courte
  fondre(L, cimetiere({ saison: o, maman: false })); margelle(L, o === "hiver"); paires(L, { printemps: 3, ete: 5, automne: 8, hiver: 10 }[o]); return L;
}
void PETITE;
