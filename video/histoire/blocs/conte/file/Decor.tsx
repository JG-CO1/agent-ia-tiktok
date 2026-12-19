/**
 * « Le dernier de la file » (humour) — le monde, en mode cinéma. TICKETVILLE sous un soleil de comédie ; intérieurs (mairie, hôpital,
 * centre administratif) éclairés par néons.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, quatre ponctuelles) — seules positions et intensités changent :
 * soleil chaud qui suit la zone regardée ; ponctuelles = LUEUR DORÉE du ticket qui fait DING (à chaque ticket doré), panneau du
 * GUICHET HUMAIN (S6), écran « N° APPELÉ », contre-jour doux.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, decor } from "./decor";
import { R, acteurs, chien, dings, eclat, guichetH, lieuA, mainDe, mouette, pigeons, poussette, escargot, sceneA, type DonneesE } from "./histoire";
import { GUICHET_C, L as LL, SALLE_H } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { camPersos, figure } from "./persos";
import { type V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
type Pt = { p: V3; c: string; i: number; d: number };

/** Où brille le ticket doré `id` (approximation : main du porteur, ou l'animal). */
function lieuTicket(d: DonneesE, T: number, id: string): V3 | null {
  if (id === "chien") {
    const c = chien(d, T);
    return c ? [c.p[0], 1.4, c.p[2]] : null;
  }
  if (id === "mouette") {
    const m = mouette(d, T);
    if (m) return [m.p[0], m.p[1] + 0.8, m.p[2]];
    const c = chien(d, T);
    return c ? [c.p[0], 2.0, c.p[2]] : null;
  }
  if (id === "bebe" || id === "tetine") {
    const b = poussette(d, T);
    if (!b) return null;
    return id === "tetine" && b.tetine ? [b.tetine[0], b.tetine[1] + 0.5, b.tetine[2]] : [b.p[0], 2.0, b.p[2]];
  }
  if (id === "pigeon") {
    const q = pigeons(d, T)[0];
    return q ? [q.p[0], q.p[1] + 0.9, q.p[2]] : null;
  }
  if (id === "escargot") {
    const s = escargot(d, T);
    return s ? [s.p[0], s.p[1] + 2.0, s.p[2]] : null;
  }
  const a = acteurs(d, T).find((x) => (x.eclatId ?? x.id) === id);
  if (!a) return null;
  const m = mainDe(a, "d");
  return [m[0], m[1] + 0.3, m[2] + 0.4];
}

const Lumieres: React.FC<{ d: DonneesE; T: number; cam: V3; look: V3 }> = ({ d, T, cam, look }) => {
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(2.5, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  const lieu = lieuA(d.e, T);
  const dedans = lieu !== 0;
  const dir = nrm(dedans ? [0.3, 0.9, 0.6] : [0.45, 0.85, 0.55]);
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  const pts: Pt[] = [
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
    { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 },
  ];
  // 0 : la lueur dorée du DING (ticket qui brille)
  let best = 0;
  for (const g of dings(d.e)) {
    const k = eclat(d, T, g.id);
    if (k > best + 0.02) {
      const p = lieuTicket(d, T, g.id);
      if (p) {
        best = k;
        pts[0] = { p, c: "#FFD24A", i: 2 + 5 * Math.min(1.4, k), d: 4 };
      }
    }
  }
  // 1 : le panneau du GUICHET HUMAIN
  const g = guichetH(d, T);
  if (lieu === 3 && g.k > 0.01) {
    const p = LL(3, GUICHET_C[0], 5.0, GUICHET_C[2] + 1.6);
    pts[1] = { p, c: "#FFC84A", i: 3 + 22 * g.lum, d: 9 };
  }
  // 2 : écran N° APPELÉ (hôpital) — lueur verte ; ailleurs : néon d'appoint dans la salle
  if (lieu === 2) pts[2] = { p: LL(2, 5.4, 4.8, SALLE_H.z0 + 1.2), c: "#7AFFB0", i: 3, d: 5 };
  else if (dedans) pts[2] = { p: [foyer[0], 6.5, foyer[2]], c: "#F4FAFF", i: 22, d: 14 };
  // 3 : contre-jour doux
  pts[3] = { p: [foyer[0] - 3, 6, foyer[2] - 7], c: dedans ? "#E8F0FF" : "#FFE6C8", i: 30, d: 16 };
  return (
    <>
      <AmbianceCine ciel={dedans ? "#F4F6FF" : "#DDEEFF"} sol={dedans ? "#C8C0B0" : "#B8A890"} i={dedans ? 1.25 : 1.0} />
      <EnvCine i={dedans ? 0.45 : 0.35} />
      <SoleilCine pos={pos} cible={foyer} couleur={dedans ? "#FFF8EE" : "#FFF2DC"} i={dedans ? 2.4 : 3.0} zone={24} portee={140} rayon={2.4} />
      {pts.map((q, i) => (
        <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.d} decay={2} />
      ))}
    </>
  );
};

export const MondeFile: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const fixe = decor(d);
  const mobile = useMemo(() => {
    camPersos(cam);
    const L: Liste = liste();
    for (const a of acteurs(d, T)) figure(L, a, T, a.eclatId || a.role === "dore" ? eclat(d, T, a.eclatId ?? a.id) : 0);
    const X = accessoires(d, T, cam);
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T, cam]);
  void sceneA;
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielFile = (e?: EtatConte) => e?.ciel ?? "#8FCBF2";
