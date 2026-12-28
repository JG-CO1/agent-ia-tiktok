/** SOUPLE — la composition de l'essai (1920×1080, 60 images par seconde) et la planche des personnages. */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AmbianceCine, ContexteCinema, PostCinema, SoleilCine } from "../../cinema";
import { Ciel, Dessin, EnvCiel } from "../atelier/dessin";
import { mel, type V3 } from "../fleurs/poses";
import { Calque } from "../prenom/Calque";
import type { Cam3 } from "../prenom/neon";
import { lumiereToit, toitFixe } from "../prenom/toit";
import { CorpsSouple, Echarpe, Ruban, type EtatCorps, type Lumieres } from "./Corps";
import { Souffle } from "./Aura";
import { meubles } from "./terrain";
import { CHOCS, FILM, KO, aura, souffles, blanc, brulures, camera, corpsA, creux, effets, etire, feu, lumieres, mine, PLANS, planA, rubans, sortieA, traces, tremble } from "./combat";
import { articuler, axe, qm, type Pose, type Q } from "./squelette";
import type { Mine } from "./visage";

export const RegleCam: React.FC<{ c: Cam3 }> = ({ c }) => { const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera, size = useThree((s) => s.size); useLayoutEffect(() => { camera.position.set(...c.pos); camera.up.set(0, 1, 0); camera.fov = c.fov; camera.aspect = size.width / size.height; camera.near = 0.1; camera.far = 950; camera.lookAt(...c.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }); return null; };
/** La grande lumière suit un peu la caméra : les visages restent lisibles, le modelé reste franc. */
export const eclaire = (c: Cam3, k = 0): Lumieres => { const f = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(), d = f.clone().cross(new THREE.Vector3(0, 1, 0)), v = f.clone().multiplyScalar(-0.62).addScaledVector(d, -0.5).add(new THREE.Vector3(0, 0.78, 0)).normalize(), a = f.clone().multiplyScalar(0.55).addScaledVector(d, -0.8).add(new THREE.Vector3(0, 0.3, 0)).normalize(), b = f.clone().multiplyScalar(0.5).addScaledVector(d, 0.85).add(new THREE.Vector3(0, 0.35, 0)).normalize(); return { cle: [v.x, v.y, v.z], cleC: [1.02 + k, 0.98 + k * 0.8, 1.04 + k * 0.6], ombreC: [0.36, 0.38, 0.66], l1: [a.x, a.y, a.z], c1: [1.15, 0.22, 0.7], l2: [b.x, b.y, b.z], c2: [0.25, 1.0, 1.25] }; };
export type PropsEssai = { /** planche : personnages à l'arrêt */ fiche?: boolean; vue?: { t?: number; T?: number; cam?: Cam3 } };
const garde = (s: number): Pose => { const I: Q = [0, 0, 0, 1], G = qm(axe(0, 0, 1, -68), axe(0, 1, 0, -18)), D = qm(axe(0, 0, 1, 68), axe(0, 1, 0, 18)); return articuler([axe(0, 1, 0, s * 25), axe(0, 1, 0, s * 22), axe(0, 1, 0, s * 18), axe(0, 1, 0, s * 14), axe(0, 1, 0, s * 8), axe(0, 1, 0, s * 4), I, G, qm(axe(0, 1, 0, -20), qm(axe(0, 0, 1, 40), axe(0, 1, 0, -85))), qm(axe(0, 1, 0, -20), qm(axe(0, 0, 1, 40), axe(0, 1, 0, -85))), I, D, qm(axe(0, 1, 0, 20), qm(axe(0, 0, 1, -40), axe(0, 1, 0, 85))), qm(axe(0, 1, 0, 20), qm(axe(0, 0, 1, -40), axe(0, 1, 0, 85))), qm(axe(0, 0, 1, 9), axe(1, 0, 0, -20)), qm(axe(0, 0, 1, 9), axe(1, 0, 0, 14)), I, I, qm(axe(0, 0, 1, -9), axe(1, 0, 0, 4)), qm(axe(0, 0, 1, -9), axe(1, 0, 0, 26)), I, I], [0, 0.99, 0]); };
const place = (p: Pose, x: number, ry: number): Pose => { const r = axe(0, 1, 0, ry), v = new THREE.Vector3(), Qr = new THREE.Quaternion(...r); return { q: p.q.map((q) => qm(r, q)), p: p.p.map((q) => { v.set(...q).applyQuaternion(Qr); return [v.x + x, v.y, v.z] as V3; }) }; };

export const EssaiSouple: React.FC<PropsEssai> = ({ fiche, vue }) => {
  const frame = useCurrentFrame(), { width, height, fps } = useVideoConfig(), t = vue?.T !== undefined ? sortieA(vue.T) : (vue?.t ?? frame / fps), T = corpsA(t);
  const cam = useMemo<Cam3>(() => vue?.cam ?? (fiche ? { pos: [0, 1.2, 6.4], look: [0, 1.08, 0], fov: 24 } : camera(t)), [t, fiche, vue]), fl = useMemo(() => toitFixe(), []), me = useMemo(() => meubles(), []), so = useMemo(() => (fiche ? [] : souffles(t)), [t, fiche]), lu = useMemo(() => (fiche ? lumiereToit(0) : lumieres(t)), [t, fiche]), vie = useMemo(() => (fiche ? null : effets(t, cam)), [t, cam, fiche]);
  const eclat = fiche ? 0 : Math.max(0, ...CHOCS.map(([t0, c]) => (t >= t0 && t < t0 + 0.3 ? 0.05 * Math.min(1.8, c.force) * Math.exp(-(t - t0) * 12) : 0))), l = eclaire(cam, eclat), n = fiche ? 0 : planA(T), gros = !fiche && !!PLANS[n].gros, px = gros ? 4.6 : 3.1, dt = 0.04;
  const etats: EtatCorps[] = fiche
    ? ([["mael", -1.75, 28, 1], ["mael", -0.6, 205, 1], ["iris", 0.6, -28, -1], ["iris", 1.75, 160, -1]] as const).map(([q, x, r, s]) => { const p = place(garde(s), x, r), m: Mine = { oeil: 0.9, sourcil: 0.8, regard: [0, 0], bouche: q === "mael" ? "dents" : "ferme" }; return { qui: q, pose: p, avant: p, dt, mine: m, feu: 0.8 }; })
    : ["mael", "iris"].map((q) => ({ qui: q, pose: FILM.pose(q, T), avant: FILM.pose(q, T - dt), dt, mine: mine(q, T, t), creux: creux(q, t, T), etire: etire(t), tremble: tremble(q, t), blanc: blanc(q, t), brulures: brulures(q, t, T), traces: traces(q, T), feu: feu(q, T, t), aura: aura(q, T, t) }));
  const s = lu.soleil, ns = Math.hypot(...s.dir), foyer: V3 = [cam.look[0], 0.8, cam.look[2]], page = fiche ? -1 : t - sortieA(KO) - 0.02, ciel = "#0B1440";
  return (
    <AbsoluteFill style={{ background: ciel, overflow: "hidden" }}>
      <ThreeCanvas flat={false} shadows="percentage" width={width} height={height} camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 950 }} gl={{ antialias: true, outputBufferType: THREE.HalfFloatType } as never} style={{ background: ciel }}>
        <color attach="background" args={[ciel]} />
        <RegleCam c={cam} />
        <ContexteCinema.Provider value>
          <AmbianceCine ciel={lu.hemi[0]} sol={lu.hemi[1]} i={lu.hemi[2]} />
          <SoleilCine pos={[foyer[0] + (s.dir[0] / ns) * 60, foyer[1] + (s.dir[1] / ns) * 60, foyer[2] + (s.dir[2] / ns) * 60]} cible={foyer} couleur={s.c} i={s.i} zone={14} portee={140} ombre={0} sansOmbre />
          {Array.from({ length: 6 }, (_, i) => lu.lampes?.[i] ?? { p: [0, -80, 0] as V3, c: "#000", i: 0, dd: 1 }).map((q, i) => <pointLight key={i} position={q.p} color={q.c} intensity={q.i} distance={q.dd} decay={2} />)}
          <EnvCiel s={lu.ciel} i={lu.envI} /><Ciel s={lu.ciel} cam={cam.pos} />
          <Dessin l={fl} />{!fiche && <Dessin l={me} />}{vie && <Dessin l={vie} />}
          {etats.map((e, i) => <CorpsSouple key={i} e={e} l={l} px={px} />)}
          {!fiche && <Echarpe film={(x) => FILM.pose("iris", x)} T={T} l={l} px={px} />}
          {!fiche && rubans(T).map((r, i) => <Ruban key={i} pts={r.pts} larg={(k) => r.l * mel(1, 0.3, k)} c={r.c} o={r.o} />)}
          {/* la brume de pluie entre le toit et la ville : les fenêtres et l'enseigne restent, moins crues ; les personnages ressortent et le fond clignote moins aux coupes */}
          {!fiche && <mesh position={[0, 8, -6.75]} renderOrder={1}><planeGeometry args={[120, 40]} /><meshBasicMaterial color="#0A1250" transparent opacity={0.36} depthWrite={false} /></mesh>}
          {so.map((e, i) => <Souffle key={i} e={e} cam={cam} />)}
        </ContexteCinema.Provider>
        <PostCinema r={{ flou: gros ? 0.005 : 0.003, ouverture: 0.0002, ao: 0.55, bloom: 0.24, seuil: 1.25, vignette: 0.3, grain: 0.008, contraste: 1.08, sat: 1.12, chaud: 0 }} cam={cam} frame={frame} />
      </ThreeCanvas>
      {page >= 0 && page < 0.3 && <Calque c={{ page: { k: page, v: "iris" } }} hauteur={height} />}
    </AbsoluteFill>
  );
};
