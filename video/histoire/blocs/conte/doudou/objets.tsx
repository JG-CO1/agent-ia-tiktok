/**
 * « Allo doudou » — objets dessinés : téléphone jouet orange (et son mot), tiroir qui s'ouvre, lettre de maman (écrite mot à mot, dessin au verso), aiguilles figées à 17 h 17,
 * cloche qui sonne, ondes d'appel autour de la main à l'oreille, confettis en petits cubes. Tout est local et procédural.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc } from "../../avatar";
import { Lueur } from "../lib";
import { lisse } from "../../maths";
import { PointsFn } from "../village/objets";
import { texCarre, texDessin, texMot, texNote, texOnde, texPapier, texVersoLettre } from "./toile";

export const PI = Math.PI;
export { alea } from "../village/objets";
import { alea } from "../village/objets";

// ------------------------------------------------------------------ Le téléphone jouet orange
/** Dans le repère d'une main (origine = bout de la main, y vers le bas) : le combiné est tenu dans la paume, l'écouteur vers le haut. */
export const TelMain: React.FC = () => (
  <group>
    <Bloc p={[0, 0.18, 0.04]} s={[0.24, 0.62, 0.16]} c="#FF8A1E" />
    <Bloc p={[0, 0.38, 0.13]} s={[0.2, 0.14, 0.04]} c="#FFE2B0" />
    <Bloc p={[0, 0.07, 0.13]} s={[0.18, 0.14, 0.04]} c="#FFE2B0" />
    {[-0.06, 0.06].map((x) => (
      <Bloc key={x} p={[x, 0.2, 0.13]} s={[0.05, 0.05, 0.04]} c="#33323E" />
    ))}
    <Bloc p={[0.09, 0.52, 0.04]} s={[0.04, 0.2, 0.04]} c="#FF8A1E" />
  </group>
);
/** Téléphone posé à plat (dans le tiroir, sur le bureau) : p = centre, ry = lacet. */
export const TelPose: React.FC<{ p: V3; ry?: number; e?: number }> = ({ p, ry = 0, e = 1 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={e}>
    <Bloc p={[0, 0.06, 0]} s={[0.42, 0.12, 0.9]} c="#FF8A1E" />
    <Bloc p={[0, 0.125, -0.28]} s={[0.34, 0.03, 0.18]} c="#FFE2B0" />
    <Bloc p={[0, 0.125, 0.16]} s={[0.3, 0.03, 0.22]} c="#FFE2B0" />
    {[-0.07, 0.07].map((x) => (
      <Bloc key={x} p={[x, 0.14, 0.16]} s={[0.08, 0.03, 0.08]} c="#33323E" />
    ))}
    <Bloc p={[0.15, 0.1, -0.5]} s={[0.04, 0.04, 0.22]} c="#FF8A1E" />
    <Lueur p={[0, 0.3, 0]} s={1.6} c="#FFB060" o={0.35} />
  </group>
);

// ------------------------------------------------------------------ Texte manuscrit écrit mot à mot
export type MotT = { texte: string; t: number };
/** Disposition des mots en lignes (repère du papier : x vers la droite, y vers le haut, origine au centre). `haut` = hauteur d'un mot. */
export function disposer(mots: MotT[], largeur: number, haut: number, interligne: number, graine = 0, couleur = "#2A2F6E") {
  const espace = haut * 0.34;
  const lignes: Array<Array<{ m: MotT; w: number; i: number }>> = [[]];
  let x = 0;
  mots.forEach((m, i) => {
    const w = texMot(m.texte, couleur, graine + i).w * haut;
    const L = lignes[lignes.length - 1];
    if (L.length && x + w > largeur) {
      lignes.push([]);
      x = 0;
    }
    lignes[lignes.length - 1].push({ m, w, i });
    x += w + espace;
  });
  const out: Array<{ m: MotT; w: number; x: number; y: number; i: number }> = [];
  lignes.forEach((L, li) => {
    let xx = -largeur / 2;
    L.forEach((e) => {
      out.push({ m: e.m, w: e.w, x: xx + e.w / 2, y: -li * interligne, i: e.i });
      xx += e.w + espace;
    });
  });
  return out;
}
/** Mots posés sur un plan (z = 0 local, face vers +z) ; chacun apparaît à son instant (fondu de 0,2 s). `y0` : ordonnée de la première ligne. */
export const Mots: React.FC<{ mots: MotT[]; T: number; largeur: number; haut: number; interligne: number; y0: number; graine?: number; couleur?: string; z?: number }> = ({ mots, T, largeur, haut, interligne, y0, graine = 0, couleur = "#2A2F6E", z = 0.004 }) => {
  const L = useMemo(() => disposer(mots, largeur, haut, interligne, graine, couleur), [mots.length, largeur, haut, interligne, graine, couleur]);
  return (
    <group>
      {L.map((e) => {
        const k = lisse((T - e.m.t) / 0.22);
        if (k <= 0.001) return null;
        const tex = texMot(e.m.texte, couleur, graine + e.i);
        return (
          <mesh key={e.i} position={[e.x, y0 + e.y, z]} renderOrder={4}>
            <planeGeometry args={[e.w, haut]} />
            <meshBasicMaterial map={tex.tex} transparent opacity={k} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Mot jaune du tiroir : 1,1 × 0,95, les mots de maman s'écrivent sous nos yeux. Repère : posé à plat (face vers +y) ; `ry` tourne le papier. */
export const NoteTiroir: React.FC<{ p: V3; ry: number; mots: MotT[]; T: number; visible: boolean }> = ({ p, ry, mots, T, visible }) => {
  if (!visible) return null;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group rotation={[-PI / 2, 0, 0]}>
        <mesh>
          <planeGeometry args={[1.15, 0.98]} />
          <meshBasicMaterial map={texNote()} toneMapped={false} />
        </mesh>
        <Mots mots={mots} T={T} largeur={0.9} haut={0.17} interligne={0.2} y0={0.26} graine={50} couleur="#2A2F6E" />
      </group>
    </group>
  );
};

/** La lettre de maman, posée sur le bureau : recto (mots manuscrits) et verso (le dessin). `flip` : 0 = recto, 1 = verso ; `leve` : hauteur d'envol (retournement). */
export const Lettre: React.FC<{ p: V3; ry?: number; mots: MotT[]; T: number; flip: number; leve: number }> = ({ p, ry = 0, mots, T, flip, leve }) => {
  const L = { w: 2.4, h: 3.1 };
  return (
    <group position={[p[0], p[1] + leve, p[2]]} rotation={[0, ry, 0]}>
      <group rotation={[-PI / 2 + flip * PI, 0, 0]}>
        <mesh>
          <planeGeometry args={[L.w, L.h]} />
          <meshBasicMaterial map={texPapier()} toneMapped={false} />
        </mesh>
        <Mots mots={mots} T={T} largeur={2.05} haut={0.2} interligne={0.265} y0={1.1} graine={7} couleur="#2A2F6E" />
        <group rotation={[PI, 0, 0]}>
          <mesh>
            <planeGeometry args={[L.w, L.h]} />
            <meshBasicMaterial map={texVersoLettre()} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.2, 0.004]}>
            <planeGeometry args={[2.1, 2.1]} />
            <meshBasicMaterial map={texDessin()} toneMapped={false} />
          </mesh>
        </group>
      </group>
      <Bloc p={[0, -0.012, 0]} s={[L.w, 0.02, L.h]} c="#F2E6C8" brut />
    </group>
  );
};

// ------------------------------------------------------------------ Le tiroir (face avant mobile) : vide à moitié, avec le téléphone et le mot
export const Tiroir: React.FC<{ p: V3; ouv: number; ouvMax: number; tel: boolean }> = ({ p, ouv, ouvMax, tel }) => {
  const x = -ouv * ouvMax;
  return (
    <group position={[p[0] + x, p[1], p[2]]}>
      <Bloc p={[-0.05, 0, 0]} s={[0.1, 0.38, 1.5]} c="#8A5632" />
      <Bloc p={[-0.12, 0.03, 0]} s={[0.12, 0.08, 0.5]} c="#E0A030" />
      <Bloc p={[0.5, -0.17, 0]} s={[1.1, 0.04, 1.4]} c="#B8803E" />
      <Bloc p={[0.5, 0.0, 0.68]} s={[1.1, 0.34, 0.06]} c="#9A6632" />
      <Bloc p={[0.5, 0.0, -0.68]} s={[1.1, 0.34, 0.06]} c="#9A6632" />
      <Bloc p={[1.02, 0.0, 0]} s={[0.06, 0.34, 1.4]} c="#9A6632" />
      {tel && <TelPose p={[0.5, -0.12, 0.1]} ry={PI / 2 + 0.2} />}
    </group>
  );
};

// ------------------------------------------------------------------ Aiguilles figées à 17 h 17 et horloge murale
/** Une horloge de face (+z) : cadran, aiguilles figées à 17 h 17 (heure : 5 h 17 = 158,5°, minute : 102°). `ombre` : le fond du cadran est sombre quand l'horloge est arrêtée. */
export const Horloge: React.FC<{ p: V3; r: number; tex: THREE.Texture; tremble?: number }> = ({ p, r, tex, tremble = 0 }) => {
  const hh = (158.5 * PI) / 180;
  const mm = (102 * PI) / 180;
  const tw = Math.sin(tremble * 40) * 0.02 * tremble;
  return (
    <group position={p}>
      <mesh>
        <planeGeometry args={[r * 2 * (384 / 380), r * 2 * (384 / 380)]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.05]} rotation={[0, 0, -hh + tw]}>
        <Bloc p={[0, r * 0.26, 0]} s={[r * 0.14, r * 0.58, 0.06]} c="#2A1F18" brut />
      </group>
      <group position={[0, 0, 0.1]} rotation={[0, 0, -mm - tw]}>
        <Bloc p={[0, r * 0.38, 0]} s={[r * 0.095, r * 0.82, 0.06]} c="#2A1F18" brut />
      </group>
      <Bloc p={[0, 0, 0.14]} s={[r * 0.16, r * 0.16, 0.06]} c="#E3B84F" brut />
    </group>
  );
};

// ------------------------------------------------------------------ Cloche (beffroi) : balancement amorti à chaque sonnerie
export function angleCloche(T: number, coups: number[]): number {
  let a = 0;
  for (const t0 of coups) {
    const u = T - t0;
    if (u < 0 || u > 4.5) continue;
    a += 0.55 * Math.exp(-u * 0.62) * Math.sin(u * 2 * PI * 1.25) * lisse(u / 0.1);
  }
  return a;
}
export const Cloche: React.FC<{ p: V3; ang: number }> = ({ p, ang }) => (
  <group position={p}>
    <Bloc p={[0, 0.5, 0]} s={[3.2, 0.3, 0.3]} c="#5A3A22" />
    <group rotation={[0, 0, ang]}>
      <Bloc p={[0, -0.1, 0]} s={[1.2, 0.5, 1.2]} c="#D9A53A" />
      <Bloc p={[0, -0.7, 0]} s={[1.6, 0.8, 1.6]} c="#E3B84F" />
      <Bloc p={[0, -1.2, 0]} s={[2.1, 0.3, 2.1]} c="#F0C860" />
      <Bloc p={[0, -1.35 - Math.abs(Math.sin(ang * 3)) * 0.1, 0]} s={[0.35, 0.35, 0.35]} c="#2A1F18" />
    </group>
  </group>
);

// ------------------------------------------------------------------ Ondes d'appel : anneaux dorés qui partent de la main à l'oreille (repère de la tête, +x = gauche)
export const OndesAppel: React.FC<{ T: number; cote: 1 | -1; k: number; e?: number }> = ({ T, cote, k, e = 1 }) => {
  if (k < 0.02) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const u = (((T * 0.95 + i / 3) % 1) + 1) % 1;
        const s = (0.45 + u * 1.55) * e;
        return (
          <sprite key={i} position={[cote * (0.6 + u * 0.9 * e), 0.5 + u * 0.15, 0.0]} scale={[s, s, 1]} renderOrder={6}>
            <spriteMaterial map={texOnde()} color="#FFD066" transparent opacity={0.8 * (1 - u) * k} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Confettis : petits cubes qui tombent autour de la caméra (fête)
const CONF = ["#FF5A7A", "#FFD84A", "#4AC7E8", "#7ADB6A", "#FF9A3A"];
export const Confettis: React.FC<{ T: number; centre: V3; densite?: number; o?: number }> = ({ T, centre, densite = 1, o = 1 }) => {
  const n = Math.round(34 * densite);
  const tex = texCarre();
  return (
    <>
      {CONF.map((c, k) => (
        <PointsFn key={c} n={n} T={T} taille={0.2} couleur={c} opacite={0.95 * o} additif={false} tex={tex} fog={false}
          fn={(i, t, out) => {
            const g = i * 5 + k * 131;
            const vit = 0.7 + alea(g + 2) * 0.7;
            const f = (t * vit + alea(g) * 16) % 16;
            out[0] = centre[0] + (alea(g + 1) - 0.5) * 36 + Math.sin(t * 0.9 + g) * 0.8;
            out[1] = 15 - f;
            out[2] = centre[2] + (alea(g + 3) - 0.5) * 36 + Math.cos(t * 0.7 + g) * 0.8;
            return out[1] > 0.1;
          }} />
      ))}
    </>
  );
};
