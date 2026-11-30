/**
 * « Prénom vivant » — les trois lettres dorées L, É, O de la plaque (blocs 3D extrudés, halo doré) : elles tremblent et brillent, se
 * décollent une à une, flottent, convergent et s'assemblent en un grand homme doré (échelle 1,6) : « LÉ » en relief sur la poitrine,
 * un « O » en guise de tête avec, au centre du O, le sourire de Léo ; torse, bras, jambes et mains en blocs dorés qui poussent autour
 * des lettres. Tout est fonction du temps (instants calculés dans histoire.ts à partir des mots).
 */
import React from "react";
import type { V3 } from "../../geo";
import { Bloc, HANCHE, type Pose, type Teinte } from "../../avatar";
import { visage } from "../../textures";
import { Faisceau, Lueur } from "../lib";
import { entre, lisse, mel } from "../../maths";
import { H_NAIT, ECH_HOMME } from "./histoire";
import { LEO, PLAQUE, locLeo } from "./monde";

const OR = "#EDA817";
const OR_CL = "#FFD25A";
const OR_F = "#C98A0A";
const BOTTE = "#8F5E06";
export const TG: Teinte = [1.22, 1.12, 0.9];
const lis = lisse;
const ease = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
/** Pousse avec léger dépassement (0 → 1). */
const pop = (k: number) => {
  const x = Math.min(1, Math.max(0, k));
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

// ------------------------------------------------------------------ Une lettre en blocs (centrée, hauteur h)
export type Ch = "L" | "E" | "O";
const LettreBloc: React.FC<{ ch: Ch; w?: number; h?: number; ep?: number; d?: number; c?: string; t?: Teinte }> = ({ ch, w = 0.62, h = 0.95, ep = 0.22, d = 0.26, c = OR, t = TG }) => {
  if (ch === "L") {
    return (
      <>
        <Bloc p={[-w / 2 + ep / 2, 0, 0]} s={[ep, h, d]} c={c} t={t} />
        <Bloc p={[0, -h / 2 + ep * 0.45, 0]} s={[w, ep * 0.9, d]} c={c} t={t} />
      </>
    );
  }
  if (ch === "E") {
    return (
      <>
        <Bloc p={[-w / 2 + ep / 2, 0, 0]} s={[ep, h, d]} c={c} t={t} />
        <Bloc p={[0.03, h / 2 - ep * 0.4, 0]} s={[w - 0.06, ep * 0.8, d]} c={c} t={t} />
        <Bloc p={[0.0, 0, 0]} s={[w - 0.12, ep * 0.7, d]} c={c} t={t} />
        <Bloc p={[0.03, -h / 2 + ep * 0.4, 0]} s={[w - 0.06, ep * 0.8, d]} c={c} t={t} />
        <Bloc p={[0.04, h / 2 + 0.17, 0]} s={[0.34, 0.1, d * 0.8]} c={OR_CL} t={t} r={[0, 0, 0.55]} brut />
      </>
    );
  }
  return (
    <>
      <Bloc p={[0, h / 2 - ep / 2, 0]} s={[w, ep, d]} c={c} t={t} />
      <Bloc p={[0, -h / 2 + ep / 2, 0]} s={[w, ep, d]} c={c} t={t} />
      <Bloc p={[-w / 2 + ep / 2, 0, 0]} s={[ep, h - 2 * ep, d]} c={c} t={t} />
      <Bloc p={[w / 2 - ep / 2, 0, 0]} s={[ep, h - 2 * ep, d]} c={c} t={t} />
    </>
  );
};

// ------------------------------------------------------------------ Repères de l'assemblage
const LX = [-PLAQUE.dx, 0, PLAQUE.dx];
/** Lettre i sur la plaque (monde). */
export const lettrePlaque = (i: number): V3 => locLeo([LX[i], PLAQUE.y, 0.33]);
const NAIT_RY = Math.PI / 2;
/** Point du corps (repère local de l'homme au repos à sa naissance) → monde. */
const corpsVersMonde = (p: V3): V3 => [H_NAIT[0] + p[2] * ECH_HOMME, H_NAIT[1] + p[1] * ECH_HOMME, H_NAIT[2] - p[0] * ECH_HOMME];
const Y_TORSE = HANCHE + 0.5;
const REL = [
  { x: -0.25, c: "L" as Ch },
  { x: 0.24, c: "E" as Ch },
];
const Y_RELIEF = Y_TORSE + 0.06;
const Z_RELIEF = 0.28 + 0.1;
export const FENTE_TETE: V3 = [0, HANCHE + 1.0 + 0.62, 0];
export const fentes = (): V3[] => [corpsVersMonde([REL[0].x, Y_RELIEF, Z_RELIEF]), corpsVersMonde([REL[1].x, Y_RELIEF, Z_RELIEF]), corpsVersMonde(FENTE_TETE)];
export const TETE_O = { w: 1.3, h: 1.3, ep: 0.3, d: 0.3 };

/** Position, rotation, taille et lueur de la lettre i à l'instant T (jusqu'à son arrivée dans le corps). */
type EtatLettre = { p: V3; ry: number; rz: number; k: number; glow: number; vole: boolean };
function etatLettre(i: number, T: number, ev: Record<string, number>): EtatLettre {
  const P0 = lettrePlaque(i);
  const tD = ev.decolle + i * 0.2;
  const dxo = Math.sin(LEO.ry); // vers la rue
  // luminosité : monte avec le tremblement, pic quand le mot de la lettre est prononcé, plein feu sur « brillaient »
  const mots = [ev.lettreL, ev.lettreE, ev.lettreO][i];
  const bump = Math.exp(-Math.max(0, T - mots) * 3.2) * (T >= mots ? 1 : 0);
  let glow = 0.18 + 0.3 * lis(entre(T, ev.tremble0, ev.trembleMax)) + 0.55 * bump + 0.5 * lis(entre(T, ev.brille, ev.brille + 0.5)) + 0.25 * lis(entre(T, ev.faim, ev.faim + 0.6)) * (0.6 + 0.4 * Math.sin(T * 8));
  if (T >= tD) glow = Math.max(glow, 1.0);
  // tremblement
  const trem = T < tD ? (lis(entre(T, ev.tremble0, ev.trembleMax)) * 0.05 + lis(entre(T, ev.brille, ev.faim + 0.8)) * 0.07) : 0;
  const jit: V3 = [Math.sin(T * 61 + i * 2) * trem, Math.sin(T * 53 + i) * trem, Math.sin(T * 47 + i * 3) * trem];
  if (T < tD) return { p: [P0[0] + jit[0], P0[1] + jit[1], P0[2] + jit[2]], ry: LEO.ry, rz: Math.sin(T * 57 + i) * trem * 1.6, k: 0, glow, vole: false };
  const u = T - tD;
  const hover: V3 = locLeo([LX[i] * 1.45, PLAQUE.y + 0.55 + 0.45 * i - 0.3, 3.2 + 0.4 * i]);
  const bob = (t: number): V3 => [0, Math.sin(t * 2.6 + i * 1.7) * 0.18, Math.sin(t * 1.9 + i) * 0.1];
  const spin = (t: number) => LEO.ry + Math.max(0, t - tD) * (2.6 - 0.3 * i);
  // 1) arrachement (0,28 s) : la lettre saute vers la rue en vrille, 2) elle flotte
  const a = ease(u / 0.9);
  let p: V3 = [mel(P0[0], hover[0], a), mel(P0[1], hover[1], a) + Math.sin(Math.PI * Math.min(1, u / 0.9)) * 0.55, mel(P0[2], hover[2], a)];
  const b = bob(T);
  p = [p[0] + b[0] * a, p[1] + b[1] * a, p[2] + b[2] * a];
  let ry = spin(T);
  let rz = Math.sin(u * 9) * 0.35 * Math.exp(-u * 3);
  let k = 0;
  // 3) convergence vers la place qu'elle occupera dans le corps
  const tc = ev.converge;
  if (T >= tc) {
    const hv: V3 = [hover[0] + bob(tc)[0], hover[1] + bob(tc)[1], hover[2] + bob(tc)[2]];
    const slot = fentes()[i];
    const q = ease((T - tc) / (ev.corps - tc - 0.04));
    // trajectoire en arc : montée puis plongeon vers l'emplacement
    p = [mel(hv[0], slot[0], q), mel(hv[1], slot[1], q) + Math.sin(Math.PI * q) * 0.9, mel(hv[2], slot[2], q)];
    const r0 = spin(tc);
    // le dernier tour s'arrête exactement sur l'orientation du corps (π/2 modulo 2π)
    const reste = (((NAIT_RY - r0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    ry = r0 + (reste + (reste < 1.5 ? 2 * Math.PI : 0)) * q;
    rz = 0;
    k = q;
  }
  return { p, ry, rz, k, glow, vole: true };
}

const Lettres3D: React.FC<{ T: number; ev: Record<string, number>; cam: V3 }> = ({ T, ev, cam }) => {
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    if (T >= ev.corps) continue;
    const e = etatLettre(i, T, ev);
    const dc = Math.hypot(e.p[0] - cam[0], e.p[1] - cam[1], e.p[2] - cam[2]);
    const fade = Math.min(1, Math.max(0.12, (dc - 1.5) / 5));
    const ch: Ch = i === 0 ? "L" : i === 1 ? "E" : "O";
    // le O grandit vers la taille de la tête pendant la convergence
    const w = ch === "O" ? mel(0.66, TETE_O.w * ECH_HOMME, e.k) : 0.62;
    const h = ch === "O" ? mel(0.95, TETE_O.h * ECH_HOMME, e.k) : 0.95;
    const ep = ch === "O" ? mel(0.22, TETE_O.ep * ECH_HOMME, e.k) : 0.22;
    const d = ch === "O" ? mel(0.26, TETE_O.d * ECH_HOMME, e.k) : 0.26;
    nodes.push(
      <group key={i}>
        <group position={e.p} rotation={[0, e.ry, e.rz, "YXZ"]}>
          <LettreBloc ch={ch} w={w} h={h} ep={ep} d={d} />
        </group>
        <Lueur p={[e.p[0], e.p[1], e.p[2]]} s={(2.6 + 2.0 * e.glow) * (ch === "O" ? 1 + e.k * 1.4 : 1)} c="#FFD35A" o={Math.min(0.8, 0.22 + 0.5 * e.glow) * fade} />
        <Lueur p={[e.p[0], e.p[1], e.p[2]]} s={1.3 + 1.0 * e.glow} c="#FFFFFF" o={(0.2 + 0.35 * Math.max(0, e.glow - 0.4)) * fade} />
        {/* traînée étincelante pendant les vols */}
        {e.vole && [1, 2, 3].map((n) => {
          const f = etatLettre(i, T - n * 0.07, ev);
          return <Lueur key={n} p={f.p} s={1.5 - n * 0.3} c="#FFE48A" o={0.5 / n} />;
        })}
        {/* rayon doré quand son nom est prononcé : « L », « É », « O » */}
        {T >= [ev.lettreL, ev.lettreE, ev.lettreO][i] && T < [ev.lettreL, ev.lettreE, ev.lettreO][i] + 1.1 && T < ev.decolle && (
          <Faisceau p={e.p} dir={[Math.sin(LEO.ry), 0.12, 0]} long={7} rayon={0.9} c="#FFD35A" o={0.2 * Math.exp(-(T - [ev.lettreL, ev.lettreE, ev.lettreO][i]) * 2.4)} />
        )}
        {/* rayons dorés qui partent de la lettre (« elles brillaient ») */}
        {T >= ev.brille && T < ev.decolle + 0.2 && <Faisceau p={e.p} dir={[Math.sin(LEO.ry), 0.15 + i * 0.1 - 0.1, i - 1]} long={9} rayon={1.1 + 0.4 * e.glow} c="#FFD35A" o={0.1 * Math.min(1, e.glow)} />}
      </group>,
    );
  }
  return <>{nodes}</>;
};

export const LettresPlaque: React.FC<{ T: number; ev: Record<string, number>; cam: V3 }> = ({ T, ev, cam }) => <Lettres3D T={T} ev={ev} cam={cam} />;

// ------------------------------------------------------------------ Le corps de l'homme-lettres
const Bras: React.FC<{ cote: 1 | -1; m: { x: number; z?: number; pli?: number }; k: number }> = ({ cote, m, k }) => (
  <group position={[cote * 0.74, 0.9, 0]} rotation={[m.x, 0, cote * (m.z ?? 0)]} scale={Math.max(0.001, k)}>
    <Bloc p={[0, -0.15, 0]} s={[0.46, 0.5, 0.46]} c={OR} t={TG} />
    <group position={[0, -0.4, 0]} rotation={[m.pli ?? 0, 0, 0]}>
      <Bloc p={[0, -0.17, 0]} s={[0.46, 0.34, 0.46]} c={OR} t={TG} />
      <Bloc p={[0, -0.335, 0]} s={[0.5, 0.06, 0.5]} c={OR_F} t={TG} />
      <Bloc p={[0, -0.44, 0]} s={[0.46, 0.17, 0.46]} c={OR_CL} t={TG} />
    </group>
  </group>
);
const Jambe: React.FC<{ cote: 1 | -1; m: { x: number; z?: number; pli?: number }; k: number }> = ({ cote, m, k }) => (
  <group position={[cote * 0.25, 0, 0]} rotation={[m.x, 0, cote * (m.z ?? 0)]} scale={Math.max(0.001, k)}>
    <Bloc p={[0, -0.2375, 0]} s={[0.5, 0.475, 0.5]} c={OR_F} t={TG} />
    <group position={[0, -0.475, 0]} rotation={[m.pli ?? 0, 0, 0]}>
      <Bloc p={[0, -0.1675, 0]} s={[0.5, 0.335, 0.5]} c={OR_F} t={TG} />
      <Bloc p={[0, -0.405, 0.05]} s={[0.52, 0.15, 0.62]} c={BOTTE} t={TG} />
    </group>
  </group>
);

/** Poignée de pièces d'or et de billets qui s'amoncelle dans les mains de l'homme (repère du bassin, devant lui). */
const Poignee: React.FC<{ T: number; t0: number }> = ({ T, t0 }) => {
  const k = lis(entre(T, t0, t0 + 2.2));
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.399;
    const r = 0.1 + 0.34 * Math.sqrt(((i * 0.618) % 1));
    const h = (1 - r / 0.5) * 0.5 * k + (i % 3) * 0.02;
    nodes.push(<Bloc key={i} p={[Math.sin(a) * r, 0.2 + h * (i % 5) * 0.28 + 0.02 * i * k, Math.cos(a) * r]} s={[0.3, 0.12, 0.3]} c={i % 2 ? "#FFD23A" : "#FFC21A"} t={[1.3, 1.2, 0.95]} r={[Math.sin(i) * 0.3, a, Math.cos(i) * 0.3]} brut={i % 3 === 0} />);
  }
  for (let i = 0; i < 5; i++) nodes.push(<Bloc key={`b${i}`} p={[(i - 2) * 0.16, 0.5 * k + 0.12, 0.08 * Math.sin(i * 3)]} s={[0.46, 0.03, 0.24]} c="#5CBA63" t={[1.2, 1.15, 1.05]} r={[0.2 * Math.sin(i * 2), 0.5 * (i - 2) * 0.4, 0.25 * (i - 2)]} />);
  return <group position={[0, 0.66, 1.12]} scale={0.45 + 0.65 * k}>{nodes}</group>;
};

export const HommeOr: React.FC<{ T: number; ev: Record<string, number>; p: V3; ry: number; pose: Pose; frame: number; cam: V3; sourire?: number }> = ({ T, ev, p, ry, pose, frame, cam, sourire = 1 }) => {
  if (T < ev.corps) return null;
  const kTorse = pop(entre(T, ev.corps, ev.corps + 0.55));
  const kBras = pop(entre(T, ev.corps + 0.25, ev.corps + 0.75));
  const kJambes = pop(entre(T, ev.corps + 0.4, ev.corps + 0.9));
  const [lacet, tang] = pose.tete ?? [0, 0];
  const tex = visage("sourire", false, false);
  const flash = Math.exp(-Math.max(0, T - ev.humain) * 4.5) * (T >= ev.humain ? 1 : 0);
  const E = ECH_HOMME;
  const dm = Math.hypot(p[0] - cam[0], p[1] + 3 - cam[1], p[2] - cam[2]);
  const fade = Math.min(1, Math.max(0.1, (dm - 3.5) / 9));
  const scint: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const ph = (T * 1.6 + i * 0.381) % 1;
    if (ph > 0.22) continue;
    const a = i * 2.4 + Math.floor(T * 1.6 + i * 0.381) * 1.3;
    scint.push(<Lueur key={i} p={[p[0] + Math.sin(a) * 1.5 * E * 0.7, p[1] + (0.4 + ((i * 0.37) % 1) * 2.7) * E, p[2] + Math.cos(a) * 1.5 * E * 0.7]} s={1.3 * (1 - ph / 0.22)} c="#FFFFFF" o={0.95 * (1 - ph / 0.22)} />);
  }
  return (
    <>
      <group position={p} rotation={[0, ry, 0]} scale={E}>
        <group position={[0, HANCHE + (pose.y ?? 0), 0]}>
          <Jambe cote={1} m={pose.jambeG} k={kJambes} />
          <Jambe cote={-1} m={pose.jambeD} k={kJambes} />
          <group rotation={[pose.torse ?? 0, 0, 0]}>
            <group position={[0, 0.5, 0]} scale={Math.max(0.001, kTorse)}>
              <Bloc p={[0, 0, 0]} s={[1.02, 1.0, 0.56]} c={OR} t={TG} />
              <Bloc p={[0, -0.46, 0.02]} s={[1.06, 0.14, 0.6]} c={OR_F} t={TG} />
              <Bloc p={[0, 0.05, 0.0]} s={[0.5, 0.14, 0.64]} c={OR_F} t={TG} />
              <Bloc p={[0, 0.52, 0]} s={[0.5, 0.14, 0.5]} c={OR_F} t={TG} />
            </group>
            {/* « LÉ » en relief sur la poitrine : toujours là (ce sont les lettres de la plaque) */}
            {REL.map((r) => (
              <group key={r.c} position={[r.x, 0.5 + 0.06, Z_RELIEF - 0.0]} scale={1 / 1}>
                <LettreBloc ch={r.c} w={0.4} h={0.6} ep={0.14} d={0.16} c={OR_CL} />
              </group>
            ))}
            {T >= ev.foule1 && T < ev.retourne + 0.2 && (
              <Poignee T={T} t0={ev.foule1} />
            )}
            <Bras cote={1} m={pose.brasG} k={kBras} />
            <Bras cote={-1} m={pose.brasD} k={kBras} />
            {/* la tête : le O doré, avec le sourire de Léo en son centre */}
            <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
              <group scale={Math.max(0.001, kTorse)}>
                <Bloc p={[0, 0.04, 0]} s={[0.5, 0.3, 0.5]} c={OR_F} t={TG} />
              </group>
              <group position={[0, 0.6, 0]}>
                <LettreBloc ch="O" w={TETE_O.w} h={TETE_O.h} ep={TETE_O.ep} d={TETE_O.d} c={OR_CL} />
                <Bloc p={[0, 0, -0.14]} s={[TETE_O.w - 2 * TETE_O.ep + 0.04, TETE_O.h - 2 * TETE_O.ep + 0.04, 0.04]} c={OR_F} t={TG} />
                <mesh position={[0, 0, -0.105]}>
                  <planeGeometry args={[TETE_O.w - 2 * TETE_O.ep + 0.02, TETE_O.h - 2 * TETE_O.ep + 0.02]} />
                  <meshBasicMaterial color="#F2C9A0" />
                </mesh>
                <mesh position={[0, 0, -0.075]} scale={[1, 1, 1]}>
                  <planeGeometry args={[0.7, 0.7]} />
                  <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={sourire} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
      {/* halo doré autour du corps et de la tête */}
      <Lueur p={[p[0], p[1] + 2.9 * E, p[2]]} s={7.5 * E} c="#FFC43A" o={(0.3 + 0.08 * Math.sin(T * 3)) * fade} />
      <Lueur p={[p[0], p[1] + 4.0 * E, p[2]]} s={4.2 * E} c="#FFE27A" o={0.3 * fade} />
      {flash > 0.02 && <Lueur p={[p[0], p[1] + 2.8 * E, p[2]]} s={22} c="#FFF3C4" o={0.7 * flash * Math.max(0.3, fade)} />}
      {scint}
      <group position={[0, 0, 0]} />
      <FrameDummy frame={frame} />
    </>
  );
};
const FrameDummy: React.FC<{ frame: number }> = () => null;
