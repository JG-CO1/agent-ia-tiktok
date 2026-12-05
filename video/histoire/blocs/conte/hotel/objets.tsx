/**
 * « Chambre 31 » — objets dynamiques ou en main (aplats, ombrage cuit) : clé à étiquette, fiche, lettre, chaise haute, chariot de femme de chambre,
 * tablier plié, mobile du berceau, battant de la porte 31, grille d'ascenseur, notes de berceuse. Les particules sont celles de « Faim-mémoire ».
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { Lueur } from "../lib";
import { Etincelles, Nuage, Poussiere } from "../faimmemoire/objets";
import { texEtiquetteCle, texFichePapier, texLettrePapier, texLettreLigne, texNote, texPlaque31, LETTRE } from "./toile";

export { Etincelles, Nuage, Poussiere };
const PX = Math.PI;
const C = { or: "#D1A244", orC: "#F0CE7A", orF: "#8A6422", bois: "#DDBB84", boisF: "#B8935A", creme: "#EFE6CE", bordeaux: "#6B1A2B", noyer: "#4D2C18" };

const Plan: React.FC<{ p: V3; s: [number, number]; tex: THREE.Texture; col?: string; ry?: number; rx?: number; o?: number; rz?: number; ordre?: number }> = ({ p, s, tex, col = "#FFFFFF", ry = 0, rx = 0, rz = 0, o = 1, ordre }) => (
  <mesh position={p} rotation={[rx, ry, rz]} renderOrder={ordre}>
    <planeGeometry args={s} />
    <meshBasicMaterial map={tex} color={col} transparent={o < 1 || true} opacity={o} toneMapped={false} depthWrite={ordre === undefined} />
  </mesh>
);
export { Plan };

// ------------------------------------------------------------------ Clé 31 (origine = anneau ; pend vers le bas, étiquette « 31 » vers +z)
export const Cle31: React.FC<{ t?: Teinte; s?: number; brille?: number; T?: number }> = ({ t, s = 1, brille = 0, T = 0 }) => (
  <group scale={s}>
    <Bloc p={[0, 0, 0]} s={[0.34, 0.34, 0.07]} c={C.orC} t={t} />
    <Bloc p={[0, 0, 0.0]} s={[0.15, 0.15, 0.09]} c="#1A1210" t={t} />
    <Bloc p={[0, -0.95, -0.02]} s={[0.1, 0.9, 0.07]} c={C.or} t={t} />
    <Bloc p={[0.13, -1.28, -0.02]} s={[0.24, 0.12, 0.07]} c={C.or} t={t} />
    <Bloc p={[0.08, -1.1, -0.02]} s={[0.16, 0.1, 0.07]} c={C.or} t={t} />
    <Plan p={[0, -0.52, 0.05]} s={[0.62, 0.62]} tex={texEtiquetteCle()} col={t ? new THREE.Color(Math.min(1.2, t[0]), Math.min(1.2, t[1]), Math.min(1.2, t[2])).getStyle() : "#FFFFFF"} />
    {brille > 0 && <Lueur p={[0, -0.6, 0.3]} s={(2.4 + Math.sin(T * 4) * 0.2) * brille} c="#FFD27A" o={0.5 * Math.min(1, brille)} />}
  </group>
);

// ------------------------------------------------------------------ Fiche et lettre (objets 3D : petits, lisibles seulement en HUD)
export const Fiche3D: React.FC<{ s?: number; t?: Teinte }> = ({ s = 1 }) => (
  <group scale={s}>
    <Plan p={[0, 0, 0]} s={[1.36, 1.84]} tex={texFichePapier()} />
  </group>
);
/** Lettre : papier + lignes manuscrites (`rev` : opacité des trois lignes). Origine = centre du papier, plan vertical (faire pivoter pour la poser). */
export const Lettre3D: React.FC<{ s?: number; rev?: [number, number, number]; flat?: boolean }> = ({ s = 1, rev = [0, 0, 0] }) => {
  const w = LETTRE.w;
  const h = LETTRE.h;
  return (
    <group scale={s}>
      <Plan p={[0, 0, 0]} s={[w, h]} tex={texLettrePapier()} />
      {[0, 1, 2].map((k) => (
        <Plan key={k} p={[0, h * (0.5 - [0.33, 0.56, 0.8][k]), 0.01]} s={[w, w * (300 / 768)]} tex={texLettreLigne(k)} o={rev[k]} ordre={5} />
      ))}
    </group>
  );
};
/** Petite enveloppe cachetée (hors du récit : sert aux plans de la lettre sur l'oreiller). */
export const Mouchoir: React.FC<{ t?: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.12, 0.05]} s={[0.3, 0.26, 0.3]} c="#F7F3EA" t={t} brut />
    <Bloc p={[0.06, -0.02, 0.1]} s={[0.12, 0.1, 0.12]} c="#FFFFFF" t={t} brut />
  </>
);
export const Plateau: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group position={[0, 0.05, 0.1]}>
    <Bloc p={[0, 0, 0]} s={[1.0, 0.06, 0.8]} c="#B9B2A2" t={t} />
    {[[-0.3, 0.12, -0.1], [0.05, 0.13, 0.12], [0.32, 0.1, -0.15]].map((p, i) => (
      <Bloc key={i} p={p as V3} s={[0.15, 0.2 + i * 0.04, 0.15]} c={i === 1 ? "#E6D8C0" : "#CFE0EC"} t={t} opacite={i === 1 ? undefined : 0.7} />
    ))}
  </group>
);

// ------------------------------------------------------------------ Chaise haute d'enfant (repère local : l'enfant fait face à +z ; origine = sol)
export const ChaiseHaute: React.FC<{ t?: Teinte; T?: number; lueur?: number }> = ({ t, T = 0, lueur = 0 }) => (
  <group>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
      <Bloc key={i} p={[sx * 0.58, 0.85, sz * 0.5]} s={[0.13, 1.8, 0.13]} c={C.bois} t={t} r={[sz * 0.07, 0, -sx * 0.07]} />
    ))}
    <Bloc p={[0, 0.82, 0.55]} s={[1.0, 0.09, 0.36]} c={C.boisF} t={t} />
    <Bloc p={[0, 1.72, 0.0]} s={[1.08, 0.14, 1.0]} c={C.bois} t={t} />
    {[-0.5, 0.5].map((x) => (
      <Bloc key={x} p={[x, 2.15, -0.45]} s={[0.12, 1.5, 0.1]} c={C.bois} t={t} />
    ))}
    {[1.95, 2.45, 2.9].map((y) => (
      <Bloc key={y} p={[0, y, -0.46]} s={[0.98, 0.14, 0.08]} c={C.bois} t={t} />
    ))}
    {[-0.55, 0.55].map((x) => (
      <Bloc key={x} p={[x, 2.28, 0.0]} s={[0.1, 0.1, 0.95]} c={C.bois} t={t} />
    ))}
    <Bloc p={[0, 2.38, 0.6]} s={[1.28, 0.08, 0.82]} c="#F2E4C4" t={t} />
    <Bloc p={[0, 2.44, 1.02]} s={[1.32, 0.12, 0.08]} c={C.boisF} t={t} />
    <Bloc p={[-0.38, 2.5, 0.52]} s={[0.07, 0.07, 0.44]} c="#D8D6D0" t={t} r={[0, 0.3, 0]} />
    {lueur > 0 && <Lueur p={[0, 2.4, 0.4]} s={(5.4 + Math.sin(T * 2) * 0.3) * lueur} c="#FFD890" o={0.32 * Math.min(1, lueur)} />}
  </group>
);

// ------------------------------------------------------------------ Chariot de femme de chambre (souvenir ; origine = sol, longueur selon x)
export const Chariot: React.FC<{ t?: Teinte; tablier?: boolean }> = ({ t, tablier = true }) => (
  <group>
    <Bloc p={[0, 0.2, 0]} s={[2.9, 0.1, 1.3]} c="#5C5F66" t={t} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <Bloc key={`${sx}${sz}`} p={[sx * 1.35, 0.1, sz * 0.55]} s={[0.22, 0.22, 0.22]} c="#16161A" t={t} />))}
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <Bloc key={`p${sx}${sz}`} p={[sx * 1.38, 1.2, sz * 0.58]} s={[0.1, 2.0, 0.1]} c="#A3A8B0" t={t} />))}
    {[0.7, 1.45, 2.15].map((y, i) => (
      <group key={y}>
        <Bloc p={[0, y, 0]} s={[2.9, 0.08, 1.3]} c="#C9CDD2" t={t} />
        {i === 0 && [-0.8, 0, 0.8].map((x) => <Bloc key={x} p={[x, y + 0.2, 0]} s={[0.6, 0.34, 0.9]} c={["#F2EEE4", "#E6E9EE", "#F6F0E2"][Math.abs(Math.round(x * 3)) % 3]} t={t} />)}
        {i === 1 && [-0.9, -0.1, 0.7].map((x) => <Bloc key={x} p={[x, y + 0.22, 0.1]} s={[0.55, 0.38, 0.8]} c="#FFFFFF" t={t} />)}
        {i === 2 && [-0.9, -0.3, 0.3].map((x, k) => <Bloc key={x} p={[x, y + 0.26, -0.2 + k * 0.1]} s={[0.2, 0.46, 0.2]} c={["#6BA37E", "#C8D6E6", "#D9B4C4"][k]} t={t} />)}
      </group>
    ))}
    <Bloc p={[0, 2.35, 0.78]} s={[2.8, 0.1, 0.1]} c="#A3A8B0" t={t} />
    {tablier && (
      <group position={[-0.9, 1.7, 0.7]}>
        <Bloc p={[0, 0, 0]} s={[0.9, 1.1, 0.06]} c="#EFE8D6" t={t} />
        <Bloc p={[0, 0.35, 0.04]} s={[0.55, 0.3, 0.04]} c="#E4DAC4" t={t} />
        <Bloc p={[0, 0.6, 0.0]} s={[0.12, 0.2, 0.05]} c="#C7BEA8" t={t} />
        <Bloc p={[0, -0.5, 0.04]} s={[0.9, 0.08, 0.04]} c={C.bordeaux} t={t} />
      </group>
    )}
  </group>
);

// ------------------------------------------------------------------ Tablier de ménage plié (sur le banc ; origine = dessus du banc)
export const Tablier: React.FC<{ t?: Teinte }> = ({ t }) => (
  <group>
    <Bloc p={[0, 0.07, 0]} s={[1.1, 0.14, 1.5]} c="#EFE8D6" t={t} />
    <Bloc p={[0, 0.16, 0.2]} s={[1.0, 0.06, 0.9]} c="#E4DAC4" t={t} />
    <Bloc p={[0, 0.2, 0.5]} s={[0.86, 0.05, 0.3]} c="#F6F1E2" t={t} />
    <Bloc p={[0, 0.2, -0.42]} s={[1.1, 0.04, 0.12]} c={C.bordeaux} t={t} />
    <Bloc p={[0.28, 0.22, 0.05]} s={[0.4, 0.04, 0.3]} c="#DCD2BA" t={t} />
    <Bloc p={[-0.72, 0.05, -0.3]} s={[0.4, 0.05, 0.1]} c="#E8E0CC" t={t} r={[0, 0.5, 0]} />
    <Bloc p={[0.7, 0.05, 0.1]} s={[0.4, 0.05, 0.1]} c="#E8E0CC" t={t} r={[0, -0.4, 0]} />
  </group>
);

// ------------------------------------------------------------------ Mobile du berceau (étoiles dorées qui tournent)
export const Mobile: React.FC<{ T: number; t?: Teinte }> = ({ T, t }) => (
  <group>
    <Bloc p={[0, 0.0, 0]} s={[0.08, 1.2, 0.08]} c={C.orF} t={t} />
    <group position={[0, -0.6, 0]} rotation={[0, T * 0.6, 0]}>
      <Bloc p={[0, 0, 0]} s={[1.5, 0.06, 0.06]} c={C.or} t={t} />
      <Bloc p={[0, 0, 0]} s={[0.06, 0.06, 1.5]} c={C.or} t={t} />
      {[[-0.75, 0], [0.75, 0], [0, -0.75], [0, 0.75]].map(([x, z], i) => (
        <group key={i} position={[x, -0.4 + Math.sin(T * 1.5 + i) * 0.03, z]}>
          <Bloc p={[0, 0.2, 0]} s={[0.03, 0.4, 0.03]} c={C.orF} t={t} />
          <Bloc p={[0, -0.1, 0]} s={[0.22, 0.22, 0.05]} c={C.orC} t={t} brut r={[0, 0, PX / 4]} />
          <Bloc p={[0, -0.1, 0]} s={[0.22, 0.22, 0.05]} c={C.orC} t={t} brut />
        </group>
      ))}
    </group>
  </group>
);

// ------------------------------------------------------------------ Porte 31 : battant articulé à droite (charnière x = +1,4), s'ouvre vers l'intérieur de la chambre
export const Porte31: React.FC<{ angle: number; z: number; t?: Teinte; poignee?: boolean }> = ({ angle, z, t }) => {
  const L = 2.8;
  return (
    <group position={[1.4, 0, z]} rotation={[0, -angle, 0]}>
      <Bloc p={[-L / 2, 2.6, -0.05]} s={[L, 5.2, 0.24]} c="#5A2F1A" t={t} />
      <Bloc p={[-L / 2, 3.55, 0.08]} s={[L - 0.5, 1.7, 0.06]} c="#6B3A22" t={t} />
      <Bloc p={[-L / 2, 1.2, 0.08]} s={[L - 0.5, 1.7, 0.06]} c="#6B3A22" t={t} />
      <Bloc p={[-L / 2, 3.55, 0.12]} s={[L - 0.7, 0.05, 0.03]} c={C.orF} t={t} />
      <Bloc p={[-L / 2, 1.2, 0.12]} s={[L - 0.7, 0.05, 0.03]} c={C.orF} t={t} />
      {/* poignée à gauche, serrure */}
      <Bloc p={[-L + 0.35, 2.45, 0.2]} s={[0.55, 0.12, 0.1]} c={C.orC} t={t} />
      <Bloc p={[-L + 0.2, 2.45, 0.14]} s={[0.22, 0.22, 0.08]} c={C.or} t={t} />
      <Bloc p={[-L + 0.2, 2.1, 0.14]} s={[0.12, 0.28, 0.06]} c="#1A1210" t={t} />
      {/* plaque « 31 » */}
      <Plan p={[-L / 2, 4.15, 0.13]} s={[0.96, 0.6]} tex={texPlaque31()} col="#FFFFFF" />
    </group>
  );
};

// ------------------------------------------------------------------ Grille d'ascenseur en laiton (deux battants qui coulissent ; origine = centre de l'ouverture au sol, plan xy)
export const Grille: React.FC<{ ouverture: number; larg: number; haut: number; t?: Teinte }> = ({ ouverture, larg, haut, t }) => {
  const demi = larg / 2;
  const n = Math.round(larg / 1.0);
  const barre = (x0: number, w: number, k: string) => {
    const out: React.ReactNode[] = [];
    const m = Math.max(2, Math.round(w / 0.9));
    for (let i = 0; i < m; i++) {
      const lg = Math.hypot(w / m, haut);
      const a = Math.atan2(haut, w / m);
      for (const s of [1, -1]) {
        out.push(<Bloc key={`${k}${i}${s}`} p={[x0 + ((i + 0.5) * w) / m, haut / 2, 0]} s={[lg * 0.98, 0.07, 0.06]} c="#C99B3A" t={t} r={[0, 0, s * a]} />);
      }
    }
    return out;
  };
  const w = demi;
  const dx = ouverture * (w - 0.45);
  void n;
  return (
    <group>
      <group position={[-dx, 0, 0]}>
        {barre(-w, w, "g")}
        <Bloc p={[-w + 0.1, haut / 2, 0]} s={[0.2, haut, 0.12]} c={C.orF} t={t} />
        <Bloc p={[-0.1, haut / 2, 0]} s={[0.2, haut, 0.12]} c={C.orF} t={t} />
        <Bloc p={[-w / 2, 0.1, 0]} s={[w, 0.2, 0.12]} c={C.orF} t={t} />
        <Bloc p={[-w / 2, haut - 0.1, 0]} s={[w, 0.2, 0.12]} c={C.orF} t={t} />
      </group>
      <group position={[dx, 0, 0]}>
        {barre(0, w, "d")}
        <Bloc p={[0.1, haut / 2, 0]} s={[0.2, haut, 0.12]} c={C.orF} t={t} />
        <Bloc p={[w - 0.1, haut / 2, 0]} s={[0.2, haut, 0.12]} c={C.orF} t={t} />
        <Bloc p={[w / 2, 0.1, 0]} s={[w, 0.2, 0.12]} c={C.orF} t={t} />
        <Bloc p={[w / 2, haut - 0.1, 0]} s={[w, 0.2, 0.12]} c={C.orF} t={t} />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Notes de berceuse (sprites qui montent et se balancent)
export const Notes: React.FC<{ T: number; t0: number; t1: number; p: V3; n?: number }> = ({ T, t0, t1, p, n = 7 }) => {
  if (T < t0 || T > t1 + 2.4) return null;
  const tex = texNote();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const e = t0 + (i * (t1 - t0)) / n;
        const u = (T - e) / 2.4;
        if (u < 0 || u > 1) return null;
        const o = Math.sin(u * PX) * 0.95;
        const x = p[0] + Math.sin(u * 4 + i * 1.7) * 0.5 + (i % 2 ? 0.4 : -0.4) * u;
        return (
          <sprite key={i} position={[x, p[1] + u * 3.2, p[2] + Math.cos(u * 3 + i) * 0.3]} scale={[0.5 + (i % 3) * 0.08, 0.5 + (i % 3) * 0.08, 1]} renderOrder={7}>
            <spriteMaterial map={tex} transparent opacity={o} depthWrite={false} />
          </sprite>
        );
      })}
    </>
  );
};
