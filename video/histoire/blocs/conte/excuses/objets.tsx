/**
 * « Le contrôle technique des excuses » (humour) — objets et effets : la citadine jaune du héros (cubique, aucune marque), les voitures de la file, le tampon à manche rouge,
 * les feuilles (formulaires, certificat doré / facture au verso), le classeur « ASSURANCE EXCUSES », la barrière levante, le feu tricolore « témoin », le gyrophare orange,
 * les oiseaux, le téléphone, et les calques collés à la caméra (titre, compteur, bulle de pensée, lettres du cri). Aucun logo, aucune marque : tout est inventé.
 */
import React from "react";
import * as THREE from "three";
import { Bloc, type Teinte } from "../../avatar";
import type { V3 } from "../../geo";
import { alea } from "../../maths";
import { Sp, Onoma, Pouf, Etoiles, Gouttes, Vapeur, Traits, Soleil, Rafale } from "../inventeur/objets";
import { BARRIERE, CLASSEUR, FEU, lisse } from "./histoire";
import { texClasseurCouv, texClasseurPage, texEnseigne, texLueur, texYeuxFeu } from "./toile";

export { Sp, Onoma, Pouf, Etoiles, Gouttes, Vapeur, Traits, Soleil, Rafale };
const PI = Math.PI;
const BLANC: Teinte = [1, 1, 1];
export type CamP = { pos: V3; look: V3; fov: number };

// ------------------------------------------------------------------ La citadine du héros (nez vers +z, origine = sol au centre)
export const JAUNE = "#FFD23F";
/** Centre du volant (repère de la voiture). */
export const VOLANT: V3 = [1.05, 1.68, 0.38];
export const Citadine: React.FC<{ porte: number; T: number; moteur: boolean; t?: Teinte }> = ({ porte, T, moteur, t = BLANC }) => {
  const vib = moteur ? Math.sin(T * 70) * 0.012 : 0;
  const N = "#23262E";
  return (
    <group position={[0, vib, 0]}>
      {/* caisse, bas de caisse, capot */}
      <Bloc p={[0, 0.925, -0.3]} s={[4.0, 0.95, 6.0]} c={JAUNE} t={t} />
      <Bloc p={[0, 0.52, -0.3]} s={[4.04, 0.2, 6.04]} c="#D9A800" t={t} />
      <Bloc p={[0, 1.415, 1.85]} s={[3.3, 0.05, 1.5]} c="#FFE27A" t={t} />
      {/* pare-chocs, phares, calandre, plaque muette */}
      <Bloc p={[0, 0.62, 2.74]} s={[4.1, 0.28, 0.18]} c="#5C6372" t={t} />
      <Bloc p={[0, 0.62, -3.34]} s={[4.1, 0.28, 0.18]} c="#5C6372" t={t} />
      <Bloc p={[-1.35, 1.08, 2.71]} s={[0.72, 0.4, 0.06]} c="#FFF3B0" brut />
      <Bloc p={[1.35, 1.08, 2.71]} s={[0.72, 0.4, 0.06]} c="#FFF3B0" brut />
      <Bloc p={[0, 1.02, 2.71]} s={[1.3, 0.26, 0.05]} c={N} t={t} />
      <Bloc p={[0, 0.62, 2.84]} s={[0.9, 0.2, 0.03]} c="#F4F4F8" t={t} />
      <Bloc p={[-1.5, 1.08, -3.31]} s={[0.6, 0.3, 0.05]} c="#D8322A" brut />
      <Bloc p={[1.5, 1.08, -3.31]} s={[0.6, 0.3, 0.05]} c="#D8322A" brut />
      {/* roues */}
      {[1.75, -2.3].map((z) => [-1, 1].map((s) => (
        <React.Fragment key={`${z}${s}`}>
          <Bloc p={[s * 1.95, 0.55, z]} s={[0.5, 1.1, 1.1]} c={N} t={t} />
          <Bloc p={[s * 2.21, 0.55, z]} s={[0.03, 0.5, 0.5]} c="#C9CED8" t={t} />
        </React.Fragment>
      )))}
      {/* habitacle : montants, arrière, toit (pas de vitres : on voit le conducteur) */}
      {[-1, 1].map((s) => (
        <React.Fragment key={s}>
          <Bloc p={[s * 1.86, 2.45, 0.72]} s={[0.2, 2.1, 0.2]} c={JAUNE} t={t} />
          <Bloc p={[s * 1.86, 2.45, -1.55]} s={[0.18, 2.1, 0.22]} c={JAUNE} t={t} />
          <Bloc p={[s * 1.9, 1.75, -2.4]} s={[0.12, 0.72, 1.6]} c={JAUNE} t={t} />
        </React.Fragment>
      ))}
      <Bloc p={[0, 2.45, -3.18]} s={[3.92, 2.1, 0.24]} c={JAUNE} t={t} />
      <Bloc p={[0, 2.65, -3.05]} s={[3.0, 1.2, 0.05]} c="#8ED3FF" t={t} />
      <Bloc p={[0, 2.65, -3.31]} s={[3.0, 1.2, 0.05]} c="#8ED3FF" t={t} />
      <Bloc p={[0, 3.6, -1.2]} s={[4.0, 0.22, 4.2]} c={JAUNE} t={t} />
      <Bloc p={[0, 3.73, -1.2]} s={[3.2, 0.06, 3.4]} c="#FFE27A" t={t} />
      {/* planche de bord, volant, rétroviseur, sièges */}
      <Bloc p={[0, 1.5, 0.66]} s={[3.7, 0.3, 0.5]} c="#3A3F4B" t={t} />
      <group position={VOLANT} rotation={[-0.5, 0, 0]}>
        <Bloc p={[0, 0.36, 0]} s={[0.86, 0.12, 0.1]} c={N} t={t} />
        <Bloc p={[0, -0.36, 0]} s={[0.86, 0.12, 0.1]} c={N} t={t} />
        <Bloc p={[0.37, 0, 0]} s={[0.12, 0.84, 0.1]} c={N} t={t} />
        <Bloc p={[-0.37, 0, 0]} s={[0.12, 0.84, 0.1]} c={N} t={t} />
        <Bloc p={[0, 0, 0]} s={[0.7, 0.1, 0.08]} c={N} t={t} />
        <Bloc p={[0, 0, 0.12]} s={[0.2, 0.2, 0.36]} c="#3A3F4B" t={t} />
      </group>
      <Bloc p={[0, 3.32, 0.62]} s={[0.7, 0.2, 0.08]} c={N} t={t} />
      {[-1.05, 1.05].map((x) => (
        <React.Fragment key={x}>
          <Bloc p={[x, 1.85, -1.04]} s={[1.3, 1.5, 0.26]} c="#56627A" t={t} />
          <Bloc p={[x, 2.72, -1.06]} s={[0.7, 0.44, 0.22]} c="#56627A" t={t} />
        </React.Fragment>
      ))}
      {/* portière du conducteur (côté +x), charnière à l'avant */}
      {porte > 0.03 && <Bloc p={[2.02, 0.95, -0.4]} s={[0.04, 0.82, 2.15]} c="#22252D" t={t} />}
      <group position={[2.04, 0, 0.7]} rotation={[0, -1.15 * porte, 0]}>
        <Bloc p={[0.05, 0.95, -1.1]} s={[0.1, 0.9, 2.2]} c={JAUNE} t={t} />
        <Bloc p={[-0.012, 0.95, -1.1]} s={[0.03, 0.78, 2.0]} c="#56627A" t={t} />
        <Bloc p={[0.11, 1.1, -1.75]} s={[0.04, 0.08, 0.3]} c={N} t={t} />
      </group>
    </group>
  );
};

/** Voiture de la file (nez vers +z) : simple, vitrée, couleur vive. `klaxon` 0..1 : elle tressaute. */
export const VoitureFile: React.FC<{ couleur: string; T: number; roule: boolean; klaxon: number }> = ({ couleur, T, roule, klaxon }) => {
  const saut = (roule ? Math.abs(Math.sin(T * 24)) * 0.05 : 0) + klaxon * Math.abs(Math.sin(T * 40)) * 0.08;
  return (
    <group position={[0, saut, 0]}>
      <Bloc p={[0, 0.95, 0]} s={[3.8, 1.0, 6.2]} c={couleur} />
      <Bloc p={[0, 2.05, -0.5]} s={[3.5, 1.2, 3.4]} c={couleur} />
      <Bloc p={[0, 2.1, -0.5]} s={[3.56, 0.86, 3.46]} c="#8ED3FF" />
      <Bloc p={[0, 2.72, -0.5]} s={[3.58, 0.14, 3.48]} c={couleur} />
      {[1.9, -2.1].map((z) => [-1, 1].map((s) => <Bloc key={`${z}${s}`} p={[s * 1.85, 0.55, z]} s={[0.45, 1.1, 1.1]} c="#23262E" />))}
      <Bloc p={[-1.25, 1.05, 3.11]} s={[0.66, 0.36, 0.06]} c="#FFF3B0" brut />
      <Bloc p={[1.25, 1.05, 3.11]} s={[0.66, 0.36, 0.06]} c="#FFF3B0" brut />
      <Bloc p={[0, 0.6, 3.14]} s={[3.9, 0.26, 0.14]} c="#5C6372" />
    </group>
  );
};

// ------------------------------------------------------------------ Le tampon (origine = semelle encrée)
export const Tampon: React.FC<{ p: V3; ech?: number; t?: Teinte }> = ({ p, ech = 1, t = BLANC }) => (
  <group position={p} scale={ech}>
    <Bloc p={[0, 0.05, 0]} s={[0.9, 0.1, 0.44]} c="#7A1A14" t={t} />
    <Bloc p={[0, 0.17, 0]} s={[0.98, 0.16, 0.52]} c="#3F4B5B" t={t} />
    <Bloc p={[0, 0.4, 0]} s={[0.26, 0.32, 0.26]} c="#E8392B" t={t} />
    <Bloc p={[0, 0.59, 0]} s={[0.42, 0.14, 0.42]} c="#C22A1F" t={t} />
  </group>
);

// ------------------------------------------------------------------ Feuilles
/** Feuille plane (recto `map`, verso facultatif) : `r` = rotation (x, y, z) ; à plat sur une table : r = [-π/2, 0, 0] (haut du texte vers -z). */
export const Papier: React.FC<{ p: V3; r?: V3; w: number; h: number; map: THREE.Texture; verso?: THREE.Texture; ordre?: number; decal?: number }> = ({ p, r = [0, 0, 0], w, h, map, verso, ordre = 3, decal = 2 }) => (
  <group position={p} rotation={r}>
    <mesh renderOrder={ordre}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} toneMapped={false} side={verso ? THREE.FrontSide : THREE.DoubleSide} polygonOffset polygonOffsetFactor={-decal} />
    </mesh>
    {verso && (
      <mesh renderOrder={ordre} rotation={[0, PI, 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={verso} toneMapped={false} polygonOffset polygonOffsetFactor={-decal} />
      </mesh>
    )}
  </group>
);

// ------------------------------------------------------------------ Classeur « ASSURANCE EXCUSES » (couverture qui s'ouvre vers +x ; dedans : VIDE)
export const Classeur: React.FC<{ leve: number; ouvert: number }> = ({ leve, ouvert }) => {
  if (leve < 0.01) return null;
  const { w, h } = CLASSEUR;
  const ang = lisse(ouvert) * (PI - 0.22);
  const BLEU = "#2F66B8";
  return (
    <group position={[CLASSEUR.p[0], CLASSEUR.p[1] - 2.3 * (1 - leve), CLASSEUR.p[2]]} rotation={[-0.1, 0, 0]}>
      <Bloc p={[0, 0, -0.05]} s={[w + 0.08, h + 0.08, 0.08]} c={BLEU} />
      <mesh position={[0, 0, 0]} renderOrder={3}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texClasseurPage(false)} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <group position={[w / 2 + 0.02, 0, 0.03]} rotation={[0, ang, 0]}>
        <Bloc p={[-w / 2, 0, 0]} s={[w + 0.06, h + 0.06, 0.05]} c={BLEU} />
        <mesh position={[-w / 2, 0, 0.03]} renderOrder={3}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={texClasseurCouv()} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
        <mesh position={[-w / 2, 0, -0.03]} rotation={[0, PI, 0]} renderOrder={3}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={texClasseurPage(true)} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Barrière levante (pivot sur le trottoir de gauche, lisse rayée en travers de la voie)
/** `ang` : 0 = baissée (horizontale), 1,3 = levée. */
export const Barre: React.FC<{ ang: number }> = ({ ang }) => (
  <group position={[BARRIERE.x, BARRIERE.y, BARRIERE.z]} rotation={[0, 0, ang]}>
    <Bloc p={[-0.5, 0, 0]} s={[0.8, 0.44, 0.34]} c="#3F4B5B" />
    {Array.from({ length: 8 }, (_, i) => (
      <Bloc key={i} p={[0.4 + i * (BARRIERE.L / 8), 0, 0]} s={[BARRIERE.L / 8, 0.22, 0.16]} c={i % 2 ? "#FFFFFF" : "#E8392B"} />
    ))}
    <Bloc p={[BARRIERE.L + 0.1, 0, 0]} s={[0.3, 0.3, 0.2]} c="#E8392B" brut />
  </group>
);

// ------------------------------------------------------------------ Feu tricolore : la partie haute se penche vers le héros et le « regarde » (témoin)
/** `k` 0..1 : il se penche ; `rouge` 0..1,5 : intensité du rouge. Le pied (fixe) est dans monde.ts jusqu'à y = 2,8. */
export const Feu: React.FC<{ k: number; rouge: number; T: number }> = ({ k, rouge, T }) => {
  const lacet = 0.8 * k;
  const penche = -0.62 * k + (k > 0.9 ? Math.sin(T * 3) * 0.02 : 0);
  const puls = 1 + 0.12 * Math.sin(T * 9) * Math.min(1, rouge);
  return (
    <group position={[FEU.x, 2.8, FEU.z]} rotation={[0, lacet, penche, "ZYX"]}>
      <Bloc p={[0, 0.95, 0]} s={[0.26, 1.9, 0.26]} c="#3F4B5B" />
      <Bloc p={[0, 3.05, 0]} s={[1.05, 2.4, 0.7]} c="#23262E" />
      <Bloc p={[0, 4.3, 0.1]} s={[1.2, 0.12, 0.95]} c="#14171F" />
      <Bloc p={[0, 3.8, 0.36]} s={[0.62, 0.62, 0.06]} c={rouge > 0.2 ? "#FF2D1F" : "#6A1D18"} brut />
      <Bloc p={[0, 3.05, 0.36]} s={[0.62, 0.62, 0.06]} c="#5A4416" brut />
      <Bloc p={[0, 2.3, 0.36]} s={[0.62, 0.62, 0.06]} c="#1D4A2A" brut />
      {rouge > 0.2 && <Sp p={[0, 3.8, 0.5]} s={(1.6 + 1.9 * rouge) * puls} map={texLueur()} c="#FF3B30" o={Math.min(1, 0.45 + 0.4 * rouge)} ordre={34} add test={false} />}
      {k > 0.25 && (
        <mesh position={[0, 3.82, 0.4]} renderOrder={36}>
          <planeGeometry args={[0.98, 0.62]} />
          <meshBasicMaterial map={texYeuxFeu()} transparent toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      )}
      {k > 0.5 && (
        <group position={[0, 1.55, 0.2]} rotation={[0, 0, -penche * 0.6]}>
          <Bloc p={[0, 0, -0.03]} s={[1.5, 0.52, 0.05]} c="#FFFFFF" />
          <mesh position={[0, 0, 0.005]} renderOrder={3}>
            <planeGeometry args={[1.42, 0.44]} />
            <meshBasicMaterial map={texEnseigne("TÉMOIN", "#FFFFFF", "#D12B2B", { w: 512, h: 160 })} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ Gyrophare orange (clignote après chaque tampon)
export const Gyro: React.FC<{ p: V3; on: number; T: number }> = ({ p, on, T }) => {
  const a = on > 0.05 && Math.floor(T * 9) % 2 === 0;
  return (
    <group position={p}>
      <Bloc p={[0, -0.08, 0]} s={[0.5, 0.16, 0.5]} c="#3F4B5B" />
      <Bloc p={[0, 0.2, 0]} s={[0.42, 0.42, 0.42]} c={a ? "#FFB02E" : "#B8731A"} brut />
      {a && <Sp p={[0, 0.2, 0.3]} s={3.4} map={texLueur()} c="#FF9A1F" o={0.75} ordre={35} add test={false} />}
    </group>
  );
};

// ------------------------------------------------------------------ Oiseaux (posés sur l'enseigne ; le cri les fait s'envoler)
/** `u` = temps depuis le cri (négatif : posés). */
export const Oiseaux: React.FC<{ bases: V3[]; u: number; T: number }> = ({ bases, u, T }) => (
  <>
    {bases.map((b, i) => {
      const vol = u > 0.06 * i;
      const uu = Math.max(0, u - 0.06 * i);
      if (uu > 3.2) return null;
      const dx = (alea(i * 3.7 + 1) - 0.5) * 9;
      const p: V3 = vol ? [b[0] + dx * uu, b[1] + 3.2 * uu + 1.5 * uu * uu, b[2] - 2.5 * uu + alea(i + 5) * 3 * uu] : [b[0], b[1] + Math.max(0, Math.sin(T * 2.2 + i * 2.1) - 0.93) * 2.2, b[2]];
      const aile = vol ? Math.sin(T * 34 + i) * 1.0 : 0.05;
      const c = i % 2 ? "#F4F4F8" : "#8A93A6";
      return (
        <group key={i} position={p} rotation={[0, vol ? (dx > 0 ? 0.9 : -0.9) : (i % 2 ? 0.3 : -0.25), 0]} scale={1.25}>
          <Bloc p={[0, 0.2, 0]} s={[0.3, 0.3, 0.44]} c={c} />
          <Bloc p={[0, 0.42, 0.2]} s={[0.22, 0.22, 0.22]} c={c} />
          <Bloc p={[0, 0.4, 0.35]} s={[0.08, 0.06, 0.12]} c="#FF8A1F" />
          <Bloc p={[0.2, 0.26, 0]} s={[0.34, 0.05, 0.3]} c={c} r={[0, 0, aile]} />
          <Bloc p={[-0.2, 0.26, 0]} s={[0.34, 0.05, 0.3]} c={c} r={[0, 0, -aile]} />
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ Téléphone (origine = centre ; écran vers +z)
export const Telephone: React.FC<{ p: V3; r?: V3 }> = ({ p, r = [0, 0, 0] }) => (
  <group position={p} rotation={r}>
    <Bloc p={[0, 0, 0]} s={[0.34, 0.62, 0.06]} c="#23262E" />
    <Bloc p={[0, 0.02, 0.035]} s={[0.28, 0.5, 0.01]} c="#7FD0FF" brut />
  </group>
);

// ------------------------------------------------------------------ Calque collé à la caméra (cadre 9:16)
/** `sx`, `sy` = position du centre (fractions de l'écran, depuis la gauche et le haut) ; `w` = largeur (fraction de la largeur de l'écran) ; `hw` = hauteur / largeur de la texture. */
export const Colle: React.FC<{ cam: CamP; map: THREE.Texture; hw: number; sx?: number; sy: number; w: number; rot?: number; o?: number; ordre?: number }> = ({ cam, map, hw, sx = 0.5, sy, w, rot = 0, o = 1, ordre = 90 }) => {
  const d = 2.2;
  const Hs = 2 * d * Math.tan((cam.fov * PI) / 360);
  const Ws = Hs * (9 / 16);
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  const fwd = new THREE.Vector3(...cam.look).sub(new THREE.Vector3(...cam.pos)).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const dr = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const pos = new THREE.Vector3(...cam.pos).addScaledVector(fwd, d).addScaledVector(up, (1 - 2 * sy) * (Hs / 2)).addScaledVector(dr, (2 * sx - 1) * (Ws / 2));
  if (rot) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rot));
  return (
    <mesh position={pos} quaternion={q} renderOrder={ordre}>
      <planeGeometry args={[Ws * w, Ws * w * hw]} />
      <meshBasicMaterial map={map} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
};
