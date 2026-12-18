/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour) — le monde, en mode cinéma. BOURG-FANFARE sous un grand soleil ; quatre
 * intérieurs de studio ; la salle de la console la nuit. Le lieu dessiné est celui de la CAMÉRA (x) : un seul décor à la fois.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, quatre ponctuelles) — seules positions et intensités changent :
 * - DEHORS : soleil haut et chaud ; ponctuelles = projecteurs de concert du boulanger (magenta, cyan), lumière dorée de l'entrée épique,
 *   flash rouge au bip de l'imprimante (S8) ;
 * - DEDANS : la lumière à ombres est SOUS le plafond et suit la zone regardée ; ponctuelles = plafonniers (et, la nuit, la lampe torche
 *   du héros, la lueur des écrans, la lumière dorée du clic).
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, decor } from "./decor";
import { R, acteur, acteurs, dore, projecteurs, rythme, sceneA, tacDe, teteDe, type DonneesE } from "./histoire";
import { BOUL, NORD, PIECE, XC, XE, XH, XR, lieuDe, type Lieu } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure, mainA } from "./persos";
import { pt, type V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
const ORIGINE: Record<Lieu, number> = { place: 0, epicerie: XE, resto: XR, hall: XH, console: XC };
type Pt = { p: V3; c: string; i: number; d: number };

const Lumieres: React.FC<{ d: DonneesE; T: number; cam: V3; look: V3; lieu: Lieu }> = ({ d, T, cam, look, lieu }) => {
  const dehors = lieu === "place";
  const nuit = lieu === "console";
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, (dehors ? 24 : 9) / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(2.5, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  let pos: V3;
  const X = ORIGINE[lieu];
  if (dehors) {
    const dir = nrm([0.42, 0.85, 0.5]);
    pos = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  } else {
    const P = PIECE[lieu];
    foyer[0] = Math.max(X - P.L + 0.5, Math.min(X + P.L - 0.5, foyer[0]));
    foyer[2] = Math.max(P.F + 0.5, Math.min(7.5, foyer[2]));
    const yl = P.H - 0.45;
    const dir = nrm(nuit ? [-0.5, 1, 0.3] : [0.3, 1, 0.55]);
    const k = (yl - foyer[1]) / dir[1];
    pos = [foyer[0] + dir[0] * k, yl, Math.min(8.5, foyer[2] + dir[2] * k)];
  }
  const h = acteur(d, T, "heros");
  const s = sceneA(d.e, T);
  const pts: Pt[] = [
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
  ];
  const kd = dore(d, T);
  const tete: V3 = h ? teteDe(h) : [X, 2.4, 0];
  if (dehors) {
    const kp = projecteurs(d, T);
    pts[0] = { p: [BOUL.porte - 3.5, 5.5, NORD + 5], c: "#FF3AD2", i: 90 * kp, d: 16 };
    pts[1] = { p: [BOUL.porte + 3.5, 5.5, NORD + 5], c: "#3AD8FF", i: 90 * kp, d: 16 };
    pts[2] = { p: [tete[0], tete[1] + 3.5, tete[2] + 2.5], c: "#FFC84A", i: 70 * kd, d: 14 };
    const r = s === 7 ? rythme(d.e, T) : null;
    if (r && tacDe(r.ph) === 3) pts[3] = { p: [0, 8, NORD + 8], c: "#FF2A2A", i: 160, d: 40 };
  } else if (nuit) {
    pts[0] = { p: [XC, 3.2, -3.4], c: "#6AD8FF", i: 18, d: 10 };
    pts[1] = { p: [XC + 4, PIECE.console.H - 1.5, 0], c: "#8AA8FF", i: 10, d: 12 };
    if (h && h.droite === "lampe") {
      const m = pt(mainA(h, "d"), [0, -0.1, 0.6]);
      pts[2] = { p: m, c: "#FFF2C8", i: 14, d: 8 };
    }
    pts[3] = { p: [tete[0], tete[1] + 2.5, tete[2] + 2], c: "#FFC84A", i: 60 * kd, d: 12 };
  } else {
    const P = PIECE[lieu];
    pts[0] = { p: [X - 4, P.H - 1.8, -1.5], c: "#FFE8C8", i: 30, d: 14 };
    pts[1] = { p: [X + 4, P.H - 1.8, -1.5], c: "#FFE8C8", i: 30, d: 14 };
    pts[2] = { p: [X, P.H - 1.5, 4.5], c: "#FFF2DC", i: 22, d: 14 };
  }
  return (
    <>
      <AmbianceCine ciel={dehors ? "#DDEEFF" : nuit ? "#3A4A80" : "#FFF2E0"} sol={dehors ? "#B8A890" : nuit ? "#141A2A" : "#7A5A44"} i={dehors ? 1.0 : nuit ? 0.38 : 0.78} />
      <EnvCine i={dehors ? 0.35 : nuit ? 0.12 : 0.25} />
      <SoleilCine pos={pos} cible={foyer} couleur={dehors ? "#FFF2DC" : nuit ? "#9AB4FF" : "#FFF4E6"} i={dehors ? 3.0 : nuit ? 0.9 : 1.9} zone={dehors ? 26 : 12} portee={dehors ? 140 : 30} rayon={2.4} />
      {pts.map((q, i) => (
        <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.d} decay={2} />
      ))}
    </>
  );
};

export const MondeEntree: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const lieu = lieuDe(cam[0]);
  const fixe = decor(d, lieu);
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T)) if (lieuDe(a.p[0]) === lieu) figure(L, a, T);
    const X = accessoires(d, T, lieu, cam);
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T, lieu, cam]);
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} lieu={lieu} />
      <Dessin key={`fixe-${lieu}`} l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielEntree = (e?: EtatConte) => e?.ciel ?? "#8FCBF2";
