/**
 * « Tout ce que tu trouves devient à toi » — objets 3D en blocs : pièce qui brille, vélo, parapluie (qui s'ouvre d'un coup), lunettes,
 * clés, ballon, soulier, canne du vieil homme, landau (avec ou sans bébé), montre à gousset (fermée ou ouverte sur la photo du bébé,
 * aiguilles à minuit puis qui repartent) et scintillement en étoile. Toujours en aplats, sans lumière réelle.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { lisse, entre } from "../../maths";
import { texCadran, texEtoile, texPhoto } from "./toile";
import { versSepia } from "./monde";

const hxx = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
const mixHex = (a: string, b: string, k: number) => {
  const A = parseInt(a.slice(1), 16);
  const B = parseInt(b.slice(1), 16);
  const c = (s: number) => hxx(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
  return `#${c(16)}${c(8)}${c(0)}`;
};

const OR = "#F2C230";
const OR_SOMBRE = "#B8862B";
const OR_CLAIR = "#FFE08A";

/** Scintillement : étoile à quatre branches qui pulse et tourne, plus un halo doré (ne dépend que du temps). */
export const Etincelle: React.FC<{ p: V3; s?: number; T: number; ph?: number; c?: string; o?: number }> = ({ p, s = 1, T, ph = 0, c = "#FFE9A0", o = 1 }) => {
  const k = 0.55 + 0.45 * Math.sin(T * 5.2 + ph * 6.3);
  return (
    <>
      <sprite position={p} scale={[s * (0.25 + 0.38 * k), s * (0.25 + 0.38 * k), 1]} renderOrder={6}>
        <spriteMaterial map={texEtoile()} color={c} transparent opacity={o * (0.4 + 0.5 * k)} depthWrite={false} rotation={T * 0.8 + ph} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite position={p} scale={[s * 1.1, s * 1.1, 1]} renderOrder={5}>
        <spriteMaterial map={halo()} color="#FFC94A" transparent opacity={o * 0.28 * (0.5 + 0.5 * k)} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </>
  );
};

const Disque: React.FC<{ p?: V3; r: number; h: number; c: string; r2?: number; rot?: V3 }> = ({ p, r, h, c, r2, rot }) => (
  <mesh position={p} rotation={rot}>
    <cylinderGeometry args={[r2 ?? r, r, h, 20]} />
    <meshBasicMaterial color={c} />
  </mesh>
);

/** Pièce d'or posée à plat (centre à `p`), bord plus sombre, reflet clair ; `echelle` pour les gros plans. */
export const Piece: React.FC<{ p: V3; ry?: number; T: number; echelle?: number; brille?: boolean; tilt?: number }> = ({ p, ry = 0, T, echelle = 1, brille = true, tilt = 0 }) => (
  <group position={p} rotation={[tilt, ry, 0]} scale={echelle}>
    <Disque r={0.5} h={0.1} c={OR_SOMBRE} />
    <Disque p={[0, 0.03, 0]} r={0.42} h={0.07} c={OR} />
    <Disque p={[0, 0.07, 0]} r={0.26} h={0.04} c={OR_CLAIR} />
    <Bloc p={[0, 0.1, 0]} s={[0.1, 0.03, 0.34]} c="#B8862B" brut />
    {brille && <Etincelle p={[0.25, 0.6, 0.1]} s={0.95} T={T} ph={p[0] * 0.37 + p[2] * 0.21} c="#FFE9A0" />}
  </group>
);

/** Roue en anneau (plan XY). */
const Roue: React.FC<{ p: V3; r: number; t?: Teinte }> = ({ p, r, t }) => (
  <group position={p}>
    <mesh>
      <torusGeometry args={[r, 0.09, 6, 20]} />
      <meshBasicMaterial color="#1D1D22" />
    </mesh>
    <mesh>
      <torusGeometry args={[r * 0.55, 0.03, 4, 14]} />
      <meshBasicMaterial color="#9A9A9A" />
    </mesh>
    <Bloc s={[0.28, 0.28, 0.2]} c="#C9C9C9" t={t} />
  </group>
);
/** Vélo : `couche` = 1 → posé à plat sur le flanc ; 0 → debout (roues verticales). Origine au sol, centre du cadre. */
export const Velo: React.FC<{ p: V3; ry?: number; couche?: number; c?: string; t?: Teinte }> = ({ p, ry = 0, couche = 1, c = "#2BB5A8", t }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <group position={[0, 0.95 * (1 - couche) + 0.1 * couche, 0]} rotation={[(couche * Math.PI) / 2, 0, 0]}>
      <Roue p={[-1.15, 0, 0]} r={0.9} t={t} />
      <Roue p={[1.15, 0, 0]} r={0.9} t={t} />
      <Bloc p={[0, 0.45, 0]} s={[2.0, 0.14, 0.14]} c={c} t={t} r={[0, 0, 0.1]} />
      <Bloc p={[-0.5, 0.1, 0]} s={[0.14, 1.1, 0.14]} c={c} t={t} r={[0, 0, -0.45]} />
      <Bloc p={[0.7, 0.38, 0]} s={[0.14, 1.2, 0.14]} c={c} t={t} r={[0, 0, 0.32]} />
      <Bloc p={[-0.6, 0.98, 0]} s={[0.6, 0.14, 0.3]} c="#1D1D22" t={t} />
      <Bloc p={[1.0, 1.02, 0]} s={[0.14, 0.14, 0.9]} c="#1D1D22" t={t} />
      <Bloc p={[0.1, 0.0, 0.3]} s={[0.3, 0.1, 0.1]} c="#C9C9C9" t={t} />
    </group>
  </group>
);

/** Parapluie : `ouv` 0 (fermé, long fuseau) → 1 (grande coupole rayée). Origine au pied du manche (le manche monte le long de +y). */
export const Parapluie: React.FC<{ p: V3; ry?: number; ouv?: number; c?: string; rot?: V3; echelle?: number }> = ({ p, ry = 0, ouv = 1, c = "#C8372D", rot, echelle = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(1, 1, 8, 1, true).toNonIndexed();
    const col: number[] = [];
    const A = new THREE.Color(c);
    const B = new THREE.Color("#F4E7C0");
    const pos = g.getAttribute("position");
    for (let i = 0; i < pos.count; i += 3) {
      const a = Math.atan2(pos.getX(i + 1) + pos.getX(i + 2), pos.getZ(i + 1) + pos.getZ(i + 2));
      const k = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 2 === 0 ? A : B;
      for (let j = 0; j < 3; j++) col.push(k.r, k.g, k.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return g;
  }, [c]);
  const o = lisse(ouv);
  const rayon = 0.16 + 1.55 * o;
  const haut = 1.5 - 0.8 * o;
  return (
    <group position={p} rotation={[rot?.[0] ?? 0, ry, rot?.[2] ?? 0]} scale={echelle}>
      <Bloc p={[0, 0.8, 0]} s={[0.08, 1.6, 0.08]} c="#2A2118" />
      <Bloc p={[0.14, 0.05, 0]} s={[0.3, 0.09, 0.09]} c="#2A2118" />
      <mesh position={[0, 1.6 - haut / 2 + 0.1, 0]} scale={[rayon, haut, rayon]} geometry={geo}>
        <meshBasicMaterial vertexColors side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const Lunettes: React.FC<{ p: V3; ry?: number; T: number }> = ({ p, ry = 0, T }) => (
  <group position={p} rotation={[0, ry, 0]} scale={1.3}>
    {[-0.3, 0.3].map((x) => (
      <group key={x}>
        <Bloc p={[x, 0.05, 0]} s={[0.46, 0.04, 0.46]} c="#1A1A1E" />
        <Bloc p={[x, 0.07, 0]} s={[0.36, 0.03, 0.36]} c="#BFE4F5" brut />
      </group>
    ))}
    <Bloc p={[0, 0.06, 0]} s={[0.2, 0.04, 0.06]} c="#1A1A1E" />
    <Etincelle p={[0.3, 0.5, 0]} s={0.85} T={T} ph={1.7} />
  </group>
);

export const Cles: React.FC<{ p: V3; ry?: number; T: number }> = ({ p, ry = 0, T }) => (
  <group position={p} rotation={[0, ry, 0]} scale={1.3}>
    <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.2, 0.04, 5, 14]} />
      <meshBasicMaterial color="#C9C9C9" />
    </mesh>
    {[0, 1, 2].map((i) => (
      <group key={i} rotation={[0, i * 0.9 - 0.9, 0]}>
        <Bloc p={[0.5, 0.05, 0]} s={[0.6, 0.05, 0.08]} c={i === 1 ? OR : "#B8B8C0"} />
        <Bloc p={[0.78, 0.05, 0.08]} s={[0.1, 0.05, 0.14]} c={i === 1 ? OR : "#B8B8C0"} />
      </group>
    ))}
    <Etincelle p={[0.4, 0.5, 0]} s={0.8} T={T} ph={2.9} />
  </group>
);

export const Ballon: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh scale={0.7}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial color="#D8432D" />
    </mesh>
    <mesh scale={[0.72, 0.18, 0.72]}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial color="#F4E7C0" />
    </mesh>
  </group>
);

export const Soulier: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloc p={[0, 0.22, 0]} s={[0.7, 0.44, 1.2]} c="#6E3A5A" />
    <Bloc p={[0, 0.04, 0.05]} s={[0.74, 0.08, 1.3]} c="#EDE3CF" />
    <Bloc p={[0, 0.5, -0.3]} s={[0.66, 0.34, 0.5]} c="#6E3A5A" />
  </group>
);

/** Canne du vieil homme (origine : la main ; la pointe touche le sol, 1,05 plus bas). */
export const Canne: React.FC = () => (
  <>
    <Bloc p={[0, -0.5, 0]} s={[0.1, 1.05, 0.1]} c="#4A2E1A" />
    <Bloc p={[0, 0.04, 0.12]} s={[0.12, 0.12, 0.36]} c="#4A2E1A" />
    <Bloc p={[0, -1.05, 0]} s={[0.13, 0.06, 0.13]} c="#B8862B" />
  </>
);

/** Landau d'un autre temps : caisse, capote, quatre roues ; `bebe` = bébé emmailloté (mèche relevée) dans la couverture. */
export const Landau: React.FC<{ p: V3; ry?: number; bebe: boolean; t?: Teinte; sep?: number }> = ({ p, ry = 0, bebe, t, sep = 0 }) => {
  const mc = (h: string) => mixHex(h, versSepia(h), sep);
  return (
  <group position={p} rotation={[0, ry, 0]}>
    <Bloc p={[0, 1.1, 0]} s={[1.7, 0.9, 3.0]} c={mc("#2B6E9C")} t={t} />
    <Bloc p={[0, 1.62, 0]} s={[1.8, 0.14, 3.1]} c={mc("#F4E7C0")} t={t} />
    <Bloc p={[0, 2.2, -0.9]} s={[1.7, 1.0, 0.18]} c={mc("#1F4F70")} t={t} r={[0.5, 0, 0]} />
    <Bloc p={[0, 2.5, -0.55]} s={[1.7, 0.16, 1.2]} c={mc("#1F4F70")} t={t} r={[0.25, 0, 0]} />
    {[[-1, -0.9], [1, -0.9], [-1, 0.95], [1, 0.95]].map(([x, z], i) => (
      <mesh key={i} position={[x * 1.0, 0.55, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.55, 0.55, 0.14, 12]} />
        <meshBasicMaterial color="#1D1D22" />
      </mesh>
    ))}
    <Bloc p={[0, 2.1, 1.7]} s={[1.5, 0.1, 0.1]} c="#B8B8C0" t={t} />
    <Bloc p={[-0.7, 1.65, 1.65]} s={[0.1, 1.0, 0.1]} c="#B8B8C0" t={t} r={[-0.5, 0, 0]} />
    <Bloc p={[0.7, 1.65, 1.65]} s={[0.1, 1.0, 0.1]} c="#B8B8C0" t={t} r={[-0.5, 0, 0]} />
    {bebe ? (
      <>
        <Bloc p={[0, 1.8, 0.3]} s={[1.0, 0.6, 1.4]} c={mc("#F2E8CF")} t={t} />
        <Bloc p={[0, 2.25, 0.85]} s={[0.62, 0.62, 0.62]} c={mc("#E9BE96")} t={t} />
        <Bloc p={[-0.15, 2.65, 0.85]} s={[0.22, 0.3, 0.22]} c={mc("#8A5E3A")} t={t} r={[0, 0, 0.35]} />
      </>
    ) : (
      <Bloc p={[0, 1.7, 0.2]} s={[1.5, 0.08, 2.3]} c={mc("#F2E8CF")} t={t} />
    )}
  </group>
);
};

/**
 * Montre à gousset couchée sur sa face (origine au centre du boîtier ; le cadran regarde +y, midi vers -z ; la charnière est au
 * fond, le couvercle s'ouvre vers le fond et montre la photo du bébé à l'intérieur). `ouv` 0 → 1 ; `repart` = instant où le trotteur
 * se remet en marche (null = arrêtée, aiguilles à minuit) ; chaîne sur le côté +x.
 */
export const Montre: React.FC<{ ouv: number; T: number; repart: number | null; echelle?: number; chaine?: boolean; lueur?: number }> = ({ ouv, T, repart, echelle = 1, chaine = true, lueur = 0 }) => {
  const o = lisse(ouv);
  const ang = -o * 1.95;
  const marche = repart !== null && T >= repart;
  const dt = marche ? T - (repart as number) : 0;
  const thS = marche ? Math.floor(dt * 5) * 0.105 + Math.min(1, dt * 12) * 0.0 : 0; // petits sauts de trotteuse
  const thM = marche ? dt * 0.06 : 0;
  const thH = marche ? dt * 0.005 : 0;
  const cad = texCadran();
  const ph = texPhoto();
  return (
    <group scale={echelle}>
      {/* boîtier */}
      <Disque r={1.04} h={0.24} c={OR_SOMBRE} />
      <Disque p={[0, 0.12, 0]} r={1.0} h={0.04} c={OR} />
      <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.04, 28]} />
        <meshBasicMaterial color={OR_CLAIR} />
      </mesh>
      <mesh position={[0, 0.142, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.9, 32]} />
        <meshBasicMaterial map={cad} />
      </mesh>
      {/* aiguilles : midi (à minuit ils se recouvrent) */}
      <group position={[0, 0.17, 0]}>
        <group rotation={[0, -thH, 0]}>
          <Bloc p={[0, 0, -0.26]} s={[0.1, 0.03, 0.56]} c="#17120C" brut />
        </group>
        <group rotation={[0, -thM, 0]}>
          <Bloc p={[0, 0.02, -0.4]} s={[0.07, 0.03, 0.82]} c="#17120C" brut />
        </group>
        <group position={[0, 0.04, 0]} rotation={[0, -thS, 0]}>
          <Bloc p={[0, 0, -0.34]} s={[0.03, 0.02, 0.9]} c="#D8432D" brut />
          <Bloc p={[0, 0, 0.12]} s={[0.05, 0.02, 0.2]} c="#D8432D" brut />
        </group>
        <Bloc s={[0.14, 0.05, 0.14]} c="#B8862B" brut />
      </group>
      {/* remontoir et chaîne */}
      <Bloc p={[1.12, 0.06, 0]} s={[0.3, 0.2, 0.26]} c={OR} brut />
      <mesh position={[1.42, 0.06, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.18, 0.045, 5, 12]} />
        <meshBasicMaterial color={OR_CLAIR} />
      </mesh>
      {chaine &&
        Array.from({ length: 9 }, (_, i) => (
          <Bloc key={i} p={[1.8 + i * 0.28, 0.05 - Math.sin(i * 0.5) * 0.01, Math.sin(i * 0.8) * 0.18]} s={[0.22, 0.06, 0.1]} c={i % 2 ? OR : OR_SOMBRE} brut r={[0, 0.5 * Math.sin(i), 0]} />
        ))}
      {/* couvercle à lunette (verre ouvert) : charnière au fond (z = -1) ; fermé, on lit le cadran à travers l'anneau ; ouvert, la photo est à l'intérieur */}
      <group position={[0, 0.16, -1.0]} rotation={[ang, 0, 0]}>
        <group position={[0, 0.07, 1.0]}>
          <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.8, 1.06, 28]} />
            <meshBasicMaterial color={OR} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[1.06, 1.06, 0.15, 24, 1, true]} />
            <meshBasicMaterial color={OR_SOMBRE} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.04, 32]} />
            <meshBasicMaterial color="#7A5A1A" />
          </mesh>
          <mesh position={[0, -0.082, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshBasicMaterial map={ph} />
          </mesh>
        </group>
      </group>
      {lueur > 0.01 && <sprite position={[0, 0.7, 0]} scale={[3.6, 3.6, 1]} renderOrder={3}>
        <spriteMaterial map={halo()} color="#FFD27A" transparent opacity={lueur} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>}
    </group>
  );
};

/** Montre en main : version compacte, fermée (boîtier d'or vu de face + chaîne qui pend) ou ouverte vers la caméra (photo visible). */
export const MontreMain: React.FC<{ ouvert: boolean; T: number; repart: number | null; lueur?: number }> = ({ ouvert, T, repart, lueur = 0 }) => (
  <group position={[0, -0.42, 0]} rotation={ouvert ? [Math.PI / 2 + 0.25, 0, 0] : [Math.PI / 2 - 0.2, 0, 0]}>
    <Montre ouv={ouvert ? 1 : 0} T={T} repart={repart} echelle={ouvert ? 0.62 : 0.42} chaine={false} lueur={lueur} />
  </group>
);

export const _entre = entre;
