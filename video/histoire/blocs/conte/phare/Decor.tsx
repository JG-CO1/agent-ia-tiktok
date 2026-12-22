/**
 * « Dans ce phare… » (phare, lot 34 A) — le monde, en mode cinéma.
 * La mer (grille recalculée à chaque image : houle, écume au pied du rocher, nappe dorée sous le FAISCEAU), le ciel (dôme), les étoiles qui
 * montent quand le phare s'éteint, la lune et son chemin d'argent, le faisceau doré (cônes additifs en dégradé, sans brouillard), et la
 * petite LUMIÈRE ROUGE lointaine (halo, éclat et reflets sur l'eau, sans brouillard : elle doit se voir d'un coup d'œil sur un téléphone).
 * Lumières : NOMBRE CONSTANT (ciel/sol, environnement, la lune ou le jour à ombres, quatre ponctuelles — appoint visage, lanterne, lampe
 * rouge, lampe du lieu —, un liseré) ; seules positions, couleurs et intensités changent.
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { collines, decorDedans, decorFixe, decorVivant, type Mode } from "./decors";
import { C_, acteurs, allume, ambiance, azimut, boutLampe, dedans, lampes, P_MINI, secoueY, T_MINI, type Amb, type DonneesP } from "./histoire";
import { COMMODE, ESC, LUM_Y, MAIS, OPT, PORTE, QUAI_Y, R_ROC, type V3 } from "./monde";
import { Dessin, liste } from "./objets";
import { figure } from "./persos";
import { centreTete } from "./poses";
import { texCiel, texCoeur, texEclat, texEtoiles, texHalo, texLune, type Ciel } from "./toile";

const LOIN: V3 = [0, -300, 0];
const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
export const LUNE: V3 = nrm([-0.5, 0.42, -0.76]);
type Lum = { dir: V3; coul: string; i: number; hemi: [string, string, number]; env: number; app: [string, number]; lis: [string, number] };
const LUM: Record<Amb, Lum> = {
  nuit: { dir: nrm([-0.5, 0.6, -0.62]), coul: "#A8C0FF", i: 1.0, hemi: ["#4A6AC0", "#141C38", 0.8], env: 0.08, app: ["#DCE4FF", 1.6], lis: ["#8AB0FF", 1.1] },
  lanterne: { dir: nrm([-0.3, 0.6, -0.74]), coul: "#A8C0FF", i: 0.5, hemi: ["#8A7A80", "#4A3424", 0.75], env: 0.12, app: ["#FFE4C0", 1.6], lis: ["#FFC070", 1.0] },
  crepuscule: { dir: nrm([-0.75, 0.32, 0.5]), coul: "#FFB08A", i: 2.0, hemi: ["#C898C8", "#5A4668", 0.85], env: 0.18, app: ["#FFE0D0", 1.3], lis: ["#FFB0A0", 1.1] },
  pluie: { dir: nrm([0.3, 0.85, -0.4]), coul: "#D8E2EA", i: 0.95, hemi: ["#A8B4C0", "#5A626A", 1.1], env: 0.2, app: ["#EEF2F6", 1.3], lis: ["#C8D4E0", 0.5] },
  maison: { dir: nrm([0.35, 0.75, 0.6]), coul: "#D8E2EA", i: 0.9, hemi: ["#B8B8B8", "#6A5A48", 0.9], env: 0.16, app: ["#FFF0DC", 1.3], lis: ["#C8D4E0", 0.5] },
  maisonNuit: { dir: nrm([0.35, 0.75, 0.6]), coul: "#FFD8A0", i: 0.8, hemi: ["#8A7A78", "#4A3828", 0.8], env: 0.12, app: ["#FFE4C0", 1.4], lis: ["#8AB0FF", 0.7] },
  escalier: { dir: nrm([0.35, 0.6, 0.72]), coul: "#FFD0A0", i: 0.7, hemi: ["#7A6A78", "#4A3020", 0.8], env: 0.12, app: ["#FFE4C0", 1.6], lis: ["#8AB0FF", 0.9] },
};
const modeDe = (a: Amb): Mode => (a === "crepuscule" ? "crepuscule" : a === "pluie" ? "pluie" : "nuit");
const cielDe = (a: Amb): Ciel => (a === "crepuscule" ? "crepuscule" : a === "pluie" || a === "maison" ? "pluie" : "nuit");

// ================================================================== Lumières
const Lumieres: React.FC<{ d: DonneesP; T: number; cam: V3; look: V3; amb: Amb }> = ({ d, T, cam, look, amb }) => {
  const L = LUM[amb];
  const on = allume(d, T);
  const dl = Math.hypot(look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]) || 1e-3;
  const kf = Math.min(1, 16 / dl);
  const foyer: V3 = [cam[0] + (look[0] - cam[0]) * kf, cam[1] + (look[1] - cam[1]) * kf, cam[2] + (look[2] - cam[2]) * kf];
  const pos: V3 = [foyer[0] + L.dir[0] * 70, foyer[1] + L.dir[1] * 70, foyer[2] + L.dir[2] * 70];
  const kA = Math.min(0.45, 2.6 / dl);
  const app: V3 = [cam[0] + (look[0] - cam[0]) * kA, cam[1] + (look[1] - cam[1]) * kA + 0.9, cam[2] + (look[2] - cam[2]) * kA];
  const fw = [look[0] - cam[0], look[2] - cam[2]];
  const nf = Math.hypot(fw[0], fw[1]) || 1;
  const lisP: V3 = [look[0] + (fw[0] / nf) * 9, look[1] + 14, look[2] + (fw[1] / nf) * 9];
  // la lampe rouge : tenue par le personnage le plus proche, ou reflet de la lumière lointaine sur le visage
  let rouge: V3 = LOIN;
  let iR = 0;
  let dm = 60;
  for (const a of acteurs(d, T)) {
    const dc = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (dc > dm) continue;
    if (a.reflet && a.reflet > 0.03) {
      const h = centreTete(a.p, a.ry, a.pose, a.ech, a.rx ?? 0);
      rouge = [h[0] + Math.sin(a.ry) * 1.7 + 0.7, h[1] + 0.1, h[2] + Math.cos(a.ry) * 1.7];
      iR = 3.4 * a.reflet;
      dm = dc;
    } else if (a.lampe && a.lampe > 0.03) {
      const p = boutLampe(a);
      rouge = [p[0], p[1] + 0.35, p[2]];
      iR = 5 * a.lampe;
      dm = dc;
    }
  }
  // la lampe chaude du lieu : porche du phare, quai, escalier, commode
  let lieu: V3 = LOIN;
  let iL = 0;
  if (amb === "escalier") [lieu, iL] = [[ESC[0] + 1.5, cam[1] + 1.5, ESC[2] + 3.2], 9];
  else if (amb === "maison" || amb === "maisonNuit") [lieu, iL] = [[COMMODE[0] + 0.6, 3.0, COMMODE[2] + 1.0], amb === "maison" ? 3 : 7];
  else if (amb === "nuit" && cam[1] < 24 && cam[2] > 5) {
    if (Math.abs(look[0]) < 14 && look[2] < 18) [lieu, iL] = [[PORTE[0] - 1.2, PORTE[1] + 3.6, PORTE[2] + 5.2], 11];
    else [lieu, iL] = [[36, QUAI_Y + 5.2, 21.5], 26];
  }
  if (T >= T_MINI) {
    // miniature : or d'un côté du visage, ROUGE mystérieux de l'autre
    [rouge, iR] = [[P_MINI[0] + 0.62, P_MINI[1] + 1.95, P_MINI[2] - 0.62], 1.05];
    [lieu, iL] = [[P_MINI[0] + 0.62, P_MINI[1] + 2.05, P_MINI[2] + 0.64], 0.75];
  }
  // sur la colline de Yanis : la lumière de sa maison et du perron, pour bien voir son visage
  if (cam[2] < -150) [lieu, iL] = [[LUM_Y[0] + 2.6, LUM_Y[1] + 2.4, LUM_Y[2] + 4.6], 15];
  const tamis = Math.hypot(cam[0] - OPT[0], cam[1] - OPT[1], cam[2] - OPT[2]) < 34 ? 0.35 : 1;
  const rim = useMemo(() => {
    const r = new THREE.DirectionalLight();
    r.castShadow = false;
    return r;
  }, []);
  useLayoutEffect(() => {
    rim.position.set(...lisP);
    rim.target.position.set(look[0], look[1], look[2]);
    rim.target.updateMatrixWorld();
    rim.color.set(L.lis[0]);
    rim.intensity = dl < 60 ? L.lis[1] : 0;
  });
  return (
    <>
      <AmbianceCine ciel={L.hemi[0]} sol={L.hemi[1]} i={L.hemi[2]} />
      <EnvCine i={L.env} />
      <SoleilCine pos={pos} cible={foyer} couleur={L.coul} i={L.i} zone={28} portee={190} rayon={2.4} />
      <pointLight position={app} color={L.app[0]} intensity={T >= T_MINI ? 0.12 : L.app[1]} distance={9} decay={2} />
      <pointLight position={on > 0.02 && !dedans(amb) ? [OPT[0], OPT[1] + 0.2, OPT[2]] : LOIN} color="#FFC060" intensity={60 * on * tamis} distance={20} decay={2} />
      <pointLight position={rouge} color={T >= T_MINI ? "#FF0E14" : "#FF2A20"} intensity={iR} distance={9} decay={1.7} />
      <pointLight position={lieu} color={T >= T_MINI ? "#FFE2A0" : "#FFC884"} intensity={iL} distance={20} decay={1.7} />
      <primitive object={rim} />
      <primitive object={rim.target} />
    </>
  );
};

// ================================================================== La mer
const N = 150;
const RM = 1000;
const B = 0.07;
const off = (u: number) => RM * u * (B + (1 - B) * u * u);
const MERS: Record<Mode, [string, string]> = { nuit: ["#0C2A66", "#B8D0FF"], crepuscule: ["#6A5A92", "#FFD8D0"], pluie: ["#4E626E", "#DCE6EA"] };
const TMP = new THREE.Color();
const OR = new THREE.Color("#FFC864");
const ARG = new THREE.Color("#BCD4FF");
const IDX = (() => {
  const idx: number[] = [];
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i;
      idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2);
    }
  return idx;
})();
const Mer: React.FC<{ d: DonneesP; T: number; cam: V3; look: V3; amb: Amb }> = ({ d, T, cam, look, amb }) => {
  const geo = useMemo(() => {
    const mode = modeDe(amb);
    const base = new THREE.Color(MERS[mode][0]);
    const ecume = new THREE.Color(MERS[mode][1]);
    const on = allume(d, T);
    const az = azimut(d, T);
    const fx = [Math.sin(az), Math.cos(az)];
    const A = mode === "pluie" ? 0.8 : 0.5;
    const fw = [look[0] - cam[0], look[2] - cam[2]];
    const dl = Math.hypot(fw[0], fw[1]) || 1;
    const k = Math.min(dl, 60) / dl / 2;
    const cx = Math.round((cam[0] + fw[0] * k) / 2) * 2;
    const cz = Math.round((cam[2] + fw[1] * k) / 2) * 2;
    const pos = new Float32Array((N + 1) * (N + 1) * 3);
    const col = new Float32Array((N + 1) * (N + 1) * 3);
    for (let j = 0; j <= N; j++) {
      const z = cz + off((2 * j) / N - 1);
      for (let i = 0; i <= N; i++) {
        const x = cx + off((2 * i) / N - 1);
        const abri = x > 20 && x < 61 && z > -8 ? 0.35 : 1; // le bassin est calme
        const h =
          A * abri *
          (0.42 * Math.sin(0.1 * x + 0.07 * z + 0.85 * T) + 0.3 * Math.sin(0.21 * z - 0.12 * x + 1.25 * T) + 0.14 * Math.sin(0.47 * x + 0.39 * z + 2.0 * T) + 0.07 * Math.sin(1.05 * x - 0.86 * z + 2.9 * T));
        const r = Math.hypot(x, z);
        let ec = Math.max(0, h / A - 0.62) * 0.7;
        if (r < R_ROC + 9) ec += Math.max(0, 1 - Math.abs(r - R_ROC - 3.5 - 0.8 * Math.sin(T * 1.2 + x * 0.6)) / 3) * 0.6;
        TMP.copy(base).lerp(ecume, Math.min(1, ec * 0.8));
        if (mode === "nuit") {
          // la nappe dorée sous le faisceau
          if (on > 0.02 && r > R_ROC) {
            const le = x * fx[0] + z * fx[1];
            const la = Math.abs(x * fx[1] - z * fx[0]);
            const w = 3 + Math.abs(le) * 0.075;
            const g = Math.exp(-((la / w) ** 2)) * (le > 0 ? 1 : 0.7) * Math.exp(-Math.abs(le) / 260);
            TMP.lerp(OR, Math.min(0.85, g * on * (0.75 + 0.25 * Math.sin(x * 0.8 + z * 1.1 + T * 3))));
          }
          // le chemin d'argent de la lune
          const la = Math.abs((x - cam[0]) * LUNE[2] - (z - cam[2]) * LUNE[0]);
          const le = (x - cam[0]) * LUNE[0] + (z - cam[2]) * LUNE[2];
          if (le > 8) {
            const g = Math.exp(-((la / (4 + le * 0.09)) ** 2)) * (0.25 + 0.75 * Math.max(0, Math.sin(x * 0.9 + T * 2) * Math.sin(z * 0.7 - T * 1.6 + x * 0.2)));
            TMP.lerp(ARG, 0.5 * g * (1 - 0.6 * on));
          }
        }
        const n = (j * (N + 1) + i) * 3;
        pos[n] = x;
        pos[n + 1] = h;
        pos[n + 2] = z;
        col[n] = TMP.r;
        col[n + 1] = TMP.g;
        col[n + 2] = TMP.b;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(IDX);
    g.computeVertexNormals();
    return g;
  }, [d, T, cam, look, amb]);
  useEffect(() => () => geo.dispose(), [geo]);
  const nuit = modeDe(amb) === "nuit";
  return (
    <mesh geometry={geo} receiveShadow frustumCulled={false}>
      <meshStandardMaterial vertexColors roughness={0.32} metalness={0.05} envMapIntensity={0.4} emissive="#FFFFFF" emissiveIntensity={0} key={nuit ? "n" : "j"} />
    </mesh>
  );
};

// ================================================================== Le faisceau
const HP = { horsProfondeur: true };
/** Nappe de lumière le long de l'axe, tournée vers la caméra : gaussienne en travers (aucun bord net), qui s'éteint avec la distance. */
function geoFaisceau(dir: THREE.Vector3, cam: V3, long: number, r0: number, r1: number): THREE.BufferGeometry {
  const o = new THREE.Vector3(...OPT);
  const nl = 30;
  const nc = 18;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  const v = new THREE.Vector3(cam[0] - o.x, cam[1] - o.y, cam[2] - o.z);
  // côté constant (axe × regard) : la nappe reste plane, sans pli
  const cote = new THREE.Vector3().crossVectors(dir, v);
  const face = Math.min(1, cote.length() / Math.max(1, v.length()) / 0.25);
  cote.normalize();
  for (let j = 0; j <= nl; j++) {
    const u = (j / nl) ** 1.6;
    const w = r0 + (r1 - r0) * u;
    const a = (0.1 + 0.9 * Math.exp(-u * 4.2)) * (1 - u ** 3) * (0.35 + 0.65 * face);
    p.copy(o).addScaledVector(dir, u * long + 0.9);
    for (let i = 0; i <= nc; i++) {
      const s = (i / nc) * 2 - 1;
      const g = a * (0.55 * Math.exp(-s * s * 5) + 0.45 * Math.exp(-s * s * 26)) * (1 - s ** 8);
      pos.push(p.x + cote.x * s * w, p.y + cote.y * s * w, p.z + cote.z * s * w);
      col.push(g, g * 0.74, g * 0.32);
    }
  }
  for (let j = 0; j < nl; j++)
    for (let i = 0; i < nc; i++) {
      const k = j * (nc + 1) + i;
      idx.push(k, k + nc + 1, k + 1, k + 1, k + nc + 1, k + nc + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
const Faisceaux: React.FC<{ d: DonneesP; T: number; cam: V3 }> = ({ d, T, cam }) => {
  const on = allume(d, T);
  const az = azimut(d, T);
  const geos = useMemo(
    () =>
      [0, Math.PI].map((s) => geoFaisceau(new THREE.Vector3(Math.sin(az + s), -0.045, Math.cos(az + s)).normalize(), cam, s ? 300 : 420, 1.7, s ? 24 : 34)),
    [az, cam],
  );
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  if (on < 0.01) return null;
  const pres = Math.hypot(cam[0] - OPT[0], cam[1] - OPT[1], cam[2] - OPT[2]) < 34;
  return (
    <>
      {geos.map((g, k) => (
        <mesh key={k} geometry={g} renderOrder={20 + k} userData={HP} frustumCulled={false}>
          <meshBasicMaterial vertexColors transparent opacity={on * (pres ? 0.3 : 1)} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} fog={false} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
};

// ================================================================== Une lumière rouge vue de loin (halo, éclat, reflets sur l'eau)
const Panneau: React.FC<{ p: V3; cam: V3; s: number; tex: THREE.Texture; c: string; o: number; ro: number }> = ({ p, cam, s, tex, c, o, ro }) => {
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...cam), new THREE.Vector3(...p), new THREE.Vector3(0, 1, 0)));
  return (
    <mesh position={p} quaternion={q} renderOrder={ro} userData={HP} frustumCulled={false}>
      <planeGeometry args={[s, s]} />
      <meshBasicMaterial map={tex} color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  );
};
const LueurRouge: React.FC<{ p: V3; k: number; cam: V3; T: number; reflet: boolean; ech?: number }> = ({ p, k, cam, T, reflet, ech = 1 }) => {
  if (k < 0.02) return null;
  const dc = Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
  const s = (dc / 235) * ech;
  // un peu en avant, pour ne jamais se noyer dans la colline
  const av = Math.min(0.05, 5 / dc);
  const q: V3 = [p[0] + (cam[0] - p[0]) * av, p[1] + (cam[1] - p[1]) * av, p[2] + (cam[2] - p[2]) * av];
  const n = 26;
  return (
    <>
      <Panneau p={q} cam={cam} s={48 * s} tex={texHalo()} c="#FF1408" o={0.6 * k} ro={30} />
      <Panneau p={q} cam={cam} s={20 * s} tex={texHalo()} c="#FF3020" o={k} ro={31} />
      <Panneau p={q} cam={cam} s={30 * s} tex={texEclat()} c="#FF4A38" o={0.85 * k} ro={32} />
      <Panneau p={q} cam={cam} s={6.4 * s} tex={texCoeur()} c="#FFB0A0" o={k} ro={33} />
      {reflet &&
        Array.from({ length: n }, (_, i) => {
          const u = (i + 0.5) / n;
          const v = 0.06 + 0.62 * u * u + 0.1 * u;
          const x = p[0] + (cam[0] - p[0]) * v + (1.5 + 5 * u) * Math.sin(T * 2.3 + i * 2.1);
          const z = p[2] + 14 + (cam[2] - p[2]) * v;
          const w = (6 + 10 * u) * (0.6 + 0.4 * Math.sin(T * 3.1 + i * 1.7));
          return (
            <mesh key={i} position={[x, 0.75, z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={29} userData={HP}>
              <planeGeometry args={[w, 3.4 + 1.2 * (1 - u)]} />
              <meshBasicMaterial map={texHalo()} color="#FF2214" transparent opacity={k * (0.95 - 0.6 * u)} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} />
            </mesh>
          );
        })}
    </>
  );
};

// ================================================================== Les collines de l'autre rive (dômes facettés)
const GEO_COL = new THREE.IcosahedronGeometry(1, 2);
const Collines: React.FC<{ mode: Mode }> = ({ mode }) => (
  <>
    {collines(mode).map((k, i) => (
      <mesh key={i} geometry={GEO_COL} position={k.p} scale={k.s} rotation={[0, k.ry * 0.3, 0]}>
        <meshStandardMaterial color={k.c} roughness={1} flatShading />
      </mesh>
    ))}
  </>
);

// ================================================================== Ciel
const Dome: React.FC<{ q: Ciel; cam: V3; etoiles: number }> = ({ q, cam, etoiles }) => (
  <group position={cam}>
    <mesh renderOrder={-10}>
      <sphereGeometry args={[900, 48, 24]} />
      <meshBasicMaterial map={texCiel(q)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
    {etoiles > 0.01 && (
      <mesh renderOrder={-9.5} rotation={[0, 0.9, 0]} userData={HP}>
        <sphereGeometry args={[880, 48, 24]} />
        <meshBasicMaterial map={texEtoiles()} side={THREE.BackSide} transparent opacity={etoiles} blending={THREE.AdditiveBlending} fog={false} depthWrite={false} toneMapped={false} />
      </mesh>
    )}
  </group>
);
const Astre: React.FC<{ cam: V3; u: V3; tex: THREE.Texture; taille: number; c?: string }> = ({ cam, u, tex, taille, c = "#FFFFFF" }) => {
  const D = 640;
  return <Panneau p={[cam[0] + u[0] * D, cam[1] + u[1] * D, cam[2] + u[2] * D]} cam={cam} s={taille} tex={tex} c={c} o={1} ro={-9} />;
};

// ================================================================== Le monde
export const MondePhare: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = C_({ data });
  const cam = e.cam.pos as V3;
  // la caméra de la miniature est au large du port, là où aucun plan de la vidéo ne va
  const T = cam[0] > 95 && cam[0] < 200 ? T_MINI : frame / 30;
  const look = e.cam.look as V3;
  const amb = ambiance(d, T);
  const interieur = dedans(amb);
  const on = allume(d, T);
  const viv = useMemo(() => decorVivant(d, T, cam), [d, T, cam]);
  const gens = useMemo(() => {
    const P = liste();
    for (const a of acteurs(d, T)) {
      const dc = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
      if (dc > 150) continue;
      figure(P, a, dc < 60);
    }
    return P;
  }, [d, T, cam]);
  const L = lampes(d, T);
  const s = secoueY(d, T);
  const pY: V3 = [LUM_Y[0] + s[0], LUM_Y[1] + s[1], LUM_Y[2] + s[2]];
  const loinY = cam[2] > -120 && !interieur;
  const m = !interieur && L.m > 0.02 ? acteurs(d, T).find((a) => a.id === "malo") : undefined;
  const loinM = m && Math.hypot(m.p[0] - cam[0], m.p[1] - cam[1], m.p[2] - cam[2]) > 60;
  return (
    <>
      <Dome q={cielDe(amb)} cam={cam} etoiles={cielDe(amb) === "nuit" ? 1 - 0.7 * on : 0} />
      {cielDe(amb) === "nuit" && <Astre cam={cam} u={LUNE} tex={texLune()} taille={62} />}
      {amb === "crepuscule" && <Astre cam={cam} u={nrm([-0.8, 0.05, -0.55])} tex={texHalo()} taille={420} c="#FF9A60" />}
      <Lumieres d={d} T={T} cam={cam} look={look} amb={amb} />
      {interieur ? <Dessin l={decorDedans(d, T)} /> : <Dessin l={decorFixe(modeDe(amb))} />}
      {!interieur && <Collines mode={modeDe(amb)} />}
      {!interieur && <Mer d={d} T={T} cam={cam} look={look} amb={amb} />}
      <Dessin l={viv} />
      <Dessin l={gens} />
      {!interieur && cam[2] > -150 && <Faisceaux d={d} T={T} cam={cam} />}
      {loinY && <LueurRouge p={pY} k={L.vueY} cam={cam} T={T} reflet />}
      {m && loinM && <LueurRouge p={boutLampe(m)} k={L.m} cam={cam} T={T} reflet={false} ech={1.1} />}
    </>
  );
};

export const cielPhare = (e?: EtatConte) => e?.ciel ?? "#808890";
void MAIS;
