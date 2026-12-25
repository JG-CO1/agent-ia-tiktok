/**
 * NIVEAU 99 — le socle commun aux six lieux (film 16:9, Shorts 9:16). PUR. Mode d'emploi : docs/niveau99-socle.md ; mise en scène : docs/niveau99-regie.md.
 * Un lieu n'importe que CE fichier (plus `../../atelier/*` pour les meubles et `../../physique/mouvement` pour les gestes). Il réexporte :
 *  temps.ts (r, passage, bornes, film, dit, apres…) · persos.ts (perso, ou, FACE, STYLES, vide, taille, gris) · objets.ts (chiffre, bille, eclat, onde, echarpe, photo)
 *  gens.ts (habitant, passants) · loin.ts (tourLoin, cielOublies, nuagesBas, HEURE) ; et ici : `poings`, `vue`, les constructeurs de plans `PF` (film) et `PE` (Short n°1).
 */
import type { CtxGen } from "../../types";
import { secousse, viser, type Cam } from "../cam";
import type { EtatA } from "../atelier/Scene";
import { PL, vise, type LieuAtelier, type PlanLong } from "../atelier/longue";
import { PI, k01, mel, type Pose, type V3 } from "../fleurs/poses";
import { saisir } from "../physique/mouvement";
import { ici, type Donnees } from "./temps";

export * from "./temps";
export * from "./persos";
export * from "./objets";
export * from "./gens";
export * from "./loin";
export type { Dedans } from "./toile";
export { viser, vise, secousse, type Cam, type EtatA, type LieuAtelier, type PlanLong };

/** Les données du récit, dans un plan. */
export const N = (c: { data: unknown }): Donnees => c.data as Donnees;
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const plus3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ------------------------------------------------------------------ Le poing : toujours le même cadre
export type Corps = { p: V3; ry: number; ech: number; pose: Pose };
/**
 * LE motif du film : deux poings au centre, un grand et un petit. `point` = où ils se touchent ; `grand` et `petit` = les corps (poses de départ, pieds déjà plantés) ; `kg`, `kp` 0..1 = bras tendu.
 * Rend les poses aux bras tendus, et la caméra du motif : `cam(p, "large" | "gros", vertical)`. Le grand est à gauche de l'image, le petit à droite ; si l'un manque (photo, porte), donner quand même
 * `axe` (= direction vers laquelle le grand regarde, en rad) : le cadre reste exactement le même. `haut` = le plus haut point à garder dans l'image (tête + chiffre).
 */
export function poings(o: { point: V3; axe: number; grand?: Corps; petit?: Corps; kg?: number; kp?: number; haut?: number; sol?: number; mg?: "g" | "d"; mp?: "g" | "d" }): { grand?: Pose; petit?: Pose; cam: (p: number, genre?: "large" | "gros", vertical?: boolean) => Cam } {
  const d: V3 = [Math.sin(o.axe), 0, Math.cos(o.axe)], q = (s: number): V3 => [o.point[0] + s * 0.035 * d[0], o.point[1], o.point[2] + s * 0.035 * d[2]];
  const bras = (c: Corps | undefined, k: number, s: number, m: "g" | "d"): Pose | undefined => c && saisir(c.p, c.ry, c.ech, c.pose, { [m]: q(s) }, k);
  return {
    grand: bras(o.grand, o.kg ?? 1, -1, o.mg ?? "d"), petit: bras(o.petit, o.kp ?? 1, 1, o.mp ?? "d"),
    cam: (p, genre = "large", vertical = false) => {
      const n: V3 = [-Math.cos(o.axe), 0, Math.sin(o.axe)], sol = o.sol ?? 0, haut = o.haut ?? 4, gros = genre === "gros", fov = gros ? 30 : 38;
      const cadre = gros ? (vertical ? 3.1 : 1.9) : (haut - sol) * (vertical ? 1.5 : 1.26), D = (cadre / 2 / Math.tan((fov * PI) / 360)) * mel(1.04, 0.96, p);
      const vis: V3 = gros ? o.point : [o.point[0], sol + (haut - sol) * 0.5, o.point[2]];
      const pos: V3 = [vis[0] + n[0] * D + d[0] * mel(-0.12, 0.12, p), vis[1] + (gros ? 0.12 : 0.1 * (haut - sol)), vis[2] + n[2] * D + d[2] * mel(-0.12, 0.12, p)];
      return (vertical ? viser : vise)(pos, vis, fov, 0.5, gros ? 0.44 : 0.46);
    },
  };
}

// ------------------------------------------------------------------ Plans
/** Image d'un plan : caméra + réglages cinéma. `flou` 0 = tout net, 1 = fond très doux ; `texte` = apparition du bandeau du Short ; `vig` vignette. */
export function vue(cam: Cam, sujet: V3, o: { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; expo?: number } = {}): EtatA {
  const q = o.flou ?? 0.25, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.03, sat: o.sat ?? 1.12, contraste: 1.06, bloom: 0.16, seuil: 1.7, vignette: o.vig ?? 0.12, ao: 1.0, ...(o.expo ? { expo: o.expo } : {}) } };
}
type Fn = (c: CtxGen) => EtatA | Cam;
/** Où démarre un plan : un repère ou un passage (« frappe », « toc1-2 », « pates+3 ») ou [scène, mot]. */
export type Ou = string | readonly [number, number];
const lire = (v: "film" | "ep1", o: Ou): readonly [number, number] => (typeof o === "string" ? ici(v, o) : o);
/** Plan du FILM (16:9 : viser avec `vise`). */
export const PF = (lieu: string, id: string, titre: string, ou: Ou, f: Fn): PlanLong => PL(lieu, id, titre, ...lire("film", ou), f);
/** Plan du SHORT n°1 (9:16 : viser avec `viser`). Son `id` doit être différent de celui du film. */
export const PE = (lieu: string, id: string, titre: string, ou: Ou, f: Fn): PlanLong => PL(lieu, id, titre, ...lire("ep1", ou), f);
/** Petit choc de caméra à `t0`. */
export const coup = (T: number, t0: number, a = 0.06): V3 => (T >= t0 && T < t0 + 0.32 ? secousse(T, a * (1 - k01(T, t0 + 0.06, t0 + 0.32))) : [0, 0, 0]);
/** Vrai si la caméra est celle d'une miniature (champ en « ,07 ») : on n'y dessine ni bandeau ni texte d'écran. */
export const miniature = (cam: { fov: number }): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
