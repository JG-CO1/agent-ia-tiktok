/**
 * Lieu « place » — décor dynamique : ciel (3 ambiances), lampadaires qui vacillent / brumes chaudes / éteints, dix panneaux qui surgissent un par un, horloge
 * (aiguilles, coups), volets qui se ferment à 21 h pile, boutique et son rideau de fer, « notre maison » (fenêtre éclairée, rideau), brume, oiseaux de l'aube,
 * carnet rouge (plan de coupe), personnages.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Bloc, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Ciel, Lueur, Tache, Faisceau, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { construirePlace, type ZonesPlace } from "./monde";
import { texPanneau, texCadran, texEnseigne, texCiel, texRideau, texCarnet } from "./toile";
import { PersosPlace } from "./persos";
import { PI, CARNET_P, alea, ambDe, heureCadran, polaire, SIGNES, SIGNE, TOUR, BOUT, MAISON, H_LAMPE, type Amb, type V3 } from "./repere";

export { CARNET_P };
const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

const TS: Record<Amb, { sol: Teinte; lum: Teinte; fenA: Teinte; fenB: Teinte; perso: Teinte; fond: string }> = {
  nuit: { sol: [0.42, 0.5, 0.96], lum: [1.5, 1.45, 1.3], fenA: [1.8, 1.5, 0.85], fenB: [0.17, 0.21, 0.42], perso: [0.86, 0.9, 1.14], fond: "#0A1030" },
  heure: { sol: [0.9, 0.64, 0.78], lum: [1.7, 1.35, 0.9], fenA: [1.95, 1.4, 0.75], fenB: [1.75, 1.25, 0.65], perso: [1.1, 0.86, 0.88], fond: "#1A0F28" },
  aube: { sol: [1.3, 1.1, 0.92], lum: [1.5, 1.25, 0.95], fenA: [1.1, 0.85, 0.5], fenB: [0.8, 0.9, 1.05], perso: [1.24, 1.1, 0.94], fond: "#F0CDA6" },
};
export const fondPlace = (a: Amb) => TS[a].fond;

// ------------------------------------------------------------------ Particules locales
type Fn = (i: number, T: number, out: V3) => boolean;
const Pts: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn }> = ({ n, T, taille, couleur, opacite, additif = true, fn }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const out: V3 = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      if (fn(i, T, out)) att.setXYZ(i, out[0], out[1], out[2]);
      else att.setXYZ(i, 0, -500, 0);
    }
    att.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={7}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={false} />
    </points>
  );
};

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Amb }> = ({ a }) => (
  <mesh position={[0, 120, 0]} renderOrder={-30}>
    <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
  </mesh>
);
const CielMonde: React.FC<{ a: Amb; cam: V3 }> = ({ a, cam }) => (
  <group position={cam}>
    <Cylindre a={a} />
    {a === "nuit" && <Ciel etoiles lune={[-130, 170, -330]} rayonLune={40} couleurLune="#EEF2FF" />}
    {a === "heure" && <Ciel etoiles lune={[170, 80, -320]} rayonLune={26} couleurLune="#FFB87A" />}
    {a === "nuit" && (
      <sprite position={[-130, 170, -329]} scale={[200, 200, 1]} renderOrder={-22}>
        <spriteMaterial map={halo()} color="#B8C8FF" transparent opacity={0.5} depthWrite={false} fog={false} />
      </sprite>
    )}
    {a === "aube" && (
      <>
        <sprite position={[360, 42, -20]} scale={[420, 300, 1]} renderOrder={-24}>
          <spriteMaterial map={halo()} color="#FFD7A0" transparent opacity={0.85} depthWrite={false} fog={false} />
        </sprite>
        <sprite position={[360, 40, -20]} scale={[120, 120, 1]} renderOrder={-23}>
          <spriteMaterial map={halo()} color="#FFF4D8" transparent opacity={1} depthWrite={false} fog={false} />
        </sprite>
      </>
    )}
    {Array.from({ length: 9 }, (_, i) => (
      <sprite key={i} position={[Math.sin(i * 1.4 + 0.5) * 320, 60 + alea(i) * 80 + (a === "aube" ? 20 : 0), Math.cos(i * 1.4 + 0.5) * 320 * (i % 2 ? 1 : -1) - 40]} scale={[170 + alea(i + 5) * 140, 28 + alea(i + 7) * 24, 1]} renderOrder={-26}>
        <spriteMaterial map={halo()} color={a === "nuit" ? "#27337E" : a === "heure" ? "#6A3262" : i % 2 ? "#FFC9B0" : "#F6E0D0"} transparent opacity={a === "aube" ? 0.5 : 0.4} depthWrite={false} fog={false} />
      </sprite>
    ))}
  </group>
);

// ------------------------------------------------------------------ Onde (anneau qui s'étend au sol)
const Onde: React.FC<{ c: V3; r: number; o: number; col: string; y?: number }> = ({ c, r, o, col, y = 0.4 }) => {
  if (o < 0.01 || r < 0.4) return null;
  return (
    <mesh position={[c[0], y, c[2]]} rotation={[-PI / 2, 0, 0]} renderOrder={5}>
      <ringGeometry args={[Math.max(0.1, r - 1.6), r, 56]} />
      <meshBasicMaterial color={col} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Lampadaires : intensité selon l'ambiance
function intensiteLampe(i: number, T: number, amb: Amb, ev: Record<string, number>): number {
  if (amb === "aube") return 0.12;
  if (amb === "heure") return 0.94 + 0.06 * Math.sin(T * 6.1 + i * 1.7);
  const flick = 0.8 + 0.2 * Math.sin(T * 9.3 + i * 2.1) * Math.sin(T * 4.1 + i);
  const coupe = Math.sin(T * 13.7 + i * 4.3) + Math.sin(T * 29.1 + i * 1.3) > 1.5 ? 0.15 : 1;
  const mort = ev["place.lampesMeurent"] + ((i * 7) % 16) / 16 * 1.4;
  const vie = ev["place.lampesRevivent"] + ((i * 5) % 16) / 16 * 0.8;
  if (T >= mort && T < vie) return T < mort + 0.5 ? 0.3 * (0.5 + 0.5 * Math.sin(T * 40)) : 0.04;
  if (T >= vie && T < vie + 1.2) return sm((T - vie) / 1.2) * flick;
  // avant la panique, les lampes tremblent de plus en plus
  const pre = T > 15.8 && T < mort ? 0.75 + 0.25 * Math.sin(T * 31 + i * 3) : 1;
  return flick * coupe * pre;
}

// ------------------------------------------------------------------ Un panneau de règle
const Panneau: React.FC<{ k: number; T: number; tap: number; rouge: number; tint: Teinte; aube: boolean }> = ({ k, T, tap, rouge, tint, aube }) => {
  const s = SIGNES[k];
  const u = (T - tap) / 0.55;
  if (u <= 0) return null;
  const e = u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 5.5);
  const flash = Math.max(0, 1 - Math.abs(T - tap - 0.12) / 0.5);
  const col = new THREE.Color().setRGB(tint[0], tint[1], tint[2]);
  col.lerp(new THREE.Color(1.6, 0.35, 0.3), rouge);
  const zoom = 1 + (aube ? 0 : 0.0);
  return (
    <group position={s.p} rotation={[0, s.ry, 0]} scale={[zoom, Math.max(0.01, e), zoom]}>
      <mesh position={[0, SIGNE.y0 + SIGNE.h / 2, 0.02]}>
        <planeGeometry args={[SIGNE.w, SIGNE.h]} />
        <meshBasicMaterial map={texPanneau(k)} color={col} toneMapped={false} />
      </mesh>
      <mesh position={[0, SIGNE.y0 + SIGNE.h / 2, -0.08]} rotation={[0, PI, 0]}>
        <planeGeometry args={[SIGNE.w, SIGNE.h]} />
        <meshBasicMaterial color="#14182A" />
      </mesh>
      {flash > 0.02 && <Lueur p={[0, SIGNE.y0 + SIGNE.h / 2, 1.0]} s={16 * flash + 5} c="#FFE6A0" o={0.7 * flash} />}
      {!aube && <Lueur p={[0, SIGNE.y0 + SIGNE.h / 2, -0.5]} s={9} c={rouge > 0.3 ? "#FF6A50" : "#F2E6B0"} o={0.18 + 0.2 * rouge} />}
    </group>
  );
};

// ------------------------------------------------------------------ Fenêtres : volets
type Vol = { i: number; p: V3; ry: number; hw: number; h: number; bat: number; etage: number; etat: number };
const Volet: React.FC<{ f: Vol; ferme: number; tint: Teinte }> = ({ f, ferme, tint }) => {
  const lw = f.hw + 0.15;
  const th = (1 - ferme) * PI;
  const c = ["#35647A", "#7A3A3A", "#3F6E4C", "#6A5238", "#4A4A7A"][f.bat % 5];
  return (
    <group position={f.p} rotation={[0, f.ry, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (f.hw + 0.15), 0, 0.28]} rotation={[0, s * th, 0]}>
          <Bloc p={[-s * lw / 2, 0, 0]} s={[lw, f.h + 0.5, 0.1]} c={c} t={tint} />
          {[-1, 0, 1].map((l) => (
            <Bloc key={l} p={[-s * lw / 2, l * (f.h / 3), 0.07]} s={[lw - 0.1, 0.06, 0.05]} c="#1E2A30" t={tint} />
          ))}
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ L'horloge
const Horloge: React.FC<{ T: number; ev: Record<string, number>; amb: Amb; tint: Teinte }> = ({ T, ev, amb, tint }) => {
  const { h, m } = heureCadran(T, ev);
  const tr = (T0: number) => (T >= T0 && T < T0 + 0.4 ? Math.sin((T - T0) * 90) * 0.035 * (1 - (T - T0) / 0.4) : 0);
  let secousse = 0;
  for (let k = 0; k < 9; k++) secousse += tr(ev[`place.coup${k}`] ?? -9);
  for (let k = 0; k < 6; k++) secousse += tr(ev[`place.fin${k}`] ?? -9);
  const aM = (m / 60) * PI * 2 + secousse;
  const aH = ((h % 12) / 12) * PI * 2 + secousse * 0.5;
  const pos = TOUR.L(0, TOUR.cadranY, 0.25);
  let chaud = 0;
  for (let k = 0; k < 9; k++) chaud = Math.max(chaud, Math.max(0, 1 - (T - (ev[`place.coup${k}`] ?? -9)) / 0.7) * (T >= (ev[`place.coup${k}`] ?? -9) ? 1 : 0));
  for (let k = 0; k < 6; k++) chaud = Math.max(chaud, Math.max(0, 1 - (T - (ev[`place.fin${k}`] ?? -9)) / 0.7) * (T >= (ev[`place.fin${k}`] ?? -9) ? 1 : 0));
  return (
    <group position={pos} rotation={[0, TOUR.ry, 0]}>
      <mesh>
        <circleGeometry args={[TOUR.cadranR, 48]} />
        <meshBasicMaterial map={texCadran()} color={amb === "aube" ? [1.2, 1.15, 1.0] : [1.5, 1.35, 1.1]} toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.12]} rotation={[0, 0, -aH]}>
        <Bloc p={[0, 1.1, 0]} s={[0.42, 2.5, 0.14]} c="#1C1814" t={tint} brut />
      </group>
      <group position={[0, 0, 0.26]} rotation={[0, 0, -aM]}>
        <Bloc p={[0, 1.7, 0]} s={[0.28, 3.7, 0.14]} c="#1C1814" t={tint} brut />
      </group>
      <Bloc p={[0, 0, 0.34]} s={[0.55, 0.55, 0.2]} c="#C9A24A" brut />
      {amb !== "aube" && <Lueur p={[0, 0, 2.2]} s={20 + 8 * chaud} c="#FFD590" o={0.38 + 0.4 * chaud} />}
    </group>
  );
};

// ------------------------------------------------------------------ Boutique : rideau de fer, enseigne
const Boutique: React.FC<{ T: number; ev: Record<string, number>; amb: Amb; tint: Teinte }> = ({ T, ev, amb, tint }) => {
  // le commerçant baisse son rideau sur « les habitants fermaient leurs volets »
  const ferme = amb === "heure" ? sm((T - (ev["place.volets"] + 0.8)) / 1.6) : amb === "aube" ? 1 : 0;
  return (
    <group position={BOUT.L(0, 0, 0)} rotation={[0, BOUT.ry, 0]}>
      <mesh position={[0, 7.65, 0.16]}>
        <planeGeometry args={[11, 1.0]} />
        <meshBasicMaterial map={texEnseigne()} color={[1.4, 1.35, 1.2]} toneMapped={false} />
      </mesh>
      {ferme > 0.005 && <Bloc p={[0, 4.6 - (4.1 * ferme) / 2, 0.14]} s={[10.4, 4.1 * ferme, 0.12]} c="#6F7480" t={tint} />}
      {amb !== "aube" && ferme < 0.9 && <Lueur p={[0, 2.6, 1.5]} s={16} c="#FFC070" o={0.55 * (1 - ferme)} />}
      {amb !== "aube" && <Tache p={[0, 0.2, 5.5]} s={[22, 12]} c="#FFB866" o={0.3 * (1 - ferme * 0.7)} />}
    </group>
  );
};

// ------------------------------------------------------------------ Notre maison : fenêtre éclairée, rideau
const Maison: React.FC<{ T: number; amb: Amb; tint: Teinte }> = ({ T, amb, tint }) => {
  const M = MAISON;
  const brise = Math.sin(T * 0.9) * 0.05 + Math.sin(T * 2.3) * 0.02;
  return (
    <group position={M.p} rotation={[0, M.ry, 0]}>
      {/* voile devant la fenêtre + deux pans de rideau attachés */}
      <mesh position={[M.fenX, (M.fenY0 + M.fenY1) / 2, -0.25]}>
        <planeGeometry args={[M.fenHW * 2 - 0.1, M.fenY1 - M.fenY0 - 0.1]} />
        <meshBasicMaterial map={texRideau()} transparent opacity={0.42} depthWrite={false} color={[1.5, 1.3, 1.0]} toneMapped={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[M.fenX + s * (M.fenHW - 0.35 - brise * s), (M.fenY0 + M.fenY1) / 2 + 0.1, -0.15]} rotation={[0, brise * s * 0.6, 0]}>
          <planeGeometry args={[0.9 + brise * s * 0.4, M.fenY1 - M.fenY0 + 0.2]} />
          <meshBasicMaterial map={texRideau()} color={[1.35, 1.15, 0.9]} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
      <Bloc p={[M.fenX, M.fenY1 + 0.0, -0.2]} s={[M.fenHW * 2 + 0.2, 0.1, 0.1]} c="#6A4A34" t={tint} />
      <Lueur p={[M.fenX, (M.fenY0 + M.fenY1) / 2, 2.2]} s={amb === "aube" ? 15 : 20} c="#FFC070" o={amb === "aube" ? 0.62 : 0.75} />
      <Lueur p={[M.fenX, (M.fenY0 + M.fenY1) / 2, 0.5]} s={7} c="#FFE0A8" o={0.55} />
      <Tache p={[M.fenX, 0.18, 6]} s={[20, 14]} c="#FFB866" o={amb === "aube" ? 0.32 : 0.4} />
      <Lueur p={[M.porteX + M.porteHW + 0.4, 4.3, 0.8]} s={5} c="#FFD590" o={0.7} />
    </group>
  );
};

// ------------------------------------------------------------------ Oiseaux de l'aube
const Oiseaux: React.FC<{ T: number; tint: Teinte }> = ({ T, tint }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => {
      const a = T * (0.18 + alea(i) * 0.1) + i * 1.9;
      const r = 28 + alea(i + 3) * 40;
      const x = Math.sin(a) * r - 10;
      const z = Math.cos(a) * r - 20;
      const y = 24 + alea(i + 5) * 22 + Math.sin(T * 0.7 + i) * 2;
      const f = Math.sin(T * 12 + i * 2) * 0.7;
      return (
        <group key={i} position={[x, y, z]} rotation={[0, a + PI / 2, 0]} scale={1.4}>
          <Bloc p={[0, 0, 0]} s={[0.5, 0.3, 1.1]} c="#2E2A38" t={tint} />
          <group rotation={[0, 0, f]}><Bloc p={[0.9, 0, 0]} s={[1.7, 0.08, 0.7]} c="#2E2A38" t={tint} /></group>
          <group rotation={[0, 0, -f]}><Bloc p={[-0.9, 0, 0]} s={[1.7, 0.08, 0.7]} c="#2E2A38" t={tint} /></group>
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ Le carnet rouge posé sur une table (plan de coupe)
const CarnetTable: React.FC<{ T: number; ev: Record<string, number> }> = ({ T, ev }) => {
  const t0 = ev["place.carnet"];
  const n = 6.2 + 7.8 * sm((T - t0 + 0.2) / 1.9);
  const tex = texCarnet(n);
  // position de la plume
  const i = Math.min(9, Math.floor(n - 0.001));
  const frac = n - Math.floor(n);
  const droite = n > 10;
  let px = CARNET_P[0] - 5.2 + 4.2 * frac;
  let pz = CARNET_P[2] - 2.0 + 0.5 * i;
  if (droite) {
    const j = Math.min(4, Math.floor((n - 10) / 0.8));
    px = CARNET_P[0] + 1.0 + 4.5 * (((n - 10) / 0.8) % 1);
    pz = CARNET_P[2] - 2.0 + 1.0 * j;
  }
  const [cx, , cz] = CARNET_P;
  return (
    <group>
      <mesh position={[cx, -0.5, cz]}>
        <boxGeometry args={[60, 1, 40]} />
        <meshBasicMaterial color="#4A3322" />
      </mesh>
      <Bloc p={[cx, 0.2, cz]} s={[14.0, 0.45, 9.0]} c="#B8312F" brut />
      <Bloc p={[cx - 3.5, 0.55, cz]} s={[6.5, 0.35, 8.3]} c="#F3E9CF" brut />
      <Bloc p={[cx + 3.5, 0.55, cz]} s={[6.5, 0.35, 8.3]} c="#F3E9CF" brut />
      <Bloc p={[cx + 6.3, 0.45, cz]} s={[0.4, 0.8, 9.2]} c="#15151A" brut />
      <mesh position={[cx, 0.74, cz]} rotation={[-PI / 2, 0, 0]}>
        <planeGeometry args={[12.8, 8]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <group position={[px, 0.8, pz]} rotation={[0.6, 0.2, -0.75]}>
        <Bloc p={[0, 0.7, 0]} s={[0.12, 1.4, 0.12]} c="#1A1A22" brut />
        <Bloc p={[0, 1.55, 0]} s={[0.5, 0.5, 0.7]} c="#E8B890" brut />
      </group>
      <Tache p={[cx, 0.8, cz]} s={[34, 26]} c="#FFC878" o={0.5} />
      <Lueur p={[cx - 6, 6, cz - 14]} s={30} c="#FFB060" o={0.5} />
      <Lueur p={[cx + 14, 4, cz - 18]} s={22} c="#FFD590" o={0.35} />
      <Lueur p={[cx - 18, 3, cz - 8]} s={16} c="#9FB8FF" o={0.28} />
      <Lueur p={[cx, 3, cz + 4]} s={18} c="#FFC878" o={0.1} />
    </group>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondePlace: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const zones = useMemo<ZonesPlace>(() => construirePlace(), []);
  const ev = data.ev;
  const cam = e.cam.pos;
  const amb = ((e.ambiance as Amb | undefined) ?? ambDe(T)) as Amb;
  const ts = TS[amb];
  const d = zones.donnees;
  const carnet = Math.hypot(cam[0] - CARNET_P[0], cam[2] - CARNET_P[2]) < 200;
  const dist = (p: V3) => Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);

  const lampes = d.lampes.map((l, i) => ({ l, i })).filter(({ l }) => dist(l.p) < (cam[1] > 60 ? 330 : 130));
  const near = (l: V3) => dist(l) < 70;
  const vol: Vol[] = [];
  d.fenetres.forEach((f, i) => {
    if (f.bat < 2 || f.bat > 30) return;
    if (dist(f.p) < 85) vol.push({ i, p: f.p, ry: f.ry, hw: f.hw, h: f.h, bat: f.bat, etage: f.etage, etat: f.etat });
  });
  const fermeDe = (f: Vol) => {
    if (amb === "nuit") return 0;
    if (amb === "heure") return sm((T - (ev["place.volets"] + alea(f.bat * 7 + f.etage * 3 + f.i) * 2.7)) / 0.5);
    return alea(f.bat * 5 + f.etage * 3) > 0.72 ? 1 : 0;
  };
  const brumeC = amb === "heure" ? "#E08A60" : amb === "nuit" ? "#7A8CE0" : "#FFE2B8";

  // temps d'apparition des panneaux : avant leur apparition ils n'existent pas (sauf à l'aube : tous là)
  const aube = amb === "aube";
  const rouge = (k: number) => (T > 15.8 && T < ev["place.lampesRevivent"] + 0.3 && amb === "nuit" ? sm(0.5 + 0.5 * Math.sin(T * 13 + k * 2.1)) * Math.min(1, (T - 15.8) / 2.5) : 0);
  const tintSigne: Teinte = aube ? [1.2, 1.1, 0.95] : amb === "heure" ? [1.2, 1.0, 0.95] : [1.1, 1.1, 1.2];

  const coups: Array<{ t: number }> = [];
  for (let k = 0; k < 9; k++) if (ev[`place.coup${k}`] !== undefined) coups.push({ t: ev[`place.coup${k}`] });
  for (let k = 0; k < 6; k++) if (ev[`place.fin${k}`] !== undefined) coups.push({ t: ev[`place.fin${k}`] });

  const ombre = aube ? { dir: [Math.sin((255 * PI) / 180), 0, -Math.cos((255 * PI) / 180)] as V3, long: 9, o: 0.4 } : undefined;

  return (
    <>
      <CielMonde a={amb} cam={cam} />
      {!carnet && (
        <>
          <Zone g={zones.sol} t={ts.sol} />
          <Zone g={zones.lum} t={ts.lum} />
          <Zone g={zones.fenA} t={ts.fenA} />
          <Zone g={zones.fenB} t={ts.fenB} />
          {aube && (
            <mesh geometry={zones.ombres} renderOrder={1}>
              <meshBasicMaterial color="#1A1230" transparent opacity={0.33} depthWrite={false} />
            </mesh>
          )}
        </>
      )}
      {carnet && <CarnetTable T={T} ev={ev} />}

      {!carnet && (
        <>
          {/* lampadaires : halo, noyau, flaque ; faisceau pour les plus proches */}
          {lampes.map(({ l, i }) => {
            const f = intensiteLampe(i, T, amb, ev);
            const chaud = amb === "heure";
            const [x, y, z] = l.p;
            return (
              <group key={i}>
                <Lueur p={[x, y, z]} s={(chaud ? 16 : 13) * (cam[1] > 60 ? 1.4 : 1)} c={chaud ? "#FFA050" : amb === "aube" ? "#FFE0B0" : "#9DB6FF"} o={(chaud ? 0.8 : 0.62) * f} />
                <Lueur p={[x, y, z]} s={4.2} c="#FFF2D0" o={Math.min(1, 1.1 * f)} />
                {near(l.p) && <Tache p={[x, 0.16, z]} s={[chaud ? 30 : 24, chaud ? 30 : 24]} c={chaud ? "#FF9A50" : "#FFD590"} o={(chaud ? 0.42 : 0.36) * f} />}
                {near(l.p) && f > 0.2 && <Faisceau p={[x, y - 0.4, z]} dir={[0, -1, 0]} long={y} rayon={5.5} c={chaud ? "#FF9A50" : "#C8D8FF"} o={0.045 * f} />}
              </group>
            );
          })}
          {amb === "heure" && d.lampes.filter((l) => dist(l.p) < 110 && l.type === "arc").map((l, i) => <Tache key={i} p={[l.p[0], 0.2, l.p[2]]} s={[56, 56]} c="#E07A50" o={0.16} />)}

          {/* fenêtres éclairées (lueurs) */}
          {d.fenetres.filter((f) => (f.etat === 1 || (f.etat === 2 && amb === "heure")) && dist(f.p) < 75).slice(0, 60).map((f, i) => {
            const v = f.bat >= 2 && f.bat <= 30 ? 1 - fermeDe({ i, p: f.p, ry: f.ry, hw: f.hw, h: f.h, bat: f.bat, etage: f.etage, etat: f.etat }) : 1;
            return v > 0.02 ? <Lueur key={i} p={f.p} s={7} c="#FFBE70" o={(amb === "aube" ? 0.25 : 0.5) * v} /> : null;
          })}
          {vol.map((f) => <Volet key={f.i} f={f} ferme={fermeDe(f)} tint={ts.sol} />)}

          {/* les dix panneaux */}
          {SIGNES.map((s) => (
            <Panneau key={s.k} k={s.k} T={T} tap={amb === "nuit" ? ev[`place.s${s.k}`] : -999} rouge={rouge(s.k)} tint={tintSigne} aube={aube} />
          ))}

          <Horloge T={T} ev={ev} amb={amb} tint={ts.lum} />
          <Boutique T={T} ev={ev} amb={amb} tint={ts.sol} />
          <Maison T={T} amb={amb} tint={ts.sol} />
          {coups.map((c, i) => T >= c.t && T < c.t + 2.2 ? <Onde key={i} c={TOUR.p} r={(T - c.t) * 26 + 3} o={0.6 * (1 - (T - c.t) / 2.2)} col="#FFD590" /> : null)}
          {amb === "aube" && <Oiseaux T={T} tint={ts.perso} />}

          {/* brume basse et poussière de lumière */}
          <Pts n={amb === "heure" ? 70 : 44} T={T} taille={amb === "heure" ? 11 : 9} couleur={brumeC} opacite={amb === "heure" ? 0.16 : amb === "nuit" ? 0.1 : 0.12} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 120 + Math.sin(t * 0.18 + i) * 6;
            o[1] = 0.8 + alea(i * 5) * (amb === "heure" ? 4 : 3);
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 120 + Math.cos(t * 0.15 + i * 1.3) * 6;
            return true;
          }} />
          <Pts n={amb === "aube" ? 80 : 40} T={T} taille={0.3} couleur={amb === "aube" ? "#FFF0C0" : "#CFE0FF"} opacite={amb === "aube" ? 0.7 : 0.5} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3 + 9) - 0.5) * 50 + Math.sin(t * 0.5 + i * 1.7) * 2;
            o[1] = 0.6 + alea(i * 5 + 4) * 9 + Math.sin(t * 0.9 + i) * 0.7;
            o[2] = cam[2] + (alea(i * 7 + 6) - 0.5) * 50 + Math.cos(t * 0.45 + i * 1.3) * 2;
            return true;
          }} />
        </>
      )}

      <PersosPlace data={data} T={T} frame={frame} cam={cam} amb={amb} teinte={ts.perso} ombre={ombre} />
    </>
  );
};
void [mixT, polaire, H_LAMPE];
