/**
 * Longuemer — le monde entier : six lieux assemblés selon `TEMPS`. PUR.
 * `VIF` = ce que dessine le vrai rendu (l'eau vient de `Decor.tsx`) ; `DEF` = la même chose avec l'eau en plaques, pour les croquis et les contrôles.
 */
import { assembler } from "../atelier/longue";
import { fondre, liste, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { Matrix4, Vector3 } from "three";
import { TEMPS } from "./histoire";
import type { Eau, Grille, LieuLM } from "./mer";
import { LIEU as DUNE } from "./lieux/dune/lieu";
import { LIEU as FLAQUE } from "./lieux/flaque/lieu";
import { LIEU as PLACE } from "./lieux/place/lieu";
import { LIEU as PONTON } from "./lieux/ponton/lieu";
import { LIEU as PROMENADE } from "./lieux/promenade/lieu";
import { LIEU as ROCHERS } from "./lieux/rochers/lieu";

const LIEUX: LieuLM[] = [PROMENADE, PLACE, PONTON, ROCHERS, FLAQUE, DUNE];
const { DEF: BRUT } = assembler(LIEUX, TEMPS);
/** Tout est calculé à l'image entière : le rendu, les croquis et les contrôles voient exactement la même chose. */
const im = (T: number): number => Math.round(T * 30) / 30;
export const VIF: DefMonde<Donnees> = { ...BRUT, lieu: (d, T) => BRUT.lieu(d, im(T)), acteurs: (d, T) => BRUT.acteurs(d, im(T)), mobile: (d, T, ou) => BRUT.mobile!(d, im(T), ou), effets: (d, T, cam, ou) => BRUT.effets!(d, im(T), cam, ou), lumiere: (d, T, ou) => BRUT.lumiere(d, im(T), ou) };
const lieuA = (ou: string): [LieuLM, string] => { const i = ou.indexOf("/"); return [LIEUX.find((l) => l.id === ou.slice(0, i))!, ou.slice(i + 1)]; };
/** Eaux à l'image à l'instant T (`ou` = « lieu/variante », rendu par `VIF.lieu`). */
export const eauxA = (d: Donnees, T: number, ou: string): Eau[] => { const [l, v] = lieuA(ou); return l.eaux?.(d, im(T), v) ?? []; };
export const champsA = (ou: string): { sable?: boolean; dune?: boolean } => { const [l, v] = lieuA(ou); return l.champs?.(v) ?? {}; };

/** Une grille d'eau en plaques orientées (croquis). */
const NUIT = [12, 63, 134], TURQ = [18, 163, 188], AQUA = [127, 232, 218], MOUSSE = [242, 250, 252];
const mixe = (a: number[], b: number[], k: number) => a.map((x, i) => x + (b[i] - x) * Math.min(1, Math.max(0, k)));
export function eauEnPlaques(L: ListeO, G: Grille): void {
  const nu = Math.min(44, G.nu), nv = Math.min(30, G.nv), P = Array.from({ length: (nu + 1) * (nv + 1) }, (_, n) => G.f((n % (nu + 1)) / nu, Math.floor(n / (nu + 1)) / nv)), w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const q = [P[j * w + i], P[j * w + i + 1], P[(j + 1) * w + i], P[(j + 1) * w + i + 1]], m = [0, 1, 2].map((k) => (q[0].p[k] + q[1].p[k] + q[2].p[k] + q[3].p[k]) / 4);
    const U = new Vector3(...[0, 1, 2].map((k) => (q[1].p[k] + q[3].p[k] - q[0].p[k] - q[2].p[k]) / 2) as [number, number, number]), V = new Vector3(...[0, 1, 2].map((k) => (q[2].p[k] + q[3].p[k] - q[0].p[k] - q[1].p[k]) / 2) as [number, number, number]), N = new Vector3().crossVectors(V, U);
    if (N.lengthSq() < 1e-9) continue;
    N.normalize().multiplyScalar(0.05);
    const s = (q[0].s + q[3].s) / 2, e = (q[0].e + q[1].e + q[2].e + q[3].e) / 4, c = mixe(mixe(mixe(NUIT, TURQ, s / 0.52), AQUA, (s - 0.52) / 0.5), MOUSSE, e);
    L.b.push({ m: new Matrix4().makeBasis(U.multiplyScalar(1.03), N, V.multiplyScalar(1.03)).setPosition(m[0], m[1], m[2]), c: `#${c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}`, k: "sans", nom: false });
  }
}
export const DEF: DefMonde<Donnees> = {
  ...VIF,
  effets: (d, T, cam, ou) => { const L = liste(); fondre(L, VIF.effets!(d, T, cam, ou)); for (const e of eauxA(d, T, ou)) eauEnPlaques(L, e.G); return L; },
};
