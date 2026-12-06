/**
 * Lieu « cour » — décor dynamique : ciel de coucher de soleil (dégradé, soleil énorme derrière la porte, nuages cubiques), faisceaux de la porte, ombres au sol fabriquées à la main
 * (cubes + personnages : quadrilatères allongés ; l'enfant n'en a PAS ; l'homme en a une démesurée qui grimpe sur la façade), lampadaire et sa flaque de lumière, poussière dorée,
 * la photographie (face puis dos daté) et les personnages avec leurs poses retouchées.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, poseDebout, melPose, poseMarche, type Pose, type Teinte } from "../../../../avatar";
import type { Emotion } from "../../../../textures";
import { halo } from "../../../../textures";
import { entre, lisse, mel } from "../../../../maths";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { visiblesDe } from "../../contrat";
import { Carnet } from "../../objets-communs";
import type { Acteur } from "../../../../ville/foule";
import { DEMI, E_HOMME, LAMPADAIRE, PHOTO_H, PHOTO_L, PI, POS_HOMME, POS_NAR_PHOTO, POS_PERE, SH, amplitudePere, decoupe, echelleFils, ombrePersonnage, photo, type P2 } from "./histoire";
import { alea, construireCour } from "./monde";
import { texCiel, texDosPhoto, texPhoto } from "./toile";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const dans = (T: number, a: number, b: number) => T >= a && T < b;

/** Teinte d'un personnage : doré au soleil, violet dans l'ombre du mur de l'ouest et de la façade nord. */
export function teinteAt(p: V3, ghost = false): Teinte {
  const ombre = p[0] < -6.2 && !(Math.abs(p[2]) < 2.3) ? 1 : p[2] < -14.3 ? 1 : 0;
  const t: Teinte = ombre ? [0.62, 0.52, 0.86] : [1.22, 0.9, 0.7];
  return ghost ? [t[0] * 1.05, t[1] * 1.05, t[2] * 1.0] : t;
}

// ------------------------------------------------------------------ Ciel
const Ciel: React.FC = () => {
  const nuages = useMemo(() => Array.from({ length: 11 }, (_, i) => ({ p: [-330 + alea(i) * 220, 80 + alea(i + 3) * 110, -360 + i * 70 + alea(i + 9) * 20] as V3, s: [70 + alea(i + 5) * 70, 5 + alea(i + 7) * 5, 14 + alea(i + 8) * 14] as V3, c: i % 3 === 0 ? "#FFB070" : i % 3 === 1 ? "#E87A8A" : "#9A5A9E" })), []);
  return (
    <>
      <mesh renderOrder={-10}>
        <sphereGeometry args={[700, 24, 16]} />
        <meshBasicMaterial map={texCiel()} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      {nuages.map((n, i) => (
        <mesh key={i} position={n.p} renderOrder={-9}>
          <boxGeometry args={n.s} />
          <meshBasicMaterial color={n.c} fog={false} depthWrite={false} transparent opacity={0.85} />
        </mesh>
      ))}
      {/* le soleil : disque blanc-or, halo orange, grande auréole */}
      <sprite position={[-300, 36, 4]} scale={[46, 46, 1]} renderOrder={-8}>
        <spriteMaterial map={halo()} color="#FFF4D0" fog={false} depthWrite={false} transparent />
      </sprite>
      <sprite position={[-300, 36, 4]} scale={[190, 190, 1]} renderOrder={-8}>
        <spriteMaterial map={halo()} color="#FFB45A" fog={false} depthWrite={false} transparent opacity={0.85} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite position={[-300, 36, 4]} scale={[620, 420, 1]} renderOrder={-8}>
        <spriteMaterial map={halo()} color="#FF7A4A" fog={false} depthWrite={false} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
      </sprite>
    </>
  );
};

// ------------------------------------------------------------------ Poussière dorée (soleil rasant)
const Poussiere: React.FC<{ T: number }> = ({ T }) => {
  const n = 280;
  const g = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return geo;
  }, []);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const x = -20 + alea(i + 1) * 40 + Math.sin(T * 0.3 + i) * 0.5 + T * 0.15 * (0.3 + alea(i + 8));
    const y = 0.4 + ((alea(i + 300) * 7 - T * (0.05 + 0.08 * alea(i + 450))) % 7 + 7) % 7;
    const z = -19 + alea(i + 77) * 38 + Math.cos(T * 0.35 + i * 1.3) * 0.4;
    pos.setXYZ(i, ((x + 20) % 40 + 40) % 40 - 20, y, z);
  }
  pos.needsUpdate = true;
  return (
    <points geometry={g} frustumCulled={false} renderOrder={5}>
      <pointsMaterial map={halo()} size={0.22} sizeAttenuation transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} color="#FFC980" />
    </points>
  );
};

// ------------------------------------------------------------------ Ombres dynamiques
function geoPolys(polys: P2[][], y: number): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const p of polys) {
    if (p.length < 3) continue;
    for (let i = 1; i < p.length - 1; i++) pos.push(p[0][0], y, p[0][1], p[i + 1][0], y, p[i + 1][1], p[i][0], y, p[i][1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  return g;
}
const MatOmbre: React.FC<{ o: number }> = ({ o }) => <meshBasicMaterial color="#231036" transparent opacity={o} depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} side={THREE.DoubleSide} />;

/** Silhouette de l'homme projetée sur la façade est (plan z-y) : manteau long, épaules, chapeau à bords. */
const SIL: Array<[number, number]> = [[-1.15, 0], [1.15, 0], [1.05, 3.0], [1.6, 5.2], [1.35, 6.2], [0.75, 6.45], [0.7, 7.0], [0.95, 7.3], [1.55, 7.45], [1.55, 7.75], [0.7, 7.85], [0.55, 9.0], [-0.55, 9.0], [-0.7, 7.85], [-1.55, 7.75], [-1.55, 7.45], [-0.95, 7.3], [-0.7, 7.0], [-0.75, 6.45], [-1.35, 6.2], [-1.6, 5.2], [-1.05, 3.0]];
const OmbreHomme: React.FC<{ o: number }> = ({ o }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(SIL.map(([u, v]) => new THREE.Vector2(u, v)));
    return new THREE.ShapeGeometry(s);
  }, []);
  const zc = POS_HOMME[2] + (SH[1] / SH[0]) * (DEMI - POS_HOMME[0]);
  return (
    <mesh geometry={g} position={[DEMI - 0.5, 0.0, zc]} rotation={[0, -PI / 2, 0]} renderOrder={3}>
      <meshBasicMaterial color="#1E0E30" transparent opacity={o} depthWrite={false} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-3} side={THREE.DoubleSide} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Poses
function posePense(T: number, g: number, tete: [number, number] = [0, 0.04]): Pose {
  return { ...poseDebout(T, g), tete: [tete[0] + Math.sin(T * 0.5 + g) * 0.03, tete[1]] };
}
/** Père évoqué : gestes amples (explique, montre, lance) qui s'éteignent jusqu'à l'immobilité. */
function posePere(T: number, A: number, g: number): Pose {
  const s1 = Math.sin(T * 2.3 + g);
  const s2 = Math.sin(T * 1.9 + 1 + g);
  return {
    torse: 0.04 * A * s1,
    tete: [0.1 * A * s2, mel(0.12, 0.02, A)],
    brasD: mb(mel(0.05, -1.25 + 0.7 * s1, A), mel(0.1, 0.35 + 0.25 * s2, A), mel(-0.1, -0.7 + 0.3 * s2, A)),
    brasG: mb(mel(-0.05, -0.9 + 0.8 * s2, A), mel(0.1, 0.3, A), mel(-0.1, -0.8 * (0.5 + 0.5 * s1), A)),
    jambeG: mb(-0.04, 0.05),
    jambeD: mb(0.05, 0.05),
  };
}

type Aff = { a: Acteur; ry: number; pose: Pose; emotion: Emotion; opacite: number; visible: boolean; mainD?: React.ReactNode; p: V3; echelle: number; ghost: boolean };

export function acteurAff(id: string, a: Acteur, T: number, ev: Record<string, number>): Aff {
  const g = a.graine * 10;
  const r: Aff = { a, ry: a.ry, pose: a.pose, emotion: a.emotion, opacite: 1, visible: true, p: a.p, echelle: a.echelle, ghost: false };
  switch (id) {
    case "cour.nar": {
      const marche = Math.hypot(a.p[0] - 0.2, a.p[2] - 0.8) > 0.3 && Math.hypot(a.p[0] - POS_NAR_PHOTO[0], a.p[2] - POS_NAR_PHOTO[2]) > 0.2;
      r.mainD = T < ev.cour_jamais2 - 0.8 ? <Carnet /> : undefined;
      if (!marche) {
        const reg = k01(T, ev.cour_enfant, ev.cour_enfant + 0.8);
        r.pose = posePense(T, g, [0, mel(-0.06, 0.02, reg)]);
        const tient = k01(T, ev.cour_jamais2 - 0.7, ev.cour_jamais2 + 0.4);
        if (tient > 0) {
          r.pose = melPose(r.pose, { ...posePense(T, g, [0, 0.2]), brasG: mb(-1.2, 0.3, -0.95), brasD: mb(-1.2, -0.3, -0.95) }, tient);
        }
      } else {
        r.pose = { ...a.pose, tete: [0, 0.02] };
      }
      r.emotion = T < ev.cour_enfant ? "curieux" : T < ev.cour_mere ? "inquiet" : T < ev.cour_surphoto ? "curieux" : T < ev.cour_jamais2 ? "surpris" : "larmes";
      break;
    }
    case "cour.enfant": {
      const tend = k01(T, ev.cour_montre - 0.4, ev.cour_photographie) * (1 - k01(T, ev.cour_jamais2 - 0.1, ev.cour_jamais2 + 0.9));
      r.pose = { ...posePense(T, g, [0, 0.0]), brasD: mb(mel(0.05, -1.5, tend), 0.04, mel(0, -0.08, tend)), brasG: mb(0.04, 0.06, -0.05) };
      r.emotion = T > ev.cour_jamais2 + 1 ? "triste" : "vide";
      break;
    }
    case "cour.homme": {
      r.pose = { ...posePense(T, g, [0.06, 0.1]), tete: [0.08 + Math.sin(T * 0.3) * 0.02, 0.1] };
      r.emotion = "vide";
      break;
    }
    case "cour.pere": {
      const vis = dans(T, ev.cour_homme - 0.9, ev.cour_arrive + 0.8) ? k01(T, ev.cour_homme - 0.9, ev.cour_homme - 0.1) * (1 - k01(T, ev.cour_perso + 0.8, ev.cour_arrive + 0.8)) : 0;
      r.visible = vis > 0.01;
      r.opacite = 0.62 * vis;
      r.ghost = true;
      const A = amplitudePere(T, ev);
      r.pose = posePere(T, A, g);
      r.emotion = A > 0.5 ? "apaise" : A > 0.15 ? "attente" : "vide";
      break;
    }
    case "cour.fils": {
      const vis = dans(T, ev.cour_homme - 0.9, ev.cour_arrive + 0.8) ? k01(T, ev.cour_homme - 0.9, ev.cour_homme - 0.1) * (1 - k01(T, ev.cour_perso + 0.8, ev.cour_arrive + 0.8)) : 0;
      r.visible = vis > 0.01;
      r.opacite = 0.62 * vis;
      r.ghost = true;
      const E = echelleFils(T, ev);
      r.echelle = E;
      const R = 1 - k01(T, ev.cour_garcon - 0.2, ev.cour_garcon + 1.2); // 1 = il court dans l'ombre
      const x = -5.2 + 1.9 * Math.sin(T * 1.7);
      const zAxe = POS_PERE[2] + 0.16 * (x - POS_PERE[0]);
      const z = zAxe + 0.4 * Math.sin(T * 2.7);
      const dx = Math.cos(T * 1.7);
      const pos: V3 = [mel(-7.0, x, R), 0, mel(POS_PERE[2] + 0.9, z, R)];
      r.p = pos;
      r.ry = R > 0.3 ? (dx >= 0 ? PI / 2 : -PI / 2) : PI / 2 + 0.2;
      const ph = T * 7.5;
      const run = poseMarche(ph, 1.0);
      r.pose = melPose(posePense(T, g, [0.1, 0.1]), { ...run, y: 0.06 * Math.abs(Math.sin(ph)) }, R);
      r.emotion = R > 0.3 ? "sourire" : "triste";
      break;
    }
  }
  return r;
}

// ------------------------------------------------------------------ La photographie
const Photo: React.FC<{ T: number; ev: Record<string, number> }> = ({ T, ev }) => {
  const f = photo(T, ev);
  if (!f.visible) return null;
  const mats = (
    <>
      <mesh renderOrder={6}>
        <planeGeometry args={[PHOTO_L, PHOTO_H]} />
        <meshBasicMaterial map={texPhoto()} color="#FFEBD2" polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
      </mesh>
      <mesh rotation={[0, PI, 0]} position={[0, 0, -0.012]} renderOrder={6}>
        <planeGeometry args={[PHOTO_L, PHOTO_H]} />
        <meshBasicMaterial map={texDosPhoto()} color="#FFEBD2" polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
      </mesh>
    </>
  );
  return (
    <group position={f.p} rotation={[0, f.ry, 0]} scale={[1, 1, 1]}>
      {mats}
    </group>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeCour: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const zones = useMemo(() => construireCour(), []);
  const ev = data.ev;
  const liste = visiblesDe("cour", data, T, e.cam.pos, 400);
  const affs = liste.map(({ id, a }) => ({ id, f: acteurAff(id, a, T, ev) })).filter((x) => x.f.visible);
  // ombres des personnages (l'enfant n'en a pas), puis celle, démesurée, de l'homme
  const ombresN: P2[][] = [];
  const ombresG: P2[][] = [];
  let ombreHomme = false;
  for (const { id, f } of affs) {
    if (id === "cour.enfant") continue;
    if (id === "cour.homme") {
      for (const p of ombrePersonnage(f.p, f.echelle, 2.1, 1.7)) {
        const q = decoupe(p);
        if (q.length >= 3) ombresN.push(q);
      }
      ombreHomme = true;
      continue;
    }
    for (const p of ombrePersonnage(f.p, f.echelle)) {
      const q = decoupe(p);
      if (q.length >= 3) (f.ghost ? ombresG : ombresN).push(q);
    }
  }
  const gN = geoPolys(ombresN, 0.045);
  const gG = geoPolys(ombresG, 0.045);
  const clig = 0.96 + 0.04 * Math.sin(T * 7.3) * Math.sin(T * 2.1);
  const [lx, , lz] = LAMPADAIRE;
  return (
    <>
      <Ciel />
      <Zone g={zones.geo} t={[1, 1, 1]} />
      <Zone g={zones.lampes} t={[1, 1, 1]} />
      <Zone g={zones.silhouettes} t={[1, 1, 1]} />
      <mesh geometry={zones.ombres} renderOrder={1}>
        <MatOmbre o={0.5} />
      </mesh>
      <mesh geometry={gN} renderOrder={2}>
        <MatOmbre o={0.55} />
      </mesh>
      <mesh geometry={gG} renderOrder={2}>
        <MatOmbre o={0.34} />
      </mesh>
      {ombreHomme && <OmbreHomme o={0.6} />}
      {/* le soleil à travers la porte : faisceaux et tapis de lumière sur les pavés */}
      <Faisceau p={[-DEMI - 0.5, 2.4, 0.3]} dir={[1, -0.07, 0.05]} long={34} rayon={4.2} c="#FFC070" o={0.1} />
      <Faisceau p={[-DEMI - 0.5, 2.0, -0.3]} dir={[1, -0.05, 0.03]} long={26} rayon={2.4} c="#FFE0A0" o={0.09} />
      <Tache p={[-4, 0.05, 0.2]} s={[30, 7]} c="#FFB066" o={0.28} />
      <Lueur p={[-DEMI + 0.5, 1.8, 0]} s={12} c="#FFD8A0" o={0.55} />
      {/* le lampadaire : lanterne chaude et flaque de lumière autour de l'enfant (qui n'a pas d'ombre) */}
      <Lueur p={[lx, 6.95, lz]} s={5.5} c="#FFE2A8" o={0.9 * clig} />
      <Lueur p={[lx, 6.95, lz]} s={20} c="#FFB866" o={0.38} />
      <Tache p={[lx, 0.06, lz + 0.3]} s={[9, 9]} c="#FFE2AE" o={0.32} />
      <Poussiere T={T} />
      <Photo T={T} ev={ev} />
      {affs.map(({ id, f }) => {
        const t = teinteAt(f.p, f.ghost);
        return (
          <group key={id}>
            <Avatar p={f.p} ry={f.ry} pose={f.pose} tenue={f.a.tenue} emotion={f.emotion} frame={frame} graine={f.a.graine} teinte={t} echelle={f.echelle} opacite={f.opacite} mainD={f.mainD} sansClin={id === "cour.enfant" || id === "cour.homme"} />
            {f.ghost && <Lueur p={[f.p[0], f.p[1] + 2.4 * f.echelle, f.p[2]]} s={6} c="#FFD79A" o={0.35 * (f.opacite / 0.62)} />}
          </group>
        );
      })}
    </>
  );
};
void E_HOMME;
