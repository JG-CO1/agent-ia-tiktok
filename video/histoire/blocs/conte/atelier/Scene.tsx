/**
 * ATELIER — la scène générique : un monde = une DÉFINITION pure (`def.ts`) : qui est là (acteurs), quel lieu, quel décor fixe, quels objets mobiles, quelle lumière.
 * `creerMonde(def)` fournit le composant 3D (éclairage cinéma, ciel, décor, personnages, accroche) et la couleur de ciel ; `physiqueDe(def)`
 * (../physique/solides) donne au détecteur EXACTEMENT ce qui est dessiné. Lampes en nombre fixe (6), aucun visage brûlé.
 */
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { AmbianceCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { Ciel, Dessin, EnvCiel, liste, repereEcran, type ListeO, type SpecCiel } from "./dessin";
import { personnage, type ActeurM } from "./persos";
import type { V3 } from "../fleurs/poses";
import { RATIO_ACCROCHE, texAccroche } from "./toile";

export type EtatA = EtatConte & { /** apparition de l'accroche 0..1 */ texte?: number };
export type Lampe = { p: V3; c: string; /** intensité (éclaire ≈ i / d²) */ i: number; /** portée */ dd: number };
export type Eclairage = {
  ciel: SpecCiel; /** reflets du ciel */ envI: number;
  /** lumière diffuse : couleur du haut, du bas, intensité */ hemi: [string, string, number];
  /** lumière principale avec ombres (soleil, lune, grande fenêtre) */ soleil: { dir: V3; c: string; i: number; ombre?: number; zone?: number };
  /** appoint doux du côté de la caméra : on lit toujours les visages */ appoint: [string, number];
  lampes?: Lampe[];
};
export type DefMonde<D> = {
  acteurs: (d: D, T: number) => ActeurM[];
  /** nom du décor à l'instant T (un décor fixe par nom, gardé en mémoire) */ lieu: (d: D, T: number) => string;
  fixe: (ou: string, d: D) => ListeO;
  /** objets qui bougent et sont SOLIDES (portes, chaises poussées…) */ mobile?: (d: D, T: number, ou: string) => ListeO;
  /** ce qui ne compte pas pour la physique : particules, vapeur, avant-plan flou, effets */ effets?: (d: D, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string) => ListeO;
  lumiere: (d: D, T: number, ou: string) => Eclairage;
  /** héros qui ne sont pas des acteurs (chat, statue, objet qui parle) : boîtes tête, bassin, puis le reste ; le contrôle de cadrage et le recadreur les gardent entiers dans l'image */
  sujets?: (d: D, T: number) => Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }>;
  /** accroche incrustée (lignes) */ accroche?: string[]; jaune?: number[]; /** hauteur de l'accroche à l'écran (0 = haut) */ yAccroche?: number;
};
/** `fixe` calculé une fois par lieu. */
export function memoLieu(f: (ou: string) => ListeO): (ou: string) => ListeO {
  const m = new Map<string, ListeO>();
  return (ou) => m.get(ou) ?? (m.set(ou, f(ou)), m.get(ou)!);
}
/** La tête est-elle à l'image, ou juste au bord ? (cône autour du regard, un quart plus large que le grand côté du cadre ; `ratio` = largeur / hauteur) */
export const teteVisible = (cam: V3, look: V3, fov: number, t: V3, ratio = 9 / 16): boolean => {
  const a: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]], b: V3 = [t[0] - cam[0], t[1] - cam[1], t[2] - cam[2]];
  const c = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b) || 1);
  return c > Math.cos(Math.atan(1.25 * Math.max(1, ratio) * Math.tan((fov * Math.PI) / 360)));
};
const OFF: Lampe = { p: [0, -80, 0], c: "#000000", i: 0, dd: 1 };
const NB = 6;

export function creerMonde<D>(def: DefMonde<D>): { Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }>; ciel: (e?: EtatConte) => string } {
  const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
    const d = data as D;
    const T = frame / 30, ratio = useThree((q) => q.size.width / q.size.height);
    const cam = e.cam.pos as V3, look = e.cam.look as V3, fov = e.cam.fov ?? 45;
    const ou = def.lieu(d, T);
    const acts = useMemo(() => def.acteurs(d, T), [d, T]);
    const lu = useMemo(() => def.lumiere(d, T, ou), [d, T, ou]);
    const objets = useMemo(() => def.mobile?.(d, T, ou), [d, T, ou]);
    const vie = useMemo(() => def.effets?.(d, T, { pos: cam, look, fov }, ou), [d, T, ou, cam, look, fov]);
    const gens = useMemo(() => {
      const L = liste();
      for (const a of acts) if (!(a.figurant && Math.hypot(a.p[0] - cam[0], a.p[2] - cam[2]) < 1.8)) personnage(L, a, T);
      return L;
    }, [acts, T, cam]);
    const k = (e as EtatA).texte ?? 0;
    const titre = useMemo(() => {
      const L = liste();
      if (k > 0.01 && def.accroche) L.p.push({ m: repereEcran(e.cam, 2, 0.5, (def.yAccroche ?? 0.2) + 0.02 * (1 - k), 0.86 * (0.9 + 0.1 * k), 1 / RATIO_ACCROCHE(def.accroche.length)), tex: texAccroche(def.accroche, def.jaune), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
      return L;
    }, [e.cam, k]);
    const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
    const foyer: V3 = [look[0], look[1] - 0.4, look[2]];
    const s = lu.soleil, n = Math.hypot(...s.dir) || 1;
    const astre: V3 = [foyer[0] + (s.dir[0] / n) * 60, foyer[1] + (s.dir[1] / n) * 60, foyer[2] + (s.dir[2] / n) * 60];
    const ap: V3 = [cam[0] + (foyer[0] - cam[0]) * 0.2 + 0.7, cam[1] + (foyer[1] - cam[1]) * 0.2 + 0.8, cam[2] + (foyer[2] - cam[2]) * 0.2];
    const da = Math.hypot(ap[0] - foyer[0], ap[1] - foyer[1], ap[2] - foyer[2]);
    // une lumière trop proche d'un visage le brûle : on la plafonne selon sa distance à la tête la plus proche
    const plafond = (p: V3, aLImage = false): number => {
      let max = Infinity;
      for (const a of acts) {
        const m = a.sq.tete.elements;
        if (aLImage && !teteVisible(cam, look, fov, [m[12], m[13] + 0.4 * a.ech, m[14]], ratio)) continue;
        const q = Math.max(0.25, Math.hypot(p[0] - m[12], p[1] - m[13] - 0.4 * a.ech, p[2] - m[14]) - 0.4 * a.ech);
        max = Math.min(max, 3.2 * q * q);
      }
      return max;
    };
    const lampes = Array.from({ length: NB }, (_, i) => lu.lampes?.[i] ?? OFF).map((l) => { const max = plafond(l.p); return l.i > max ? { ...l, i: max } : l; });
    // l'appoint suit la caméra : quand elle recule ou vise loin, il peut tomber sur un visage au premier plan (un visage hors champ ne compte pas : la scène s'assombrirait pour rien)
    const iAp = Math.min(lu.appoint[1] * Math.min(1.5 * da * da, 150), plafond(ap, true));
    return (
      <>
        <AmbianceCine ciel={lu.hemi[0]} sol={lu.hemi[1]} i={lu.hemi[2]} />
        <SoleilCine pos={astre} cible={foyer} couleur={s.c} i={s.i} zone={s.zone ?? Math.min(30, 7 + dl * 0.9)} portee={140} rayon={2.4} ombre={s.ombre ?? 0.7} />
        {lampes.map((l, i) => <pointLight key={i} position={l.p} color={l.c} intensity={Math.max(0, l.i)} distance={l.dd} decay={2} />)}
        <pointLight position={ap} color={lu.appoint[0]} intensity={iAp} distance={0} decay={2} />
        <EnvCiel s={lu.ciel} i={lu.envI} />
        <Ciel s={lu.ciel} cam={cam} />
        <Dessin key={`fixe-${ou}`} l={def.fixe(ou, d)} />
        {objets && <Dessin l={objets} />}
        <Dessin l={gens} />
        {vie && <Dessin l={vie} />}
        <Dessin l={titre} />
      </>
    );
  };
  return { Monde, ciel: (e) => e?.ciel ?? "#8AA0B8" };
}
export type { ListeO };

// ------------------------------------------------------------------ Éclairages prêts à l'emploi (à ajuster par `{ ...JOUR, … }`)
const C = (zen: string, mil: string, hor: string, sol: V3, solC: string, o: Partial<SpecCiel> = {}): SpecCiel => ({ zen, mil, hor, sol, solC, halo: 0.25, disque: 0, nuages: 0.4, eclair: 0, nuit: 0, ...o });
export const ECLAIRAGES = {
  jour: { ciel: C("#3E86D8", "#8CC4F0", "#DCEFFA", [0.5, 0.75, 0.45], "#FFF2D0"), envI: 0.5, hemi: ["#CFE6FF", "#C8B89A", 0.9], soleil: { dir: [0.5, 0.85, 0.5], c: "#FFF0D2", i: 2.7, ombre: 0.75 }, appoint: ["#FFF6EA", 0.16] },
  soir: { ciel: C("#4A4A9A", "#E88A6A", "#FFC878", [-0.6, 0.18, -0.5], "#FFB060", { halo: 0.5, disque: 1 }), envI: 0.45, hemi: ["#F0B8A8", "#6A4A5A", 0.65], soleil: { dir: [-0.6, 0.35, 0.35], c: "#FFB070", i: 2.5, ombre: 0.7 }, appoint: ["#FFD9C0", 0.2] },
  nuit: { ciel: C("#0A1030", "#1C2A5C", "#3A4A80", [0.3, 0.5, -0.5], "#B8C8FF", { nuages: 0.2, nuit: 1 }), envI: 0.28, hemi: ["#5A70B8", "#2A2A4A", 0.55], soleil: { dir: [0.4, 0.8, 0.4], c: "#9AB0FF", i: 0.95, ombre: 0.6 }, appoint: ["#B8C8FF", 0.16] },
  interieur: { ciel: C("#6AA0D8", "#A8CCEA", "#E8F0F4", [0.5, 0.6, 0.45], "#FFF0D0"), envI: 0.35, hemi: ["#FFF0DC", "#A88A6A", 0.75], soleil: { dir: [0.55, 0.75, 0.65], c: "#FFE6BE", i: 1.7, ombre: 0.7 }, appoint: ["#FFF0E0", 0.2] },
  interieurNuit: { ciel: C("#0A1030", "#141E46", "#2A3566", [0.3, 0.5, -0.5], "#B8C8FF", { nuages: 0.2, nuit: 1 }), envI: 0.22, hemi: ["#8A84B8", "#4A3A3A", 0.5], soleil: { dir: [0.4, 0.8, 0.6], c: "#9AA8E8", i: 0.55, ombre: 0.6 }, appoint: ["#FFD8B0", 0.14] },
  gris: { ciel: C("#6A7A8C", "#9AA8B6", "#C8D0D6", [0.2, 0.8, 0.3], "#FFFFFF", { nuages: 0.9, halo: 0.05 }), envI: 0.5, hemi: ["#C8D4E0", "#8A8A8A", 1.1], soleil: { dir: [0.3, 0.9, 0.4], c: "#E8EEF4", i: 1.2, ombre: 0.45 }, appoint: ["#F0F4FF", 0.16] },
} satisfies Record<string, Eclairage> as unknown as Record<"jour" | "soir" | "nuit" | "interieur" | "interieurNuit" | "gris", Eclairage>;
