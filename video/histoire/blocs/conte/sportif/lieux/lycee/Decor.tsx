/**
 * Lieu « lycee » — décor dynamique : teintes qui s'éclaircissent (froid et terne → chaud et lumineux), taches de lumière des hautes fenêtres, poussière,
 * foule en trois groupes qui sautillent (visible pendant les matchs, debout à la fin), paniers, ballon, trait de crayon qui apparaît au-dessus de la tête,
 * garçon, coéquipiers, adversaires. Ambiances : « gym » (défaut), « cor » (couloir), « chambre ».
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { type Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Anneau, Balle, Persos, PointsFn, type Retouche } from "../terrain/outils";
import { alea, k01, mel } from "../terrain/pure";
import { HOOP_G, OFF_R, clarte, etatFig, etatMJ, H_MARQUES } from "./histoire";
import { Y_NOUVELLE_MARQUE, construireLycee } from "./monde";

type Ev = Record<string, number>;
const FX = -1.3; // abscisse (locale) du chambranle

const froid: Teinte = [0.74, 0.82, 0.98];
const chaud: Teinte = [1.2, 1.06, 0.86];
function teinteDe(c: number, gain = 1): Teinte {
  const k = Math.max(0, Math.min(1, (c - 0.45) / 0.8));
  const lum = (0.78 + 0.34 * k) * gain;
  return [mel(froid[0], chaud[0], k) * lum, mel(froid[1], chaud[1], k) * lum, mel(froid[2], chaud[2], k) * lum];
}

export const MondeLycee: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireLycee(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const cl = clarte(T, ev);
  const mj = etatMJ(T, ev);
  const tZ = teinteDe(cl);
  const tF: Teinte = [1.7, 1.55, 1.2]; // lampes et fenêtres : toujours lumineuses
  const tFroidCor: Teinte = teinteDe(Math.min(cl, 0.6), 0.96);

  const foule = T >= ev.lycee_integre - 0.1 && T < ev.lycee_fin + 0.5;
  const agit = k01(T, ev.lycee_progress, ev.lycee_progress + 0.8);
  const debout = k01(T, ev.lycee_meilleurs, ev.lycee_meilleurs + 0.5);
  const bond = (i: number) => {
    const a = (0.16 + 0.12 * debout) * agit;
    const ph = i * 2.1;
    return Math.max(0, Math.sin(T * (5.4 + i * 0.7) + ph)) * a * 2.0 + 0.78 * debout + (debout > 0 ? Math.max(0, Math.sin(T * 6.1 + ph)) * 0.35 : 0);
  };
  const trait = k01(T, ev.lycee_marque1, ev.lycee_marque1 + 0.4);

  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    if (id === "lycee.mj") return { cache: mj.cache, p: mj.p, ry: mj.ry, pose: mj.pose, echelle: mj.echelle, emotion: mj.emotion, ombre: true };
    const m = /^lycee\.(eq|ad)(\d)$/.exec(id);
    if (m) {
      const i = Number(m[2]) + (m[1] === "ad" ? 5 : 0);
      const f = etatFig(i, t, ev);
      return { cache: !f.visible, p: f.p, ry: f.ry, pose: f.pose, emotion: "neutre", ombre: true };
    }
    return {};
  };

  // rayons des hautes fenêtres : plus présents quand l'ambiance s'éclaire
  const rayons = [-14, -2, 10].map((x, i) => (
    <Faisceau key={i} p={[x, 10.4, 16.6]} dir={[0.28, -0.85, -0.45]} long={24} rayon={2.3} c="#FFF0C0" o={0.03 + 0.05 * k01(cl, 0.5, 1.1)} />
  ));

  return (
    <>
      <Zone g={z.gym} t={tZ} />
      <Zone g={z.gymFen} t={tF} />
      <Zone g={z.cor} t={tFroidCor} />
      <Zone g={z.corFen} t={[1.5, 1.6, 1.6]} />
      <Zone g={z.papiers} t={tFroidCor} />
      <Zone g={z.chambre} t={teinteDe(Math.max(cl, 0.7), 1.02)} />
      <Zone g={z.chambreFen} t={[1.7, 1.4, 0.95]} />

      {/* gymnase */}
      <Anneau p={HOOP_G} swish={mj.lieu === "gym" ? mj.swish : -1} ry={0} />
      <Anneau p={[-HOOP_G[0], HOOP_G[1], 0]} swish={-1} ry={Math.PI} />
      {mj.balle && mj.lieu === "gym" && <Balle p={mj.balle as V3} T={T} />}
      {rayons}
      {[-14, -2, 10].map((x, i) => (
        <Tache key={i} p={[x + 3.5, 0.13, 6.4]} s={[9, 5]} c="#FFF0C0" o={0.1 + 0.2 * k01(cl, 0.5, 1.1)} />
      ))}
      {[-18, 0, 18].map((x, i) => (
        <Lueur key={i} p={[x, 15.2, -2 + (i % 2) * 2]} s={7} c="#FFF6DA" o={0.4} />
      ))}
      <PointsFn n={110} T={T} taille={0.14} couleur="#FFF1C4" opacite={0.34} fn={(i, t, o) => {
        o[0] = -24 + alea(i + 3) * 48;
        o[1] = 2 + ((alea(i + 70) * 12 - t * 0.12) % 12 + 12) % 12;
        o[2] = -14 + alea(i + 19) * 30;
        return true;
      }} />
      {/* la foule */}
      {z.foule.map((g, i) => (
        <group key={i} visible={foule} position={[0, bond(i), 0]}>
          <Zone g={g} t={teinteDe(cl, 0.98)} />
        </group>
      ))}

      {/* couloir */}
      <Lueur p={[0, 10.5, 80]} s={10} c="#EAF3FF" o={0.16} />

      {/* chambre : le trait de crayon au sommet de sa tête, fenêtre chaude */}
      <mesh position={[OFF_R[0] + FX, Y_NOUVELLE_MARQUE, OFF_R[2] - 3.92]} scale={[Math.max(0.001, trait), 1, 1]}>
        <boxGeometry args={[0.5, 0.05, 0.02]} />
        <meshBasicMaterial color="#403C38" transparent opacity={trait > 0.01 ? 1 : 0} />
      </mesh>
      <Lueur p={[OFF_R[0] + 8.5, 5.6, OFF_R[2] + 1.0]} s={14} c="#FFD58A" o={0.5} />
      <Tache p={[OFF_R[0] + 3.0, 0.14, OFF_R[2] + 1.0]} s={[10, 6]} c="#FFE0A0" o={0.3} />
      <PointsFn n={70} T={T} taille={0.12} couleur="#FFE9B8" opacite={0.4} fn={(i, t, o) => {
        o[0] = OFF_R[0] - 7 + alea(i + 3) * 14;
        o[1] = 1 + ((alea(i + 70) * 7 - t * 0.1) % 7 + 7) % 7;
        o[2] = OFF_R[2] - 3 + alea(i + 19) * 10;
        return true;
      }} />

      <Persos lieu="lycee" data={data} T={T} frame={frame} cam={cam} teinte={(p) => (p[2] > 40 ? tFroidCor : p[2] < -40 ? teinteDe(Math.max(cl, 0.8)) : tZ)} retouche={retouche} portee={400} />
    </>
  );
};
void H_MARQUES;
