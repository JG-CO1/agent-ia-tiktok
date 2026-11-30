/**
 * « Prénom vivant » — décor dynamique : compteur de dollars (HUD), « +1 $ » et bulles « LÉO ! », pièces d'or et billets verts (instances),
 * foule de la place (≈ 140 personnages), plaque de Léo et ses trois lettres dorées qui s'en détachent, l'homme-lettres, la chambre
 * qui se remplit de liasses, pluie de dollars, Léo qui devient translucide, soleil bas et poussière dorée.
 * Seul le lieu où se trouve la caméra est dessiné (la chambre est à plus de 400 unités de la ville).
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, geometrieBloc, poseMarche, type Pose, type Tenue, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Faisceau, Lueur, Ombre, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { amb } from "./lumiere";
import { texBadge, texBillet, texBulle, texCompteur, texEnseigne, texPlus, formatDollars } from "./toile";
import {
  poseAbattu, poseAttrape, poseChante, poseCrie, poseDebout, poseDonne, poseEffare, poseFier, poseMainsVides, poseMerci, poseNait, poseRavi, poseRecule, poseSaute, poseTend, poseTriomphe, poseJoie,
} from "./poses";
import { COFFRE, COTE_D, COTE_G, ENSEIGNES, INT, LIASSES, LAMPES, PLACE, construirePrenomvivant, ESTRADE_H } from "./monde";
import { ECH_HOMME, H_ESTRADE, L_CHAMBRE, L_RUE, argent, bouche, ryHomme } from "./histoire";
import { HommeOr, LettresPlaque } from "./homme";
import { versMonde } from "../../geo";

export const cielPrenomvivant = (e?: EtatConte) => e?.ciel ?? "#FFD79A";

type Lieu = "ville" | "chambre";
export const lieuDe = (p: V3): Lieu => (p[2] > 300 ? "chambre" : "ville");
const addV = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const fr = (x: number) => x - Math.floor(x);
const hash = (i: number, n = 0) => fr(Math.sin(i * 127.1 + n * 311.7 + 17.3) * 43758.5453);

// ------------------------------------------------------------------ Personnage « lite »
export type Lite = {
  id: string;
  p: V3;
  ry: number;
  pose: Pose;
  emotion: Emotion;
  tenue: Tenue;
  echelle: number;
  rx?: number;
  graine?: number;
  sansClin?: boolean;
  /** 0 à 1 : bouche ouverte (cri) */
  bouche?: number;
  /** transparence progressive (Léo qui disparaît) : 1 = opaque */
  opacite?: number;
  /** Léo : cheveux en pointe, badge « LÉO » (échelle 0 à 1) */
  leo?: boolean;
  badge?: number;
  billet?: boolean;
  /** instant de début de la bulle « LÉO ! » : null = pas de bulle */
  bulle?: number | null;
  ombre?: boolean;
};

const Perso: React.FC<{ l: Lite; frame: number; t: Teinte }> = ({ l, frame, t }) => {
  const [lacet, tang] = l.pose.tete ?? [0, 0];
  const b = l.bouche ?? 0;
  const op = l.opacite ?? 1;
  const dy = l.pose.y ?? 0;
  const torse = l.pose.torse ?? 0;
  return (
    <Avatar p={l.p} ry={l.ry} pose={l.pose} tenue={l.tenue} emotion={l.emotion} frame={frame} graine={l.graine ?? 0} teinte={t} echelle={l.echelle} sansClin={l.sansClin} rx={l.rx ?? 0} opacite={op}
      mainD={l.billet ? <Billet /> : undefined}>
      {l.leo && (
        <>
          {/* cheveux châtains en pointe */}
          {[[-0.28, 0.0], [0.0, 0.1], [0.28, -0.02]].map(([x, z], i) => (
            <Bloc key={i} p={[x, HANCHE + dy + Math.cos(torse) * 2.0 + 0.2 + (i === 1 ? 0.13 : 0), z + Math.sin(torse) * 1.95]} s={[0.26, 0.4 + (i === 1 ? 0.16 : 0), 0.3]} c="#7A4E2D" t={t} r={[0, 0.3 * (i - 1), 0.25 * (i - 1)]} />
          ))}
          {(l.badge ?? 1) > 0.02 && (
            <mesh position={[0.24, HANCHE + dy + Math.cos(torse) * 0.62, 0.275 + Math.sin(torse) * 0.62]} scale={l.badge ?? 1} rotation={[torse, 0, 0]}>
              <planeGeometry args={[0.44, 0.22]} />
              <meshBasicMaterial map={texBadge()} transparent opacity={op} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
        </>
      )}
      <group position={[0, HANCHE + dy, 0]} rotation={[torse, 0, 0]}>
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          {b > 0.02 && (
            <group position={[0, 0.2, 0.408]}>
              <mesh renderOrder={3}>
                <planeGeometry args={[0.27, 0.05 + 0.2 * b]} />
                <meshBasicMaterial color="#26080F" transparent opacity={op} />
              </mesh>
              <mesh position={[0, -0.02 - 0.05 * b, 0.002]} renderOrder={4}>
                <planeGeometry args={[0.2, 0.03 + 0.07 * b]} />
                <meshBasicMaterial color="#E0506A" transparent opacity={op} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </Avatar>
  );
};

/** Billet vert tenu à la main (origine = bout de la main, y vers le bas). */
const Billet: React.FC = () => (
  <group position={[0, -0.22, 0.0]} rotation={[0.25, 0, 0]}>
    <mesh>
      <planeGeometry args={[1.0, 0.5]} />
      <meshBasicMaterial map={texBillet()} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  </group>
);

/** Personnage lointain : quatre blocs. */
const Sil: React.FC<{ l: Lite; t: Teinte }> = ({ l, t }) => {
  const dy = l.pose.y ?? 0;
  return (
    <group position={l.p} rotation={[l.rx ?? 0, l.ry, 0, "YXZ"]} scale={l.echelle}>
      <Bloc p={[0, 0.5, 0]} s={[0.7, 1.0, 0.4]} c={l.tenue.bas} t={t} />
      <Bloc p={[0, 1.45 + dy, 0]} s={[0.92, 1.0, 0.46]} c={l.tenue.haut} t={t} />
      <Bloc p={[0, 2.35 + dy, 0]} s={[0.8, 0.8, 0.8]} c={l.tenue.peau} t={t} />
      <Bloc p={[0, 2.8 + dy, -0.02]} s={[0.88, 0.22, 0.88]} c={l.tenue.cheveux} t={t} />
      {(l.pose.brasG.x < -1.2 || l.pose.brasD.x < -1.2) && <Bloc p={[0, 1.9 + dy, 0.15]} s={[1.4, 0.3, 0.4]} c={l.tenue.haut} t={t} />}
    </group>
  );
};

const Gens: React.FC<{ liste: Lite[]; cam: V3; frame: number; T: number; t: Teinte; nbDetail?: number }> = ({ liste, cam, frame, T, t, nbDetail = 22 }) => {
  const tri = liste.map((l) => ({ l, d: dist(l.p, cam) })).sort((a, b) => a.d - b.d);
  return (
    <>
      {tri.map(({ l, d }, i) => (
        <group key={l.id}>
          {i < nbDetail || l.leo ? <Perso l={l} frame={frame} t={t} /> : <Sil l={l} t={t} />}
          {(l.opacite ?? 1) < 0.7 && (
            <>
              <Lueur p={[l.p[0], l.p[1] + 1.8 * l.echelle, l.p[2]]} s={8} c="#CFE0FF" o={0.7 * (1 - (l.opacite ?? 1))} />
              <Lueur p={[l.p[0], l.p[1] + 2.0 * l.echelle, l.p[2]]} s={3} c="#FFFFFF" o={0.6 * (1 - (l.opacite ?? 1))} />
            </>
          )}
          {d < 90 && (l.rx ?? 0) === 0 && l.ombre !== false && (l.opacite ?? 1) > 0.6 && (
            <Ombre x={l.p[0] - 0.7 * l.echelle} z={l.p[2] + 1.7 * l.echelle} y={l.p[1] + 0.13} r={0.78 * l.echelle} o={0.5} etire={3.0} angle={-0.37} />
          )}
          {l.bulle !== null && l.bulle !== undefined && d < 75 && <Bulle p={[l.p[0], l.p[1] + 3.3 * l.echelle, l.p[2]]} age={T - l.bulle} s={l.echelle} />}
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Sprites : bulles, « + 1 $ », halos
const Bulle: React.FC<{ p: V3; age: number; s?: number; texte?: string; grand?: number }> = ({ p, age, s = 1, texte = "LÉO !", grand = 1 }) => {
  const k = Math.min(1, Math.max(0.05, age / 0.12));
  const pop = 0.7 + 0.3 * k + (age < 0.2 ? 0.08 : 0);
  const e = s * grand * pop;
  return (
    <sprite position={[p[0], p[1] + 0.7 * e, p[2]]} scale={[2.5 * e, 1.25 * e, 1]} renderOrder={6}>
      <spriteMaterial map={texBulle(texte)} transparent depthWrite={false} fog={false} />
    </sprite>
  );
};
const Plus: React.FC<{ p: V3; age: number; texte?: string; grand?: number; cam?: V3 }> = ({ p, age, texte = "+1 $", grand: g0 = 1, cam }) => {
  if (age < 0 || age > 1.1) return null;
  const grand = g0 * (cam ? Math.min(1.4, Math.max(0.3, dist(p, cam) / 8)) : 1);
  const k = age / 1.1;
  const e = (0.6 + 0.6 * Math.min(1, age / 0.14) + 0.1 * Math.sin(age * 9)) * grand;
  return (
    <sprite position={[p[0], p[1] + 0.9 * lisse(k) * grand, p[2]]} scale={[1.7 * e, 0.85 * e, 1]} renderOrder={7}>
      <spriteMaterial map={texPlus(texte)} transparent opacity={1 - Math.pow(k, 3)} depthWrite={false} fog={false} />
    </sprite>
  );
};
const Phare: React.FC<{ p: V3; s: number; c: string; o: number }> = ({ p, s, c, o }) => (
  <sprite position={p} scale={[s, s, 1]} renderOrder={5}>
    <spriteMaterial map={halo()} color={c} transparent opacity={o} depthWrite={false} fog={false} />
  </sprite>
);
const Plan: React.FC<{ p: V3; w: number; h: number; tex: THREE.Texture; ry?: number; o?: number; fog?: boolean }> = ({ p, w, h, tex, ry = 0, o = 1, fog = true }) => (
  <mesh position={p} rotation={[0, ry, 0]} renderOrder={2}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent={o < 1} opacity={o} toneMapped={false} fog={fog} />
  </mesh>
);

// ------------------------------------------------------------------ Pièces d'or (blocs plats) et billets verts : instances
type Piece = { p: V3; s: number; spin: number };
const MAX_PIECES = 560;
const GEO_BLOC = geometrieBloc();
const MAT_PIECE = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color("#FFC21A"), fog: false });
const MAT_PIECE2 = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color("#FFE27A"), fog: false });
const Pieces: React.FC<{ liste: Piece[]; cam: V3 }> = ({ liste: toutes, cam }) => {
  const liste = toutes.filter((q) => dist(q.p, cam) > 2.2).map((q) => ({ ...q, s: q.s * Math.min(1, 0.45 + dist(q.p, cam) / 12) }));
  const a = useRef<THREE.InstancedMesh>(null);
  const b = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    d.rotation.order = "YXZ";
    const n = Math.min(MAX_PIECES, liste.length);
    let na = 0;
    let nb = 0;
    for (let i = 0; i < n; i++) {
      const q = liste[i];
      d.position.set(q.p[0], q.p[1], q.p[2]);
      d.rotation.set(0.3, q.spin, 0.15);
      d.scale.set(0.9 * q.s, 0.9 * q.s, 0.2 * q.s);
      d.updateMatrix();
      if (i % 3 === 0) a.current?.setMatrixAt(na++, d.matrix);
      else b.current?.setMatrixAt(nb++, d.matrix);
    }
    if (a.current) {
      a.current.count = na;
      a.current.instanceMatrix.needsUpdate = true;
    }
    if (b.current) {
      b.current.count = nb;
      b.current.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <>
      <instancedMesh ref={a} args={[GEO_BLOC, MAT_PIECE, MAX_PIECES]} frustumCulled={false} renderOrder={3} />
      <instancedMesh ref={b} args={[GEO_BLOC, MAT_PIECE2, MAX_PIECES]} frustumCulled={false} renderOrder={3} />
    </>
  );
};
/** Une pièce sur une trajectoire en arc entre deux points. */
function vol(a: V3, b: V3, t0: number, dur: number, T: number, arc: number, s = 1): Piece | null {
  const u = (T - t0) / dur;
  if (u < 0 || u > 1) return null;
  const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
  return { p: [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + arc * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * e], s: s * (0.7 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.4))), spin: (T - t0) * 15 + t0 * 7 };
}

type Bill = { p: V3; r: V3; s: number };
const MAX_BILLS = 360;
const GEO_PLAN = new THREE.PlaneGeometry(1, 0.5);
const Billets: React.FC<{ liste: Bill[]; cam: V3 }> = ({ liste: toutes, cam }) => {
  const liste = toutes.map((q) => ({ ...q, s: q.s * Math.min(1, Math.max(0, (dist(q.p, cam) - 2.4) / 3.0)) })).filter((q) => q.s > 0.02);
  const ref = useRef<THREE.InstancedMesh>(null);
  const map = useMemo(() => texBillet(), []);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    d.rotation.order = "YXZ";
    const n = Math.min(MAX_BILLS, liste.length);
    for (let i = 0; i < n; i++) {
      const q = liste[i];
      d.position.set(q.p[0], q.p[1], q.p[2]);
      d.rotation.set(q.r[0], q.r[1], q.r[2]);
      d.scale.setScalar(q.s);
      d.updateMatrix();
      ref.current?.setMatrixAt(i, d.matrix);
    }
    if (ref.current) {
      ref.current.count = n;
      ref.current.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <instancedMesh ref={ref} args={[GEO_PLAN, undefined as unknown as THREE.Material, MAX_BILLS]} frustumCulled={false} renderOrder={3}>
      <meshBasicMaterial map={map} side={THREE.DoubleSide} toneMapped={false} fog={false} />
    </instancedMesh>
  );
};

// ------------------------------------------------------------------ Compteur collé à la caméra (HUD) : en haut de l'écran
const Hud: React.FC<{ cam: { pos: V3; look: V3; fov: number }; texte: string; rouge: boolean; o?: number }> = ({ cam, texte, rouge, o = 1 }) => {
  const pos = new THREE.Vector3(...cam.pos);
  const look = new THREE.Vector3(...cam.look);
  const m = new THREE.Matrix4().lookAt(pos, look, new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  const f = look.clone().sub(pos).normalize();
  const d = 1.6;
  const Hv = 2 * d * Math.tan((cam.fov * Math.PI) / 360);
  const Wv = (Hv * 9) / 16;
  const w = Wv * 0.86;
  const h = w / 5.12;
  const c = pos.clone().add(f.multiplyScalar(d));
  return (
    <group position={[c.x, c.y, c.z]} quaternion={q}>
      <mesh position={[0, (0.5 - 0.072) * Hv, 0]} renderOrder={1000}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texCompteur(texte, rouge)} transparent opacity={o} depthTest={false} depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Cycles de cri : chacun crie « LÉO ! » à son rythme
const PERIODE = 1.15;
function cycle(T: number, i: number, t0: number, periode = PERIODE) {
  const ph = fr(i * 0.6180339) * periode;
  const k = Math.floor((T - t0 - ph) / periode);
  return { k, tl: T - t0 - ph - k * periode, debut: t0 + ph + k * periode };
}
const ouverture = (tl: number) => (tl < 0 ? 0.1 : tl < 0.55 ? 0.55 + 0.45 * Math.pow(Math.sin(tl * 33), 2) : 0.1);

// ------------------------------------------------------------------ Liasses de billets dans la chambre (instances)
const Liasses: React.FC<{ T: number; ev: Record<string, number>; t: Teinte }> = ({ T, ev, t }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, color: "#FFFFFF" }), []);
  const N = LIASSES.length;
  const ta = (k: number) => (k < 4 ? ev.mille + k * 0.09 : k < 40 ? ev.dix + ((k - 4) / 36) * 0.5 : ev.million + ((k - 40) / Math.max(1, N - 40)) * 0.75);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const cols = ["#5CBA63", "#3F9F4F", "#7BD07F", "#2F8F46"];
    const c = new THREE.Color();
    for (let k = 0; k < N; k++) {
      c.set(cols[k % cols.length]);
      c.setRGB(c.r * t[0], c.g * t[1], c.b * t[2]);
      m.setColorAt(k, c);
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [t[0], t[1], t[2], N]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    let n = 0;
    for (let k = 0; k < N; k++) {
      const u = (T - ta(k)) / 0.3;
      if (u < 0) continue;
      const q = LIASSES[k];
      const chute = u < 1 ? Math.pow(1 - u, 2) * 2.2 : 0;
      d.position.set(INT[0] + q.p[0], INT[1] + q.p[1] + chute, INT[2] + q.p[2]);
      d.rotation.set(0, q.ry + (u < 1 ? (1 - u) * 2 : 0), 0);
      d.scale.set(1.0, 0.46, 0.62);
      d.updateMatrix();
      m.setMatrixAt(n++, d.matrix);
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[GEO_BLOC, mat, Math.max(1, N)]} frustumCulled={false} />;
};

// ------------------------------------------------------------------ Le monde
type EtatPV = EtatConte & { hud?: number };
const SOURCES_ENSEIGNES = ENSEIGNES.map((e) => {
  const im = e.imm;
  const y = e.nom === "MAIRIE" ? 12.4 : 5.6;
  const w = e.nom === "MAIRIE" ? 4.6 : Math.min(7.0, im.w - 3);
  const p = versMonde([im.x, 0, im.z], im.ry, [e.nom === "MAIRIE" ? 0 : -0.5, y, e.nom === "MAIRIE" ? 0.05 : 0.48]);
  return { ...e, p, ry: im.ry, w, h: w / 5.3 };
});

export const MondePrenomvivant: React.FC<{ e: EtatPV; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construirePrenomvivant(), []);
  const T = frame / 30;
  const cam = e.cam.pos;
  const lieu = lieuDe(cam);
  const ev = data.ev as Record<string, any>;
  const a = amb(T);
  const tz = a.tz;
  const ta = a.ta;
  const montant = argent(T, ev);
  const rouge = T >= ev.zero;
  const texteHud = formatDollars(montant);
  const acteur = (id: string): Acteur | null => data.acteur(id, T);

  const pieces: Piece[] = [];
  const bills: Bill[] = [];
  const plusSprites: React.ReactNode[] = [];
  const bulles: React.ReactNode[] = [];
  const lites: Lite[] = [];

  // ---------------------------------------------------------------- personnages
  const leoA = lieu === "chambre" ? acteur("leoCh") : acteur("leo");
  const pLeo = (): V3 => (leoA ? addV(leoA.p, [0, 2.3, 0]) : addV(L_RUE, [0, 2.3, 0]));
  const hommeA = acteur("homme");
  const hommeVisible = T >= ev.corps && !!hommeA;
  const liste = visibles(data, T, cam, 150);
  for (const { id, a: ac } of liste) {
    if (id === "homme") continue;
    if (lieu === "ville" && id === "leoCh") continue;
    if (lieu === "chambre" && id === "leo") continue;
    const l = pnj(id, ac, T, ev, data);
    if (l) lites.push(l);
  }

  // ================================================================= CHAMBRE
  if (lieu === "chambre") {
    // dollars qui tombent du plafond : de plus en plus nombreux
    const intens = lisse(entre(T, ev.mille - 0.2, ev.million + 0.8));
    const nb = Math.round(60 * intens);
    for (let i = 0; i < nb; i++) {
      const per = 1.6 + hash(i, 1) * 1.2;
      const ph = hash(i, 2) * per;
      const u = fr((T - ev.mille + ph) / per);
      const x = (hash(i, 3) - 0.5) * 12;
      const z = (hash(i, 4) - 0.5) * 10 + 1.5;
      const y = 9.2 - u * 9.0;
      bills.push({ p: [INT[0] + x + Math.sin(T * 2 + i) * 0.5, y, INT[2] + z], r: [Math.sin(T * 3 + i) * 1.2, i, Math.cos(T * 2.5 + i) * 1.2], s: 1.0 });
    }
    // pièces d'or qui giclent du coffre
    for (let i = 0; i < 26 * intens; i++) {
      const per = 1.1 + hash(i, 5) * 0.5;
      const u = fr((T - ev.mille + hash(i, 6) * per) / per);
      const vx = (hash(i, 7) - 0.5) * 6;
      const vz = (hash(i, 8) - 0.3) * 6;
      const t = u * per;
      const q: Piece = { p: [INT[0] + COFFRE[0] + vx * t, 2.0 + 9 * t - 9 * t * t, INT[2] + COFFRE[2] + 1.2 + vz * t], s: 0.9, spin: t * 12 + i };
      if (q.p[1] > 0.3) pieces.push(q);
    }
    const flashLueur = T >= ev.million && T < ev.million + 0.5 ? 0.5 * (1 - (T - ev.million) / 0.5) : 0;
    const poussiere: React.ReactNode[] = [];
    for (let i = 0; i < 26; i++) {
      const x = (hash(i, 11) - 0.5) * 18;
      const y = 1 + hash(i, 12) * 7 + Math.sin(T * 0.7 + i) * 0.3;
      const z = (hash(i, 13) - 0.5) * 14;
      poussiere.push(<Lueur key={i} p={[INT[0] + x + Math.sin(T * 0.5 + i) * 0.4, y, INT[2] + z]} s={0.5 + hash(i, 14) * 0.5} c="#FFE9A6" o={0.5} />);
    }
    return (
      <>
        <group position={INT}>
          <Zone g={zones.chambre} t={[1.28, 1.2, 1.0]} />
          <Faisceau p={[-2.0, 6.2, -8.6]} dir={[0.18, -0.5, 1]} long={17} rayon={3.6} c="#FFE08A" o={0.1} />
          <Faisceau p={[2.4, 6.0, -8.6]} dir={[-0.15, -0.55, 1]} long={15} rayon={2.6} c="#FFD27A" o={0.08} />
          <Tache p={[0.4, 0.12, -2.0]} s={[10, 12]} c="#FFE08A" o={0.22} />
          <Lueur p={[0, 5.2, -8.4]} s={18} c="#FFE9A6" o={0.45} />
        </group>
        <Liasses T={T} ev={ev} t={[1.2, 1.18, 1.1]} />
        {poussiere}
        {flashLueur > 0 && <Lueur p={addV(INT, [0, 4, 0])} s={30} c="#FFF3C4" o={flashLueur} />}
        <Billets liste={bills} cam={cam} />
        <Pieces liste={pieces} cam={cam} />
        <Gens liste={lites} cam={cam} frame={frame} T={T} t={[1.22, 1.16, 1.06]} nbDetail={6} />
        {e.hud !== 0 && <Hud cam={e.cam} texte={texteHud} rouge={rouge} />}
      </>
    );
  }

  // ================================================================= VILLE
  const sinkLeo = pLeo();
  // --- S1 : un cri, une pièce vers Léo, « +1 $ »
  (ev.crisS1 as number[]).forEach((t0, i) => {
    const id = ["c1", "c3", "c2", "c1"][i];
    const ac = acteur(id);
    if (!ac || !leoA) return;
    const p = vol(bouche(ac.p, ac.ry, ac.echelle), sinkLeo, t0 + 0.06, 0.56, T, 2.2, 1.0);
    if (p) pieces.push(p);
    const arr = ev.arrivees[i] as number;
    plusSprites.push(<Plus key={`p${i}`} p={addV(sinkLeo, [0, 1.1, 0])} age={T - arr} grand={i === 3 ? 1.3 : 1} cam={cam} />);
    bulles.push(T - t0 >= 0 && T - t0 < 0.7 ? <Bulle key={`b1${i}`} p={addV(ac.p, [0, 3.2 * ac.echelle, 0])} age={T - t0} s={ac.echelle * 1.1} /> : null);
  });
  // --- S2 : les crieurs payés, du matin au soir
  if (T >= ev.crie0 && T < ev.crieFin + 1.5) {
    for (let i = 1; i <= 8; i++) {
      const ac = acteur(`c${i}`);
      if (!ac) continue;
      const c = cycle(T, i, ev.crie0, 0.8);
      for (const dk of [0, -1]) {
        const t1 = c.debut + dk * 0.8;
        if (t1 > ev.crieFin) continue;
        const p = vol(bouche(ac.p, ac.ry, ac.echelle), sinkLeo, t1 + 0.07, 0.62, T, 2.4 + (i % 3) * 0.4, 0.95);
        if (p) pieces.push(p);
      }
      if (c.tl >= 0 && c.tl < 0.55 && c.debut <= ev.crieFin && c.debut >= ev.crie0 - 0.05) bulles.push(<Bulle key={`bc${i}`} p={addV(ac.p, [0, 3.2 * ac.echelle, 0])} age={c.tl} s={ac.echelle * 1.05} />);
    }
  }
  // --- la foule de la place : cris et pièces vers Léo (scène 2), puis vers l'homme-lettres (scène 5)
  const ryM = hommeA ? ryHomme(T, ev, hommeA.ry) : Math.PI;
  const sinkHomme: V3 = hommeA ? addV(hommeA.p, [Math.sin(ryM) * 1.9, 3.4, Math.cos(ryM) * 1.9]) : addV(H_ESTRADE, [0, 3.4, -1.9]);
  const phase = (): { t0: number; sink: V3 } | null => {
    if (T >= ev.foule0 && T < ev.foule0Fin + 2.4) return { t0: ev.foule0, sink: sinkLeo };
    if (T >= ev.foule1 && T < ev.silence + 1.2) return { t0: ev.foule1, sink: sinkHomme };
    return null;
  };
  const ph = phase();
  if (ph) {
    const fin = T < ev.foule0Fin + 2.4 ? ev.foule0Fin : ev.silence;
    let nb = 0;
    for (const { id, a: ac } of liste) {
      if (!/^v\d+$/.test(id)) continue;
      const i = parseInt(id.slice(1), 10);
      if (i % (ph.t0 === ev.foule0 ? 3 : 2) !== 0) continue;
      for (const dk of [0, -1]) {
        const c = cycle(T, i, ph.t0);
        const t1 = c.debut + dk * PERIODE;
        if (t1 > fin) continue;
        const dd = dist(ac.p, ph.sink);
        const dur = Math.min(2.0, 0.55 + dd / 30);
        const p = vol(bouche(ac.p, ac.ry, ac.echelle), ph.sink, t1 + 0.08, dur, T, 3 + (i % 5), 0.95);
        if (p && nb < 250) {
          pieces.push(p);
          nb++;
        }
      }
    }
  }
  // --- la pluie de dollars sur l'homme-lettres (pièces et billets), de plus en plus dense
  if (T >= ev.foule1 + 0.3) {
    const k = lisse(entre(T, ev.foule1 + 0.3, ev.foule1 + 3.5));
    const nb = Math.round(110 * k);
    for (let i = 0; i < nb; i++) {
      const per = 2.2 + hash(i, 21) * 1.4;
      const u = fr((T + hash(i, 22) * per) / per);
      const rr = 1.2 + hash(i, 23) * 9.5;
      const an = hash(i, 24) * Math.PI * 2;
      const y = 26 - u * 25.6;
      const px = H_ESTRADE[0] + Math.sin(an) * rr;
      const pz = H_ESTRADE[2] + Math.cos(an) * rr;
      if (i % 3 === 0) bills.push({ p: [px, y + ESTRADE_H * 0.2, pz], r: [Math.sin(T * 3 + i) * 1.1, i, Math.cos(T * 2.3 + i) * 1.1], s: 1.3 });
      else pieces.push({ p: [px, y + ESTRADE_H * 0.2, pz], s: 1.35, spin: T * 6 + i });
    }
  }
  // --- confettis de billets sortis des poches de Léo (scène 2), qui restent au sol ensuite
  if (T >= ev.confetti0) {
    const N = 130;
    const o = L_RUE;
    for (let i = 0; i < N; i++) {
      const t0 = ev.confetti0 + (i / N) * 1.5;
      const age = T - t0;
      if (age < 0) continue;
      const cote = i % 2 ? 0.55 : -0.55;
      const vx = (hash(i, 31) - 0.5) * 9 + cote * 3;
      const vy = 5 + hash(i, 32) * 8;
      const vz = (hash(i, 33) - 0.5) * 9;
      const tt = Math.min(age, 6);
      const y = 1.4 + vy * tt * 0.8 - 5.2 * tt * tt;
      const x = o[0] + cote + vx * tt * 0.9;
      const z = o[2] + 0.2 + vz * tt * 0.9;
      const sol = y <= 0.14;
      bills.push({ p: [x, sol ? 0.14 : y, z], r: sol ? [-Math.PI / 2, i, 0] : [Math.sin(T * 5 + i) * 1.4, i + T * 2, Math.cos(T * 4 + i) * 1.4], s: 1.3 });
    }
  }

  // --- enseignes lisibles
  const enseignes = SOURCES_ENSEIGNES.filter((s) => dist(s.p, cam) < 110).map((s, i) => (
    <Plan key={i} p={s.p} w={s.w} h={s.h} ry={s.ry} tex={texEnseigne(s.nom, s.fond, s.encre)} />
  ));
  // --- poussière dorée dans l'air (brouillard lumineux simulé) autour de la caméra
  const poussiere: React.ReactNode[] = [];
  const nbP = 22;
  for (let i = 0; i < nbP; i++) {
    const x = cam[0] + (hash(i, 41) - 0.5) * 26 + Math.sin(T * 0.4 + i) * 0.6;
    const y = Math.max(0.5, cam[1] + (hash(i, 42) - 0.5) * 9 + Math.sin(T * 0.6 + i * 2) * 0.4);
    const z = cam[2] + (hash(i, 43) - 0.5) * 26;
    poussiere.push(<Lueur key={i} p={[x, y, z]} s={0.45 + hash(i, 44) * 0.55} c="#FFF0B8" o={0.55 * a.sunO} />);
  }
  // --- lanternes allumées au crépuscule
  const lanternes: React.ReactNode[] = [];
  const nuit = lisse(entre(T, 46, 52));
  if (nuit > 0.02) for (const p of LAMPES) if (dist(addV(p, [0, 6, 0]), cam) < 130) lanternes.push(<Lueur key={`${p[0]}-${p[2]}`} p={addV(p, [0, 5.95, 0])} s={7} c="#FFD27A" o={0.7 * nuit} />);
  const lanternesPlace: React.ReactNode[] = [];
  if (nuit > 0.02) for (let i = 0; i < 14; i++) {
    const an = (i / 14) * Math.PI * 2 + 0.2;
    const x = PLACE[0] + 18.2 * Math.sin(an);
    const z = PLACE[2] + 18.2 * Math.cos(an);
    if (z > PLACE[2] + 12 && Math.abs(x) < 9) continue;
    if (dist([x, 6, z], cam) < 130) lanternesPlace.push(<Lueur key={`p${i}`} p={[x, 5.95, z]} s={7} c="#FFD27A" o={0.7 * nuit} />);
  }
  // --- lumière de la porte : la plaque s'éclaire quand les lettres brillent
  const lumPlaque = lisse(entre(T, ev.tremble0, ev.trembleMax)) * (T < ev.corps + 1 ? 1 : 0);
  const plaqueP = addV(versMonde([-11.5, 0, 18], Math.PI / 2, [0, 3.8, 0.9]), [0, 0, 0]);

  // --- « Il s'est retourné » : halo violent sur lui à « Merci »
  const hommeEl = hommeVisible && hommeA ? hommeLite(hommeA, T, ev) : null;
  const gl = nuit > 0.5 ? 1 : 0;
  void gl;

  return (
    <>
      <group position={cam}>
        <Phare p={[80, 70, -300]} s={190} c={a.sun} o={0.95 * a.sunO} />
        <Phare p={[80, 70, -300]} s={480} c={a.sun} o={0.28 * a.sunO} />
      </group>
      <group position={[0, 0, 0]}>
        <Zone g={zones.ville} t={tz} />
      </group>
      {enseignes}
      <LettresPlaque T={T} ev={ev} cam={cam} />
      {lumPlaque > 0.01 && <Lueur p={plaqueP} s={9} c="#FFC43A" o={0.18 * lumPlaque} />}
      {hommeEl && <HommeOr T={T} ev={ev} p={hommeEl.p} ry={hommeEl.ry} pose={hommeEl.pose} frame={frame} cam={cam} />}
      {bulles}
      {plusSprites}
      <Pieces liste={pieces} cam={cam} />
      <Billets liste={bills} cam={cam} />
      {poussiere}
      {lanternes}
      {lanternesPlace}
      <Gens liste={lites} cam={cam} frame={frame} T={T} t={ta} nbDetail={26} />
      {e.hud !== 0 && <Hud cam={e.cam} texte={texteHud} rouge={rouge} />}
    </>
  );
};

// ------------------------------------------------------------------ L'homme-lettres : pose et orientation selon l'instant
function hommeLite(a: Acteur, T: number, ev: Record<string, any>): { p: V3; ry: number; pose: Pose } {
  const E = ECH_HOMME;
  void E;
  const marche = T >= ev.marche && T < (ev.arrive as number);
  let pose: Pose;
  if (T < ev.marche) pose = poseNait(T);
  else if (marche) {
    const ph = (T - ev.marche) * Math.PI * 2 * 1.25;
    pose = poseMarche(ph, 0.8);
    pose = { ...pose, y: (pose.y ?? 0) * 0.8, torse: -0.02 };
  } else if (T < ev.retourne) pose = poseAttrape(T);
  else {
    const k = lisse(entre(T, ev.retourne + 0.1, ev.retourne + 0.9));
    const p0 = poseAttrape(T);
    const p1 = poseMerci(T);
    pose = { ...p1, brasG: { x: mel(p0.brasG.x, p1.brasG.x, k), z: mel(p0.brasG.z ?? 0, p1.brasG.z ?? 0, k), pli: mel(p0.brasG.pli ?? 0, p1.brasG.pli ?? 0, k) }, brasD: { x: mel(p0.brasD.x, p1.brasD.x, k), z: mel(p0.brasD.z ?? 0, p1.brasD.z ?? 0, k), pli: mel(p0.brasD.pli ?? 0, p1.brasD.pli ?? 0, k) } };
  }
  return { p: a.p, ry: ryHomme(T, ev, a.ry), pose };
}

// ------------------------------------------------------------------ Scénario des personnages : pose, émotion, bouche, bulle selon l'instant
function pnj(id: string, a: Acteur, T: number, ev: Record<string, any>, data: DonneesConte): Lite | null {
  const base: Lite = { id, p: a.p, ry: a.ry, pose: a.pose, emotion: a.emotion, tenue: a.tenue, echelle: a.echelle, rx: a.rx, graine: a.graine, sansClin: a.sansClin };
  const arr = ev.arrivees as number[];
  // ----- Léo
  if (id === "leo" || id === "leoCh") {
    const g = 0.2;
    const bouge = dist(a.p, (data.acteur(id, T + 0.05) ?? a).p) > 0.004;
    let pose: Pose = a.pose;
    let emotion: Emotion = "neutre";
    let bouche = 0;
    let bulle: number | null = null;
    let billet = false;
    if (T < arr[0]) {
      emotion = "curieux";
      pose = poseDebout(T, g);
    } else if (T < ev.paye - 0.3) {
      const vient = arr.some((t) => T >= t && T < t + 0.9);
      emotion = vient && T < arr[0] + 0.5 ? "surpris" : "sourire";
      pose = vient ? poseRavi(T, g) : T > 4.7 ? poseFier(T) : poseDebout(T, g);
    } else if (T < ev.crie0 + 0.2) {
      emotion = "sourire";
      pose = poseTend(lisse(entre(T, ev.paye - 0.3, ev.paye + 0.15)));
      billet = true;
    } else if (T < ev.confetti0 - 0.2) {
      emotion = "sourire";
      pose = poseRavi(T, g);
    } else if (T < ev.confettiFin + 0.3) {
      emotion = T < ev.confetti0 + 0.5 ? "surpris" : "sourire";
      pose = poseJoie(T, g);
    } else if (T < ev.tremble0 - 0.8) {
      emotion = "curieux";
      pose = poseDebout(T, g);
    } else if (T < ev.trembleMax - 0.1) {
      emotion = "inquiet";
      pose = poseDebout(T, g);
    } else if (T < ev.converge) {
      emotion = T < ev.brille ? "surpris" : "effraye";
      pose = poseEffare(T, lisse(entre(T, ev.trembleMax, ev.trembleMax + 0.4)));
    } else if (T < ev.marche + 1.6) {
      emotion = "effraye";
      pose = { ...poseRecule(T), jambeG: a.pose.jambeG, jambeD: a.pose.jambeD };
      if (!bouge) pose = poseRecule(T);
    } else if (T < ev.leoCrie - 0.3) {
      emotion = "inquiet";
      pose = bouge ? a.pose : poseDebout(T, g);
    } else if (T < ev.silence) {
      emotion = "effraye";
      pose = poseSaute(T, g);
      const c = cycle(T, 0, ev.leoCrie - 0.3, 0.75);
      bouche = ouverture(c.tl) * 0.95;
      if (c.tl >= 0 && c.tl < 0.55) bulle = c.debut;
    } else if (T < ev.perdPrenom - 0.1) {
      emotion = "triste";
      pose = poseAbattu(T);
    } else if (T < ev.zero + 0.3) {
      emotion = "vide";
      pose = poseMainsVides(T);
    } else {
      emotion = "larmes";
      pose = poseMainsVides(T);
    }
    const ghost = lisse(entre(T, ev.invisible - 0.3, ev.invisible + 4.2));
    const opacite = 1 - 0.58 * ghost;
    const badge = T < ev.perdPrenom ? 1 : 1 - lisse(entre(T, ev.perdPrenom, ev.perdPrenom + 0.3));
    return { ...base, pose, emotion, bouche, bulle, billet, leo: true, badge, opacite, sansClin: false, graine: g, ombre: opacite > 0.75 };
  }
  // ----- les crieurs payés
  if (/^c[1-8]$/.test(id)) {
    const i = parseInt(id.slice(1), 10);
    const c = cycle(T, i, ev.crie0, 0.8);
    let tl = -1;
    (ev.crisS1 as number[]).forEach((t, k) => {
      if (["c1", "c3", "c2", "c1"][k] === id && T >= t && T < t + 0.6) tl = T - t;
    });
    const crie = T >= ev.crie0 && T < ev.crieFin && c.tl >= 0 && c.tl < 0.6;
    if (crie) tl = c.tl;
    if (a.p[2] < -300) return null;
    const bouge = dist(a.p, (data.acteur(id, T + 0.05) ?? a).p) > 0.004;
    if (bouge) return { ...base, emotion: "sourire" };
    if (tl >= 0) return { ...base, pose: poseCrie(T, base.graine), emotion: "sourire", bouche: ouverture(tl) };
    return { ...base, pose: T < ev.crieFin ? poseJoie(T, base.graine ?? 0) : poseDebout(T, base.graine ?? 0), emotion: "sourire", bouche: 0 };
  }
  // ----- la foule de la place
  if (/^v\d+$/.test(id)) {
    const i = parseInt(id.slice(1), 10);
    const chante0 = T >= ev.foule0 && T < ev.foule0Fin;
    const chante1 = T >= ev.foule1 && T < ev.silence;
    if (chante0 || chante1) {
      const c = cycle(T, i, chante0 ? ev.foule0 : ev.foule1);
      return { ...base, pose: poseChante(T, i), emotion: "sourire", bouche: ouverture(c.tl), bulle: c.tl >= 0 && c.tl < 0.55 && i % 2 === 0 ? c.debut : null, sansClin: true };
    }
    if (T >= ev.silence) return { ...base, pose: poseDebout(T, i), emotion: T >= ev.retourne + 0.6 ? "vide" : "surpris", sansClin: true };
    return { ...base, pose: poseDebout(T, i), emotion: i % 5 === 0 ? "curieux" : "neutre", sansClin: true };
  }
  // ----- passants qui traversent Léo (regard droit devant eux)
  if (/^pa\d$/.test(id)) return { ...base, emotion: "neutre", sansClin: true };
  return base;
}

void poseDonne;
void poseTriomphe;
void COTE_D;
void COTE_G;
void L_CHAMBRE;
void INT;
