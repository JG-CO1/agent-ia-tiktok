/** SOUPLE — l'extrait du duel Maël contre Minuit (1080×1920, 60 images par seconde). Tout le contenu est dans duel.ts. */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AmbianceCine, ContexteCinema, PostCinema, SoleilCine } from "../../cinema";
import { Ciel, Dessin, EnvCiel } from "../atelier/dessin";
import { alea, type V3 } from "../fleurs/poses";
import { Souffle } from "./Aura";
import { CorpsSouple, type EtatCorps } from "./Corps";
import { CHOCS, ECH, PLANS, T_KO, T_UP, TEINTE, absent, aura, blanc, brume, brulures, camera, corpsA, creux, decor, effets, etire, fantomes, lumieres, mine, ombreMael, origine, planA, poseLocale, souffles, traces, tremble } from "./duel";
import { RegleCam, eclaire } from "./Essai";
import { ombre } from "./Episode1";

/** La page de manga, debout : tout part du poing. Une seule par épisode. */
const PageBoum: React.FC<{ k: number }> = ({ k }) => {
  const f = Math.floor(k * 30), z = f < 1 ? 1.3 : f < 2 ? 1.14 : f < 3 ? 1.05 : 1 + 0.012 * (f - 3), C = [540, 760], E = "#0B0B10", p = (l: number[][]): string => l.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ");
  const traits = Array.from({ length: 96 }, (_, i) => { const a = ((i + 0.8 * alea(i * 3)) / 96) * 2 * Math.PI, r = 380 + 260 * alea(i * 7), e = 0.006 + 0.022 * alea(i * 11), P = (R: number, b: number): number[] => [C[0] + R * Math.cos(b), C[1] + R * Math.sin(b) * 1.15]; return p([P(r, a), P(1900, a - e), P(1900, a + e)]); });
  const etoile = (n: number, R: number, r: number, g: number): string => p(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 2 * Math.PI + g, q = i % 2 ? r * (0.85 + 0.3 * alea(i + g * 10)) : R * (0.7 + 0.6 * alea(i * 3 + g * 10)); return [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)]; }));
  const poing = [[-150, -520], [150, -520], [150, -190], [190, -170], [190, 60], [130, 110], [-130, 110], [-190, 60], [-190, -170], [-150, -190]].map(([x, y]) => [C[0] + x, C[1] + y - 60]);
  return (<svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#F2EDE0" }}>{traits.map((t, i) => <polygon key={i} points={t} fill={E} />)}<g transform={`translate(540 960) scale(${1 + (z - 1) * 0.4}) translate(-540 -960)`}>
    
    <polygon points={etoile(17, 470, 270, 0.2)} fill="#FFFFFF" stroke={E} strokeWidth={18} strokeLinejoin="round" /><polygon points={etoile(13, 330, 190, 0.7)} fill="#8A3CF0" stroke={E} strokeWidth={14} strokeLinejoin="round" />
    <polygon points={p(poing)} fill="#FFFFFF" stroke={E} strokeWidth={20} strokeLinejoin="round" /><rect x={C[0] - 175} y={C[1] - 640} width={350} height={110} rx={20} fill={E} />{[-95, 0, 95].map((x) => <path key={x} d={`M${C[0] + x} ${C[1] + 45} L${C[0] + x} ${C[1] - 70}`} stroke={E} strokeWidth={15} strokeLinecap="round" />)}
    <text x={540} y={1490} textAnchor="middle" transform="rotate(-7 540 1420)" fontFamily="Inter, Arial Black, sans-serif" fontWeight={900} fontSize={345} textLength={940} lengthAdjust="spacingAndGlyphs" fill="#FFFFFF" stroke={E} strokeWidth={56} strokeLinejoin="round" paintOrder="stroke fill">BOUM</text>
  </g></svg>);
};
export const DuelMinuit: React.FC<{ t?: number }> = ({ t: fixe }) => {
  const frame = useCurrentFrame(), { width, height, fps } = useVideoConfig(), t = fixe ?? frame / fps, T = corpsA(t), cam = useMemo(() => camera(t), [t]), fl = decor(t), lu = useMemo(() => lumieres(t), [t]), so = useMemo(() => souffles(t), [t]), gros = !!PLANS[planA(t)].gros, dt = 0.04;
  const vie = useMemo(() => { const L = effets(t, cam), o = ombreMael(t); if (o.vu) ombre(L, o.x, o.z, o.l, -0.55, 1, 0.8, "MAËL"); return L; }, [t, cam]);
  const eclat = Math.max(0, ...CHOCS.map(([t0, c]) => (t >= t0 && t < t0 + 0.3 ? 0.04 * Math.min(1.8, c.force) * Math.exp(-(t - t0) * 12) : 0))), l = eclaire(cam, eclat), s = lu.soleil, ns = Math.hypot(...s.dir), foyer: V3 = [cam.look[0], 0.8, cam.look[2]], ciel = "#0B1440", page = t - T_KO - 0.1;
  return (
    <AbsoluteFill style={{ background: ciel, overflow: "hidden" }}>
      <ThreeCanvas flat={false} shadows="percentage" width={width} height={height} camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 950 }} gl={{ antialias: true, outputBufferType: THREE.HalfFloatType } as never} style={{ background: ciel }}>
        <color attach="background" args={[ciel]} /><RegleCam c={cam} />
        <ContexteCinema.Provider value>
          <AmbianceCine ciel={lu.hemi[0]} sol={lu.hemi[1]} i={lu.hemi[2]} />
          <SoleilCine pos={[foyer[0] + (s.dir[0] / ns) * 60, foyer[1] + (s.dir[1] / ns) * 60, foyer[2] + (s.dir[2] / ns) * 60]} cible={foyer} couleur={s.c} i={s.i} zone={14} portee={140} ombre={0} sansOmbre />
          {Array.from({ length: 6 }, (_, i) => lu.lampes?.[i] ?? { p: [0, -80, 0] as V3, c: "#000", i: 0, dd: 1 }).map((q, i) => <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.dd} decay={2} />)}
          <EnvCiel s={lu.ciel} i={lu.envI} /><Ciel s={lu.ciel} cam={cam.pos} /><Dessin l={fl} /><Dessin l={vie} />
          {brume(t) > 0.01 && <mesh position={[1.6, 14, -4.72]} renderOrder={1}><planeGeometry args={[46, 40]} /><meshBasicMaterial color="#0A1250" transparent opacity={brume(t)} depthWrite={false} /></mesh>}
          {fantomes(t).map((f, i) => { const p = poseLocale(f.q, f.T), e: EtatCorps = { qui: f.q, pose: p, avant: p, dt, mine: mine(f.q, t), fantome: true, aura: { k: 0.5 * f.k, c: TEINTE[f.q], m: [0, 1.2, 0], km: 0.16 * f.k, r: 1.2, t } }; return <group key={`f${f.q}${i}`} position={f.o} scale={ECH[f.q]}><CorpsSouple e={e} l={l} px={3} reflet={false} /></group>; })}
          {["mael", "minuit"].filter((q) => !absent(q, t)).map((q) => { const o = origine(q, T), e: EtatCorps = { qui: q, pose: poseLocale(q, T), avant: poseLocale(q, Math.max(0.02, T - dt), T), dt, mine: mine(q, t), creux: creux(q, t, T), etire: etire(t), tremble: tremble(q, t), blanc: blanc(q, t), brulures: brulures(q, t, T), traces: traces(q, T), feu: aura(q, t).k, aura: aura(q, t), ...(q === "minuit" && t >= T_UP + 0.02 ? { sans: ["chapeau", "ruban"] } : {}) }; return <group key={q} position={o} scale={ECH[q]}><CorpsSouple e={e} l={l} px={gros ? 4.2 : 3.1} /></group>; })}
          {so.map((e, i) => <Souffle key={i} e={e} cam={cam} />)}
        </ContexteCinema.Provider>
        <PostCinema r={{ flou: gros ? 0.005 : 0.003, ouverture: 0.0002, ao: 0.55, bloom: 0.24, seuil: 1.25, vignette: 0.3, grain: 0.008, contraste: 1.08, sat: 1.12, chaud: 0 }} cam={cam} frame={frame} />
      </ThreeCanvas>
      {page >= 0 && page < 0.3 && <PageBoum k={page} />}
    </AbsoluteFill>
  );
};
