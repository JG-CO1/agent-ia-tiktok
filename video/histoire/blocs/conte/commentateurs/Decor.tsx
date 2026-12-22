/**
 * « Commentateurs sportifs » (humour, lot 33 C) — le monde, en mode cinéma. DIRECT-LES-BAINS : une rue pastel traitée comme un stade, une
 * chambre, une cuisine, des toilettes.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, une lumière à ombres, quatre ponctuelles) ; seules positions, couleurs et
 * intensités changent, selon le lieu et l'heure :
 *   chambre : matin bleu et or (fenêtre, lampe de chevet) ; rue : grand soleil ; cuisine : soleil chaud ; toilettes : néon froid ;
 *   S6 à S8 : lumière DORÉE de fin d'après-midi (Clémence) ; S9 : projecteurs de stade.
 * La table EN DIRECT éclaire de rouge ce qui l'entoure. Miniature : FOV « magique » (FOV_MINI) → scène dédiée (acteursMini).
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { accessoires, decor, lieuDe } from "./decor";
import { FOV_MINI, MINI, R, acteurs, acteursMini, poste, sceneA, type DonneesE } from "./histoire";
import { ESC, NORD } from "./monde";
import { Dessin, liste, type Liste } from "./objets";
import { figure, microB } from "./persos";
import { tr, type V3 } from "./poses";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
type Pt = { p: V3; c: string; i: number; d: number };

const Lumieres: React.FC<{ d: DonneesE; T: number; cam: V3; look: V3; mini: boolean }> = ({ d, T, cam, look, mini }) => {
  const s = mini ? 2 : sceneA(d.e, T);
  const lieu = lieuDe(s);
  const dedans = lieu !== "rue";
  const soir = s >= 5 && s <= 7;
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]);
  const kf = Math.min(1, 22 / Math.max(1e-3, dl));
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, Math.max(0, Math.min(3, cam[1] + (look[1] - cam[1]) * kf)), cam[2] + (look[2] - cam[2]) * kf];
  const dir = nrm(soir ? [-0.75, 0.55, 0.6] : lieu === "toilettes" ? [0.15, 0.95, 0.55] : lieu === "chambre" ? [0.65, 0.75, 0.3] : [0.45, 0.85, 0.55]);
  const pos: V3 = [foyer[0] + dir[0] * 60, foyer[1] + dir[1] * 60, foyer[2] + dir[2] * 60];
  const L = lieu === "chambre" ? { ciel: "#DCEBFF", sol: "#D8B898", a: 0.8, env: 0.28, sc: "#FFE2A8", si: 2.4 } : lieu === "cuisine" ? { ciel: "#FFF4E0", sol: "#E0C8A8", a: 0.8, env: 0.28, sc: "#FFF0D0", si: 2.4 } : lieu === "toilettes" ? { ciel: "#E4F4FF", sol: "#A8C0D0", a: 0.75, env: 0.26, sc: "#EAF6FF", si: 2.0 } : soir ? { ciel: "#FFD8B8", sol: "#D8A890", a: 0.95, env: 0.34, sc: "#FFC88A", si: 3.3 } : { ciel: "#D8EEFF", sol: s === 8 ? "#E8C8A8" : "#C8D4A0", a: 1.0, env: 0.36, sc: "#FFF0D4", si: 3.2 };
  const rien: Pt = { p: [0, -50, 0], c: "#FFFFFF", i: 0, d: 1 };
  const pts: Pt[] = [rien, rien, rien, rien];
  // 0 : lueur rouge des gyrophares de la table
  const q = mini ? null : poste(d.e, T);
  if (mini) pts[0] = { p: [MINI.norbert[0] - 1.8, 3.4, MINI.norbert[2] + 2.6], c: "#FFD8A8", i: 7, d: 8 };
  else if (q && q.quoi !== "porte") pts[0] = { p: [q.p[0], q.p[1] + 1.8, q.p[2] + (Math.cos(q.ry) > 0 ? 1.3 : -1.3)], c: "#FF4A3A", i: 2.2 + 1.4 * Math.sin(T * 7), d: 5 };
  // 1 : lampe motivée du lieu (chevet, plafonnier, néon, projecteur)
  if (lieu === "chambre") pts[1] = { p: [-2.4, 2.4, -204.0], c: "#FFC070", i: 7, d: 7 };
  else if (lieu === "cuisine") pts[1] = { p: [60 + 1.2, 6.2, -201.5], c: "#FFE6B8", i: mini ? 10 : 14, d: 11 };
  else if (lieu === "toilettes") pts[1] = { p: [120, 5.4, -198.6], c: "#E8F8FF", i: 16, d: 11 };
  else if (s === 8) pts[1] = { p: [ESC.x, 7.5, -3.0], c: "#FFF6D8", i: 10, d: 14 };
  else pts[1] = { p: [foyer[0] + 2, 0.6, foyer[2] + 3], c: soir ? "#FFB070" : "#FFE2B0", i: 4, d: 8 };
  // 2 : débouchage doux côté caméra
  pts[2] = { p: [foyer[0] - 1.5, 3.4, foyer[2] + 5], c: soir ? "#FFE0C8" : "#F4F8FF", i: dedans ? 6 : 9, d: 12 };
  // 3 : contre-jour
  pts[3] = { p: [foyer[0] + 3, 5.4, dedans ? foyer[2] - 5 : Math.max(NORD + 4.5, foyer[2] - 5)], c: soir ? "#FF9AB0" : "#FFE6F0", i: dedans ? 9 : 13, d: 15 };
  return (
    <>
      <AmbianceCine ciel={L.ciel} sol={L.sol} i={L.a} />
      <EnvCine i={L.env} />
      <SoleilCine pos={pos} cible={foyer} couleur={L.sc} i={L.si} zone={24} portee={140} rayon={2.4} />
      {pts.map((p, i) => (
        <pointLight key={i} position={p.p} color={p.c} intensity={p.i} distance={p.d} decay={2} />
      ))}
    </>
  );
};

export const MondeCommentateurs: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const fov = e.cam.fov ?? 45;
  const mini = Math.abs(fov - FOV_MINI) < 1e-6;
  const fixe = decor(mini ? "cuisine" : lieuDe(sceneA(d.e, T)));
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of mini ? acteursMini(T) : acteurs(d, T)) figure(L, a, T);
    const X = accessoires(d, T, { pos: cam, look, fov }, mini);
    if (mini) {
      // deux micros à bonnette tendus vers sa bouche depuis les bords
      const n = MINI.norbert;
      const bonnette = (p: V3, rz: number, c: string) => microB(L, tr(tr(null, p, [-0.25, 0, rz], 0.9), [0, -0.39, 0]), c);
      bonnette([n[0] + 0.52, 2.08, n[2] + 0.95], 1.21, "#FF7A1A");
      bonnette([n[0] - 0.235, 1.83, n[2] + 0.95], -0.64, "#FF3A8A");
    }
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T, cam, look, fov, mini]);
  return (
    <>
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
    </>
  );
};

export const cielCommentateurs = (e?: EtatConte) => e?.ciel ?? "#7EC8F5";
