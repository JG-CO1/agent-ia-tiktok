/** SOUPLE — l'extrait du duel Maël contre Minuit (1080×1920, 60 images par seconde). Tout le contenu est dans duel.ts. */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AmbianceCine, ContexteCinema, PostCinema, SoleilCine } from "../../cinema";
import { Ciel, Dessin, EnvCiel } from "../atelier/dessin";
import type { V3 } from "../fleurs/poses";
import { Souffle } from "./Aura";
import { CorpsSouple, Echarpe, type EtatCorps } from "./Corps";
import { CHOCS, CHOCS_RUE, ECH, PLANS, T_UP, TEINTE, absent, aura, blanc, brume, brulures, camera, corpsA, creux, decor, ecrase, effets, etire, fantomes, lumieres, manga, mine, ombreMael, origine, planA, poseLocale, souffles, traces, tremble } from "./duel";
import { RegleCam, eclaire } from "./Essai";
import { ecran, passeManga } from "./Manga";
import { ombre } from "./Episode1";

export const LOOK: Record<string, string> = { mael: "maelF", minuit: "spectre" };
export const DuelMinuit: React.FC<{ t?: number; /** le taxi a déjà été percuté (épisode entier) */ taxi?: boolean }> = ({ t: fixe, taxi }) => {
  if (taxi) CHOCS_RUE.taxi = -9; else delete CHOCS_RUE.taxi;
  const echelle = window.devicePixelRatio || 1, frame = useCurrentFrame(), { width, height, fps } = useVideoConfig(), t = fixe ?? frame / fps, T = corpsA(t), cam = useMemo(() => camera(t), [t]), fl = decor(t), lu = useMemo(() => lumieres(t), [t]), so = useMemo(() => souffles(t), [t]), gros = !!PLANS[planA(t)].gros, dt = 0.04;
  const vie = useMemo(() => { const L = effets(t, cam), o = ombreMael(t); if (o.vu) ombre(L, o.x, o.z, o.l, -0.55, 1, 0.8, "MAËL"); return L; }, [t, cam]);
  const encre = useMemo(() => passeManga(), []); { const m = manga(t), u = encre.uniforms; u.uR.value = m?.r ?? 0; encre.enabled = !!m; if (m) { (u.uC.value as THREE.Vector2).set(...ecran(m.p, cam, width / height)); u.uP.value.set(width * echelle, height * echelle); (u.uA.value as THREE.Vector3).set(...m.c); u.uG.value = m.g; } }
  const eclat = Math.max(0, ...CHOCS.map(([t0, c]) => (t >= t0 && t < t0 + 0.3 ? 0.04 * Math.min(1.8, c.force) * Math.exp(-(t - t0) * 12) : 0))), l = eclaire(cam, eclat), s = lu.soleil, ns = Math.hypot(...s.dir), foyer: V3 = [cam.look[0], 0.8, cam.look[2]], ciel = "#0B1440";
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
          {fantomes(t).map((f, i) => { const p = poseLocale(f.q, f.T), e: EtatCorps = { qui: LOOK[f.q], pose: p, avant: p, dt, mine: mine(f.q, t), fantome: true, aura: { k: 0.5 * f.k, c: TEINTE[f.q], m: [0, 1.2, 0], km: 0.16 * f.k, r: 1.2, t } }; return <group key={`f${f.q}${i}`} position={f.o} scale={ECH[f.q]}><CorpsSouple e={e} l={l} px={3} reflet={false} /></group>; })}
          {["mael", "minuit"].filter((q) => !absent(q, t)).map((q) => { const o = origine(q, T), e: EtatCorps = { qui: LOOK[q], pose: poseLocale(q, T), avant: poseLocale(q, Math.max(0.02, T - dt), T), dt, mine: mine(q, t), creux: creux(q, t, T), etire: etire(t), tremble: tremble(q, t), blanc: blanc(q, t), brulures: brulures(q, t, T), traces: traces(q, T), feu: aura(q, t).k, aura: aura(q, t), ...(q === "minuit" && t >= T_UP + 0.02 ? { sans: ["chapeau", "ruban"] } : { sans: ["couronne"] }) }; const k = ecrase(q, t); return <group key={q} position={o} scale={[k[0] * ECH[q], k[1] * ECH[q], k[2] * ECH[q]]}><CorpsSouple e={e} l={l} px={gros ? 4.2 : 3.1} />{q === "mael" && <Echarpe film={(x) => poseLocale("mael", Math.max(0.02, x), T)} T={T} vent={[-0.9, 0.25, 0.3]} l={l} px={3} coul={[[1.0, 0.16, 0.01], [1.6, 0.5, 0.05]]} />}</group>; })}
          {so.map((e, i) => <Souffle key={i} e={e} cam={cam} />)}
        </ContexteCinema.Provider>
        <PostCinema r={{ flou: gros ? 0.005 : 0.003, ouverture: 0.0002, ao: 0.55, bloom: 0.24, seuil: 1.25, vignette: 0.3, grain: 0.008, contraste: 1.08, sat: 1.12, chaud: 0 }} cam={cam} frame={frame} apres={[encre]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
