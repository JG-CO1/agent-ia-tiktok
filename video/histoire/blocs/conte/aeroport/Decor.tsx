/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — le monde, en mode cinéma.
 * Un terminal la nuit : hall d'enregistrement (T1), portiques, couloir vitré à tapis roulant, terminal 2 (porte 7, cabine des annonces en mezzanine),
 * le tarmac et la piste derrière les baies.
 * Lumières : NOMBRE CONSTANT (ciel/sol, une lumière à ombres, huit ponctuelles) — seules leurs positions et intensités changent :
 * - la lumière à ombres est le « néon » du plafond (placée SOUS le plafond pour qu'il ne l'arrête pas) ; dans le noir de S6–S9 elle devient la lune et
 *   les projecteurs du tarmac, qui entrent par les baies (ombres des montants au sol) ;
 * - six ponctuelles suivent la zone où se trouve la caméra et s'éteignent rangée par rangée avec le terminal 2 ;
 * - la lampe de la cabine des annonces ; la lueur de l'écran de la porte 7.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { decorFixe, decorVivant } from "./decors";
import { A_, E, acteurs, ecran, lampeCabine, moyenneT2, periode, rang, type DonneesA } from "./histoire";
import { COUL, LAMPE, PORTE7, SEC, T1, T2, zoneDe } from "./monde";
import { Dessin, bx, liste, pq, repereEcran, type Liste } from "./objets";
import { C as COUL_P, figure } from "./persos";
import type { M4, V3 } from "./poses";
import { RATIO_TEL, texTel, texVoileSouvenir, texture } from "./toile";

/** État d'un plan de ce monde : `voile` = voile chaud du souvenir (0..1) ; `tel` = téléphone tenu devant la caméra (apparition du message 0..1). */
export type EtatA = EtatConte & { voile?: number; tel?: number };

// ================================================================== Lumières
const PL: Record<number, Array<{ p: V3; i: number; d: number }>> = {
  0: [-34, -22, -10].flatMap((x) => [-3, 7].map((z) => ({ p: [x, T1.h - 2.4, z] as V3, i: 210, d: 34 }))),
  1: [
    { p: [3.5, SEC.h - 0.9, -3.4], i: 55, d: 16 },
    { p: [10.5, SEC.h - 0.9, -3.4], i: 55, d: 16 },
    { p: [3.5, SEC.h - 0.9, 3.4], i: 55, d: 16 },
    { p: [10.5, SEC.h - 0.9, 3.4], i: 55, d: 16 },
    { p: [-7, T1.h - 2.4, 0], i: 160, d: 30 },
    { p: [18, COUL.h - 0.7, 0], i: 45, d: 14 },
  ],
  2: [
    ...[18, 25, 32, 39, 46].map((x) => ({ p: [x, COUL.h - 0.7, 0] as V3, i: 45, d: 14 })),
    { p: [10, SEC.h - 0.9, 0], i: 50, d: 16 },
  ],
  3: [56, 66, 76, 86, 96, 106].map((x) => ({ p: [x, T2.h - 2.2, -1] as V3, i: 200, d: 34 })),
};
const PLAFOND = [T1.h, SEC.h, COUL.h, T2.h];
const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};

const Lumieres: React.FC<{ d: DonneesA; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const per = periode(d, T);
  const zc = zoneDe(cam[0]);
  // foyer des ombres : vers où regarde la caméra, à 18 u au plus
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 18 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(3, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  const zf = zoneDe(foyer[0]);
  const m = zf === 3 ? moyenneT2(d, T) : 1;
  const passe = per === "passe";
  const noir = per === "noir";
  // lumière à ombres
  let pos: V3;
  let coulS = passe ? "#FFD49A" : "#EEF2FF";
  let iS = (passe ? 1.15 : 1.5) * (0.12 + 0.88 * m);
  if (noir || (zf === 3 && m < 0.35)) {
    // la nuit entre par les baies (côté piste, -z)
    const dir = nrm([0.18, 0.42, -1]);
    pos = [foyer[0] + dir[0] * 40, foyer[1] + dir[1] * 40, foyer[2] + dir[2] * 40];
    coulS = "#8FB0F0";
    iS = 0.75;
  } else {
    const yl = PLAFOND[zf] - 0.8;
    const dir = nrm([0.3, 1, 0.42]);
    const k = (yl - foyer[1]) / dir[1];
    pos = [foyer[0] + dir[0] * k, yl, foyer[2] + dir[2] * k];
  }
  const pts = PL[zc].map((q) => {
    let i = q.i;
    if (zc === 3) i *= Math.min(1.25, rang(d, T, q.p[0]));
    if (passe) i *= 0.7;
    return { ...q, i };
  });
  const coulP = passe ? "#FFC890" : "#EAF0FF";
  const lampe = lampeCabine(d, T);
  const e7 = ecran(d, T, PORTE7.ecran[0]);
  // 8e ponctuelle : lueur de l'écran de la porte 7 ; dans le noir, la lune par les baies sur l'enfant et Léo (S7–S8),
  // puis la lumière de la cabine qui déborde sur le palier et l'escalier quand la mère sort (fin S8)
  const ev = E(d);
  let lueur = { p: [PORTE7.ecran[0], PORTE7.ecran[1] - 0.4, PORTE7.ecran[2] + 1.6] as V3, c: "#DDE6FF", i: e7 === "ancien" ? 14 : e7 === "noir" ? 0 : 6, d: 11 };
  if (noir && T >= ev.sous - 0.6 && T < ev.derriere - 0.1) lueur = { p: [87.1, 2.6, -5.2], c: "#A8C0FF", i: 14, d: 9 };
  if (noir && T >= ev.derriere - 0.1) lueur = { p: [101.5, 8.6, 8.0], c: "#FFC890", i: 30, d: 15 };
  const hemi = noir ? { c: "#4A6AB8", s: "#10141E", i: 0.34 } : passe ? { c: "#FFD8A8", s: "#4A3020", i: 0.5 } : { c: "#C4D2EE", s: "#3A3A44", i: 0.18 + 0.4 * m };
  return (
    <>
      <AmbianceCine ciel={hemi.c} sol={hemi.s} i={hemi.i} />
      <EnvCine i={noir ? 0.08 : 0.2} />
      <SoleilCine pos={pos} cible={foyer} couleur={coulS} i={iS} zone={22} portee={90} rayon={2.4} />
      {pts.map((q, k) => (
        <pointLight key={k} position={q.p} color={coulP} intensity={q.i} distance={q.d} decay={2} />
      ))}
      <pointLight position={[LAMPE[0] + 0.4, LAMPE[1] - 0.5, LAMPE[2] + 1.2]} color="#FFB868" intensity={48 * lampe} distance={15} decay={2} />
      <pointLight position={lueur.p} color={lueur.c} intensity={lueur.i} distance={lueur.d} decay={2} />
    </>
  );
};

// ================================================================== Plans collés à la caméra
/** Repère orthonormé (échelle 1) collé à la caméra : à `dist` devant elle, centré en (sx, sy) de l'écran. */
function repereUnite(cam: { pos: V3; look: V3; fov: number }, dist: number, sx: number, sy: number): M4 {
  const f = new THREE.Vector3(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]).normalize();
  const dr = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const h = new THREE.Vector3().crossVectors(dr, f);
  const H = 2 * dist * Math.tan((cam.fov * Math.PI) / 360);
  const W = (H * 9) / 16;
  const c = new THREE.Vector3(cam.pos[0], cam.pos[1], cam.pos[2]).addScaledVector(f, dist).addScaledVector(dr, (sx - 0.5) * W).addScaledVector(h, (0.5 - sy) * H);
  return new THREE.Matrix4().makeBasis(dr, h, f.clone().negate()).setPosition(c);
}
const texCoque = () =>
  texture("ae-coque", 300, 500, (c) => {
    c.clearRect(0, 0, 300, 500);
    c.fillStyle = "#14171D";
    c.beginPath();
    c.roundRect(0, 0, 300, 500, 40);
    c.fill();
    c.strokeStyle = "#4A505C";
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(4, 4, 292, 492, 37);
    c.stroke();
  });

/** Le téléphone de Léo devant la caméra (S9) : la main, la manche du manteau bleu, l'écran lisible. */
function telephoneCam(L: Liste, cam: { pos: V3; look: V3; fov: number }, k: number): void {
  const dist = 1.0;
  const H = 2 * dist * Math.tan((cam.fov * Math.PI) / 360);
  const W = (H * 9) / 16;
  const w = 0.6 * W;
  const h = w / RATIO_TEL;
  const M = repereUnite(cam, dist, 0.5, 0.4);
  pq(L, [0, 0, -0.012], [w * 1.08, h * 1.05], texCoque(), { M, alpha: true, rug: 0.4 });
  pq(L, [0, 0, 0], [w, h], texTel(k), { M, brut: 1.0 });
  // la main (pouce sur le bord gauche, doigts à droite), la manche bleue qui entre par le bas
  const P = COUL_P.peau;
  bx(L, [w * 0.02, -h * 0.47, -0.05], [w * 0.95, h * 0.2, 0.08], P, "mat", undefined, M);
  bx(L, [-w * 0.5, -h * 0.3, 0.004], [0.042, 0.1, 0.035], P, "mat", [0, 0, -0.45], M);
  for (let i = 0; i < 3; i++) bx(L, [w * 0.55, -h * (0.05 + 0.13 * i), -0.03], [0.06, 0.05, 0.06], P, "mat", undefined, M);
  bx(L, [w * 0.1, -h * 0.72, -0.12], [w * 1.25, h * 0.36, 0.18], COUL_P.bleu, "mat", [0.15, 0, 0.05], M);
}

// ================================================================== Le monde
export const MondeAeroport: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = A_({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const fixe = useMemo(() => decorFixe(), []);
  const vivant = useMemo(() => decorVivant(d, T, cam), [d, T, cam]);
  const figures = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a);
    return L;
  }, [d, T]);
  const ea = e as EtatA;
  const voile = ea.voile ?? 0;
  const tel = ea.tel;
  const colle = useMemo(() => {
    const L: Liste = liste();
    if (voile > 0.01) L.p.push({ m: repereEcran(e.cam, 0.5, 0.5, 0.5, 1.02, 9 / 16), tex: texVoileSouvenir(), brut: 1.0, alpha: true, opac: Math.round(voile * 10) / 10, dessus: true });
    if (tel !== undefined) telephoneCam(L, e.cam, tel);
    return L;
  }, [e.cam, voile, tel]);
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <Dessin l={fixe} />
      <Dessin l={vivant} />
      <Dessin l={figures} />
      <Dessin l={colle} />
    </>
  );
};

export const cielAeroport = (e?: EtatConte) => e?.ciel ?? "#0B1430";
