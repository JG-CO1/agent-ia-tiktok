/**
 * « Rococo » (humour) — objets et effets de dessin animé : colis en carton, gobelet de café, voitures cubiques (couleurs vives), voiture de police (barre de gyrophare qui clignote rouge et bleu, aucune marque, aucun écusson),
 * autobus, drapeau rayé sans emblème, bulles de chat de jeu RP, texte à l'écran plaqué sur la caméra (9:16). Onomatopées, étoiles, sueur, poussière, vapeur et traits de vitesse viennent de « Je reviens ».
 * Aucun logo, aucune marque : tout est inventé.
 */
import React from "react";
import * as THREE from "three";
import { Bloc, type Teinte } from "../../avatar";
import type { V3 } from "../../geo";
import { Sp, Onoma, Pouf, Etoiles, Gouttes, Vapeur, Traits, Soleil, Coeurs } from "../inventeur/objets";
import { texBulle, texColis, texDrapeau, texEnseigne, texEtincelle, texTexteEcran, type LigneTexte } from "./toile";

export { Sp, Onoma, Pouf, Etoiles, Gouttes, Vapeur, Traits, Soleil, Coeurs };
const PI = Math.PI;
const BLANC: Teinte = [1, 1, 1];

// ------------------------------------------------------------------ Colis en carton (origine = centre)
export const Colis: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <mesh>
      <boxGeometry args={[1.5, 1.15, 1.15]} />
      <meshBasicMaterial map={texColis()} toneMapped={false} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ Gobelet de café (origine = la main, hauteur vers le haut)
export const Gobelet: React.FC<{ t?: Teinte }> = ({ t = BLANC }) => (
  <group>
    <Bloc p={[0, 0.2, 0]} s={[0.3, 0.42, 0.3]} c="#F4F4F8" t={t} />
    <Bloc p={[0, 0.2, 0]} s={[0.325, 0.16, 0.325]} c="#8A5A36" t={t} />
    <Bloc p={[0, 0.45, 0]} s={[0.34, 0.07, 0.34]} c="#3F4B5B" t={t} />
  </group>
);

// ------------------------------------------------------------------ Véhicules (nez vers +x, origine = sol au centre)
const Roues: React.FC<{ xs: number[]; z: number; r?: number }> = ({ xs, z, r = 1.1 }) => (
  <>
    {xs.map((x) => [-1, 1].map((sg) => <Bloc key={`${x}${sg}`} p={[x, r / 2, sg * z]} s={[r, r, 0.45]} c="#23262E" />))}
  </>
);
/** Gyrophare : deux feux rouge et bleu qui clignotent en alternance, halos additifs. `on` 0..1. */
export const BarreGyro: React.FC<{ T: number; on: number }> = ({ T, on }) => {
  const a = Math.floor(T * 7) % 2 === 0;
  return (
    <group>
      <Bloc p={[0, 0, 0]} s={[1.0, 0.25, 3.0]} c="#23262E" />
      <Bloc p={[0, 0.3, -0.85]} s={[0.9, 0.45, 1.1]} c={on > 0.5 && a ? "#FF3B30" : "#7A2A28"} brut />
      <Bloc p={[0, 0.3, 0.85]} s={[0.9, 0.45, 1.1]} c={on > 0.5 && !a ? "#2F7BFF" : "#23407A"} brut />
      {on > 0.5 && (
        <>
          <Sp p={[0, 0.9, a ? -0.85 : 0.85]} s={a ? 4.2 : 4.2} map={texEtincelle()} c={a ? "#FF3B30" : "#4DA3FF"} o={0.9} ordre={36} add test={false} />
          <Sp p={[0, 0.9, a ? 0.85 : -0.85]} s={1.6} map={texEtincelle()} c={a ? "#7A2A28" : "#23407A"} o={0.3} ordre={35} add test={false} />
        </>
      )}
    </group>
  );
};
const Plaque: React.FC<{ p: V3; ry: number; w: number; h: number; texte: string; fond: string; encre: string }> = ({ p, ry, w, h, texte, fond, encre }) => (
  <mesh position={p} rotation={[0, ry, 0]} renderOrder={3}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={texEnseigne(texte, fond, encre, { w: 512, h: Math.round((512 * h) / w) })} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
  </mesh>
);
export const Voiture: React.FC<{ couleur: string; type: "voiture" | "police" | "bus"; T: number; v: number }> = ({ couleur, type, T, v }) => {
  const roule = Math.abs(v) > 0.5;
  const saut = roule ? Math.abs(Math.sin(T * 24)) * 0.05 : 0;
  if (type === "bus") {
    return (
      <group position={[0, saut, 0]}>
        <Bloc p={[0, 1.8, 0]} s={[12, 3.0, 3.4]} c={couleur} />
        <Bloc p={[0, 3.6, 0]} s={[12.2, 0.5, 3.5]} c="#F4F6FA" />
        <Bloc p={[0, 3.05, 0]} s={[11.2, 1.1, 3.46]} c="#8ED3FF" />
        <Bloc p={[6.02, 2.9, 0]} s={[0.1, 1.5, 2.8]} c="#8ED3FF" />
        <Bloc p={[0, 0.7, 0]} s={[12.2, 0.4, 3.5]} c="#1F8F55" />
        <Roues xs={[-3.8, 3.8]} z={1.7} r={1.3} />
        <Bloc p={[6.04, 1.0, -1.1]} s={[0.1, 0.45, 0.65]} c="#FFF3B0" brut />
        <Bloc p={[6.04, 1.0, 1.1]} s={[0.1, 0.45, 0.65]} c="#FFF3B0" brut />
        <Plaque p={[0, 4.2, 1.76]} ry={0} w={3.2} h={0.9} texte="BUS" fond="#FFFFFF" encre="#1F8F55" />
        <Plaque p={[0, 4.2, -1.76]} ry={PI} w={3.2} h={0.9} texte="BUS" fond="#FFFFFF" encre="#1F8F55" />
      </group>
    );
  }
  const police = type === "police";
  return (
    <group position={[0, saut, 0]}>
      <Bloc p={[0, 1.0, 0]} s={[7.0, 1.3, 3.4]} c={couleur} />
      <Bloc p={[-0.4, 2.15, 0]} s={[3.8, 1.2, 3.1]} c={couleur} />
      <Bloc p={[-0.4, 2.2, 0]} s={[3.9, 0.9, 3.12]} c="#8ED3FF" />
      <Bloc p={[-0.4, 2.85, 0]} s={[3.9, 0.15, 3.14]} c={couleur} />
      {police && <Bloc p={[0, 1.15, 0]} s={[7.04, 0.5, 3.44]} c="#2F66B8" />}
      {police && <Bloc p={[3.52, 0.55, 0]} s={[0.12, 0.5, 3.3]} c="#2F66B8" />}
      <Roues xs={[-2.2, 2.2]} z={1.7} />
      <Bloc p={[3.52, 1.05, -1.0]} s={[0.1, 0.4, 0.6]} c="#FFF3B0" brut />
      <Bloc p={[3.52, 1.05, 1.0]} s={[0.1, 0.4, 0.6]} c="#FFF3B0" brut />
      <Bloc p={[-3.52, 1.05, -1.0]} s={[0.1, 0.4, 0.6]} c="#D8322A" brut />
      <Bloc p={[-3.52, 1.05, 1.0]} s={[0.1, 0.4, 0.6]} c="#D8322A" brut />
      {police && (
        <>
          <group position={[-0.4, 3.0, 0]} rotation={[0, PI / 2, 0]}>
            <BarreGyro T={T} on={1} />
          </group>
          <Plaque p={[0.5, 1.2, 1.75]} ry={0} w={2.6} h={0.65} texte="POLICE" fond="#2F66B8" encre="#FFFFFF" />
          <Plaque p={[0.5, 1.2, -1.75]} ry={PI} w={2.6} h={0.65} texte="POLICE" fond="#2F66B8" encre="#FFFFFF" />
        </>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ Drapeau rayé (sans emblème) qui flotte, mât à gauche
export const Drapeau: React.FC<{ p: V3; T: number; w?: number; h?: number }> = ({ p, T, w = 6, h = 3.6 }) => {
  const geo = React.useMemo(() => new THREE.PlaneGeometry(w, h, 12, 4), [w, h]);
  const pos = geo.getAttribute("position");
  const base = React.useMemo(() => Float32Array.from(pos.array as Float32Array), [geo]);
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const u = (x + w / 2) / w;
    pos.setZ(i, Math.sin(u * 5 - T * 5) * 0.35 * u);
    pos.setY(i, base[i * 3 + 1] + Math.sin(u * 4 - T * 4) * 0.12 * u);
  }
  pos.needsUpdate = true;
  return (
    <mesh position={[p[0] + w / 2, p[1], p[2]]} geometry={geo}>
      <meshBasicMaterial map={texDrapeau()} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Bulle de chat de jeu RP (face caméra)
export const BulleChat: React.FC<{ p: V3; texte: string; u: number; dur: number; s?: number }> = ({ p, texte, u, dur, s = 1.5 }) => {
  if (u < 0 || u > dur) return null;
  const { tex, ratio } = texBulle(texte);
  const k = u < 0.12 ? 0.4 + (u / 0.12) * 0.7 : u < 0.2 ? 1.1 - ((u - 0.12) / 0.08) * 0.1 : 1;
  const o = u > dur - 0.15 ? (dur - u) / 0.15 : 1;
  return <Sp p={[p[0], p[1] + Math.sin(u * 5) * 0.04, p[2]]} s={[s * ratio * k, s * k]} map={tex} o={o} ordre={48} />;
};

// ------------------------------------------------------------------ Texte à l'écran, collé à la caméra (cadre 9:16)
/** `sy` = position verticale du centre du texte (fraction de la hauteur de l'écran, depuis le haut), `o` = opacité. La largeur occupe 86 % de l'écran. */
export const EcranTexte: React.FC<{ cam: { pos: V3; look: V3; fov: number }; cle: string; lignes: LigneTexte[]; visibles?: number; sy: number; o?: number; pop?: number }> = ({ cam, cle, lignes, visibles, sy, o = 1, pop = 1 }) => {
  const n = visibles ?? lignes.length;
  const { tex, hw } = texTexteEcran(`${cle}|${n}`, lignes, n);
  const d = 2.2;
  const tf = Math.tan((cam.fov * PI) / 360);
  const Hs = 2 * d * tf;
  const Ws = Hs * (9 / 16);
  const w = Ws * 0.86 * pop;
  const h = w * hw;
  const q = React.useMemo(() => {
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [cam.pos[0], cam.pos[1], cam.pos[2], cam.look[0], cam.look[1], cam.look[2]]);
  const pos = React.useMemo(() => {
    const fwd = new THREE.Vector3(...cam.look).sub(new THREE.Vector3(...cam.pos)).normalize();
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    return new THREE.Vector3(...cam.pos).addScaledVector(fwd, d).addScaledVector(up, (1 - 2 * sy) * (Hs / 2));
  }, [q, cam.fov, sy]);
  return (
    <mesh position={pos} quaternion={q} renderOrder={90}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
};
