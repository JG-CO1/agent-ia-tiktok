/**
 * « Bébés de l'horloge » — décor dynamique : les 47 bébés (yeux qui s'ouvrent tous ensemble, marque rouge en aiguille au poignet, objets des
 * anciens posés sur eux, têtes qui se tournent), le bébé 13 aux lunettes cassées d'Odette (visage sévère, bouche qui murmure, sourire), les
 * anciens fantômes qui rembobinent, l'horloge de la mairie (cadran et compteur d'années dessinés au canevas à chaque image), la place de nuit
 * puis d'aube, le séjour d'Odette (fauteuil à bascule qui se balance encore, tasse fumante), la rue des anciens (porches à bascules, portes ouvertes).
 * Seul le lieu où se trouve la caméra est dessiné (lieux éloignés de plus de 400 unités).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, geometrieBloc, teinter, type Pose, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { poseDebout } from "../../avatar";
import { Ciel, Faisceau, Lueur, Ombre, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { BERCEAU, BZ, CADRAN, COMPTEUR, H_MAT, HALL, MA, MAISON, MATERNITE_EXT, MAT, MS, N_BEBES, PORTE, BERCEUSE_POS, RUE, TASSE_POS, TABLE_POS, construireBebeshorloge, fauteuilBascule, xBerceau, type ZonesBebes } from "./monde";
import { E_ODETTE, T_ODETTE, TOM_B13, CLARA_B13, aiguilles, anneeDe, vitesseHorloge } from "./histoire";
import { mainFin, sA } from "./geom";
import { poseAttrape, poseBrasCroises, poseDossier, poseEnfantTable, poseRegardeHaut, poseServir, poseSurprise, poseTricote } from "./poses";
import { dessinerCadran, dessinerCompteur, texAffiche, texEnseigne, texLunettes, texMarque, texNumeros, texReveil, texVisageBebe, uvNumero, type VisageBebe } from "./toile";

export const cielBebeshorloge = (e?: EtatConte) => e?.ciel ?? "#0E1638";

type Lieu = "place" | "mat" | "maison" | "rue";
export const lieuDe = (p: V3): Lieu => (p[0] < -300 ? "mat" : p[0] > 300 ? "maison" : p[2] > 300 ? "rue" : "place");
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mix3 = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const hex = (c: [number, number, number]) => "#" + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
const mixHex = (a: [number, number, number], b: [number, number, number], k: number) => hex([mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)]);
type Ev = Record<string, number>;

// ------------------------------------------------------------------ Ambiances : nuit → aube
export type Amb = { tint: Teinte; lum: Teinte; fog: [string, number, number]; ciel: string; aube: number; nuit: number };
export function ambPlace(T: number, ev: Ev): Amb {
  const aube = lisse(entre(T, ev.aube0, ev.aube0 + 1.7));
  const tint = mix3([0.6, 0.72, 1.0], [1.12, 0.96, 0.9], aube);
  const lum = mix3([1.4, 1.08, 0.7], [1.0, 0.86, 0.72], aube);
  const c = mixHex([30, 44, 100], [236, 178, 156], aube);
  return { tint, lum, fog: [c, mel(40, 55, aube), mel(200, 280, aube)], ciel: mixHex([14, 22, 56], [242, 178, 143], aube), aube, nuit: 1 - aube };
}
export function ambMat(T: number, ev: Ev): Amb & { dehors: Teinte } {
  const aube = lisse(entre(T, ev.aube0, ev.aube0 + 1.8));
  const tint = mix3([0.58, 0.76, 0.9], [1.05, 0.95, 0.9], aube);
  const lum = mix3([1.0, 1.15, 1.05], [1.0, 0.88, 0.76], aube);
  return { tint, lum, fog: [mixHex([18, 38, 56], [124, 84, 90], aube), 26, mel(150, 190, aube)], ciel: mixHex([10, 20, 46], [150, 96, 100], aube), aube, nuit: 1 - aube, dehors: mix3([0.55, 0.7, 1.3], [1.3, 0.95, 0.85], aube) };
}
export function ambMaison(T: number, ev: Ev): Amb {
  // le séjour d'Odette : lampe chaude et nuit bleue à la fenêtre ; souvenir plus doré (la teinte sépia est ajoutée par les plans)
  const k = lisse(entre(T, ev.efface1, ev.efface1 + 1.5));
  const tint = mix3([1.02, 0.9, 0.8], [0.9, 0.84, 0.86], k * (T < ev.parle0 ? 1 : 0));
  const lum = mix3([1.5, 1.15, 0.8], [1.3, 1.1, 0.85], k);
  return { tint, lum, fog: ["#2A2440", 30, 120], ciel: "#14193F", aube: 0, nuit: 1 };
}
export function ambRue(): Amb {
  return { tint: [0.62, 0.72, 1.0], lum: [1.5, 1.1, 0.72], fog: ["#1B2552", 30, 150], ciel: "#0E1638", aube: 0, nuit: 1 };
}
/** Vacillement des plafonniers de la salle (surtout autour du murmure et de la révélation). */
export function vacille(T: number, ev: Ev): number {
  const fort = Math.max(0, 1 - Math.abs(T - ev.parle0) / 1.6) + Math.max(0, 1 - Math.abs(T - ev.rembobine0) / 1.2) * 0.8 + (T > ev.zero - 0.5 && T < ev.zero + 0.1 ? 0.7 : 0);
  const f = Math.sin(T * 41) * Math.sin(T * 17.3 + 1);
  return 1 + (f > 0.55 ? -0.55 * Math.min(1, fort + 0.12) : 0);
}

// ------------------------------------------------------------------ Particules et brume
type Fn = (i: number, T: number, out: V3) => boolean;
const Nuage: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn; fog?: boolean }> = ({ n, T, taille, couleur, opacite, additif = false, fn, fog = true }) => {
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
    <points geometry={geo} frustumCulled={false} renderOrder={5}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={fog} />
    </points>
  );
};
const Brume: React.FC<{ T: number; centre: V3; rayon: number; couleur: string; o: number }> = ({ T, centre, rayon, couleur, o }) => (
  <>
    {[0.5, 1.3, 2.2].map((y, i) => (
      <Tache key={i} p={[centre[0] + Math.sin(T * 0.12 + i) * 2, y, centre[2] + Math.cos(T * 0.1 + i * 2) * 2]} s={[rayon * 2.2, rayon * 2.2]} c={couleur} o={o * (0.55 - i * 0.12)} />
    ))}
    <Nuage
      n={40}
      T={T}
      taille={9}
      couleur={couleur}
      opacite={o * 0.45}
      fn={(i, t, out) => {
        const a = alea(i * 3) * Math.PI * 2 + t * 0.035 * (i % 2 ? 1 : -1);
        const r = Math.sqrt(alea(i * 5 + 1)) * rayon;
        out[0] = centre[0] + Math.sin(a) * r;
        out[1] = 0.8 + alea(i * 7 + 2) * 2.6 + Math.sin(t * 0.3 + i) * 0.25;
        out[2] = centre[2] + Math.cos(a) * r;
        return true;
      }}
    />
  </>
);
const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number; couleur?: string; taille?: number }> = ({ T, centre, demi, n = 90, opacite = 0.45, couleur = "#FFF1D2", taille = 0.07 }) => (
  <Nuage
    n={n}
    T={T}
    taille={taille}
    couleur={couleur}
    opacite={opacite}
    additif
    fn={(i, t, o) => {
      const h = 2 * demi[1];
      const y = (((alea(i * 3 + 1) * h - t * (0.07 + alea(i) * 0.09)) % h) + h) % h;
      o[0] = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(t * 0.25 + i) * 0.3;
      o[1] = centre[1] - demi[1] + y;
      o[2] = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.2 + i * 1.3) * 0.3;
      return true;
    }}
  />
);
/** Fil de vapeur qui monte d'une tasse ou d'un bol. */
const Vapeur: React.FC<{ T: number; p: V3; n?: number; haut?: number; o?: number }> = ({ T, p, n = 22, haut = 2.2, o = 0.5 }) => (
  <Nuage
    n={n}
    T={T}
    taille={0.42}
    couleur="#FFF6E6"
    opacite={o}
    fn={(i, t, out) => {
      const u = (((t * 0.45 + alea(i * 5)) % 1) + 1) % 1;
      out[0] = p[0] + Math.sin(u * 7 + i) * 0.14 * (0.4 + u);
      out[1] = p[1] + u * haut;
      out[2] = p[2] + Math.cos(u * 6 + i * 2) * 0.12 * (0.4 + u);
      return true;
    }}
  />
);

// ------------------------------------------------------------------ Bébés
const PEAUX = ["#F2C9A8", "#E8B890", "#D9A27A", "#C58B64", "#F4D2B6", "#B97E58"];
const LANGES = ["#F6D3DC", "#D5EBDD", "#FBEBC0", "#D8DDF4", "#F8D9C4", "#E3F2E8"];
const KINDS = ["lunettes", "pipe", "collier", "montre", "chapeau", "broche", "bague", "canne"];
const OBJETS_B: Record<number, string> = { 9: "bague", 10: "broche", 11: "lunettes", 12: "pipe", 14: "collier", 15: "montre", 16: "chapeau", 17: "canne" };
export function objetDe(i: number): string | null {
  if (i === 13) return null;
  if (OBJETS_B[i]) return OBJETS_B[i];
  if (alea(i * 7) < 0.1) return null;
  return KINDS[Math.floor(alea(i * 13 + 1) * KINDS.length)];
}
const OBJ_C = { or: "#D6A733", orC: "#F4D878", bois: "#6B4630", gris: "#C8CCD8" };
const ObjetBebe: React.FC<{ kind: string; t: Teinte; T: number }> = ({ kind, t }) => {
  const B = Bloc;
  switch (kind) {
    case "lunettes":
      return (
        <group position={[0, 0.46, 0.18]} rotation={[0, 0.2, 0]} scale={1.15}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.17, 0, 0]}>
              <B p={[0, 0, 0.1]} s={[0.24, 0.02, 0.02]} c={OBJ_C.or} t={t} brut />
              <B p={[0, 0, -0.1]} s={[0.24, 0.02, 0.02]} c={OBJ_C.or} t={t} brut />
              <B p={[-0.11, 0, 0]} s={[0.02, 0.02, 0.22]} c={OBJ_C.or} t={t} brut />
              <B p={[0.11, 0, 0]} s={[0.02, 0.02, 0.22]} c={OBJ_C.or} t={t} brut />
              <B p={[0, -0.005, 0]} s={[0.2, 0.01, 0.18]} c="#BFE3FF" t={t} opacite={0.5} />
            </group>
          ))}
          <B p={[0, 0, 0]} s={[0.12, 0.02, 0.02]} c={OBJ_C.or} t={t} brut />
          <B p={[-0.3, 0, -0.1]} s={[0.02, 0.02, 0.34]} c={OBJ_C.or} t={t} brut r={[0, -0.1, 0]} />
          <B p={[0.3, 0, -0.1]} s={[0.02, 0.02, 0.34]} c={OBJ_C.or} t={t} brut r={[0, 0.1, 0]} />
        </group>
      );
    case "pipe":
      return (
        <group position={[0.1, 0.46, 0.3]} rotation={[0, -0.5, 0]} scale={0.8}>
          <B p={[0, 0.0, 0.05]} s={[0.04, 0.04, 0.5]} c="#3A2618" t={t} />
          <B p={[0, 0.07, -0.22]} s={[0.15, 0.2, 0.15]} c="#5A3A22" t={t} />
          <B p={[0, 0.18, -0.22]} s={[0.1, 0.02, 0.1]} c="#14100E" t={t} />
          <B p={[0, 0.0, 0.31]} s={[0.06, 0.06, 0.07]} c="#1A1620" t={t} />
        </group>
      );
    case "collier":
      return (
        <group position={[0, 0.45, -0.05]}>
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2;
            return <B key={k} p={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.22]} s={[0.07, 0.07, 0.07]} c={k % 3 === 0 ? "#F8F0DC" : OBJ_C.or} t={t} brut />;
          })}
          <B p={[0, 0.0, 0.26]} s={[0.12, 0.08, 0.12]} c="#E3231F" t={t} brut />
        </group>
      );
    case "montre":
      return (
        <group position={[0.1, 0.47, 0.25]} rotation={[0, 0.4, 0]}>
          <B p={[0, 0, 0]} s={[0.24, 0.05, 0.24]} c={OBJ_C.or} t={t} brut />
          <B p={[0, 0.03, 0]} s={[0.19, 0.02, 0.19]} c="#F6ECD4" t={t} brut />
          <B p={[0, 0.045, -0.03]} s={[0.012, 0.01, 0.09]} c="#27345F" t={t} brut />
          <B p={[0.03, 0.045, 0.02]} s={[0.07, 0.01, 0.012]} c="#27345F" t={t} brut />
          <B p={[0.0, 0.01, -0.22]} s={[0.025, 0.025, 0.28]} c={OBJ_C.or} t={t} brut />
        </group>
      );
    case "chapeau":
      return (
        <group position={[0, 0.5, 0.62]}>
          <B p={[0, 0, 0]} s={[0.66, 0.05, 0.62]} c="#5A4A6A" t={t} />
          <B p={[0, 0.14, 0]} s={[0.36, 0.26, 0.34]} c="#5A4A6A" t={t} />
          <B p={[0, 0.07, 0]} s={[0.38, 0.05, 0.36]} c="#E88F6A" t={t} />
        </group>
      );
    case "broche":
      return (
        <group position={[0.12, 0.465, 0.0]}>
          <B p={[0, 0, 0]} s={[0.17, 0.04, 0.17]} c={OBJ_C.or} t={t} brut r={[0, 0.78, 0]} />
          <B p={[0, 0.03, 0]} s={[0.09, 0.03, 0.09]} c="#5BC8B0" t={t} brut r={[0, 0.78, 0]} />
        </group>
      );
    case "bague":
      return (
        <group position={[-0.1, 0.465, 0.28]}>
          <B p={[0, 0, 0]} s={[0.14, 0.03, 0.14]} c={OBJ_C.or} t={t} brut />
          <B p={[0, 0.0, 0]} s={[0.08, 0.04, 0.08]} c="#101530" t={t} />
          <B p={[0, 0.05, 0]} s={[0.07, 0.07, 0.07]} c="#E8F3FF" t={t} brut r={[0.6, 0.6, 0]} />
        </group>
      );
    case "canne":
      return (
        <group position={[0.5, 0.1, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <B p={[0, 0, 0]} s={[0.07, 1.9, 0.07]} c={OBJ_C.bois} t={t} />
          <B p={[-0.1, 0.97, 0]} s={[0.3, 0.07, 0.07]} c={OBJ_C.bois} t={t} />
          <B p={[-0.24, 0.97, -0.1]} s={[0.07, 0.07, 0.2]} c={OBJ_C.bois} t={t} />
        </group>
      );
    default:
      return null;
  }
};

function visageDe(i: number, T: number, ev: Ev): VisageBebe {
  if (i === 13) {
    if (T < ev.yeux) return "ferme";
    if (T >= ev.sourit) return "sourire";
    if (T >= ev.parle0 && T < ev.parle1) return Math.floor((T - ev.parle0) * 7.5) % 2 ? "severe" : "parle";
    return "severe";
  }
  if (T < ev.yeux) return "ferme";
  return T >= ev.aube0 ? "vide" : "ouvert";
}

const Bebe: React.FC<{ i: number; T: number; ev: Ev; t: Teinte; bras13?: { de: V3; vers: V3 } | null }> = ({ i, T, ev, t, bras13 }) => {
  const cx = xBerceau(i);
  const hero = i === 13;
  const peau = hero ? "#E6BE9F" : PEAUX[Math.floor(alea(i * 5) * PEAUX.length)];
  const lange = hero ? "#E1D3F3" : LANGES[Math.floor(alea(i * 11 + 2) * LANGES.length)];
  const bande = LANGES[(Math.floor(alea(i * 11 + 2) * LANGES.length) + 3) % LANGES.length];
  const resp = 1 + 0.03 * Math.sin(T * 1.8 + i);
  const tourne = lisse(entre(T, ev.tourne + 0.045 * (i % 11), ev.tourne + 0.045 * (i % 11) + 0.85));
  const tex = useMemo(() => texVisageBebe(visageDe(i, T, ev)), [i, visageDe(i, T, ev)]);
  const marque = texMarque();
  const obj = objetDe(i);
  const pulse = 0.7 + 0.3 * Math.sin(T * 3.1 + i * 0.7);
  const cols = new THREE.Color(teinter(peau, t));
  return (
    <group position={[MAT[0] + cx, H_MAT, MAT[2] + BZ]}>
      <group scale={[1, resp, 1]}>
        <Bloc p={[0, 0.23, 0.3]} s={[0.74, 0.42, 1.05]} c={lange} t={t} />
        <Bloc p={[0, 0.2, 0.86]} s={[0.6, 0.3, 0.2]} c={lange} t={t} />
        <Bloc p={[0, 0.455, 0.18]} s={[0.76, 0.03, 0.14]} c={bande} t={t} />
        <Bloc p={[0, 0.455, 0.5]} s={[0.76, 0.03, 0.14]} c={bande} t={t} />
      </group>
      {/* tête : pivote au cou (θ > 0 : relevée vers les pieds, le visage regarde l'allée) */}
      <group position={[0, 0.34, -0.36]} rotation={[tourne * 1.2, 0, 0]}>
        <Bloc p={[0, 0, -0.26]} s={[0.62, 0.56, 0.6]} c={peau} t={t} />
        <Bloc p={[0, 0.285, -0.5]} s={[0.46, 0.05, 0.14]} c={hero ? "#CFCFD6" : "#4A2F1F"} t={t} />
        <mesh position={[0, 0.2875, -0.26]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
          <planeGeometry args={[0.58, 0.58]} />
          <meshBasicMaterial map={tex} transparent depthWrite={false} color={hero ? new THREE.Color().setRGB(1.12, 1.1, 1.1) : new THREE.Color().setRGB(Math.min(1.1, t[0] + 0.1), Math.min(1.1, t[1] + 0.1), Math.min(1.1, t[2] + 0.1))} />
        </mesh>
        {hero && (
          <mesh position={[0, 0.29, -0.26]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
            <planeGeometry args={[0.58, 0.58]} />
            <meshBasicMaterial map={texLunettes()} transparent depthWrite={false} color={new THREE.Color().setRGB(1.1, 1.1, 1.1)} fog={false} />
          </mesh>
        )}
      </group>
      {/* bras droit sorti du lange : bracelet blanc et marque rouge en forme d'aiguille */}
      {!(hero && bras13) && (
        <group position={[0.46, 0.36, -0.02]}>
          <Bloc p={[0, 0, 0]} s={[0.16, 0.16, 0.38]} c={peau} t={t} />
          <Bloc p={[0, 0, -0.14]} s={[0.18, 0.18, 0.08]} c="#F8F6EE" t={t} />
          <mesh position={[0, 0.085, 0.03]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
            <planeGeometry args={[0.17, 0.17]} />
            <meshBasicMaterial map={marque} transparent depthWrite={false} color={new THREE.Color().setRGB(0.85 + 0.2 * pulse, 0.85 + 0.2 * pulse, 0.85 + 0.2 * pulse)} fog={false} />
          </mesh>
          <Lueur p={[0, 0.2, 0.03]} s={0.9} c="#FF3B30" o={0.32 * pulse} />
        </group>
      )}
      {/* le bras de Tom tendu : le bébé 13 attrape son doigt (bras étiré jusqu'au bout du doigt) */}
      {hero && bras13 && <BrasBebe de={bras13.de} vers={bras13.vers} peau={peau} t={t} />}
      {obj && <ObjetBebe kind={obj} t={t} T={T} />}
      <Ombre x={0} z={0.1} y={-H_MAT + 0.08} r={1.5} o={0.38} etire={1.35} />
      <primitive object={new THREE.Object3D()} />
      <mesh visible={false}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
        <meshBasicMaterial color={cols} />
      </mesh>
    </group>
  );
};

/** Bras du bébé étiré entre l'épaule et le doigt de Tom (repère du berceau), poing refermé autour du doigt. */
const BrasBebe: React.FC<{ de: V3; vers: V3; peau: string; t: Teinte }> = ({ de, vers, peau, t }) => {
  const d = new THREE.Vector3(vers[0] - de[0], vers[1] - de[1], vers[2] - de[2]);
  const L = Math.max(0.05, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const col = teinter(peau, t);
  return (
    <>
      <mesh position={[(de[0] + vers[0]) / 2, (de[1] + vers[1]) / 2, (de[2] + vers[2]) / 2]} quaternion={q} scale={[0.15, L, 0.15]} geometry={geometrieBloc()}>
        <meshBasicMaterial vertexColors color={col} />
      </mesh>
      <group position={vers}>
        <Bloc p={[0, 0, 0]} s={[0.24, 0.2, 0.24]} c={peau} t={t} />
        <Bloc p={[0.0, 0.0, 0.12]} s={[0.22, 0.07, 0.05]} c={peau} t={t} r={[0.2, 0, 0]} />
        <Bloc p={[0.0, 0.07, 0.0]} s={[0.1, 0.08, 0.28]} c={peau} t={t} />
      </group>
    </>
  );
};

/** Les 47 berceaux : plaques numérotées (atlas), ombres, bébés. */
const Bebes: React.FC<{ T: number; ev: Ev; t: Teinte; cam: V3; tom: Acteur | null }> = ({ T, ev, t, cam, tom }) => {
  const plaques = useMemo(() => {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 1; i <= N_BEBES; i++) {
      const cx = MAT[0] + xBerceau(i);
      const z = MAT[2] + BZ + 1.25 + 0.075;
      const [u0, v0, u1, v1] = uvNumero(i);
      const w = 0.46;
      const h = 0.31;
      const y = 0.93;
      const o = pos.length / 3;
      pos.push(cx - w, y - h, z, cx + w, y - h, z, cx + w, y + h, z, cx - w, y + h, z);
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, []);
  // bras du bébé 13 : de l'épaule au doigt de Tom (repère du berceau, centre de matelas = origine)
  let bras13: { de: V3; vers: V3 } | null = null;
  if (tom) {
    const grabK = lisse(entre(T, ev.grab - 0.4, ev.grab + 0.1));
    if (grabK > 0.001) {
      const m = mainFin(tom.p, tom.ry, tom.echelle, tom.pose, -1);
      const bout = sA(m.o, m.dir, 0.3 * tom.echelle);
      const loc: V3 = [bout[0] - (MAT[0] + xBerceau(13)), bout[1] - H_MAT, bout[2] - (MAT[2] + BZ)];
      const repos: V3 = [0.46, 0.36, -0.02];
      const vers: V3 = [mel(repos[0], loc[0], grabK), mel(repos[1], loc[1], grabK), mel(repos[2], loc[2], grabK)];
      bras13 = { de: [0.4, 0.36, -0.4], vers };
    }
  }
  const proches = [];
  for (let i = 1; i <= N_BEBES; i++) if (Math.abs(MAT[0] + xBerceau(i) - cam[0]) < 90) proches.push(i);
  return (
    <>
      <mesh geometry={plaques}>
        <meshBasicMaterial map={texNumeros()} color={new THREE.Color().setRGB(Math.min(1.1, t[0] + 0.25), Math.min(1.1, t[1] + 0.25), Math.min(1.1, t[2] + 0.25))} />
      </mesh>
      {proches.map((i) => (
        <Bebe key={i} i={i} T={T} ev={ev} t={t} bras13={i === 13 ? bras13 : null} />
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Anciens fantômes (révélation : les bébés sont les anciens, rembobinés)
const T_VIEUX: Array<import("../../avatar").Tenue> = [
  { genre: "dame", peau: "#E3BC9A", haut: "#B48FD8", bas: "#6B5A78", chaussures: "#4B3A45", cheveux: "#D8D8E0", bas2: "#B3A398", robe: "#8F78BC", lunettes: "#D6A733" },
  { genre: "figurant", peau: "#D9AE8B", haut: "#7C8FB8", bas: "#4A4F58", chaussures: "#2A2A30", cheveux: "#D0D0D6", feutre: "#5A4A6A" },
  T_ODETTE,
  { genre: "figurant", peau: "#C99A72", haut: "#8FB89C", bas: "#5A4A3A", chaussures: "#2A2A30", cheveux: "#E0E0E6", lunettes: "#2A2A30" },
  { genre: "dame", peau: "#E6B98F", haut: "#E8D6A0", bas: "#4A5A66", chaussures: "#4B3A45", cheveux: "#CFCFD6", bas2: "#B3A398", robe: "#A8BDE0" },
  { genre: "figurant", peau: "#DDB08A", haut: "#C46A5A", bas: "#4A4F58", chaussures: "#2A2A30", cheveux: "#D6D6DC", casquette: "#4A5A66" },
  { genre: "dame", peau: "#D9AE8B", haut: "#9ED0BB", bas: "#5A4A6A", chaussures: "#4B3A45", cheveux: "#DADAE2", bas2: "#B3A398", robe: "#5E9C86" },
];
const Anciens: React.FC<{ T: number; ev: Ev; t: Teinte; frame: number }> = ({ T, ev, t, frame }) => {
  const entree = lisse(entre(T, ev.anciens0, ev.anciens0 + 0.6));
  const rewind = lisse(entre(T, ev.rembobine0, ev.rembobine0 + 1.25));
  const sortie = lisse(entre(T, ev.rembobine0 + 0.9, ev.rembobine0 + 1.5));
  const o = 0.78 * entree * (1 - sortie);
  if (o < 0.02) return null;
  return (
    <>
      {T_VIEUX.map((tenue, k) => {
        const i = 11 + k;
        const x = MAT[0] + xBerceau(i);
        const base: V3 = [x + (alea(k + 3) - 0.5) * 0.6, 0, MAT[2] + 1.0 + alea(k) * 0.6];
        const cible: V3 = [x, H_MAT + 0.5, MAT[2] + BZ - 0.45];
        const s = mel(1, 0.2, rewind);
        const p: V3 = [mel(base[0], cible[0], rewind), mel(base[1], cible[1], rewind), mel(base[2], cible[2], rewind)];
        const pose: Pose = { ...poseDebout(T, k), tete: [0, 0] };
        return (
          <group key={i}>
            <Avatar p={p} ry={0} pose={pose} tenue={tenue} emotion="apaise" frame={frame} graine={k} teinte={[t[0] * 1.3, t[1] * 1.3, t[2] * 1.4]} echelle={0.95 * s} sansClin opacite={o} />
            <Lueur p={[p[0], p[1] + 1.8 * s, p[2]]} s={6 * s} c="#CFE8FF" o={0.55 * entree * (1 - sortie)} />
          </group>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Personnages (Tom, Clara, Odette, médecin, habitants)
type Lite = { id: string; a: Acteur };
const Hair = ({ t, c }: { t: Teinte; c: string }) => (
  <>
    <Bloc p={[-0.2, 0.98, 0.08]} s={[0.2, 0.22, 0.2]} c={c} t={t} r={[0, 0.4, 0.3]} />
    <Bloc p={[0.14, 1.02, -0.12]} s={[0.2, 0.26, 0.2]} c={c} t={t} r={[0, 0.2, -0.35]} />
    <Bloc p={[0.32, 0.94, 0.22]} s={[0.16, 0.2, 0.16]} c={c} t={t} r={[0.3, 0, -0.5]} />
    <Bloc p={[-0.05, 1.04, 0.2]} s={[0.14, 0.2, 0.14]} c={c} t={t} r={[0.4, 0.3, 0.2]} />
  </>
);
const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete"; T: number; ev: Ev }> = ({ id, t, zone, T, ev }) => {
  if (zone === "corps") {
    if (id === "tom" || id === "tomPetit")
      return (
        <>
          {[0.18, 0.5, 0.82].map((y) => (
            <Bloc key={y} p={[0, y, 0.238]} s={[0.93, 0.09, 0.03]} c="#F0F6E8" t={t} />
          ))}
        </>
      );
    if (id === "clara" || id === "medecin")
      return (
        <>
          <Bloc p={[0, 0.88, 0.25]} s={[0.1, 0.34, 0.03]} c="#1A1620" t={t} r={[0, 0, 0.2]} />
          <Bloc p={[0.22, 0.52, 0.255]} s={[0.12, 0.14, 0.03]} c="#7FD0B0" t={t} />
          <Bloc p={[0, 0.52, 0.255]} s={[0.12, 0.12, 0.03]} c="#C8CCD8" t={t} />
        </>
      );
    return null;
  }
  if (id === "tom" || id === "tomPetit") return <Hair t={t} c="#4A2F1F" />;
  if (id === "clara")
    return (
      <>
        <Bloc p={[0, 0.98, -0.3]} s={[0.4, 0.34, 0.4]} c="#5A3A2A" t={t} />
        <Bloc p={[0, 1.2, -0.3]} s={[0.22, 0.12, 0.22]} c="#5A3A2A" t={t} />
        <Bloc p={[0, 0.92, 0.0]} s={[0.9, 0.08, 0.9]} c="#5A3A2A" t={t} />
      </>
    );
  if (id === "medecin") return <Bloc p={[0, 0.27, 0.43]} s={[0.36, 0.08, 0.05]} c="#2B2118" t={t} />;
  if (id === "odette" || id === "odetteSoupe")
    return (
      <mesh position={[0, 0.4, 0.425]} renderOrder={3}>
        <planeGeometry args={[0.8, 0.8]} />
        <meshBasicMaterial map={texLunettes()} transparent depthWrite={false} color={new THREE.Color().setRGB(Math.min(1.1, t[0] + 0.1), Math.min(1.1, t[1] + 0.1), Math.min(1.1, t[2] + 0.1))} />
      </mesh>
    );
  void T;
  void ev;
  return null;
};

const MainTom: React.FC<{ t: Teinte; marque: number }> = ({ t, marque }) => (
  <group>
    <Bloc p={[0, 0.0, 0.0]} s={[0.5, 0.12, 0.5]} c="#EDC29A" t={t} />
    <Bloc p={[0, -0.18, 0]} s={[0.1, 0.32, 0.1]} c="#EDC29A" t={t} />
    {marque > 0.01 &&
      [-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.262, 0.07, 0]} rotation={[0, (s * Math.PI) / 2, 0]} renderOrder={3}>
            <planeGeometry args={[0.34, 0.34]} />
            <meshBasicMaterial map={texMarque()} transparent depthWrite={false} opacity={marque} fog={false} />
          </mesh>
        </group>
      ))}
    {marque > 0.01 && <Lueur p={[0, 0.1, 0]} s={1.5} c="#FF3B30" o={0.5 * marque} />}
  </group>
);
const objets = (id: string, t: Teinte): { d?: React.ReactNode; g?: React.ReactNode } => {
  if (id === "clara" || id === "medecin")
    return {
      g: (
        <group position={[0, -0.05, 0.12]} rotation={[0.1, 0, 0]}>
          <Bloc p={[0, 0, 0.0]} s={[0.46, 0.6, 0.05]} c="#C9A27A" t={t} />
          <Bloc p={[0, 0, 0.035]} s={[0.4, 0.52, 0.02]} c="#F6F1E4" t={t} />
          <Bloc p={[0, 0.3, 0.04]} s={[0.16, 0.06, 0.04]} c="#8C93B0" t={t} />
          <Bloc p={[-0.08, 0.05, 0.05]} s={[0.2, 0.02, 0.01]} c="#27345F" t={t} />
          <Bloc p={[-0.08, -0.05, 0.05]} s={[0.24, 0.02, 0.01]} c="#27345F" t={t} />
        </group>
      ),
    };
  if (id === "odetteSoupe")
    return {
      g: (
        <group>
          <Bloc p={[0, -0.0, 0.0]} s={[0.05, 0.05, 0.7]} c="#C8CCD8" t={t} />
          <Bloc p={[0, -0.08, 0.38]} s={[0.22, 0.16, 0.22]} c="#C8CCD8" t={t} />
        </group>
      ),
    };
  if (id === "tomPetit")
    return { d: <group><Bloc p={[0, 0, 0.0]} s={[0.05, 0.05, 0.4]} c="#C8CCD8" t={t} /><Bloc p={[0, -0.02, 0.22]} s={[0.12, 0.05, 0.12]} c="#C8CCD8" t={t} /></group> };
  return {};
};

function retouche(id: string, a: Acteur, T: number, ev: Ev, dessinCam: V3): { pose?: Pose; ry?: number; emotion?: Acteur["emotion"]; rx?: number } {
  void dessinCam;
  if (id === "tom") {
    const pres = Math.hypot(a.p[0] - TOM_B13[0], a.p[2] - TOM_B13[2]) < 0.1;
    if (!pres) return {};
    const k = lisse(entre(T, ev.suit + 2.0, ev.grab + 0.05));
    const pose = poseAttrape(T, k);
    // à « murmuré » Tom relève la tête : le visage de face, blême, pour le gros plan
    pose.tete = [0, mel(pose.tete?.[1] ?? 0.42, -0.1, lisse(entre(T, ev.parle0 - 1.6, ev.parle0 - 1.0)))];
    return { pose };
  }
  if (id === "clara") {
    const pres = Math.hypot(a.p[0] - CLARA_B13[0], a.p[2] - CLARA_B13[2]) < 0.1;
    return pres ? { pose: poseDossier(T, 1) } : {};
  }
  if (id === "medecin") return { pose: poseBrasCroises(T) };
  if (id === "odette") {
    const k = lisse(entre(T, ev.efface0 + 0.2, ev.efface0 + 0.55));
    return { pose: k > 0 ? poseSurprise(T, k) : poseTricote(T), rx: basculeAngle(T, ev) };
  }
  if (id === "odetteSoupe") return { pose: poseServir(T) };
  if (id === "tomPetit") return { pose: poseEnfantTable(T), emotion: "sourire" };
  if (id.startsWith("g")) return { pose: poseRegardeHaut(T, a.graine, id === "g2" || id === "g5" || id === "g1") };
  return {};
}
/** Angle (rad) du fauteuil à bascule : il se balance encore quand Odette n'y est plus. */
export function basculeAngle(T: number, ev: Ev): number {
  const amp = 0.07 + 0.05 * lisse(entre(T, ev.efface0, ev.efface1 + 0.5));
  return amp * Math.sin(T * 1.7) * (T > ev.efface0 ? 1 : 0.85);
}

const Perso: React.FC<{ l: Lite; frame: number; T: number; ev: Ev; t: Teinte; opa?: number }> = ({ l, frame, T, ev, t, opa = 1 }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const o = objets(id, t);
  const marque = id === "tom" ? lisse(entre(T, ev.marqueTom, ev.marqueTom + 0.5)) : 0;
  const mainD = id === "tom" ? <MainTom t={t} marque={marque} /> : o.d;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={opa} rx={a.rx} mainD={mainD} mainG={o.g}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" T={T} ev={ev} />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" T={T} ev={ev} />
        </group>
      </group>
    </Avatar>
  );
};

function acteursDe(data: DonneesConte, T: number, cam: V3, lieu: Lieu, portee: number) {
  const ev = data.ev;
  return visibles(data, T, cam, portee)
    .filter((v) => lieuDe(v.a.p) === lieu)
    .map(({ id, a, d }) => {
      const r = retouche(id, a, T, ev, cam);
      const aa: Acteur = { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion, rx: r.rx ?? a.rx };
      return { id, a: aa, d };
    });
}

// ------------------------------------------------------------------ Dessins dynamiques (cadran, compteur)
function useToile(w: number, h: number) {
  return useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 8;
    return { c: cv.getContext("2d")!, tx };
  }, [w, h]);
}
export const HorlogeMairie: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => {
  const cad = useToile(1024, 1024);
  const cpt = useToile(768, 288);
  const ang = aiguilles(T, ev);
  dessinerCadran(cad.c, { h: ang.h, m: ang.m, flou: ang.flou, vib: ang.vib, lueur: ang.lueur });
  cad.tx.needsUpdate = true;
  const an = anneeDe(T, ev);
  dessinerCompteur(cpt.c, an, Math.min(1, vitesseHorloge(T, ev) / 120), ang.lueur);
  cpt.tx.needsUpdate = true;
  const vx = Math.sin(T * 90) * ang.vib * 0.06;
  return (
    <>
      <mesh position={[CADRAN[0] + vx, CADRAN[1], CADRAN[2]]} renderOrder={2}>
        <circleGeometry args={[5.0, 64]} />
        <meshBasicMaterial map={cad.tx} transparent fog={false} toneMapped={false} />
      </mesh>
      <mesh position={[COMPTEUR[0], COMPTEUR[1], COMPTEUR[2]]} renderOrder={2}>
        <planeGeometry args={[8, 3]} />
        <meshBasicMaterial map={cpt.tx} transparent fog={false} toneMapped={false} />
      </mesh>
      <Lueur p={[CADRAN[0], CADRAN[1], CADRAN[2] + 1.2]} s={16 + 8 * ang.lueur} c="#FFD9A0" o={0.3 + 0.35 * ang.lueur} />
      <Lueur p={[COMPTEUR[0], COMPTEUR[1], COMPTEUR[2] + 1]} s={9} c="#FFB347" o={0.28 + 0.2 * ang.lueur} />
    </>
  );
};

// ------------------------------------------------------------------ Lieux
const Place: React.FC<{ zones: ZonesBebes; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const amb = ambPlace(T, ev);
  const liste = acteursDe(data, T, cam, "place", 120);
  const proches = zones.donneesPlace.fenetres.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 95).slice(0, 70);
  const nuit = amb.nuit;
  const tG: Teinte = [Math.min(1.2, amb.tint[0] * 1.15), Math.min(1.2, amb.tint[1] * 1.15), Math.min(1.2, amb.tint[2] * 1.15)];
  return (
    <>
      <Zone g={zones.place} t={amb.tint} />
      <Zone g={zones.placeLum} t={amb.lum} />
      {amb.aube < 0.7 && (
        <group position={cam}>
          <Ciel lune={[-110, 150, -300]} rayonLune={24} couleurLune="#FFF6DA" etoiles />
        </group>
      )}
      <HorlogeMairie T={T} ev={ev} />
      {/* maternité éclairée : enseigne et halo chaud */}
      <mesh position={[MATERNITE_EXT[0] - 0.36, 6.4, MATERNITE_EXT[2]]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8, 2]} />
        <meshBasicMaterial map={texEnseigne()} />
      </mesh>
      <Lueur p={[MATERNITE_EXT[0] - 4, 5, MATERNITE_EXT[2]]} s={34} c="#FFCB8A" o={0.3 * nuit + 0.1} />
      <Tache p={[MATERNITE_EXT[0] - 5, 0.16, MATERNITE_EXT[2]]} s={[20, 30]} c="#FFC98A" o={0.35 * nuit} />
      {/* éclairage froid de la tour et pluie de lumière sur la place */}
      <Faisceau p={[0, 17, -22]} dir={[0, -0.8, 1]} long={36} rayon={9} c="#FFD9A0" o={0.035 + 0.03 * nuit} />
      <Tache p={[0, 0.14, -14]} s={[34, 22]} c="#FFD9A0" o={0.16 + 0.18 * nuit} />
      {zones.donneesPlace.lampes.map((l, i) => {
        const d = Math.hypot(l[0] - cam[0], l[2] - cam[2]);
        if (d > 130) return null;
        return (
          <group key={i}>
            <Lueur p={l} s={9} c="#FFC766" o={0.78 * (0.4 + 0.6 * nuit)} />
            <Tache p={[l[0], 0.16, l[2]]} s={[15, 15]} c="#FFB454" o={0.5 * nuit + 0.1} />
          </group>
        );
      })}
      {proches.map((w, i) => (
        <Lueur key={i} p={w} s={3.2} c="#FFC766" o={0.4 * (0.4 + 0.6 * nuit)} />
      ))}
      <Brume T={T} centre={[0, 0, 6]} rayon={28} couleur={amb.aube > 0.5 ? "#F4D8C8" : "#9CB0E0"} o={mel(0.3, 0.34, amb.aube)} />
      {liste.map(({ id, a, d }) => (
        <group key={id}>
          <Perso l={{ id, a }} frame={frame} T={T} ev={ev} t={tG} />
          {d < 50 && a.rx === 0 && <Ombre x={a.p[0]} z={a.p[2]} y={0.14} r={0.8 * a.echelle} o={0.4} etire={1.3} />}
        </group>
      ))}
    </>
  );
};

const Maternite: React.FC<{ zones: ZonesBebes; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const amb = ambMat(T, ev);
  const vac = vacille(T, ev);
  const lumT: Teinte = [amb.lum[0] * vac, amb.lum[1] * vac, amb.lum[2] * vac];
  const liste = acteursDe(data, T, cam, "mat", 90);
  const tomA = data.acteur("tom", T);
  const tomR = tomA && Math.hypot(tomA.p[0] - TOM_B13[0], tomA.p[2] - TOM_B13[2]) < 0.1 ? { ...tomA, pose: poseAttrape(T, lisse(entre(T, ev.suit + 2.0, ev.grab + 0.05))) } : null;
  const tG: Teinte = [Math.min(1.2, amb.tint[0] * 1.25), Math.min(1.2, amb.tint[1] * 1.25), Math.min(1.2, amb.tint[2] * 1.25)];
  const dm = zones.donneesMat;
  const aube = amb.aube;
  const proches = dm.veilleuses.filter((v) => Math.abs(v[0] - cam[0]) < 40);
  return (
    <>
      <Zone g={zones.mat} t={amb.tint} />
      <Zone g={zones.matLum} t={lumT} />
      <Zone g={zones.matDehors} t={amb.dehors} />
      {/* enseigne 03:33 et affiche sur le mur du fond */}
      <mesh position={[MAT[0] - 13.2, 5.5, MAT[2] + HALL.z0 + 0.14]}>
        <planeGeometry args={[3.7, 1.85]} />
        <meshBasicMaterial map={texReveil()} toneMapped={false} fog={false} />
      </mesh>
      <Lueur p={[MAT[0] - 13.2, 5.5, MAT[2] + HALL.z0 + 1.4]} s={8} c="#FF3B30" o={0.32 * (1 - aube)} />
      <mesh position={[MAT[0] - 25.6, 5.3, MAT[2] + HALL.z0 + 0.14]}>
        <planeGeometry args={[3.2, 2.4]} />
        <meshBasicMaterial map={texAffiche()} color={new THREE.Color().setRGB(0.95, 1, 1)} />
      </mesh>
      {/* cloison vitrée translucide */}
      {[[HALL.x0, PORTE.x0 - 0.3], [PORTE.x1 + 0.3, HALL.x1]].map(([a, b], i) => (
        <mesh key={i} position={[MAT[0] + (a + b) / 2, 4.15, MAT[2] + 8]}>
          <planeGeometry args={[b - a, 6.1]} />
          <meshBasicMaterial color="#B6F0E4" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* lumières : veilleuses, plafonniers, faisceaux froids des fenêtres, brume basse */}
      {proches.map((v, i) => (
        <group key={i}>
          <Lueur p={v} s={2.2} c="#FFC766" o={0.55 + 0.1 * Math.sin(T * 3 + i)} />
        </group>
      ))}
      {dm.plafonniers
        .filter((p) => Math.abs(p[0] - cam[0]) < 38)
        .map((p, i) => (
          <group key={i}>
            <Lueur p={[p[0], p[1] - 0.3, p[2]]} s={6} c="#CFFFEF" o={0.18 * vac * (1 - 0.4 * aube)} />
            <Tache p={[p[0], 0.14, p[2]]} s={[11, 7]} c="#CFFFEF" o={0.12 * vac} />
          </group>
        ))}
      {Array.from({ length: 8 }, (_, k) => {
        const x = Math.round((cam[0] - MAT[0] - 6.4) / 12.4) * 12.4 + 6.4 + (k - 3) * 12.4 + 3.0;
        return <Faisceau key={k} p={[MAT[0] + x, 7.2, MAT[2] + HALL.z0 + 0.2]} dir={[0.05, -0.9, 0.9]} long={30} rayon={2.8} c={aube > 0.5 ? "#FFC9A0" : "#9DB4FF"} o={0.045 + 0.04 * aube} />;
      })}
      <Tache p={[cam[0], 0.4, MAT[2] - 1.5]} s={[90, 18]} c={aube > 0.5 ? "#F4D2C0" : "#BFE8DC"} o={0.2} />
      <Poussiere T={T} centre={[cam[0], 3.2, MAT[2] - 2]} demi={[16, 3.2, 8]} n={90} opacite={0.5} couleur={aube > 0.5 ? "#FFE2C0" : "#E0FFF4"} />
      {/* spot froid sur le berceau 13 (twist) */}
      <Faisceau p={[BERCEAU(13)[0], 8.6, BERCEAU(13)[2] + 0.2]} dir={[0, -1, 0.05]} long={7.8} rayon={1.7} c="#EAF6FF" o={0.05 + 0.07 * lisse(entre(T, ev.parle0 - 0.5, ev.parle0)) * (1 - lisse(entre(T, ev.sourit - 0.5, ev.sourit)))} />
      <Bebes T={T} ev={ev} t={tG} cam={cam} tom={tomR} />
      <Anciens T={T} ev={ev} t={tG} frame={frame} />
      {liste.map(({ id, a, d }) => (
        <group key={id}>
          <Perso l={{ id, a }} frame={frame} T={T} ev={ev} t={tG} />
          {d < 50 && a.rx === 0 && <Ombre x={a.p[0]} z={a.p[2]} y={0.1} r={0.8 * a.echelle} o={0.4} etire={1.3} />}
        </group>
      ))}
    </>
  );
};

const Maison: React.FC<{ zones: ZonesBebes; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const amb = ambMaison(T, ev);
  const liste = acteursDe(data, T, cam, "maison", 60);
  const lp = zones.donneesMaison.lampes[0];
  const alim = T > ev.efface0 ? 0.88 + 0.12 * Math.sin(T * 23) * Math.sin(T * 7) : 1;
  const ang = basculeAngle(T, ev);
  const tG: Teinte = [Math.min(1.3, amb.tint[0] * 1.2), Math.min(1.3, amb.tint[1] * 1.15), Math.min(1.3, amb.tint[2] * 1.1)];
  const fade = 1 - lisse(entre(T, ev.efface0, ev.efface1));
  const bp = MS(BERCEUSE_POS[0], 0, BERCEUSE_POS[2]);
  const sp = (T >= ev.parle0 - 0.5 ? 1 : 0) * lisse(entre(T, ev.parle0 - 0.4, ev.parle0));
  void sp;
  return (
    <>
      <Zone g={zones.maison} t={amb.tint} />
      <Zone g={zones.maisonLum} t={[amb.lum[0] * alim, amb.lum[1] * alim, amb.lum[2] * alim]} />
      <Zone g={zones.maisonDehors} t={[0.7, 0.8, 1.2]} />
      <mesh geometry={zones.bascule} position={bp} rotation={[ang, 0, 0]}>
        <meshBasicMaterial vertexColors color={new THREE.Color().setRGB(amb.tint[0], amb.tint[1], amb.tint[2])} />
      </mesh>
      {/* lampe de chevet, lueurs chaudes, lune à la fenêtre */}
      <Lueur p={lp} s={10} c="#FFD9A0" o={0.62 * alim} />
      <Tache p={[lp[0] + 1.5, 0.16, lp[2] + 1.2]} s={[16, 14]} c="#FFC98A" o={0.45 * alim} />
      <Lueur p={MS(8.4, 3.9, -6.8)} s={8} c="#FFB347" o={0.35} />
      <Faisceau p={MS(0, 6.4, -8.6)} dir={[0.0, -0.55, 1]} long={16} rayon={3.4} c="#9DB4FF" o={0.06} />
      <Tache p={MS(0.5, 0.16, -3.4)} s={[12, 6]} c="#BFD0FF" o={0.2} />
      <Lueur p={MS(10.6, 3.0, 0.5)} s={9} c="#FFF3D2" o={0.28} />
      {/* tasse fumante et vapeur */}
      <Bloc p={[TASSE_POS[0] + MAISON[0], TASSE_POS[1] + 0.16, TASSE_POS[2] + MAISON[2]]} s={[0.44, 0.34, 0.44]} c="#F8F4EA" t={tG} />
      <Bloc p={[TASSE_POS[0] + MAISON[0] + 0.28, TASSE_POS[1] + 0.16, TASSE_POS[2] + MAISON[2]]} s={[0.12, 0.2, 0.06]} c="#F8F4EA" t={tG} />
      <Bloc p={[TASSE_POS[0] + MAISON[0], TASSE_POS[1] + 0.31, TASSE_POS[2] + MAISON[2]]} s={[0.36, 0.03, 0.36]} c="#7A4A2F" t={tG} />
      <Vapeur T={T} p={[TASSE_POS[0] + MAISON[0], TASSE_POS[1] + 0.4, TASSE_POS[2] + MAISON[2]]} haut={2.2} o={0.55} />
      {/* marmite de soupe (souvenir) et bol sur la table */}
      <Vapeur T={T + 3} p={MS(8.0, 3.45, -7.4)} haut={2.6} o={0.5} n={26} />
      <Bloc p={MS(TABLE_POS[0], 1.35, TABLE_POS[2] - 1.15)} s={[0.8, 0.28, 0.8]} c="#F8F4EA" t={tG} />
      <Bloc p={MS(TABLE_POS[0], 1.47, TABLE_POS[2] - 1.15)} s={[0.62, 0.04, 0.62]} c="#E88F6A" t={tG} />
      <Vapeur T={T + 1.5} p={MS(TABLE_POS[0], 1.57, TABLE_POS[2] - 1.15)} haut={1.6} o={0.5} n={18} />
      {/* étincelles dorées quand Odette s'efface */}
      {T > ev.efface0 - 0.1 && T < ev.efface1 + 1.4 && (
        <Nuage
          n={36}
          T={T}
          taille={0.2}
          couleur="#FFE3A0"
          opacite={0.9 * (1 - lisse(entre(T, ev.efface1 + 0.2, ev.efface1 + 1.4)))}
          additif
          fn={(i, t, o) => {
            const u = Math.max(0, t - ev.efface0 + 0.1);
            o[0] = bp[0] + Math.sin(i * 12.9) * 0.9 * (0.6 + u * 0.4);
            o[1] = bp[1] + 1.2 + alea(i * 3) * 2.2 + u * (0.5 + alea(i) * 0.9);
            o[2] = bp[2] + Math.cos(i * 7.7) * 0.7;
            return true;
          }}
        />
      )}
      <Poussiere T={T} centre={MS(0, 3.4, 0)} demi={[9, 3.4, 8]} n={70} opacite={0.5} />
      {liste.map(({ id, a, d }) => {
        const opa = id === "odette" ? fade : 1;
        if (opa < 0.02) return null;
        return (
          <group key={id}>
            <Perso l={{ id, a }} frame={frame} T={T} ev={ev} t={tG} opa={opa} />
            {d < 40 && a.rx === 0 && id !== "odette" && <Ombre x={a.p[0]} z={a.p[2]} y={0.1} r={0.8 * a.echelle} o={0.4} etire={1.3} />}
          </group>
        );
      })}
    </>
  );
};

const Rue: React.FC<{ zones: ZonesBebes; T: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, e }) => {
  const cam = e.cam.pos;
  const amb = ambRue();
  const d = zones.donneesRue;
  const fen = d.fenetres.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 75).slice(0, 70);
  const por = d.portes.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 80);
  const lam = d.lampes.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 90);
  const pch = d.porches.filter((w) => Math.hypot(w.p[0] - cam[0], w.p[2] - cam[2]) < 70);
  return (
    <>
      <Zone g={zones.rue} t={amb.tint} />
      <Zone g={zones.rueLum} t={amb.lum} />
      <group position={cam}>
        <Ciel lune={[-60, 120, 300]} rayonLune={22} couleurLune="#FFF6DA" etoiles />
      </group>
      {fen.map((w, i) => (
        <Lueur key={i} p={w} s={3.4} c="#FFC766" o={0.42} />
      ))}
      {por.map((w, i) => (
        <group key={i}>
          <Lueur p={w} s={6} c="#FFD9A0" o={0.55} />
          <Tache p={[w[0], 0.2, w[2] + (w[2] < RUE[2] ? 3.4 : -3.4)]} s={[6, 7]} c="#FFC98A" o={0.5} />
          <Vapeur T={T + i * 1.7} p={[w[0] + (i % 2 ? 0.8 : -0.8), 1.15, w[2] + (w[2] < RUE[2] ? 2.4 : -2.4)]} haut={1.6} o={0.35} n={12} />
        </group>
      ))}
      {lam.map((l, i) => (
        <group key={i}>
          <Lueur p={l} s={9} c="#FFC766" o={0.75} />
          <Tache p={[l[0], 0.16, l[2]]} s={[15, 15]} c="#FFB454" o={0.5} />
        </group>
      ))}
      {pch.map((w, i) => (
        <mesh key={i} geometry={zones.bascule} position={[w.p[0], w.p[1], w.p[2]]} rotation={[0.16 * Math.sin(T * 1.35 + i * 1.9), w.ry, 0, "YXZ"]} scale={0.8}>
          <meshBasicMaterial vertexColors color={new THREE.Color().setRGB(amb.tint[0], amb.tint[1], amb.tint[2])} />
        </mesh>
      ))}
      <Brume T={T} centre={[cam[0], 0, RUE[2]]} rayon={34} couleur="#8FA8E0" o={0.34} />
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeBebeshorloge: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireBebeshorloge(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  return (
    <>
      {lieu === "place" && <Place zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "mat" && <Maternite zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "maison" && <Maison zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "rue" && <Rue zones={zones} T={T} e={e} data={data} />}
    </>
  );
};
void E_ODETTE;
void MA;
