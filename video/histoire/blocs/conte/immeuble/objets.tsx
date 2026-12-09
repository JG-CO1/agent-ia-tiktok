/**
 * « Règle n°6 » (immeuble) — objets dessinés : bulles, étincelles de pouvoir (flammes, éclairs, ondes), voiture soulevée, portes d'ascenseur, indicateurs d'étage,
 * fissures, lustres, cerceaux, poussière et gravats, rayons de lumière, cabine du quai, plateaux de la balance et son cadran.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc } from "../../avatar";
import { halo } from "../../textures";
import { entre, lisse, mel } from "../../maths";
import { PointsFn, alea } from "../village/objets";
import { texAfficheur, texAnneau, texBulle, texCadran, texEmpreinte, texEtincelle, texIndic, texRayons } from "./toile";
import { ASC_H, ASC_L, BAL, BY, DOCK, EMPREINTE, MIEN, ZF } from "./monde";

export const PI = Math.PI;
export { alea, PointsFn };

// ------------------------------------------------------------------ Bulle de dialogue : sprite face caméra
export const BulleDial: React.FC<{ p: V3; texte: string; haut?: number; o?: number; accent?: string }> = ({ p, texte, haut = 0.9, o = 1, accent }) => {
  if (o < 0.02) return null;
  const b = texBulle(texte, accent);
  return (
    <sprite position={p} scale={[haut * b.ratio, haut, 1]} renderOrder={9}>
      <spriteMaterial map={b.tex} transparent opacity={Math.min(1, o)} depthWrite={false} fog={false} toneMapped={false} />
    </sprite>
  );
};

// ------------------------------------------------------------------ Halo additif (lueur)
export const Lueur: React.FC<{ p: V3; s: number; c: string; o: number }> = ({ p, s, c, o }) => {
  if (o < 0.01) return null;
  return (
    <sprite position={p} scale={[s, s, 1]} renderOrder={6}>
      <spriteMaterial map={halo()} color={c} transparent opacity={Math.min(1, o)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  );
};

// ------------------------------------------------------------------ Étincelles de pouvoir : gerbe d'éclats à quatre branches
export const Gerbe: React.FC<{ p: V3; T: number; k: number; r?: number; n?: number; couleur?: string; taille?: number; vit?: number }> = ({ p, T, k, r = 1.6, n = 9, couleur = "#FFE29A", taille = 0.4, vit = 0.7 }) => {
  if (k < 0.02) return null;
  const tex = texEtincelle();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ph = (((T * vit + i / n + alea(i) * 0.3) % 1) + 1) % 1;
        const a = i * 2.4 + 0.5;
        const s = (taille + taille * 0.8 * Math.sin(ph * PI)) * (0.7 + (i % 3) * 0.25);
        return (
          <sprite key={i} position={[p[0] + Math.cos(a) * r * (0.4 + 0.6 * ph), p[1] + ph * r * 1.1 - 0.2, p[2] + Math.sin(a) * r * (0.4 + 0.6 * ph)]} scale={[s, s, 1]} renderOrder={8}>
            <spriteMaterial map={tex} color={couleur} transparent opacity={0.95 * Math.sin(ph * PI) * Math.min(1, k)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </sprite>
        );
      })}
    </>
  );
};

/** Flammes : un panache de points orange et jaune qui montent autour d'un point. */
export const Flammes: React.FC<{ p: V3; T: number; k: number; r?: number; haut?: number; n?: number }> = ({ p, T, k, r = 0.9, haut = 3, n = 36 }) => {
  if (k < 0.02) return null;
  return (
    <>
      <PointsFn n={n} T={T} taille={0.9} couleur="#FF7A1A" opacite={0.85 * Math.min(1, k)} fn={(i, t, o) => {
        const u = (((t * (1.0 + alea(i) * 0.8) + alea(i * 7)) % 1) + 1) % 1;
        const a = alea(i * 3) * PI * 2;
        o[0] = p[0] + Math.cos(a) * r * (1 - u) * alea(i + 2);
        o[1] = p[1] + u * haut;
        o[2] = p[2] + Math.sin(a) * r * (1 - u) * alea(i + 2);
        return true;
      }} />
      <PointsFn n={Math.round(n / 2)} T={T} taille={0.55} couleur="#FFE08A" opacite={0.9 * Math.min(1, k)} fn={(i, t, o) => {
        const u = (((t * (1.4 + alea(i) * 0.8) + alea(i * 5)) % 1) + 1) % 1;
        const a = alea(i * 11) * PI * 2;
        o[0] = p[0] + Math.cos(a) * r * 0.5 * (1 - u);
        o[1] = p[1] + u * haut * 0.7;
        o[2] = p[2] + Math.sin(a) * r * 0.5 * (1 - u);
        return true;
      }} />
      <Lueur p={[p[0], p[1] + haut * 0.3, p[2]]} s={haut * 1.6} c="#FF9A3A" o={0.5 * Math.min(1, k)} />
    </>
  );
};

const GEO_BOITE = new THREE.BoxGeometry(1, 1, 1);
const Seg: React.FC<{ a: V3; b: V3; w: number; c: string; o?: number }> = ({ a, b, w, c, o = 1 }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[w, len, w]} geometry={GEO_BOITE} renderOrder={8}>
      <meshBasicMaterial color={c} transparent={o < 1} opacity={o} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  );
};
/** Éclairs : quelques arcs en zigzag autour d'un point, qui changent de forme à 14 images par seconde. */
export const Eclairs: React.FC<{ p: V3; T: number; k: number; r?: number; n?: number; couleur?: string }> = ({ p, T, k, r = 2.2, n = 4, couleur = "#CFF4FF" }) => {
  if (k < 0.02) return null;
  const f = Math.floor(T * 14);
  const arcs: Array<Array<V3>> = [];
  for (let i = 0; i < n; i++) {
    const s = f * 7 + i * 13;
    const th = alea(s) * PI * 2;
    const ph = (alea(s + 3) - 0.3) * PI;
    const dir: V3 = [Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph)];
    const pts: V3[] = [p];
    for (let j = 1; j <= 5; j++) {
      const L = (r * j) / 5;
      pts.push([p[0] + dir[0] * L + (alea(s + j * 5) - 0.5) * r * 0.35, p[1] + dir[1] * L + (alea(s + j * 9) - 0.5) * r * 0.35, p[2] + dir[2] * L + (alea(s + j * 13) - 0.5) * r * 0.35]);
    }
    arcs.push(pts);
  }
  return (
    <>
      {arcs.map((pts, i) => pts.slice(1).map((q, j) => <Seg key={`${i}-${j}`} a={pts[j]} b={q} w={0.1 + (i % 2) * 0.05} c={couleur} o={Math.min(1, k)} />))}
      <Lueur p={p} s={r * 2.4} c="#8AC8FF" o={0.55 * Math.min(1, k)} />
    </>
  );
};

/** Onde de pouvoir au sol : anneau qui s'étend (plan horizontal à la hauteur y). */
export const Anneau: React.FC<{ c: V3; r: number; couleur: string; o: number }> = ({ c, r, couleur, o }) => {
  if (o < 0.01 || r < 0.2) return null;
  return (
    <mesh position={c} rotation={[-PI / 2, 0, 0]} renderOrder={5}>
      <planeGeometry args={[r * 2, r * 2]} />
      <meshBasicMaterial map={texAnneau()} color={couleur} transparent opacity={Math.min(1, o)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Voiture (soulevée, lâchée)
export const Voiture: React.FC<{ p: V3; ry?: number; rx?: number; rz?: number; c?: string }> = ({ p, ry = 0, rx = 0, rz = 0, c = "#D8403A" }) => (
  <group position={p} rotation={[rx, ry, rz, "YXZ"]}>
    <Bloc p={[0, 0.9, 0]} s={[6.2, 1.1, 2.7]} c={c} />
    <Bloc p={[0.2, 1.9, 0]} s={[3.2, 1.0, 2.5]} c={c} />
    <Bloc p={[0.2, 1.95, 0]} s={[3.0, 0.8, 2.56]} c="#2A3A52" />
    {[[-1.9, 1.3], [1.9, 1.3], [-1.9, -1.3], [1.9, -1.3]].map(([x, z], i) => (
      <Bloc key={i} p={[x, 0.35, z]} s={[1.1, 0.7, 0.3]} c="#1A1A20" />
    ))}
    <Bloc p={[3.12, 1.0, 0.9]} s={[0.1, 0.35, 0.5]} c="#FFF2B8" brut />
    <Bloc p={[3.12, 1.0, -0.9]} s={[0.1, 0.35, 0.5]} c="#FFF2B8" brut />
    <Bloc p={[-3.12, 1.0, 0.9]} s={[0.1, 0.3, 0.45]} c="#FF4A3A" brut />
    <Bloc p={[-3.12, 1.0, -0.9]} s={[0.1, 0.3, 0.45]} c="#FF4A3A" brut />
  </group>
);

// ------------------------------------------------------------------ Portes d'ascenseur (deux battants coulissants) et indicateur d'étage
export const PorteAsc: React.FC<{ x: number; ouv: number; z?: number; l?: number; c?: string }> = ({ x, ouv, z = ZF + 0.35, l = ASC_L, c = "#C9C2B0" }) => {
  const w = l / 2;
  const dec = (w - 0.1) * ouv;
  return (
    <>
      <Bloc p={[x - w / 2 - dec, ASC_H / 2, z]} s={[w, ASC_H, 0.3]} c={c} />
      <Bloc p={[x + w / 2 + dec, ASC_H / 2, z]} s={[w, ASC_H, 0.3]} c={c} />
      <Bloc p={[x - 0.1, ASC_H / 2, z + 0.17]} s={[0.1, ASC_H * 0.96, 0.04]} c="#8A8478" />
    </>
  );
};
export const Indic: React.FC<{ x: number; txt: string; couleur: string; y?: number }> = ({ x, txt, couleur, y = ASC_H + 1.2 }) => (
  <mesh position={[x, y, ZF + 0.62]} renderOrder={2}>
    <planeGeometry args={[2.4, 0.8]} />
    <meshBasicMaterial map={texIndic(txt, couleur)} toneMapped={false} />
  </mesh>
);
/** « Le mien » : la porte de l'ancien ascenseur, un battant à charnière basse qui s'ouvre vers le bas (vers l'avant), `ouv` 0 → 1. */
export const PorteMien: React.FC<{ ouv: number; o?: number }> = ({ ouv, o = 1 }) => (
  <group position={[MIEN.x, 0.15, ZF + 0.4]} rotation={[PI / 2 * ouv, 0, 0]}>
    <Bloc p={[0, (ASC_H - 0.2) / 2, 0]} s={[MIEN.l - 0.1, ASC_H - 0.2, 0.3]} c="#6A4A2C" opacite={o < 1 ? o : undefined} />
    <Bloc p={[0, (ASC_H - 0.2) / 2, 0.17]} s={[MIEN.l - 0.8, ASC_H - 1.0, 0.06]} c="#B88A3A" opacite={o < 1 ? o : undefined} />
    <Bloc p={[0, ASC_H * 0.55, 0.22]} s={[0.3, 0.3, 0.1]} c="#FFD27A" brut />
  </group>
);

// ------------------------------------------------------------------ La cabine du quai (sous-sol) : battant vitré à charnière basse (s'abaisse vers l'avant, comme un pont-levis)
export const PorteQuai: React.FC<{ ouv: number }> = ({ ouv }) => {
  const z0 = DOCK.z0;
  return (
    <group position={[DOCK.x, BY + 0.4, z0]} rotation={[-PI / 2 * ouv, 0, 0]}>
      <Bloc p={[0, 3.2, 0]} s={[7.8, 6.4, 0.3]} c="#8A9AB0" opacite={0.32} />
      <Bloc p={[0, 3.2, 0.12]} s={[7.8, 0.4, 0.34]} c="#B88A3A" />
      <Bloc p={[0, 6.3, 0.12]} s={[7.8, 0.3, 0.34]} c="#B88A3A" />
      <Bloc p={[-3.9, 3.2, 0.12]} s={[0.3, 6.4, 0.34]} c="#B88A3A" />
      <Bloc p={[3.9, 3.2, 0.12]} s={[0.3, 6.4, 0.34]} c="#B88A3A" />
    </group>
  );
};

// ------------------------------------------------------------------ Fissures : segments sombres en zigzag, qui s'allongent (k de 0 à 1)
export type SegFiss = { p: V3; s: V3; r: V3 };
export function fissure(x: number, y: number, z: number, long: number, seed: number, dir = 1, plan: "mur" | "dalle" = "mur"): SegFiss[] {
  const out: SegFiss[] = [];
  let cx = x;
  let cy = y;
  const n = Math.round(long / 0.9);
  for (let i = 0; i < n; i++) {
    const ang = (plan === "mur" ? PI / 2 : 0) + (alea(seed + i * 3) - 0.5) * 1.5;
    const L = 0.8 + alea(seed + i * 5) * 0.8;
    const dx = Math.cos(ang) * L * dir;
    const dy = Math.sin(ang) * L;
    if (plan === "mur") out.push({ p: [cx + dx / 2, cy + dy / 2, z], s: [L, 0.18 + 0.1 * (1 - i / n), 0.1], r: [0, 0, Math.atan2(dy, dx)] });
    else out.push({ p: [cx + dx / 2, z, cy + dy / 2], s: [L, 0.1, 0.18 + 0.1 * (1 - i / n)], r: [0, -Math.atan2(dy, dx), 0] });
    cx += dx;
    cy += dy;
    // une branche de temps en temps
    if (i % 3 === 1) {
      const a2 = ang + (alea(seed + i) > 0.5 ? 0.9 : -0.9);
      const L2 = 1.0 + alea(seed + i * 9);
      const ex = Math.cos(a2) * L2 * dir;
      const ey = Math.sin(a2) * L2;
      if (plan === "mur") out.push({ p: [cx + ex / 2, cy + ey / 2, z], s: [L2, 0.12, 0.1], r: [0, 0, Math.atan2(ey, ex)] });
      else out.push({ p: [cx + ex / 2, z, cy + ey / 2], s: [L2, 0.1, 0.12], r: [0, -Math.atan2(ey, ex), 0] });
    }
  }
  return out;
}
export const Fissures: React.FC<{ segs: SegFiss[]; k: number; couleur?: string }> = ({ segs, k, couleur = "#140E14" }) => {
  if (k <= 0.001) return null;
  const n = Math.ceil(k * segs.length);
  return (
    <>
      {segs.slice(0, n).map((s, i) => {
        const part = i === n - 1 ? Math.min(1, k * segs.length - (n - 1) + 0.15) : 1;
        return (
          <mesh key={i} position={s.p} rotation={s.r} scale={[s.s[0] * part, s.s[1], s.s[2]]} geometry={GEO_BOITE} renderOrder={1}>
            <meshBasicMaterial color={couleur} />
          </mesh>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Lustre (se balance quand l'immeuble tremble)
export const Lustre: React.FC<{ p: V3; T: number; amp: number; allume: number; teinte?: number }> = ({ p, T, amp, allume, teinte = 1 }) => {
  const a = Math.sin(T * 5.2 + p[0]) * amp * 0.35;
  const b = Math.sin(T * 4.1 + p[0] * 2) * amp * 0.25;
  return (
    <group position={p} rotation={[b, 0, a]}>
      <Bloc p={[0, -0.9, 0]} s={[0.12, 1.8, 0.12]} c="#3A3A46" />
      <Bloc p={[0, -2.0, 0]} s={[1.9, 0.18, 1.9]} c="#B88A3A" />
      <Bloc p={[0, -2.35, 0]} s={[1.3, 0.5, 1.3]} c="#F4EAD2" opacite={0.9} />
      {[[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].map(([x, z], i) => (
        <Bloc key={i} p={[x, -2.1, z]} s={[0.22, 0.3, 0.22]} c="#FFE2A0" brut />
      ))}
      <Lueur p={[0, -2.3, 0]} s={6.5} c="#FFE2A0" o={0.5 * allume * teinte} />
    </group>
  );
};

// ------------------------------------------------------------------ Cerceau d'envol (étage 80)
export const Cerceau: React.FC<{ p: V3; ry: number; r?: number; c?: string; o?: number }> = ({ p, ry, r = 4.6, c = "#FFD27A", o = 1 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh renderOrder={4}>
      <torusGeometry args={[r, 0.32, 8, 32]} />
      <meshBasicMaterial color={c} transparent={o < 1} opacity={o} fog={false} toneMapped={false} />
    </mesh>
    <mesh renderOrder={4}>
      <torusGeometry args={[r, 0.75, 8, 32]} />
      <meshBasicMaterial color={c} transparent opacity={0.22 * o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ Poussière et gravats qui tombent (secousse)
export const Gravats: React.FC<{ centre: V3; demi: V3; T: number; k: number; n?: number; couleur?: string; taille?: number }> = ({ centre, demi, T, k, n = 50, couleur = "#8A8478", taille = 0.34 }) => {
  if (k < 0.02) return null;
  return (
    <>
      <PointsFn n={n} T={T} taille={taille} couleur={couleur} opacite={0.95} additif={false} fn={(i, t, o) => {
        const u = (((t * (0.7 + alea(i) * 0.8) + alea(i * 5) * 3) % 1) + 1) % 1;
        if (alea(i * 7) > k) return false;
        o[0] = centre[0] + (alea(i * 3) - 0.5) * 2 * demi[0];
        o[1] = centre[1] + demi[1] - u * u * demi[1] * 2;
        o[2] = centre[2] + (alea(i * 11) - 0.5) * 2 * demi[2];
        return true;
      }} />
      <PointsFn n={Math.round(n * 1.4)} T={T} taille={taille * 3.2} couleur="#C9B89A" opacite={0.16 * Math.min(1, k)} additif={false} fn={(i, t, o) => {
        o[0] = centre[0] + (alea(i * 3) - 0.5) * 2 * demi[0] + Math.sin(t * 0.7 + i) * 1.2;
        o[1] = centre[1] + (alea(i * 5) - 0.5) * 2 * demi[1] - ((t * 0.6 + i * 0.37) % 2.4);
        o[2] = centre[2] + (alea(i * 11) - 0.5) * 2 * demi[2];
        return true;
      }} />
    </>
  );
};

/** Poussière dorée en suspension (calme, belle lumière). */
export const Poussiere: React.FC<{ centre: V3; demi: V3; T: number; o?: number; n?: number; couleur?: string; taille?: number }> = ({ centre, demi, T, o = 0.4, n = 40, couleur = "#FFE9B0", taille = 0.2 }) => (
  <PointsFn n={n} T={T} taille={taille} couleur={couleur} opacite={o} fn={(i, t, out) => {
    out[0] = centre[0] + (alea(i * 3) - 0.5) * 2 * demi[0] + Math.sin(t * 0.5 + i * 1.7) * 1.2;
    out[1] = centre[1] + (alea(i * 5) - 0.5) * 2 * demi[1] + Math.sin(t * 0.8 + i) * 0.5;
    out[2] = centre[2] + (alea(i * 7) - 0.5) * 2 * demi[2] + Math.cos(t * 0.45 + i * 1.3) * 1.2;
    return true;
  }} />
);

// ------------------------------------------------------------------ Rayons de lumière (éventail face caméra)
export const Rayons: React.FC<{ p: V3; s: number; c: string; o: number; rot?: number }> = ({ p, s, c, o, rot = 0 }) => {
  if (o < 0.01) return null;
  return (
    <sprite position={p} scale={[s, s, 1]} renderOrder={6}>
      <spriteMaterial map={texRayons()} color={c} rotation={rot} transparent opacity={Math.min(1, o)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  );
};

// ------------------------------------------------------------------ La balance géante : cadran, aiguille, lueurs ; `allume` de 0 à 1
export const CadranGeant: React.FC<{ aiguille: number; allume: number }> = ({ aiguille, allume }) => {
  const { x, z, haut } = BAL;
  const cy = BY + haut - 8.6;
  const r = 6.6;
  const ang = PI * 0.75 + (aiguille / 100) * PI * 1.5; // 0 en bas à gauche, 100 en bas à droite
  const tex = useMemo(() => texCadran(), []);
  return (
    <group position={[x, cy, z + 1.6]}>
      <mesh>
        <circleGeometry args={[r, 48]} />
        <meshBasicMaterial map={tex} color={new THREE.Color(0.35 + 0.65 * allume, 0.35 + 0.65 * allume, 0.38 + 0.5 * allume)} toneMapped={false} />
      </mesh>
      {/* l'aiguille : un fléau fin qui tourne autour du centre */}
      <group rotation={[0, 0, -ang - PI / 2]} position={[0, 0, 0.12]}>
        <mesh position={[0, r * 0.38, 0]} scale={[0.34, r * 0.8, 0.12]} geometry={GEO_BOITE} renderOrder={3}>
          <meshBasicMaterial color={allume > 0.3 ? "#FFE9A8" : "#6A6E84"} toneMapped={false} />
        </mesh>
        <mesh scale={[0.9, 0.9, 0.2]} geometry={GEO_BOITE} renderOrder={3}>
          <meshBasicMaterial color="#B88A3A" />
        </mesh>
      </group>
      <Lueur p={[0, 0, 0.5]} s={r * 3.4} c="#FFD27A" o={0.5 * allume} />
    </group>
  );
};

/** L'empreinte de maman sur le plateau de gauche : sombre, puis dorée quand la balance s'allume. */
export const Empreinte: React.FC<{ allume: number; pose: number }> = ({ allume, pose }) => {
  const { p, w, l } = EMPREINTE;
  const tex = useMemo(() => texEmpreinte(), []);
  const c = new THREE.Color().setRGB(0.24 + 0.76 * allume, 0.22 + 0.62 * allume, 0.2 + 0.2 * allume);
  return (
    <>
      <mesh position={[p[0], p[1], p[2]]} rotation={[-PI / 2, 0, PI]} renderOrder={3}>
        <planeGeometry args={[w, l]} />
        <meshBasicMaterial map={tex} color={c} transparent opacity={0.7 + 0.3 * allume} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[p[0], p[1] + 0.02, p[2]]} rotation={[-PI / 2, 0, PI]} renderOrder={4}>
        <planeGeometry args={[w * (1 + pose * 0.5), l * (1 + pose * 0.4)]} />
        <meshBasicMaterial map={tex} color="#FFE9A8" transparent opacity={Math.max(0, allume) * 0.85} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </>
  );
};

/** L'afficheur de la balance du hall (nombre d'étage). */
export const Afficheur: React.FC<{ p: V3; txt: string; couleur?: string; w?: number }> = ({ p, txt, couleur, w = 3.6 }) => (
  <mesh position={p} renderOrder={2}>
    <planeGeometry args={[w, w * 0.5625]} />
    <meshBasicMaterial map={texAfficheur(txt, couleur)} toneMapped={false} />
  </mesh>
);

void [entre, lisse, mel];
