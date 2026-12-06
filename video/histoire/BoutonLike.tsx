import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Minutage } from "./blocs/decoupage";
import { dureeBlocs } from "./blocs/decoupage";

/**
 * Bouton « like » animé, réutilisable dans les Shorts (option désactivée par défaut).
 * Aucune pause : c'est une simple surcouche, la vidéo et la narration continuent. Aucun texte, aucun logo, aucune couleur de marque :
 * un pouce en blocs (extrusion 3D en couches), or et orange, qui apparaît en rebond, pulse, reçoit un clic simulé (curseur en pixels)
 * puis s'efface doucement. Voir histoires/suivi-bouton-like.md pour la règle du test.
 *
 * Activation dans le récit JSON : "bouton_like": true            (placement automatique)
 *                                 "bouton_like": { "t": 28.4 }   (début imposé, soumis aux mêmes garde-fous)
 * ou au rendu sans toucher au JSON : npm… tsx scripts/histoire.ts rendu <id> --bouton-like
 */
export type BoutonLikeOption = boolean | { t?: number; duree?: number };

export const DUREE_LIKE = 2.5;
/** Fenêtre d'apparition : début entre 45 % et 55 % de la durée de la vidéo. */
const MIN_PCT = 0.45;
const MAX_PCT = 0.55;

export type FenetreLike = { debut: number; duree: number };

/**
 * Où et quand afficher le bouton. `null` = ne rien afficher (option désactivée, ou aucune place sûre).
 * Garde-fous : jamais dans la dernière scène ni dans l'avant-dernière (là où se joue le twist) ; fin du bouton au plus tard
 * 2 s avant le début de l'avant-dernière scène ; à défaut de scènes exploitables, jamais après 60 % de la durée.
 */
export function fenetreBoutonLike(option: BoutonLikeOption | undefined, minutage: Minutage): FenetreLike | null {
  if (!option) return null;
  const D = dureeBlocs(minutage);
  const opt = typeof option === "object" ? option : {};
  const duree = Math.min(3, Math.max(1.8, opt.duree ?? DUREE_LIKE));
  const n = minutage.scenes.length;
  const limiteFin = n >= 4 ? minutage.scenes[n - 2].debut - 2 : D * 0.6;
  let debut = opt.t ?? ((MIN_PCT + MAX_PCT) / 2) * D; // début à 50 % de la durée (fenêtre admise : 45 à 55 %)
  if (opt.t === undefined) debut = Math.min(debut, limiteFin - duree); // trop tard : on recule (jamais sous 45 %)
  if (debut < MIN_PCT * D - 1e-6 || debut > MAX_PCT * D + 1e-6 || debut + duree > limiteFin + 1e-6) return null;
  return { debut, duree };
}

// ---------------------------------------------------------------------------------------------------- dessin
const OR = "#FFC21A";
const OR_CLAIR = "#FFE27A";
const ORANGE_FONCE = "#C24A00";
const GRIS = "#C9D1E6";
const GRIS_FONCE = "#6B7596";
const CONTOUR = "#1A1030";

/** Pouce en blocs, dessiné sur une grille 10 × 11 (un bloc = 1 unité). */
const BLOCS: Array<[number, number, number, number]> = [
  [0, 5, 2.4, 6], // manche (poignet)
  [2.4, 5, 7.6, 6], // paume
  [4, 0.6, 2.6, 4.6], // pouce levé
  [6.6, 3.2, 3.4, 2], // base du pouce, vers la droite
];

const Pouce: React.FC<{ rempli: number; epaisseur?: number }> = ({ rempli, epaisseur = 9 }) => {
  const u = 17; // taille d'un bloc en px (le dessin fait ~170 × 190)
  const faces = Array.from({ length: epaisseur }, (_, i) => epaisseur - i); // couches d'extrusion, de l'arrière vers l'avant
  const couleur = (clair: boolean) => {
    // mélange gris -> or selon `rempli` (0..1)
    const a = clair ? GRIS : GRIS_FONCE;
    const b = clair ? OR : ORANGE_FONCE;
    return rempli > 0.5 ? b : a;
  };
  return (
    <div style={{ position: "relative", width: 11 * u + 16, height: 12 * u + 16 }}>
      {faces.map((k) => (
        <div key={k} style={{ position: "absolute", left: 8 + k * 0.9, top: 8 + k * 1.1 }}>
          {BLOCS.map(([x, y, w, h], i) => (
            <div key={i} style={{ position: "absolute", left: x * u, top: y * u, width: w * u, height: h * u, background: couleur(false), borderRadius: 7 }} />
          ))}
        </div>
      ))}
      <div style={{ position: "absolute", left: 8, top: 8 }}>
        {BLOCS.map(([x, y, w, h], i) => (
          <div key={i} style={{ position: "absolute", left: x * u, top: y * u, width: w * u, height: h * u, background: couleur(true), border: `5px solid ${CONTOUR}`, borderRadius: 8, boxShadow: `inset -6px -6px 0 rgba(0,0,0,0.14), inset 6px 6px 0 rgba(255,255,255,0.35)` }} />
        ))}
        {/* manchette */}
        <div style={{ position: "absolute", left: 0, top: 5 * u, width: 2.4 * u, height: 6 * u, background: rempli > 0.5 ? "#5B3AE0" : "#8A93B5", border: `5px solid ${CONTOUR}`, borderRadius: 8 }} />
        {/* petits reflets de blocs sur la paume */}
        <div style={{ position: "absolute", left: 4.4 * u, top: 6 * u, width: 5.4 * u, height: 0.5 * u, background: "rgba(0,0,0,0.12)", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 4.4 * u, top: 8 * u, width: 5.4 * u, height: 0.5 * u, background: "rgba(0,0,0,0.12)", borderRadius: 4 }} />
      </div>
    </div>
  );
};

/** Curseur en pixels (flèche blanche à contour sombre, pas de main de marque). */
const Curseur: React.FC = () => (
  <svg width={64} height={84} viewBox="0 0 16 21" shapeRendering="crispEdges">
    <path d="M1 1 L1 17 L5 13 L8 20 L11 19 L8 12 L14 12 Z" fill="#FFFFFF" stroke={CONTOUR} strokeWidth={1.4} strokeLinejoin="miter" />
  </svg>
);

const ressort = (f: number) => {
  // rebond d'entrée : 0 -> 1,22 -> 0,92 -> 1,04 -> 1 sur ~16 images
  const k = [0, 5, 9, 13, 16];
  const v = [0, 1.22, 0.92, 1.04, 1];
  return interpolate(f, k, v, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

/**
 * `debut` en secondes dans la vidéo. Position : tiers haut, côté gauche, loin du bas (15 %) et des bords.
 * Le composant se place lui-même dans le temps : il n'a pas besoin d'une <Sequence> et ne rend rien hors fenêtre.
 */
export const BoutonLike: React.FC<{ debut: number; duree?: number; left?: number; top?: number; taille?: number }> = ({ debut, duree = DUREE_LIKE, left = 56, top = 300, taille = 1.25 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - Math.round(debut * fps);
  const N = Math.round(duree * fps);
  if (f < 0 || f >= N) return null;

  const clic = Math.round(0.62 * N * 0.64); // image du clic (≈ 1,0 s)
  const sortie = N - Math.round(0.5 * fps); // début de la disparition douce
  const entree = ressort(f);
  const pulsation = f > 14 && f < clic - 2 ? 1 + 0.055 * Math.sin(((f - 14) / 8) * Math.PI) : 1; // petite pulsation avant le clic
  const appui = interpolate(f, [clic - 2, clic + 1, clic + 5, clic + 10], [1, 0.84, 1.13, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const apresClic = f >= clic;
  const fondu = interpolate(f, [sortie, N - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const derive = interpolate(f, [sortie, N - 1], [0, -22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const echelleSortie = interpolate(f, [sortie, N - 1], [1, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const incl = interpolate(f, [0, 6, 12, 18], [-24, 9, -4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + (apresClic ? interpolate(f, [clic, clic + 4, clic + 9], [0, -9, 0], { extrapolateRight: "clamp" }) : 0);

  // curseur : arrive du bas à droite, se pose sur le pouce à l'image du clic, repart
  const cx = interpolate(f, [16, clic - 1, clic + 9, clic + 22], [170, 78, 78, 190], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(f, [16, clic - 1, clic + 9, clic + 22], [200, 92, 92, 215], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cOp = interpolate(f, [16, 21, clic + 14, clic + 22], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cEch = f >= clic - 1 && f <= clic + 3 ? 0.88 : 1;

  // éclats : anneau + 8 petits cubes projetés à l'image du clic
  const t = f - clic;
  const eclat = t >= 0 && t < 22;
  const anneau = interpolate(t, [0, 18], [0.5, 2.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const anneauOp = interpolate(t, [0, 3, 18], [0, 0.95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", left, top, width: 200 * taille, height: 215 * taille, opacity: fondu, transform: `translateY(${derive}px) scale(${echelleSortie})`, transformOrigin: "50% 50%", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 200, height: 215, transform: `scale(${taille})`, transformOrigin: "0 0" }}>
        {eclat && (
          <>
            <div style={{ position: "absolute", left: 100 - 95, top: 105 - 95, width: 190, height: 190, borderRadius: "50%", border: `9px solid ${OR_CLAIR}`, opacity: anneauOp, transform: `scale(${anneau})` }} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + 0.3;
              const r = interpolate(t, [0, 20], [40, 118 + (i % 2) * 26], { extrapolateRight: "clamp" });
              const s = 15 - (i % 3) * 3;
              return <div key={i} style={{ position: "absolute", left: 100 + Math.cos(a) * r - s / 2, top: 105 + Math.sin(a) * r - s / 2, width: s, height: s, background: i % 2 ? OR : "#FF7A1A", border: `3px solid ${CONTOUR}`, opacity: interpolate(t, [0, 4, 20], [0, 1, 0], { extrapolateRight: "clamp" }), transform: `rotate(${t * 14 + i * 20}deg)` }} />;
            })}
          </>
        )}
        <div style={{ position: "absolute", left: 6, top: 6, transform: `scale(${entree * pulsation * appui}) rotate(${incl}deg)`, transformOrigin: "50% 60%", filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.28))" }}>
          <Pouce rempli={apresClic ? 1 : 0} />
        </div>
        <div style={{ position: "absolute", left: cx, top: cy, opacity: cOp, transform: `scale(${cEch})`, transformOrigin: "0 0", filter: "drop-shadow(0 5px 0 rgba(0,0,0,0.3))" }}>
          <Curseur />
        </div>
      </div>
    </div>
  );
};
