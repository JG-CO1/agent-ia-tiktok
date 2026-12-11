/**
 * Lieu « paris » (vidéo LeBron) — décor dynamique : salle olympique générique (aucun anneau, aucun logo, aucun drapeau), public qui bondit, disques colorés
 * génériques espacés, faisceaux sur le podium, médailles d'or (disques dorés à ruban bleu) qui se posent, petit trophée générique levé, confettis, flashs,
 * cartons « 2024 — PARIS » et « MVP DU TOURNOI ».
 */
import React, { useMemo } from "react";
import type { V3 } from "../../../../geo";
import { Bloc, HANCHE, type Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Carton, CielDeg, PointsFn, Persos, Trophee, apparait, texCielDeg, texTexte, type Retouche } from "../../outils-b/outils";
import { alea, k01, loc } from "../../outils-b/pure";
import { PODIUM, etatFig, etatLbj, type Etat } from "./histoire";
import { SALLE, construireParis } from "./monde";

type Ev = Record<string, number>;

const texParis = () =>
  texTexte("lbj-paris-2024", [{ t: "2024 — PARIS", taille: 118, couleur: "#FFFFFF", y: 132, espace: 4 }], 1300, 260, { couleur: "rgba(16,30,72,0.88)", bord: "#E8C14A", rayon: 26 });
const texMvp = () =>
  texTexte("lbj-paris-mvp", [{ t: "MVP DU TOURNOI", taille: 112, couleur: "#FFD45A", y: 132, espace: 4 }], 1300, 260, { couleur: "rgba(16,30,72,0.88)", bord: "#F4F6FA", rayon: 26 });

/** Médaille d'or : disque doré face au public, ruban bleu jusqu'au cou. */
const Medaille: React.FC<{ s: Etat; k: number }> = ({ s, k }) => {
  if (k <= 0.01) return null;
  const e = s.echelle;
  const y = HANCHE + (s.pose.y ?? 0) + 0.58;
  const c = loc(s.p, s.ry, e, [0, y, 0.28]);
  const sc = e * (0.6 + 0.4 * k);
  return (
    <>
      <group position={c} rotation={[0, s.ry, 0]} scale={sc}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 20]} />
          <meshBasicMaterial color="#F2C23E" />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <circleGeometry args={[0.13, 20]} />
          <meshBasicMaterial color="#FFE08A" />
        </mesh>
        {[-1, 1].map((sg) => (
          <Bloc key={sg} p={[sg * 0.1, 0.24, -0.01]} s={[0.07, 0.36, 0.02]} c="#2A5AD0" r={[0, 0, sg * 0.35]} />
        ))}
      </group>
      <Lueur p={[c[0], c[1], c[2] + 0.1]} s={1.4 * k} c="#FFE08A" o={0.55} />
    </>
  );
};

/** Petit trophée générique dans la main levée (repère de la main : y vers le bas, donc retourné). */
const TropheeMain: React.FC = () => (
  <group rotation={[Math.PI, 0, 0]} position={[0, 0.1, 0]}>
    <Trophee p={[0, 0, 0]} allume={1} echelle={0.26} />
  </group>
);

export const MondeParis: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireParis(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const etats = new Map<string, Etat>();
  const etat = (id: string, t: number): Etat => {
    if (t !== T) return id === "paris.lbj" ? etatLbj(t, ev) : etatFig(id, t, ev);
    let s = etats.get(id);
    if (!s) {
      s = id === "paris.lbj" ? etatLbj(T, ev) : etatFig(id, T, ev);
      etats.set(id, s);
    }
    return s;
  };
  const lb = etat("paris.lbj", T);
  const ag = Math.min(1, 0.55 + 0.45 * Math.max(k01(T, ev.paris_medaille, ev.paris_medaille + 0.6), k01(T, ev.paris_elu, ev.paris_elu + 0.5)));
  const bond = (i: number) => Math.max(0, Math.sin(T * (5.6 + i * 0.9) + i * 2)) * (0.1 + 0.4 * ag);
  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    const s = etat(id, t);
    return { p: s.p, ry: s.ry, pose: s.pose, emotion: s.emotion, echelle: s.echelle, mainD: s.trophee ? <TropheeMain /> : undefined, ombre: true };
  };
  const teinte = (_p: V3, id: string): Teinte => (id === "paris.lbj" ? [1.12, 1.1, 1.06] : [1.02, 1.02, 1.04]);
  const ids = ["paris.lbj", "paris.eq0", "paris.eq1", "paris.eq2", "paris.eq3"];
  const flashMed = Math.max(0, 1 - Math.abs(T - ev.paris_medaille) / 0.35);
  const confettis = k01(T, ev.paris_et - 0.2, ev.paris_et + 0.4);
  const DISQUES = ["#2A5AD0", "#E8C14A", "#F4F6FA", "#6FA8E8"];
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("lbj-paris", ["#0A1330", "#0A1330", "#0A1330", "#0A1330"])} />
      <Zone g={z.salle} t={[1.0, 1.0, 1.04]} />
      <Zone g={z.lum} t={[1.7, 1.7, 1.75]} />
      {z.foule.map((g, i) => (
        <group key={i} position={[0, bond(i), 0]}>
          <Zone g={g} t={[0.92, 0.94, 1.0]} />
        </group>
      ))}
      {/* disques colorés génériques, espacés (jamais entrelacés) */}
      {[-1, 1].map((sg) =>
        Array.from({ length: 9 }, (_, i) => (
          <mesh key={`${sg}-${i}`} position={[-32 + i * 8, 20.5, sg * (SALLE.z - 0.3)]} rotation={[0, sg > 0 ? Math.PI : 0, 0]}>
            <circleGeometry args={[1.6, 28]} />
            <meshBasicMaterial color={DISQUES[i % 4]} />
          </mesh>
        )),
      )}
      {/* anneau de lumière du plafond */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <Lueur key={i} p={[Math.cos(a) * 22, SALLE.h - 1.5, Math.sin(a) * 17]} s={7} c="#FFF6E0" o={0.4} />;
      })}
      <Lueur p={[0, 19.5, 0]} s={12} c="#4A78E8" o={0.25} />
      {/* faisceaux sur le podium */}
      {[[-10, 24, 10], [10, 24, 10], [0, 24, 14], [-16, 24, -6], [16, 24, -6]].map((src, i) => {
        const cible: V3 = i === 2 ? [lb.p[0], lb.p[1], lb.p[2]] : [(i % 2 ? 1 : -1) * (i < 2 ? 3 : 9), 0.8, 0];
        const d: V3 = [cible[0] - src[0], cible[1] - src[1], cible[2] - src[2]];
        const n = Math.hypot(...d);
        return <Faisceau key={i} p={src as V3} dir={[d[0] / n, d[1] / n, d[2] / n]} long={n} rayon={i === 2 ? 2.2 : 3.2} c={i === 2 ? "#FFF4D0" : "#CFE0FF"} o={i === 2 ? 0.1 : 0.06} />;
      })}
      <Tache p={[PODIUM.or.x, PODIUM.or.h + 0.02, 0]} s={[10, 4]} c="#FFF4D0" o={0.35} />
      <Tache p={[0, 0.1, 3]} s={[30, 14]} c="#CFE0FF" o={0.18} />
      {/* médailles */}
      {ids.map((id) => {
        const s = etat(id, T);
        return <Medaille key={id} s={s} k={s.medaille} />;
      })}
      {flashMed > 0 && <Lueur p={[lb.p[0], lb.p[1] + 2.0 * lb.echelle, lb.p[2] + 0.5]} s={5 * flashMed} c="#FFE7A0" o={0.8 * flashMed} />}
      {/* confettis or, blanc, bleu */}
      {confettis > 0 &&
        (["#F2C23E", "#F4F6FA", "#4A78E8"] as const).map((col, j) => (
          <PointsFn key={col} n={260} T={T} taille={3.2} couleur={col} opacite={0.95 * confettis} additif={false} fog fn={(i, t, out) => {
            const t0 = ev.paris_et - 0.2;
            const g = i * 3 + j * 1000;
            const age = t - t0 - alea(g + 1) * 0.6;
            if (age < 0) return false;
            const x0 = (alea(g + 2) - 0.5) * 34;
            const z0 = (alea(g + 3) - 0.5) * 18;
            out[0] = x0 + Math.sin(age * (1.5 + alea(g + 4) * 2) + g) * 0.8;
            out[1] = 21 - age * (2.4 + alea(g + 5) * 1.6);
            out[2] = z0 + Math.cos(age * (1.3 + alea(g + 6) * 2) + g) * 0.8;
            return out[1] > 0.05;
          }} />
        ))}
      {/* flashs du public */}
      {Array.from({ length: 30 }, (_, i) => {
        const f = (((T * (0.8 + alea(i) * 0.9) * (0.5 + ag) + alea(i * 3) * 10) % 1) + 1) % 1;
        if (f > 0.05 || alea(i * 7) > 0.35 + 0.65 * ag) return null;
        const sud = alea(i * 17) < 0.7;
        const p: V3 = [-26 + alea(i * 5) * 52, 2.5 + alea(i * 11) * 10, sud ? 13 + alea(i * 13) * 16 : -(13 + alea(i * 13) * 16)];
        return <Lueur key={`f${i}`} p={p} s={2.6 * (1 - f * 14)} c="#FFFFFF" o={0.9} />;
      })}
      <Persos lieu="paris" data={data} T={T} frame={frame} cam={cam} teinte={teinte} retouche={retouche} portee={500} />
      {/* cartons */}
      <Carton cam={e.cam} tex={texParis()} aspect={1300 / 260} h={0.12} y={0.15} o={apparait(T, ev.paris_titre - 0.05, ev.paris_medaille0 - 0.15, 0.25)} s={1 + 0.1 * (1 - k01(T, ev.paris_titre, ev.paris_titre + 0.45))} />
      <Carton cam={e.cam} tex={texMvp()} aspect={1300 / 260} h={0.12} y={0.15} o={apparait(T, ev.paris_elu - 0.05, ev.paris_fin + 0.4, 0.25)} s={1 + 0.1 * (1 - k01(T, ev.paris_elu, ev.paris_elu + 0.45))} />
    </>
  );
};
