/** SOUPLE — joue une scène du moteur (moteur.ts) à l'instant t. */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AmbianceCine, ContexteCinema, PostCinema, SoleilCine } from "../../cinema";
import { Ciel, Dessin, EnvCiel } from "../atelier/dessin";
import type { V3 } from "../fleurs/poses";
import { Souffle } from "./Aura";
import { CorpsSouple, Echarpe, type EtatCorps } from "./Corps";
import { ombre } from "./Episode1";
import { RegleCam, eclaire } from "./Essai";
import { ecran, passeManga } from "./Manga";
import type { SceneJouee } from "./moteur";

export const Scene: React.FC<{ s: SceneJouee; t: number }> = ({ s, t }) => {
  const echelle = window.devicePixelRatio || 1, frame = useCurrentFrame(), { width, height } = useVideoConfig(), T = s.corpsA(t), n = s.ou(t), cam = useMemo(() => s.camera(t), [s, t]), fl = s.decor(), lu = useMemo(() => s.lumieres(t), [s, t]), gros = !!s.PLANS[s.planA(t)].gros, dt = 0.04, K = s.K;
  const vie = useMemo(() => { const L = s.effets(t, cam); for (const o of s.ombres(t)) ombre(L, o.x, o.z, o.l, o.dx, o.dz, o.e, o.mot, o.c); return L; }, [s, t, cam]);
  const encre = useMemo(() => passeManga(), []); { const m = s.manga(t), u = encre.uniforms; u.uR.value = m?.r ?? 0; encre.enabled = !!m; if (m) { (u.uC.value as THREE.Vector2).set(...ecran(m.p, cam, width / height)); u.uP.value.set(width * echelle, height * echelle); (u.uA.value as THREE.Vector3).set(...m.c); u.uG.value = m.g; } }
  const eclat = Math.max(0, ...s.CHOCS.map(([t0, c]) => (t >= t0 && t < t0 + 0.3 ? 0.04 * Math.min(1.8, c.force) * Math.exp(-(t - t0) * 12) : 0))), l = eclaire(cam, eclat), so = lu.soleil, ns = Math.hypot(...so.dir), foyer: V3 = [cam.look[0], 0.8, cam.look[2]], ciel = "#0B1440", br = K.brume?.(n) ?? 0.34;
  return (
    <AbsoluteFill style={{ background: ciel, overflow: "hidden" }}>
      <ThreeCanvas flat={false} shadows="percentage" width={width} height={height} camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 950 }} gl={{ antialias: true, outputBufferType: THREE.HalfFloatType } as never} style={{ background: ciel }}>
        <color attach="background" args={[ciel]} /><RegleCam c={cam} />
        <ContexteCinema.Provider value>
          <AmbianceCine ciel={lu.hemi[0]} sol={lu.hemi[1]} i={lu.hemi[2]} />
          <SoleilCine pos={[foyer[0] + (so.dir[0] / ns) * 60, foyer[1] + (so.dir[1] / ns) * 60, foyer[2] + (so.dir[2] / ns) * 60]} cible={foyer} couleur={so.c} i={so.i} zone={14} portee={140} ombre={0} sansOmbre />
          {Array.from({ length: 6 }, (_, i) => lu.lampes?.[i] ?? { p: [0, -80, 0] as V3, c: "#000", i: 0, dd: 1 }).map((q, i) => <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.dd} decay={2} />)}
          <EnvCiel s={lu.ciel} i={lu.envI} /><Ciel s={lu.ciel} cam={cam.pos} /><Dessin l={fl} /><Dessin l={vie} />
          {br > 0.01 && !K.dedans && <mesh position={[1.6, 14, -4.72]} renderOrder={1}><planeGeometry args={[46, 40]} /><meshBasicMaterial color="#0A1250" transparent opacity={br} depthWrite={false} /></mesh>}
          {s.fantomes(t).map((f, i) => { const p = s.poseLocale(f.q, f.T), e: EtatCorps = { qui: K.look(f.q, n), pose: p, avant: p, dt, mine: s.mine(f.q, t), fantome: true, aura: { k: 0.5 * f.k, c: s.TEINTE[f.q], m: [0, 1.2, 0], km: 0.16 * f.k, r: 1.2, t } }; return <group key={`f${f.q}${i}`} position={f.o} scale={K.ech[f.q]}><CorpsSouple e={e} l={l} px={3} reflet={false} /></group>; })}
          {K.acteurs.filter((q) => !s.absent(q, t) && !K.cache?.(q, n)).map((q) => { const o = s.origine(q, T), a = s.aura(q, t), qui = K.look(q, n), gris = K.gris?.(q, n) ?? 0, e: EtatCorps = { qui, pose: s.poseLocale(q, T), avant: s.poseLocale(q, Math.max(0.02, T - dt), T), dt, mine: s.mine(q, t), creux: s.creux(q, t, T), etire: s.etire(t), tremble: s.tremble(q, t), blanc: s.blanc(q, t), brulures: s.brulures(q, t, T), traces: s.traces(q, T), feu: a.k, gris, ...(a.k + a.km > 0.03 ? { aura: a } : {}), ...(K.sans ? { sans: K.sans(q, n) } : {}) }, k = s.ecrase(q, t), E = K.ech[q]; return <group key={`${q}${qui}`} position={o} scale={[k[0] * E, k[1] * E, k[2] * E]}><CorpsSouple e={e} l={l} px={gros ? 4.2 : 3.1} reflet={!K.dedans} />{(K.echarpe?.(q, n) ?? qui === "maelF") && <Echarpe film={(x) => s.poseLocale(q, Math.max(0.02, x), T)} T={T} vent={K.dedans ? [0, -0.5, -0.05] : [-0.9, 0.25, 0.3]} l={l} px={3} reflet={!K.dedans} calme={!!K.dedans} coul={[[1.0, 0.16, 0.01], [1.6, 0.5, 0.05]]} />}</group>; })}
          {s.souffles(t).map((e, i) => <Souffle key={i} e={e} cam={cam} />)}
        </ContexteCinema.Provider>
        <PostCinema r={{ flou: gros ? 0.005 : 0.003, ouverture: 0.0002, ao: 0.55, bloom: 0.24, seuil: 1.25, vignette: 0.3, grain: 0.008, contraste: 1.08, sat: 1.12, chaud: 0 }} cam={cam} frame={frame} apres={[encre]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
