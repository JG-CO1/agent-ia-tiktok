/**
 * « Dans ce train de nuit… » — objets : la moufle rouge (tenue en main, posée sur la couverture), le ticket, la carte « Réservé : Noé » (lisible en gros plan),
 * le pain au chocolat et la couverture pliée (posés ou portés), le paquet du bébé (souvenir), les portes coulissantes numérotées, la lanterne du quai.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { texCarte, texNumero, texTicket } from "./toile";
import { CW, cc } from "./monde";

const PI = Math.PI;
export const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};

/** Moufle rouge, doigts vers +y, pouce vers `lado` (±x), poignet côtelé crème. Origine : bas du poignet. */
export const Moufle: React.FC<{ t?: Teinte; lado?: 1 | -1; echelle?: number }> = ({ t, lado = 1, echelle = 1 }) => (
  <group scale={echelle}>
    <Bloc p={[0, 0.0, 0]} s={[0.5, 0.2, 0.26]} c="#F4EBD2" t={t} />
    <Bloc p={[0, 0.1, 0]} s={[0.52, 0.045, 0.28]} c="#1E3A8A" t={t} />
    <Bloc p={[0, 0.42, 0]} s={[0.46, 0.54, 0.22]} c="#D6302B" t={t} />
    <Bloc p={[0, 0.74, 0]} s={[0.38, 0.14, 0.2]} c="#D6302B" t={t} />
    <Bloc p={[lado * 0.31, 0.4, 0.02]} s={[0.17, 0.32, 0.17]} c="#D6302B" t={t} r={[0, 0, -lado * 0.5]} />
  </group>
);

/** Ticket tenu en main (plan dressé devant la main, lisible de face). */
export const TicketMain: React.FC = () => (
  <mesh position={[0, -0.05, 0.34]} rotation={[PI / 2, 0, 0]}>
    <planeGeometry args={[1.0, 0.625]} />
    <meshBasicMaterial map={texTicket()} toneMapped={false} side={THREE.DoubleSide} />
  </mesh>
);
/** Moufle tenue en main gauche, doigts vers le haut quand l'avant-bras est tendu devant. */
export const MoufleMain: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group rotation={[PI / 2, 0, 0]} position={[0, -0.12, 0.06]}>
    <Moufle t={t} echelle={1.2} />
  </group>
);

/** Carte « Réservé : Noé », dressée contre le mur du compartiment (penchée). */
export const Carte: React.FC<{ p: V3; w?: number; incl?: number }> = ({ p, w = 1.5, incl = -0.22 }) => (
  <group position={p} rotation={[incl, 0, 0]}>
    <mesh position={[0, w * 0.34, 0]}>
      <planeGeometry args={[w, w * (420 / 640)]} />
      <meshBasicMaterial map={texCarte()} toneMapped={false} />
    </mesh>
    <Bloc p={[0, w * 0.34, -0.02]} s={[w + 0.08, w * (420 / 640) + 0.08, 0.03]} c="#8A3A2A" />
  </group>
);

/** Pain au chocolat (posé : centre du dessous). */
export const Pain: React.FC<{ p: V3; ry?: number; t?: Teinte; echelle?: number }> = ({ p, ry = 0, t, echelle = 1 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={echelle}>
    <Bloc p={[0, 0.12, 0]} s={[0.7, 0.24, 0.42]} c="#D9983E" t={t} />
    <Bloc p={[0, 0.26, 0]} s={[0.62, 0.08, 0.34]} c="#E8AE52" t={t} />
    <Bloc p={[0, 0.31, -0.08]} s={[0.5, 0.04, 0.07]} c="#4A2A18" t={t} />
    <Bloc p={[0, 0.31, 0.08]} s={[0.5, 0.04, 0.07]} c="#4A2A18" t={t} />
    <Bloc p={[-0.36, 0.1, 0]} s={[0.06, 0.18, 0.34]} c="#C9842E" t={t} />
    <Bloc p={[0.36, 0.1, 0]} s={[0.06, 0.18, 0.34]} c="#C9842E" t={t} />
  </group>
);
/** Couverture pliée (dessus de la couchette) : plis bleus, liseré clair. */
export const Couverture: React.FC<{ p: V3; t?: Teinte; k?: number }> = ({ p, t, k = 1 }) => (
  <group position={p} scale={[1, k, 1]}>
    <Bloc p={[0, 0.14, 0]} s={[1.4, 0.26, 0.95]} c="#5F7096" t={t} />
    <Bloc p={[0, 0.32, 0]} s={[1.36, 0.12, 0.92]} c="#6E80A8" t={t} />
    <Bloc p={[0, 0.4, 0]} s={[1.3, 0.05, 0.9]} c="#F0E8D4" t={t} />
  </group>
);
/** Couverture et pain portés devant soi (le contrôleur) ou le paquet du bébé (le jeune cheminot). */
export const Tas: React.FC<{ t?: Teinte; pain?: boolean }> = ({ t, pain = true }) => (
  <group>
    <Bloc p={[0, 0, 0]} s={[1.1, 0.3, 0.8]} c="#5F7096" t={t} />
    <Bloc p={[0, 0.17, 0]} s={[1.0, 0.06, 0.74]} c="#F0E8D4" t={t} />
    {pain && <Pain p={[0, 0.19, 0]} t={t} echelle={0.85} />}
  </group>
);
export const Paquet: React.FC<{ t?: Teinte; moufle?: boolean }> = ({ t, moufle = true }) => (
  <group>
    <Bloc p={[0, 0, 0]} s={[0.95, 0.62, 0.62]} c="#B8C8E0" t={t} />
    <Bloc p={[0, 0.22, 0]} s={[0.99, 0.12, 0.66]} c="#E8EEF8" t={t} />
    <Bloc p={[-0.2, 0.42, 0.02]} s={[0.4, 0.38, 0.4]} c="#F2C9A5" t={t} />
    <Bloc p={[-0.2, 0.64, 0.02]} s={[0.44, 0.12, 0.44]} c="#6A4A30" t={t} />
    {moufle && (
      <group position={[0.3, 0.3, 0.34]} rotation={[0.2, 0, -0.5]}>
        <Moufle t={t} echelle={0.7} />
      </group>
    )}
  </group>
);

/** Porte coulissante numérotée de la cloison vitrée : `o` = ouverture (0 fermée, 1 ouverte : elle glisse vers l'arrière, contre la cloison). */
export const PorteCoulissante: React.FC<{ i: number; o: number; t?: Teinte }> = ({ i, o, t }) => {
  const x = cc(i) + 0.4 + 1.1 - o * 2.15;
  return (
    <group position={[x, 0, -1.5]}>
      <Bloc p={[0, 0.5, 0]} s={[2.2, 1.0, 0.1]} c="#A06E3C" t={t} />
      <Bloc p={[0, 2.5, 0]} s={[2.1, 2.8, 0.04]} c="#BFD6F0" t={t} opacite={0.3} />
      <Bloc p={[0, 3.95, 0]} s={[2.2, 0.16, 0.1]} c="#8A5A32" t={t} />
      <Bloc p={[0, 1.05, 0]} s={[2.2, 0.12, 0.12]} c="#8A5A32" t={t} />
      <Bloc p={[-1.05, 2.5, 0]} s={[0.12, 2.9, 0.1]} c="#8A5A32" t={t} />
      <Bloc p={[1.05, 2.5, 0]} s={[0.12, 2.9, 0.1]} c="#8A5A32" t={t} />
      <Bloc p={[0.78, 2.0, 0.09]} s={[0.1, 0.5, 0.08]} c="#E8C46A" t={t} brut />
      <mesh position={[0, 3.3, 0.06]}>
        <planeGeometry args={[0.55, 0.55]} />
        <meshBasicMaterial map={texNumero(i)} toneMapped={false} />
      </mesh>
    </group>
  );
};
export const ouverturePorte = (i: number, T: number, ev: Record<string, number>): number => {
  if (i === 9) return sm((T - (ev.passe + 0.35)) / 0.7);
  if (i === 3) return sm((T - 0.4) / 0.5) * (1 - sm((T - (ev.soir + 0.8)) / 0.7));
  return 0;
};
void CW;
