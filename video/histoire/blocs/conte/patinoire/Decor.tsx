/**
 * « Dans cette patinoire… » (patinoire, lot 33 A) — le monde, en mode cinéma.
 * La glace : une dalle translucide (reflet de Fresnel) posée sur une copie en miroir du monde — balustrades, baies, guirlandes et
 * personnages s'y reflètent doucement. Les traces : des rubans gravés, construits image par image à partir des chemins de `monde.ts`.
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, la lumière principale à ombres, trois ponctuelles — rangées de guirlandes ou lampes
 * de la maison —, l'appoint visage, le projecteur / rayon de lune, un liseré) ; seules positions, couleurs et intensités changent.
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { DIR, decorMaison, decorSalle, effets, objetsVivants } from "./decors";
import { C_, acteurs, acteursMini, ambiance, cut, porteLou, projecteur, rangee, rayonLune, traces, tracesMini, type Amb, type DonneesP, type Trace } from "./histoire";
import { DEMI, FOV_MINI, GLACE, LOU7, MX, RANGEES, SALLE, en, type V3 } from "./monde";
import { Dessin, liste } from "./objets";
import { figure } from "./persos";
import { texCiel, texGlace, texLune, texSillon } from "./toile";

const LOIN: V3 = [0, -300, 0];
type Lum = {
  coul: string;
  i: number;
  hemi: [string, string, number];
  env: number;
  app: [string, number];
  lis: [string, number];
  lampe: [string, number];
  /** force du reflet dans la glace, éclat des traces, teinte de la glace */
  reflet: number;
  trace: number;
  glace: string;
  ciel: "nuit" | "rose" | "couchant" | "brume";
  horizon: string;
};
const LUM: Record<Amb, Lum> = {
  soir: { coul: "#FFE0B8", i: 0.75, hemi: ["#B8D4F4", "#4A6A90", 0.75], env: 0.16, app: ["#FFE2C4", 7], lis: ["#9CC4FF", 0.9], lampe: ["#FFC27A", 95], reflet: 0.62, trace: 0.95, glace: "#B4D6F0", ciel: "nuit", horizon: "#0E1A38" },
  matin: { coul: "#FFC8B4", i: 2.3, hemi: ["#C4C8EC", "#7A86B0", 1.0], env: 0.2, app: ["#FFF0E8", 6], lis: ["#FFC8B8", 1.0], lampe: ["#FFC27A", 0], reflet: 0.6, trace: 1.0, glace: "#C6DCF4", ciel: "rose", horizon: "#E8B8C0" },
  souvenir: { coul: "#FFC46C", i: 3.0, hemi: ["#FFE4B8", "#A87850", 1.0], env: 0.24, app: ["#FFE6C0", 7], lis: ["#FFD890", 1.6], lampe: ["#FFC27A", 40], reflet: 0.6, trace: 1.2, glace: "#D8E4EC", ciel: "couchant", horizon: "#FFC880" },
  maison: { coul: "#A8BCE0", i: 0.55, hemi: ["#8EA2C4", "#3A4458", 0.62], env: 0.1, app: ["#DCE6FA", 5], lis: ["#FFD8A0", 0.4], lampe: ["#FFCE8A", 0], reflet: 0, trace: 0, glace: "#FFFFFF", ciel: "nuit", horizon: "#1A2234" },
  suite: { coul: "#9CBCFA", i: 1.0, hemi: ["#6A8CC4", "#24365A", 0.55], env: 0.12, app: ["#FFE0C4", 6], lis: ["#8CB4FF", 1.0], lampe: ["#FFBC72", 80], reflet: 0.66, trace: 0.95, glace: "#AED0EC", ciel: "nuit", horizon: "#0C1734" },
  noir: { coul: "#A8C4FF", i: 1.5, hemi: ["#5A74A8", "#1A2844", 0.52], env: 0.08, app: ["#D4E0FF", 4.5], lis: ["#9CC0FF", 1.5], lampe: ["#FFBC72", 0], reflet: 0.7, trace: 0.75, glace: "#A4C4E4", ciel: "nuit", horizon: "#0C1734" },
  secret: { coul: "#9CBCFA", i: 0.7, hemi: ["#6A86C0", "#2A3658", 0.6], env: 0.12, app: ["#FFE4C8", 7], lis: ["#8CB4FF", 0.9], lampe: ["#FFBC72", 85], reflet: 0.62, trace: 0.95, glace: "#AED0EC", ciel: "nuit", horizon: "#0C1734" },
  aube: { coul: "#FFB27A", i: 3.0, hemi: ["#FFD8D0", "#A88A9C", 0.95], env: 0.22, app: ["#FFEAD4", 7], lis: ["#FFC890", 1.6], lampe: ["#FFC27A", 0], reflet: 0.62, trace: 0.95, glace: "#D4D8F0", ciel: "rose", horizon: "#FFC4A8" },
};

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesP; T: number; cam: V3; look: V3; mini: boolean }> = ({ d, T, cam, look, mini }) => {
  const amb = ambiance(d, T);
  const L = LUM[amb];
  const dl = Math.max(1e-3, Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]));
  const haut = cam[1] > 13;
  const kf = Math.min(1, 14 / dl);
  const foyer: V3 = haut ? [look[0], 0, look[2]] : [cam[0] + (look[0] - cam[0]) * kf, 0, cam[2] + (look[2] - cam[2]) * kf];
  const dir = DIR[amb];
  const pos: V3 = [foyer[0] + dir[0] * 80, foyer[1] + dir[1] * 80, foyer[2] + dir[2] * 80];
  // appoint : à ≈ 3,4 u du sujet, côté caméra, un peu au-dessus
  const r = Math.min(dl * 0.55, 3.6);
  const u: V3 = [(cam[0] - look[0]) / dl, (cam[1] - look[1]) / dl, (cam[2] - look[2]) / dl];
  let app: V3 = [look[0] + u[0] * r, Math.max(1.8, look[1] + u[1] * r + 0.9), look[2] + u[2] * r];
  // S5, premier plan : Jade marche vers la caméra et traverserait l'appoint ; il recule donc devant elle
  const j5 = !mini && T >= cut(d, 4, 0) - 1e-6 && T < cut(d, 4, 5) - 1e-6 ? acteurs(d, T).find((x) => x.role === "jade") : undefined;
  if (j5) {
    const v: V3 = [cam[0] - j5.p[0], 0, cam[2] - j5.p[2]];
    const n = Math.hypot(v[0], v[2]) || 1;
    const q = Math.min(3.4, n * 0.6);
    app = [j5.p[0] + (v[0] / n) * q, 2.6, j5.p[2] + (v[2] / n) * q];
  }
  const kApp = dl > 18 ? 0 : 1;
  const nh = Math.hypot(u[0], u[2]) || 1;
  const lisP: V3 = mini ? [look[0] - 8, look[1] + 1, look[2] - 2] : [look[0] - (u[0] / nh) * 9 + 3, look[1] + 11, look[2] - (u[2] / nh) * 9];
  // trois lampes
  let lampes: Array<{ p: V3; i: number; c: string; dd: number }>;
  if (amb === "maison") {
    const o = 1 - porteLou(d, T);
    lampes = [
      { p: [MX + 0.4, 3.5, -10.4], i: 34 * (0.12 + 0.88 * o), c: "#FFCE8A", dd: 16 },
      { p: [MX, 4.0, 1.4], i: 13, c: "#B8CCF4", dd: 16 },
      { p: [MX, 0.35, -6.3], i: 1.6 * (1 - o), c: "#FFCE80", dd: 5 },
    ];
  } else
    lampes = [-9, 0, 9].map((dz) => {
      const z = Math.max(-23, Math.min(24, foyer[2] + dz));
      let k = 0;
      RANGEES.forEach((zr, i) => (Math.abs(zr - z) < Math.abs(RANGEES[k] - z) ? (k = i) : 0));
      return { p: [foyer[0] * 0.4, 9.2, z] as V3, i: L.lampe[1] * rangee(d, T, k), c: L.lampe[0], dd: 40 };
    });
  // le rayon de lune (S6–S7), puis le projecteur doux sur Lou
  const pj = projecteur(d, T);
  const rl = amb === "noir" ? rayonLune(d) : LOIN;
  const spP: V3 = amb !== "noir" ? LOIN : pj > 0.01 ? [LOU7[0] + 2.2, 11.6, LOU7[2] + 9] : [rl[0] + 8.5, 13, rl[2] - 3.4];
  const spC: V3 = amb !== "noir" ? [0, -310, 0] : pj > 0.01 ? [LOU7[0] + 0.7, 0.9, LOU7[2]] : rl;
  const spot = useMemo(() => new THREE.SpotLight(), []);
  const rim = useMemo(() => new THREE.DirectionalLight(), []);
  useLayoutEffect(() => {
    spot.castShadow = false;
    spot.position.set(...spP);
    spot.target.position.set(...spC);
    spot.target.updateMatrixWorld();
    spot.color.set(pj > 0.01 ? "#FFE6C4" : "#BCD2FF");
    spot.angle = pj > 0.01 ? 0.3 : 0.17;
    spot.penumbra = 0.75;
    spot.decay = 2;
    spot.distance = 40;
    spot.intensity = amb !== "noir" ? 0 : pj > 0.01 ? 330 * pj : 520;
    rim.castShadow = false;
    rim.position.set(...lisP);
    rim.target.position.set(...look);
    rim.target.updateMatrixWorld();
    rim.color.set(mini ? "#FFA850" : L.lis[0]);
    rim.intensity = mini ? 3.4 : haut ? 0 : L.lis[1];
  });
  return (
    <>
      <AmbianceCine ciel={L.hemi[0]} sol={L.hemi[1]} i={L.hemi[2]} />
      <EnvCine i={L.env} />
      <SoleilCine pos={pos} cible={foyer} couleur={L.coul} i={L.i} zone={amb === "maison" ? 12 : haut ? 34 : 24} portee={200} rayon={2.4} />
      {lampes.map((l, i) => (
        <pointLight key={i} position={l.p} color={l.c} intensity={mini ? l.i * 0.12 : l.i} distance={l.dd} decay={2} />
      ))}
      <pointLight position={app} color={mini ? "#D8E8FF" : L.app[0]} intensity={mini ? 8 : L.app[1] * kApp * (1 - 0.35 * pj)} distance={11} decay={2} />
      <primitive object={spot} />
      <primitive object={spot.target} />
      <primitive object={rim} />
      <primitive object={rim.target} />
    </>
  );
};

// ================================================================== La glace et le sol autour
function arrondiShape(s: THREE.Shape | THREE.Path, x: number, z: number, r: number): void {
  s.moveTo(-x + r, -z);
  s.lineTo(x - r, -z);
  s.absarc(x - r, -z + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, z - r);
  s.absarc(x - r, z - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, z);
  s.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -z + r);
  s.absarc(-x + r, -z + r, r, Math.PI, 1.5 * Math.PI, false);
}
let GEO_GLACE: THREE.BufferGeometry | null = null;
function geoGlace(): THREE.BufferGeometry {
  if (GEO_GLACE) return GEO_GLACE;
  const s = new THREE.Shape();
  arrondiShape(s, GLACE.x + 0.1, GLACE.z + 0.1, GLACE.r + 0.1);
  const g = new THREE.ShapeGeometry(s, 24);
  const p = g.attributes.position;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * GLACE.x) + 0.5, p.getY(i) / (2 * GLACE.z) + 0.5);
  g.rotateX(-Math.PI / 2);
  GEO_GLACE = g;
  return g;
}
let GEO_SOL: THREE.BufferGeometry | null = null;
function geoSol(): THREE.BufferGeometry {
  if (GEO_SOL) return GEO_SOL;
  // sol de la salle (z inversé par la rotation), percé par la glace
  const s = new THREE.Shape();
  s.moveTo(SALLE.x0, -SALLE.z1);
  s.lineTo(SALLE.x1, -SALLE.z1);
  s.lineTo(SALLE.x1, -SALLE.z0);
  s.lineTo(SALLE.x0, -SALLE.z0);
  const t = new THREE.Path();
  arrondiShape(t, GLACE.x + 0.08, GLACE.z + 0.08, GLACE.r + 0.08);
  s.holes.push(t);
  const g = new THREE.ShapeGeometry(s, 24);
  g.rotateX(-Math.PI / 2);
  GEO_SOL = g;
  return g;
}
const U_REFLET = { value: 0.6 };
let MAT_GLACE: THREE.MeshStandardMaterial | null = null;
function matGlace(): THREE.MeshStandardMaterial {
  if (MAT_GLACE) return MAT_GLACE;
  const m = new THREE.MeshStandardMaterial({ map: texGlace(), roughness: 0.24, metalness: 0, transparent: true, depthWrite: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uReflet = U_REFLET;
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uReflet;")
      .replace("#include <opaque_fragment>", "float fr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.4);\n  diffuseColor.a = 1.0 - uReflet * (0.05 + 0.95 * fr);\n  #include <opaque_fragment>");
  };
  MAT_GLACE = m;
  return m;
}
const Glace: React.FC<{ amb: Amb }> = ({ amb }) => {
  const m = matGlace();
  useLayoutEffect(() => {
    U_REFLET.value = LUM[amb].reflet;
    m.color.set(LUM[amb].glace);
  });
  return <mesh geometry={geoGlace()} material={m} receiveShadow renderOrder={2} frustumCulled={false} />;
};
const Sols: React.FC<{ amb: Amb }> = ({ amb }) => (
  <>
    <mesh geometry={geoSol()} receiveShadow>
      <meshStandardMaterial color="#4A5262" roughness={0.8} />
    </mesh>
    {/* la neige dehors : un cadre autour de la salle (rien sous la glace) */}
    {([[(SALLE.x1 + 220) / 2 + 0.2, 0, 220 - SALLE.x1, 520], [-(220 - SALLE.x0) / 2 + SALLE.x0 / 2, 0, 220 + SALLE.x0, 520], [0, (SALLE.z0 - 260) / 2, 440, 260 + SALLE.z0], [0, (SALLE.z1 + 260) / 2, 440, 260 - SALLE.z1]] as Array<[number, number, number, number]>).map(([x, z, w, h], i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.12 - i * 0.01, z]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#E4EEF8" roughness={1} />
      </mesh>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -40, 0]}>
      <planeGeometry args={[600, 700]} />
      <meshBasicMaterial color={LUM[amb].horizon} />
    </mesh>
  </>
);
/** Le ciel vu dans le reflet des baies (sous la glace). */
const CielReflet: React.FC<{ amb: Amb }> = ({ amb }) => (
  <>
    <mesh position={[SALLE.x1 + 26, -14, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[160, 27]} />
      <meshBasicMaterial color={LUM[amb].horizon} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -14, SALLE.z0 - 26]}>
      <planeGeometry args={[160, 27]} />
      <meshBasicMaterial color={LUM[amb].horizon} side={THREE.DoubleSide} />
    </mesh>
  </>
);

// ================================================================== Les traces
function ruban(t: Trace, off: number, larg: number): THREE.BufferGeometry | null {
  const pas = 0.18;
  const a = Math.max(0, t.a);
  const b = Math.min(t.ch.L, t.b);
  if (b - a < 0.05) return null;
  const n = Math.max(1, Math.ceil((b - a) / pas));
  const pos = new Float32Array((n + 1) * 6);
  const uv = new Float32Array((n + 1) * 4);
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const s = a + ((b - a) * i) / n;
    const q = en(t.ch, s, off);
    const cx = Math.cos(q.ry);
    const sx = -Math.sin(q.ry);
    // effilé aux deux bouts
    const w = (larg / 2) * Math.min(1, 0.25 + (b - s) * 1.4, 0.25 + (s - a) * 1.4);
    pos.set([q.p[0] - cx * w, 0, q.p[2] - sx * w, q.p[0] + cx * w, 0, q.p[2] + sx * w], i * 6);
    uv.set([0, 0.5, 1, 0.5], i * 4);
    if (i < n) {
      const m = s + (b - a) / n / 2;
      if (t.trous?.some(([u, v]) => m > u && m < v)) continue;
      idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
const Ruban: React.FC<{ t: Trace; off: number; larg: number; eclat: number; teinte: string }> = ({ t, off, larg, eclat, teinte }) => {
  const trous = t.trous ? "t" : "";
  const g = useMemo(() => ruban(t, off, larg), [t.ch.id, t.a, t.b, off, larg, trous]);
  useEffect(() => () => g?.dispose(), [g]);
  const m = useMemo(() => new THREE.MeshBasicMaterial({ map: texSillon(), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), []);
  useEffect(() => () => m.dispose(), [m]);
  useLayoutEffect(() => {
    m.color.set(teinte).multiplyScalar(eclat);
  });
  return g ? <mesh geometry={g} material={m} position={[0, 0.025, 0]} renderOrder={5} frustumCulled={false} /> : null;
};
const Traces: React.FC<{ d: DonneesP; T: number; cam: V3; amb: Amb; mini: boolean }> = ({ d, T, cam, amb, mini }) => {
  // plus la caméra est haute, plus le sillon est large (il garde une épaisseur lisible sur un téléphone)
  const larg = Math.round(Math.min(0.4, Math.max(0.075, 0.06 + cam[1] * 0.0082)) * 200) / 200;
  const demi = (mini ? 0.6 : 1) * DEMI * Math.min(1.35, Math.max(1, larg / 0.16));
  const k = LUM[amb].trace;
  return (
    <>
      {(mini ? tracesMini() : traces(d, T)).map((t, i) =>
        t.type === "jade" ? (
          <Ruban key={`${t.ch.id}-${i}`} t={t} off={t.off} larg={larg * 1.05} eclat={k * t.vif * 0.85} teinte="#FFFFFF" />
        ) : (
          <React.Fragment key={`${t.ch.id}-${i}`}>
            <Ruban t={t} off={t.off - demi} larg={larg} eclat={k * t.vif} teinte="#86E4FF" />
            <Ruban t={t} off={t.off + demi} larg={larg} eclat={k * t.vif} teinte="#86E4FF" />
          </React.Fragment>
        ),
      )}
    </>
  );
};

// ================================================================== Ciel
const Dome: React.FC<{ q: Lum["ciel"]; cam: V3 }> = ({ q, cam }) => (
  <group position={cam}>
    <mesh renderOrder={-10}>
      <sphereGeometry args={[700, 48, 24]} />
      <meshBasicMaterial map={texCiel(q)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);
/** La lune, basse au nord-est : on la voit par les grandes baies. */
const Lune: React.FC<{ cam: V3 }> = ({ cam }) => {
  const n = Math.hypot(0.42, 0.2, -1);
  const p: V3 = [cam[0] + (0.2 / n) * 500, cam[1] + (0.215 / n) * 500, cam[2] - (1 / n) * 500];
  return (
    <mesh position={p} renderOrder={-9}>
      <planeGeometry args={[50, 50]} />
      <meshBasicMaterial map={texLune()} transparent fog={false} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
};

// ================================================================== Le monde
export const MondePatinoire: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const T = frame / 30;
  const cam = e.cam.pos as V3;
  const look = e.cam.look as V3;
  const amb = ambiance(d, T);
  const toit = cam[1] < 11.4;
  const maison = amb === "maison";
  const mini = Math.abs((e.cam.fov ?? 0) - FOV_MINI) < 1e-6;
  const act = useMemo(() => (mini ? acteursMini() : acteurs(d, T)), [d, T, mini]);
  const clair = amb === "soir" || amb === "suite" || amb === "secret" || amb === "souvenir";
  const fixe = maison ? decorMaison() : decorSalle(toit, clair, amb !== "soir");
  const viv = useMemo(() => objetsVivants(d, T, toit), [d, T, toit]);
  const eff = useMemo(() => effets(d, T, cam, toit, act, mini), [d, T, cam, toit, act, mini]);
  const gens = useMemo(() => {
    const P = liste();
    for (const a of act) figure(P, a, T);
    return P;
  }, [act, T]);
  const nuit = LUM[amb].ciel === "nuit";
  return (
    <>
      <Dome q={LUM[amb].ciel} cam={cam} />
      {nuit && !maison && <Lune cam={cam} />}
      <Lumieres d={d} T={T} cam={cam} look={look} mini={mini} />
      <Dessin l={fixe} />
      <Dessin l={viv} />
      <Dessin l={gens} />
      {!maison && (
        <>
          <Sols amb={amb} />
          <group scale={[1, -1, 1]}>
            <Dessin l={fixe} />
            <Dessin l={viv} />
            <Dessin l={gens} />
          </group>
          <CielReflet amb={amb} />
          <Glace amb={amb} />
          <Traces d={d} T={T} cam={cam} amb={amb} mini={mini} />
        </>
      )}
      <Dessin l={eff} />
    </>
  );
};

export const cielPatinoire = (e?: EtatConte) => e?.ciel ?? "#101A30";
