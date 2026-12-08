/**
 * « Règle n°5 » — objets dessinés : valise de Hugo, panier d'Odile, bouquet, vélos (le facteur, l'enfant) aux roues qui tournent, foulard de maman qui se plie et se déplie, pile de lettres
 * (enveloppes timbrées « Pour Maman »), lettre de maman, bulles « Enchanté ! », ondes, étincelles. Tout est local et procédural.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc } from "../../avatar";
import { texBulle, texEnveloppe, texEtincelle, texLettreMaman } from "./toile";

export const PI = Math.PI;
export { alea } from "../village/objets";

// ------------------------------------------------------------------ Valise
/** Dans le repère d'une main (origine = bout de la main, y vers le bas) : la valise pend sous la poignée. */
export const ValiseMain: React.FC = () => (
  <group>
    <Bloc p={[0, -0.04, 0]} s={[0.1, 0.1, 0.34]} c="#3A2A1E" />
    <Bloc p={[0, -0.5, 0]} s={[0.38, 0.8, 1.05]} c="#B8743C" />
    <Bloc p={[0, -0.5, 0]} s={[0.4, 0.1, 1.07]} c="#8A4E32" />
    <Bloc p={[0.2, -0.28, 0.32]} s={[0.04, 0.12, 0.14]} c="#E0B050" />
    <Bloc p={[0.2, -0.28, -0.32]} s={[0.04, 0.12, 0.14]} c="#E0B050" />
    <Bloc p={[0, -0.9, 0.46]} s={[0.4, 0.08, 0.1]} c="#5A3A22" />
    <Bloc p={[0, -0.9, -0.46]} s={[0.4, 0.08, 0.1]} c="#5A3A22" />
  </group>
);
/** Valise posée au sol (lâchée) : p = au sol, ry = lacet, `couche` = renversée. */
export const ValiseSol: React.FC<{ p: V3; ry?: number; couche?: boolean }> = ({ p, ry = 0, couche = false }) => (
  <group position={p} rotation={[0, ry, couche ? PI / 2 : 0]}>
    <group position={[0, 0.9, 0]}>
      <ValiseMain />
    </group>
  </group>
);

// ------------------------------------------------------------------ Panier d'Odile et bouquet de Madame le maire
export const PanierMain: React.FC = () => (
  <group>
    <Bloc p={[0, -0.04, 0]} s={[0.06, 0.1, 0.5]} c="#8A5A32" />
    <Bloc p={[0, -0.28, 0]} s={[0.5, 0.38, 0.62]} c="#C8905A" />
    <Bloc p={[0, -0.12, 0]} s={[0.54, 0.06, 0.66]} c="#A8703A" />
    <Bloc p={[0.04, 0.0, 0.12]} s={[0.1, 0.1, 0.56]} c="#E0A44A" r={[0.6, 0, 0.2]} />
    <Bloc p={[-0.06, 0.02, -0.1]} s={[0.1, 0.1, 0.5]} c="#E8B25A" r={[-0.5, 0, -0.15]} />
    <Bloc p={[0.0, -0.1, 0.28]} s={[0.2, 0.2, 0.2]} c="#E8503C" />
  </group>
);
export const BouquetMain: React.FC = () => (
  <group>
    {([["#FF5A7A", -0.1, 0.14], ["#FFD84A", 0.1, 0.18], ["#FFFFFF", 0, 0.28], ["#B58AF0", -0.16, 0.32], ["#FF8A3A", 0.16, 0.34]] as Array<[string, number, number]>).map(([c, x, y], i) => (
      <Bloc key={i} p={[x, y + 0.08, 0.06]} s={[0.2, 0.2, 0.2]} c={c} />
    ))}
    <Bloc p={[0, 0.0, 0.04]} s={[0.1, 0.4, 0.1]} c="#5FBF5F" />
    <Bloc p={[0, 0.06, 0.04]} s={[0.18, 0.14, 0.18]} c="#FFF6E0" />
  </group>
);

// ------------------------------------------------------------------ Vélo (axe z = avant) : roues qui tournent
const Roue: React.FC<{ p: V3; r: number; ang: number; pneu?: string }> = ({ p, r, ang, pneu = "#2E2E36" }) => (
  <group position={p} rotation={[ang, 0, 0]}>
    {[0, 1, 2, 3].map((k) => (
      <Bloc key={k} s={[0.1, 2 * r * 0.98, 0.16]} c={pneu} r={[(k * PI) / 4, 0, 0]} />
    ))}
    <Bloc s={[0.14, r * 1.4, 0.05]} c="#D0D4DA" />
    <Bloc s={[0.14, 0.05, r * 1.4]} c="#D0D4DA" />
    <Bloc s={[0.2, 0.18, 0.18]} c="#8A8F98" />
  </group>
);
/** Vélo. `roul` = angle des roues (rad), `pedale` = angle du pédalier ; couleurs du cadre et du sac. */
export const Velo: React.FC<{ p: V3; ry: number; roul: number; pedale?: number; echelle?: number; cadre?: string; sac?: string; panier?: boolean }> = ({ p, ry, roul, pedale = 0, echelle = 1, cadre = "#D8504A", sac, panier }) => (
  <group position={p} rotation={[0, ry, 0]} scale={echelle}>
    <Roue p={[0, 0.5, 0.78]} r={0.5} ang={roul} />
    <Roue p={[0, 0.5, -0.78]} r={0.5} ang={roul} />
    {/* cadre : tube supérieur, tube de selle, base arrière, fourche, guidon, selle */}
    <Bloc p={[0, 1.0, 0.05]} s={[0.08, 0.08, 1.0]} c={cadre} />
    <Bloc p={[0, 0.78, -0.22]} s={[0.08, 0.7, 0.08]} c={cadre} r={[-0.25, 0, 0]} />
    <Bloc p={[0, 0.74, 0.28]} s={[0.08, 0.08, 0.9]} c={cadre} r={[-0.55, 0, 0]} />
    <Bloc p={[0, 0.58, -0.5]} s={[0.07, 0.07, 0.62]} c={cadre} r={[0.45, 0, 0]} />
    <Bloc p={[0, 0.95, 0.72]} s={[0.08, 0.95, 0.08]} c="#B8B8C0" r={[-0.25, 0, 0]} />
    <Bloc p={[0, 1.4, 0.64]} s={[0.9, 0.07, 0.07]} c="#33323E" />
    <Bloc p={[0.45, 1.4, 0.64]} s={[0.14, 0.14, 0.16]} c="#E0B050" />
    <Bloc p={[-0.45, 1.4, 0.64]} s={[0.14, 0.14, 0.16]} c="#E0B050" />
    <Bloc p={[0, 1.34, -0.28]} s={[0.26, 0.09, 0.56]} c="#33323E" />
    <Bloc p={[0, 1.2, -0.24]} s={[0.07, 0.28, 0.07]} c="#B8B8C0" />
    {/* pédalier et pédales */}
    <group position={[0, 0.34, 0.0]} rotation={[pedale, 0, 0]}>
      <Bloc s={[0.14, 0.12, 0.12]} c="#8A8F98" />
      <Bloc p={[0.12, 0.0, 0]} s={[0.05, 0.6, 0.06]} c="#8A8F98" />
      <Bloc p={[0.18, 0.3, 0]} s={[0.12, 0.05, 0.22]} c="#2E2E36" />
      <Bloc p={[-0.18, -0.3, 0]} s={[0.12, 0.05, 0.22]} c="#2E2E36" />
    </group>
    {sac && (
      <>
        <Bloc p={[0.46, 0.78, -0.88]} s={[0.26, 0.5, 0.56]} c={sac} />
        <Bloc p={[-0.46, 0.78, -0.88]} s={[0.26, 0.5, 0.56]} c={sac} />
        <Bloc p={[0, 1.04, -0.88]} s={[0.84, 0.08, 0.5]} c="#7A5A3A" />
      </>
    )}
    {panier && <Bloc p={[0, 1.62, 0.7]} s={[0.5, 0.34, 0.4]} c="#C8905A" />}
  </group>
);

// ------------------------------------------------------------------ Le foulard de maman : plié (u = 0, petit et épais) → déplié (u = 1, grand et fin)
export const Foulard: React.FC<{ u: number }> = ({ u }) => {
  const w = 0.5 + 0.7 * u;
  const d = 0.34 + 0.5 * u;
  const h = 0.22 - 0.17 * u;
  return (
    <group>
      <Bloc p={[0, 0, 0]} s={[w, h, d]} c="#E8738E" />
      <Bloc p={[0, h / 2 + 0.005, 0]} s={[w * 0.96, 0.02, d * 0.3]} c="#FFF2DA" />
      <Bloc p={[0, h / 2 + 0.006, d * 0.38]} s={[w * 0.96, 0.02, d * 0.1]} c="#FFF2DA" />
      <Bloc p={[0, 0.012, d / 2 + 0.07 * u]} s={[w * 0.96, 0.03 + 0.04 * (1 - u), 0.18 * u]} c="#E8738E" />
    </group>
  );
};

// ------------------------------------------------------------------ Lettres de Hugo (enveloppes timbrées) et lettre de maman
/** Une enveloppe posée à plat (face vers le haut) : dessus texturé, corps en bloc. `ry` : lacet ; w × d = taille. */
export const Enveloppe: React.FC<{ p: V3; ry?: number; i?: number; w?: number; epais?: number }> = ({ p, ry = 0, i = 0, w = 1.0, epais = 0.03 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloc s={[w, epais, w * 0.667]} c="#F4EBD2" brut />
    <mesh position={[0, epais / 2 + 0.002, 0]} rotation={[-PI / 2, 0, 0]}>
      <planeGeometry args={[w * 0.99, w * 0.99 * 0.667]} />
      <meshBasicMaterial map={texEnveloppe(i)} toneMapped={false} />
    </mesh>
  </group>
);
/** La pile de lettres tenue par maman (repère : dessus de la pile à y = 0, face vers le haut). `n` enveloppes décalées. */
export const PileLettres: React.FC<{ n?: number; e?: number }> = ({ n = 8, e = 1 }) => (
  <group scale={e}>
    {Array.from({ length: n }, (_, k) => (
      <Enveloppe key={k} p={[Math.sin(k * 2.1) * 0.05, -0.04 * (n - 1 - k), Math.cos(k * 1.7) * 0.04]} ry={Math.sin(k * 1.3) * 0.12} i={k} w={0.9} epais={0.034} />
    ))}
    <Bloc p={[0, -0.04 * (n - 1) - 0.03, 0]} s={[0.94, 0.02, 0.64]} c="#E8503C" brut />
  </group>
);
/** La lettre de maman (texte manuscrit), à plat, face vers le haut. */
export const LettreMaman: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloc s={[1.0, 0.02, 0.9]} c="#FBF4E2" brut />
    <mesh position={[0, 0.012, 0]} rotation={[-PI / 2, 0, 0]}>
      <planeGeometry args={[0.98, 0.88]} />
      <meshBasicMaterial map={texLettreMaman()} toneMapped={false} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ Bulle de dialogue (« Enchanté ! ») : sprite face caméra
export const BulleDial: React.FC<{ p: V3; texte: string; haut?: number; o?: number; accent?: string }> = ({ p, texte, haut = 0.9, o = 1, accent }) => {
  if (o < 0.02) return null;
  const b = texBulle(texte, accent);
  return (
    <sprite position={p} scale={[haut * b.ratio, haut, 1]} renderOrder={9}>
      <spriteMaterial map={b.tex} transparent opacity={Math.min(1, o)} depthWrite={false} fog={false} toneMapped={false} />
    </sprite>
  );
};

// ------------------------------------------------------------------ Étincelles dorées (éclat de bonheur) autour d'un point
export const Etincelles: React.FC<{ p: V3; T: number; k: number; r?: number; n?: number }> = ({ p, T, k, r = 1.3, n = 7 }) => {
  if (k < 0.02) return null;
  const tex = texEtincelle();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ph = (((T * 0.55 + i / n) % 1) + 1) % 1;
        const a = i * 2.4 + 0.5;
        const s = (0.28 + 0.25 * Math.sin(ph * PI)) * (0.7 + (i % 3) * 0.2);
        return (
          <sprite key={i} position={[p[0] + Math.cos(a) * r * (0.5 + 0.5 * ph), p[1] + 0.2 + ph * 0.9 * r, p[2] + Math.sin(a) * r * (0.5 + 0.5 * ph)]} scale={[s, s, 1]} renderOrder={8}>
            <spriteMaterial map={tex} color="#FFE29A" transparent opacity={0.95 * Math.sin(ph * PI) * k} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </>
  );
};
