/**
 * « Dans cet hôpital… » — objets animés : bracelets lisibles qui s'allument (étiquette recto-verso, halo doré additif), plateau, stylo, lampe torche, clé, dossier,
 * feuille manuscrite, fauteuil roulant, portes battantes, perfusion, moniteur cardiaque, calendrier, dessins, tiroir, poussière et particules dorées.
 * Repère des objets « en main » : origine au bout de l'avant-bras (y > 0 = vers le coude), faces ±z.
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { alea } from "./monde";
import { ETIQ_H, ETIQ_W, texCalendrier, texDessin, texDossier, texEtiquette, texEtiquetteEcrite, texGoutte, texMoniteur, texNote } from "./toile";

const PI = Math.PI;
export const mixHex = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString()}`;
const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};

// ------------------------------------------------------------------ Halo additif
export const Eclat: React.FC<{ p?: V3; s: number; c: string; o: number }> = ({ p, s, c, o }) =>
  o < 0.01 ? null : (
    <sprite position={p} scale={[s, s, 1]} renderOrder={8}>
      <spriteMaterial map={halo()} color={c} transparent opacity={Math.min(1, o)} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );

// ------------------------------------------------------------------ Particules (points additifs recalculés à chaque image)
type Fn = (i: number, t: number, o: V3) => boolean;
export const Points: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn }> = ({ n, T, taille, couleur, opacite, additif = true, fn }) => {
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
    <points geometry={geo} frustumCulled={false} renderOrder={9}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={false} />
    </points>
  );
};

// ------------------------------------------------------------------ Bracelet
/**
 * Bracelet au poignet gauche (objet en main) : bandeau + étiquette lisible sur les deux faces. `or` (0..1) : allumé (étiquette dorée qui pulse + halo additif).
 * `ecrit` : bracelet du narrateur (PERSONNE barré à la main, MAMAN écrit) ; `noir` : texte noir bien marqué (jamais allumé).
 */
export const Bracelet: React.FC<{ texte: string; or: number; T: number; t?: Teinte; ecrit?: { pb: number; pm: number }; echelle?: number; retourne?: boolean; roulis?: [number, number] }> = ({ texte, or, T, t, ecrit, echelle = 1, retourne = false, roulis }) => {
  const pulse = or > 0.01 ? 1 + 0.18 * Math.sin(T * 7.5) : 1;
  const base = ecrit ? texEtiquetteEcrite(Math.round(ecrit.pb * 10), Math.round(ecrit.pm * 10), 0) : texEtiquette(texte, 0, texte === "PERSONNE");
  const dore = ecrit ? texEtiquetteEcrite(Math.round(ecrit.pb * 10), Math.round(ecrit.pm * 10), 4) : texEtiquette(texte, 1);
  const w = ETIQ_W * 0.92 * echelle;
  const h = ETIQ_H * 0.92 * echelle;
  const bande = mixHex("#F4F6F2", "#FFC83A", or);
  const plans = [0.265, -0.265].map((z, i) => (
    <group key={i} position={[0, 0.3, z]} rotation={[0, i === 0 ? 0 : PI, 0]}>
      <group rotation={[0, 0, roulis ? roulis[i] : retourne ? PI : 0]}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={base} color={t ? new THREE.Color().setRGB(Math.min(1.1, t[0]), Math.min(1.1, t[1]), Math.min(1.1, t[2])) : "#FFFFFF"} toneMapped={false} />
      </mesh>
      {or > 0.01 && (
        <mesh position={[0, 0, 0.004]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={dore} transparent opacity={Math.min(1, or * 1.15)} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      </group>
    </group>
  ));
  return (
    <group>
      <Bloc p={[0, 0.3, 0]} s={[0.5, 0.2, 0.5]} c={bande} brut={or > 0.3} t={or > 0.3 ? undefined : t} />
      {plans}
      {or > 0.01 && (
        <>
          <Eclat p={[0, 0.3, 0.6]} s={(1.3 + or * 0.8) * pulse * echelle} c="#FFC24A" o={0.5 * or} />
          <Eclat p={[0, 0.3, -0.6]} s={(1.3 + or * 0.8) * pulse * echelle} c="#FFC24A" o={0.5 * or} />
          <Eclat p={[0, 0.3, 0]} s={(0.7 + or * 0.4) * pulse * echelle} c="#FFF2C0" o={0.5 * or} />
        </>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ Objets tenus
export const Plateau: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group>
    <Bloc p={[0, 0, 0]} s={[1.5, 0.08, 1.0]} c="#4FB5A3" t={t} />
    <Bloc p={[-0.35, 0.08, 0]} s={[0.45, 0.07, 0.45]} c="#FFFFFF" t={t} />
    <Bloc p={[0.3, 0.12, -0.2]} s={[0.22, 0.16, 0.22]} c="#E8453A" t={t} />
    <Bloc p={[0.3, 0.14, 0.2]} s={[0.2, 0.2, 0.2]} c="#8FC8F0" t={t} />
  </group>
);
export const Stylo: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group rotation={[0.5, 0, 0]}>
    <Bloc p={[0, -0.2, 0.0]} s={[0.07, 0.6, 0.07]} c="#1F3FBF" t={t} />
    <Bloc p={[0, -0.52, 0.0]} s={[0.04, 0.12, 0.04]} c="#222222" t={t} />
    <Bloc p={[0, 0.12, 0.0]} s={[0.09, 0.1, 0.09]} c="#E8E8E8" t={t} />
  </group>
);
export const Lampe: React.FC<{ t?: Teinte; allumee?: boolean }> = ({ t, allumee = true }) => (
  <group rotation={[-PI / 2 + 0.2, 0, 0]} position={[0, -0.05, 0.1]}>
    <Bloc p={[0, 0, 0]} s={[0.2, 0.55, 0.2]} c="#2D5BA8" t={t} />
    <Bloc p={[0, -0.34, 0]} s={[0.3, 0.16, 0.3]} c="#444A52" t={t} />
    {allumee && <Bloc p={[0, -0.43, 0]} s={[0.22, 0.04, 0.22]} c="#FFF4D0" brut />}
  </group>
);
export const Cle: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group rotation={[0.2, 0, 0.4]}>
    <Bloc p={[0, -0.3, 0]} s={[0.06, 0.4, 0.05]} c="#D8C27A" t={t} />
    <Bloc p={[0, -0.04, 0]} s={[0.2, 0.2, 0.05]} c="#D8C27A" t={t} />
    <Bloc p={[0.07, -0.46, 0]} s={[0.14, 0.06, 0.05]} c="#D8C27A" t={t} />
    <Bloc p={[0.06, -0.38, 0]} s={[0.1, 0.05, 0.05]} c="#D8C27A" t={t} />
  </group>
);
/** Dossier cartonné tenu à la main (couverture lisible). */
export const Dossier: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group position={[0, -0.1, -0.1]} rotation={[PI / 2 - 0.3, 0, 0]}>
    <Bloc p={[0, 0, 0]} s={[0.9, 0.06, 1.2]} c="#E6C98A" t={t} />
    <mesh position={[0, 0.04, 0]} rotation={[-PI / 2, 0, 0]}>
      <planeGeometry args={[0.8, 1.1]} />
      <meshBasicMaterial map={texDossier()} toneMapped={false} />
    </mesh>
  </group>
);
/** Feuille manuscrite (recto/verso) : deux plans dos à dos, lisible des deux côtés (jamais en miroir). */
export const Feuille: React.FC<{ face: 0 | 1; hl: number; w?: number }> = ({ face, hl, w = 1.05 }) => (
  <group>
    {[0.004, -0.004].map((z, i) => (
      <mesh key={i} position={[0, 0, z]} rotation={[0, i === 0 ? 0 : PI, 0]}>
        <planeGeometry args={[w, w * 1.3]} />
        <meshBasicMaterial map={texNote(face, hl)} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

// ------------------------------------------------------------------ Fauteuil roulant (enfant du repère de l'avatar : origine au sol, +z devant)
export const Fauteuil: React.FC<{ odo: number; t?: Teinte }> = ({ odo, t }) => {
  const ang = -odo / 0.85;
  return (
    <group>
      <Bloc p={[0, 0.85, -0.05]} s={[1.0, 0.1, 0.95]} c="#2B3C70" t={t} />
      <Bloc p={[0, 1.45, -0.55]} s={[1.0, 1.1, 0.1]} c="#2B3C70" t={t} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloc p={[s * 0.58, 1.15, -0.05]} s={[0.1, 0.1, 0.9]} c="#C9D2D8" t={t} />
          <Bloc p={[s * 0.58, 1.9, -0.6]} s={[0.1, 0.1, 0.5]} c="#C9D2D8" t={t} />
          <group position={[s * 0.66, 0.85, -0.12]} rotation={[ang, 0, 0]}>
            <mesh rotation={[0, 0, PI / 2]}>
              <torusGeometry args={[0.8, 0.07, 6, 18]} />
              <meshBasicMaterial color={t ? new THREE.Color("#2A323A").multiply(new THREE.Color().setRGB(t[0], t[1], t[2])) : "#2A323A"} />
            </mesh>
            {[0, 1, 2, 3].map((i) => (
              <Bloc key={i} p={[0, 0, 0]} s={[0.05, 1.5, 0.05]} c="#C9D2D8" t={t} r={[(i * PI) / 4, 0, 0]} />
            ))}
          </group>
          <Bloc p={[s * 0.5, 0.2, 0.75]} s={[0.12, 0.4, 0.12]} c="#C9D2D8" t={t} />
          <Bloc p={[s * 0.5, 0.12, 0.85]} s={[0.35, 0.1, 0.35]} c="#2A323A" t={t} />
          <Bloc p={[s * 0.5, 0.65, 0.8]} s={[0.1, 0.6, 0.1]} c="#C9D2D8" t={t} />
        </group>
      ))}
      <Bloc p={[0, 0.58, 0.9]} s={[0.9, 0.08, 0.6]} c="#2A323A" t={t} />
    </group>
  );
};

// ------------------------------------------------------------------ Portes battantes (double porte au bout du couloir, hall lumineux derrière)
export const PortesBattantes: React.FC<{ p: V3; ouverture: number; t?: Teinte }> = ({ p, ouverture, t }) => {
  const a = ouverture * 1.5;
  return (
    <group position={p}>
      {[-1, 1].map((s) => (
        <group key={s} position={[0.1, 0, s * 4.0]} rotation={[0, -s * a, 0]}>
          <Bloc p={[0, 3.0, -s * 1.95]} s={[0.22, 6.0, 3.9]} c="#BFE3D6" t={t} />
          <Bloc p={[0.12, 4.2, -s * 1.95]} s={[0.05, 1.6, 1.8]} c="#EAF6FF" t={t} brut />
          <Bloc p={[0.14, 2.6, -s * 0.5]} s={[0.12, 0.12, 0.6]} c="#C9D2D8" t={t} />
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Moniteur cardiaque (courbe animée, bip)
export const Moniteur: React.FC<{ T: number; bpm?: number; plat?: boolean; w?: number; h?: number }> = ({ T, bpm = 62, plat = false, w = 1.6, h = 1.7 }) => (
  <mesh>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={texMoniteur(T, bpm, plat)} toneMapped={false} />
  </mesh>
);
/** Poche de perfusion : sac, tuyau, goutte qui tombe. */
export const Perfusion: React.FC<{ T: number; t?: Teinte }> = ({ T, t }) => {
  const u = (T * 1.1) % 1;
  return (
    <group>
      <Bloc p={[0, 0, 0]} s={[0.55, 0.9, 0.12]} c="#DDEFF6" t={t} opacite={0.9} />
      <Bloc p={[0, -0.2, 0.0]} s={[0.45, 0.45, 0.13]} c="#BFE3F0" t={t} opacite={0.9} />
      <Bloc p={[0, -0.6, 0]} s={[0.1, 0.3, 0.1]} c="#DDEFF6" t={t} opacite={0.9} />
      <mesh position={[0, -0.95 - u * 0.5, 0.04]}>
        <planeGeometry args={[0.1, 0.16]} />
        <meshBasicMaterial map={texGoutte()} transparent opacity={u < 0.85 ? 0.9 : 0} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ Papiers (calendrier, dessins)
export const Calendrier: React.FC<{ page: number; w?: number }> = ({ page, w = 2.6 }) => (
  <mesh>
    <planeGeometry args={[w, w * 1.3]} />
    <meshBasicMaterial map={texCalendrier(page)} toneMapped={false} side={THREE.DoubleSide} />
  </mesh>
);
/** Feuille de calendrier arrachée qui tombe (rotation, glissade). */
export const PageTombe: React.FC<{ p: V3; k: number; page: number; w?: number }> = ({ p, k, page, w = 2.6 }) =>
  k <= 0 || k >= 1 ? null : (
    <group position={[p[0] - 0.1 - k * 0.7, p[1] - k * k * 4.0, p[2] + Math.sin(k * 5) * 0.4 - k * 0.6]} rotation={[k * 1.2, -PI / 2 + Math.sin(k * 6) * 0.5, k * 2.4]} scale={1 - k * 0.15}>
      <mesh>
        <planeGeometry args={[w, w * 1.3]} />
        <meshBasicMaterial map={texCalendrier(page)} side={THREE.DoubleSide} toneMapped={false} transparent opacity={1 - Math.max(0, k - 0.8) * 5} />
      </mesh>
    </group>
  );
export const Dessin: React.FC<{ kind: number; w?: number; t?: Teinte }> = ({ kind, w = 1.0, t }) => (
  <mesh>
    <planeGeometry args={[w, w * 1.1]} />
    <meshBasicMaterial map={texDessin(kind)} toneMapped={false} side={THREE.DoubleSide} color={t ? new THREE.Color().setRGB(Math.min(1.2, t[0]), Math.min(1.2, t[1]), Math.min(1.2, t[2])) : "#FFFFFF"} />
  </mesh>
);

// ------------------------------------------------------------------ Poussière en suspension
export const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; couleur?: string; opacite?: number; taille?: number }> = ({ T, centre, demi, n = 60, couleur = "#FFF3DC", opacite = 0.5, taille = 0.14 }) => (
  <Points n={n} T={T} taille={taille} couleur={couleur} opacite={opacite} fn={(i, t, o) => {
    o[0] = centre[0] + (alea(i * 3 + 1) - 0.5) * 2 * demi[0] + Math.sin(t * 0.3 + i) * 0.5;
    o[1] = centre[1] + ((((alea(i * 5 + 2) * 2 * demi[1] - t * (0.1 + alea(i) * 0.12)) % (2 * demi[1])) + 2 * demi[1]) % (2 * demi[1])) - demi[1];
    o[2] = centre[2] + (alea(i * 7 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.25 + i * 1.3) * 0.5;
    return true;
  }} />
);

export { sm };
