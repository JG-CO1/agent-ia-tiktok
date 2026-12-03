/**
 * « Reggae » — décor dynamique : rue tropicale et place de fin d'après-midi (panneau « TRISTE = REGGAE OBLIGATOIRE », enceintes qui pulsent,
 * ondes et notes sur le temps), maison jaune (enceinte qui s'allume toute seule), rue sous la pluie grise, escalier de béton à lumière verte,
 * salle souterraine (foule noire sans visage, lasers, LED, DJ). Seul le lieu où se trouve la caméra est dessiné (lieux éloignés de plus de 400
 * unités). Le tempo est de 75 BPM : un battement toutes les 0,8 s depuis T = 0.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, poseAssise, type Membre, type Pose, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Faisceau, Lueur, Ombre, Silhouette, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import {
  AMPOULES_ESC, BANC_X, BANC_Z, DJ_P, ESC, FIGEES_C, LAMPES_PLUIE, MUR_LED, PANNEAU_Y, PANNEAU_Z, PLACE_C, PORCHE_ENC, PORTE_H, PORTE_Z, RIG, ROUGE, JAUNE, VERT, ST, TABLE_DJ,
  construireReggae, es, mz, pl, ru, sa, solEscalier, type Zones,
} from "./monde";
import {
  ampFoule, chienEtat, EST, NORD, SUD, type EtatChien,
} from "./histoire";
import { Anneaux, Aspirateur, Bk, BarresLED, Cable, Chien, Confettis, Enceinte, FouleNoire, Guitare, Lasers, Notes, Nuage, Platines, Pluie, Poussiere, SilhouetteHero, Telephone, TexteFinal, Tige, Tristesses, TubeAspi, Voile } from "./objets";
import {
  mainFin, phase, poseAbattu, poseAccueille, poseDJ, poseDJAccueil, poseDJGrave, poseDJPointe, poseDanseAspi, poseEcoute, poseJoieReggae, poseLarmes, poseSerreChien, poseSidere, poseSkank, poseStupeur,
  poseTelephone, poseTendu,
} from "./poses";
import { SILHOUETTES } from "./silhouettes";
import { texBoutique, texCiel, texOnAir, texPanneau, texPlaqueRadio } from "./toile";

export const cielReggae = (e?: EtatConte) => e?.ciel ?? "#FFB27A";
export type Lieu = "rue" | "maison" | "pluie" | "escalier" | "salle";
export const lieuDe = (p: V3): Lieu => (p[2] > 300 ? "escalier" : p[2] < -300 ? "salle" : p[0] > 300 ? "maison" : p[0] < -300 ? "pluie" : "rue");

const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const tt = (c: [number, number, number]): Teinte => c;
const BAT = 0.8;

// ------------------------------------------------------------------ Ambiances
const TINT: Record<Lieu, [Teinte, Teinte]> = {
  rue: [tt([1.04, 0.99, 0.93]), tt([1.25, 1.2, 1.1])],
  maison: [tt([1.04, 0.99, 0.93]), tt([1.25, 1.2, 1.1])],
  pluie: [tt([0.64, 0.7, 0.84]), tt([1.2, 1.1, 1.0])],
  escalier: [tt([0.72, 0.86, 0.8]), tt([1.0, 1.25, 1.05])],
  salle: [tt([0.78, 0.6, 1.0]), tt([1.3, 1.25, 1.4])],
};
const TA: Record<Lieu, Teinte> = {
  rue: tt([1.04, 1.0, 0.94]),
  maison: tt([1.04, 1.0, 0.94]),
  pluie: tt([0.72, 0.8, 0.94]),
  escalier: tt([0.8, 1.0, 0.88]),
  salle: tt([1.08, 0.98, 1.2]),
};

// ------------------------------------------------------------------ Ciel : voûte dégradée, soleil bas, nuages roses
const Ciel: React.FC<{ cam: V3; v: "couchant" | "pluie" }> = ({ cam, v }) => (
  <group position={cam}>
    <mesh renderOrder={-20}>
      <sphereGeometry args={[800, 28, 18]} />
      <meshBasicMaterial map={texCiel(v)} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
    {v === "couchant" ? (
      <>
        <sprite position={[-120, 62, -700]} scale={[330, 330, 1]} renderOrder={-18}>
          <spriteMaterial map={halo()} color="#FFE08A" transparent opacity={0.95} depthWrite={false} fog={false} />
        </sprite>
        <sprite position={[-120, 62, -690]} scale={[90, 90, 1]} renderOrder={-17}>
          <spriteMaterial map={halo()} color="#FFFFFF" transparent opacity={0.95} depthWrite={false} fog={false} />
        </sprite>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + alea(i) * 0.4;
          const s = 200 + alea(i + 7) * 170;
          return (
            <sprite key={i} position={[Math.sin(a) * 620, 70 + alea(i + 9) * 150, Math.cos(a) * 620]} scale={[s * 1.9, s * 0.5, 1]} renderOrder={-19}>
              <spriteMaterial map={halo()} color={i % 3 === 0 ? "#FF7AA8" : i % 3 === 1 ? "#FFA060" : "#FFD08A"} transparent opacity={0.5 * (0.5 + alea(i + 11))} depthWrite={false} fog={false} />
            </sprite>
          );
        })}
      </>
    ) : (
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + alea(i) * 0.4;
        const s = 220 + alea(i + 7) * 160;
        return (
          <sprite key={i} position={[Math.sin(a) * 600, 90 + alea(i + 9) * 120, Math.cos(a) * 600]} scale={[s * 1.9, s * 0.55, 1]} renderOrder={-19}>
            <spriteMaterial map={halo()} color="#5A6578" transparent opacity={0.6} depthWrite={false} fog={false} />
          </sprite>
        );
      })
    )}
  </group>
);

// ------------------------------------------------------------------ Personnages : poses retouchées
type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; p?: V3 };
const T_ASSIS = 0.72;

function poseGratte(T: number, g: number, force: number, basse: boolean): Pose {
  const ph = phase(T, g);
  const s = Math.sin(ph);
  const b = Math.abs(Math.sin(ph / 2));
  const strum = Math.sin(ph * (basse ? 1 : 2)) * force;
  return { y: -0.05 * b, torse: 0.08, tete: [0.25 * s, 0.15], jambeG: mb(0.15 * s, 0.1, 0.25 + 0.2 * Math.max(0, s)), jambeD: mb(-0.15 * s, 0.1, 0.25 + 0.2 * Math.max(0, -s)), brasG: mb(-1.1, 0.6, -0.4), brasD: mb(-0.75 + 0.15 * strum, -0.5, -0.9 + 0.15 * strum) };
}
const LAISSE_MAIN = mb(-0.42, 0.1, -0.32);

function retoucheBase(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  if (/^d\d+$/.test(id)) {
    const i = Number(id.slice(1));
    return { pose: poseSkank(T, i * 0.9, i), emotion: "sourire" };
  }
  switch (id) {
    case "nar": {
      const walk = a.pose;
      const L = LAISSE_MAIN;
      // 1. rue, maison et début de la pluie : il marche en tenant la laisse
      if (T < ev.maison0) return { pose: { ...walk, brasG: L, brasD: mb(-0.7, -0.25, -1.2), tete: [Math.sin(T * 0.9) * 0.18, 0.02] } };
      if (T < ev.maison0 + 2.35) return { pose: { ...walk, brasG: L, brasD: mb(-0.85, -0.55, -1.95), tete: [0.3 * k01(T, ev.maison0 + 1.4, ev.maison0 + 2.2), -0.05] } };
      if (T < ev.pluie0) {
        const k = k01(T, ev.maison0 + 2.35, ev.maison0 + 2.8);
        const sc = poseSceptiqueMain(T);
        return { pose: { ...sc, brasG: L, tete: [0.38 * (1 - 0.4 * k01(T, ev.musique, ev.musique + 0.6)), -0.16] }, ry: NORD + 0.0 * k };
      }
      if (T < ev.pluie0 + 1.3) return { pose: { ...walk, brasG: L, torse: 0.04, tete: [0, 0.08] } };
      if (T < ev.fuite0 + 0.05) return { pose: { ...poseAbattu(T, 0.3), brasG: L } };
      if (T < ev.phone0) {
        const k = k01(T, ev.fuite0, ev.fuite0 + 0.9);
        const regard = T > ev.fuite0 + 0.4 && T < ev.fuite1 + 1.2 ? Math.sin((T - ev.fuite0) * 2.2) * 0.45 : 0;
        const p = poseAbattu(T, 0.2 + 0.8 * k);
        return { pose: { ...p, brasG: mb(0.0, 0.12, -0.2), tete: [regard * (1 - k01(T, ev.fuite1 + 0.6, ev.fuite1 + 1.2)), p.tete?.[1] ?? 0] } };
      }
      if (T < mot0(ev, "ecoute")) {
        const k = k01(T, ev.phone0, ev.phone0 + 0.45);
        const tape = T > ev.tape ? Math.max(0, Math.sin((T - ev.tape) * 18)) * k01(T, ev.tape, ev.tape + 0.1) * (1 - k01(T, ev.tape + 0.5, ev.tape + 0.6)) : 0;
        return { pose: { ...poseTelephone(T, k, tape), brasG: mb(0.0, 0.12, -0.2) } };
      }
      if (T < ev.ruelle0) return { pose: melPose({ ...poseTelephone(T, 1, 0), brasG: mb(0.0, 0.12, -0.2) }, poseEcoute(T, 1), k01(T, mot0(ev, "ecoute"), mot0(ev, "ecoute") + 0.4)) };
      if (T < ev.escalier0) return { pose: { ...walk, torse: 0.1, tete: [0, 0.05] } };
      if (T < ev.salle0) return { pose: { ...walk, torse: 0.1, tete: [0, 0.15], brasD: mb(-0.55, 0.45, -0.3) } };
      if (T < ev.salle0 + 2.9) return { pose: { ...walk, tete: [0, -0.05] } };
      if (T < ev.nSalle) return { pose: poseSidere(T) };
      if (T < ev.grave) return { pose: poseSidere(T) };
      if (T < ev.lit - 0.3) return { pose: poseTendu(T) };
      if (T < ev.genou) return { pose: poseSidere(T), emotion: "surpris" };
      if (T < ev.etreint - 0.1) return { pose: poseAccueille(T, k01(T, ev.genou, ev.genou + 0.55)), emotion: T > ev.genou + 0.2 ? "larmes" : "surpris" };
      if (T < ev.lache) return { pose: melPose(poseAccueille(T, 1), poseSerreChien(T), k01(T, ev.etreint - 0.1, ev.etreint + 0.25)) };
      if (T < ev.lache + 0.35) return { pose: melPose(poseSerreChien(T), poseAccueille(T, 1), k01(T, ev.lache, ev.lache + 0.3)) };
      if (T < ev.scene0) return { pose: melPose(poseAccueille(T, 1), poseJoieReggae(T), k01(T, ev.lache + 0.3, ev.lache + 0.9)) };
      return { pose: poseJoieReggae(T, 0.4) };
    }
    case "voisin": {
      if (T < ev.stupeur) return { pose: poseLarmes(T, 1) };
      if (T < ev.balance) return { pose: melPose(poseLarmes(T, 1), poseStupeur(T, 1), k01(T, ev.stupeur, ev.stupeur + 0.3)) };
      if (T < ev.aspi) return { pose: melPose(poseStupeur(T, 1), poseSkank(T, 0, 3), k01(T, ev.balance, ev.aspi - 0.1)) };
      return { pose: poseDanseAspi(T), ry: SUD + 0.45 * Math.sin(phase(T) / 2) };
    }
    case "fem": {
      const assise = poseAssise(T, T_ASSIS);
      const l = poseLarmes(T, 1);
      const pleure: Pose = { ...assise, torse: 0.26, tete: [0, 0.38], brasG: l.brasG, brasD: l.brasD };
      if (T < ev.leve) return { pose: pleure };
      return { pose: melPose(pleure, poseSkank(T, 0.5, 1), k01(T, ev.leve, ev.leve + 0.4)) };
    }
    case "bass": {
      if (T < ev.musique0) return { pose: { ...poseGratte(T, 0, 0, true), y: 0, torse: 0.04, brasD: mb(-0.5, -0.3, -0.6) } };
      return { pose: poseGratte(T, 0, 1, true) };
    }
    case "guit": {
      if (T < ev.musique0 + 0.2) return { pose: { ...poseGratte(T, 0, 0, false), y: 0, torse: 0.04, brasD: mb(-0.5, -0.3, -0.6) } };
      return { pose: poseGratte(T, 0.8, 1.6, false) };
    }
    case "dj": {
      if (T < ev.explique - 0.4) return { pose: poseDJ(T) };
      if (T < ev.transforme) return { pose: melPose(poseDJ(T), poseDJAccueil(T, 1), k01(T, ev.explique - 0.4, ev.explique + 0.3)), ry: SUD };
      if (T < ev.grave) return { pose: poseJoieReggae(T, 0.3), emotion: "sourire" };
      if (T < ev.pointe) return { pose: melPose(poseJoieReggae(T, 0.3), poseDJGrave(T), k01(T, ev.grave, ev.grave + 0.35)), emotion: "inquiet" };
      if (T < ev.lit) return { pose: melPose(poseDJGrave(T), poseDJPointe(T, 1), k01(T, ev.pointe, ev.pointe + 0.3)), ry: SUD - 0.6 * k01(T, ev.pointe, ev.pointe + 0.4) * (1 - k01(T, ev.soudain, ev.soudain + 0.5)), emotion: "inquiet" };
      if (T < ev.lit + 0.5) return { pose: melPose(poseDJGrave(T), poseJoieReggae(T, 0.3), k01(T, ev.lit, ev.lit + 0.3)), emotion: "sourire" };
      return { pose: poseJoieReggae(T, 0.3), emotion: "sourire" };
    }
    default:
      return {};
  }
}
/** Instant (s) où il lève la tête de son téléphone et écoute (début de la scène 6 moins un souffle). */
function mot0(ev: Record<string, number>, quoi: "ecoute"): number {
  return quoi === "ecoute" ? ev.erreur + 1.15 : 0;
}
/** Sceptique les bras croisés mais la laisse à la main gauche : un bras croisé sur la poitrine, l'autre tient la laisse. */
function poseSceptiqueMain(T: number): Pose {
  const s = Math.sin(phase(T));
  return { y: 0, torse: -0.04, tete: [0.2, -0.12], jambeG: mb(0.02, 0.08), jambeD: mb(-0.1 - 0.08 * Math.max(0, s), 0.08), brasG: LAISSE_MAIN, brasD: mb(-0.85, -0.55, -2.0) };
}

function retouche(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const b = retoucheBase(id, a, T, ev);
  if (id === "nar" && lieuDe(a.p) === "escalier") {
    const zl = a.p[2] - 600;
    return { ...b, p: [a.p[0], solEscalier(zl), a.p[2]] };
  }
  if (id === "nar" && lieuDe(a.p) === "salle") {
    const zl = a.p[2] + 600;
    if (zl > 42) {
      const h = zl >= 50 ? 4 : Math.max(0, 4 - 0.5 * (Math.floor(50 - zl) + 1));
      return { ...b, p: [a.p[0], h, a.p[2]] };
    }
  }
  return b;
}

/** Acteur tel qu'il est dessiné (cap, pose et hauteur retouchés) : les caméras doivent viser celui-là. */
export function acteurAff(data: DonneesConte, id: string, T: number): Acteur | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const r = retouche(id, a, T, data.ev);
  return { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion, p: r.p ?? a.p };
}
/** État du chien à l'instant T (null = hors champ). */
export function chienDe(data: DonneesConte, T: number): EtatChien | null {
  return chienEtat(T, data.ev, (t) => {
    const a = acteurAff(data, "nar", t);
    return a ? { p: a.p, ry: a.ry } : null;
  });
}
const rot = (p: V3, ry: number, l: V3): V3 => [p[0] + l[0] * Math.cos(ry) + l[2] * Math.sin(ry), p[1] + l[1], p[2] - l[0] * Math.sin(ry) + l[2] * Math.cos(ry)];
/** Collier du chien (monde). */
export const collier = (c: EtatChien, s = 0.8): V3 => rot(c.p, c.ry, [0, 1.3 * s, 0.82 * s]);
/** Laisse : de la main gauche du narrateur au collier du chien, ou pendante et vide après la fuite. */
export function laisse(data: DonneesConte, T: number): { a: V3; b: V3; sag: number } | null {
  const n = acteurAff(data, "nar", T);
  if (!n || T >= data.ev.fuite1 + 6 || T < 0) return null;
  const main = mainFin(n.p, n.ry, n.echelle, n.pose, 1).o;
  const ev = data.ev;
  if (T > ev.maison0 - 4 && T >= ev.fuite0 + 0.1) return { a: main, b: [main[0] + 0.1, main[1] - 2.1, main[2] + 0.2], sag: 0.25 };
  const c = chienDe(data, T);
  if (!c || lieuDe(c.p) !== lieuDe(n.p)) return null;
  return { a: main, b: collier(c), sag: 0.5 };
}

// ------------------------------------------------------------------ Accessoires propres à chaque personnage
const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete"; T: number }> = ({ id, t, zone }) => {
  if (zone === "corps") {
    if (id === "voisin") {
      return (
        <>
          {[[-0.28, 0.82, 0.25, "#E2231A"], [0.2, 0.62, 0.25, "#FFD21F"], [-0.1, 0.4, 0.25, "#FFFFFF"], [0.3, 0.9, 0.25, "#E2578E"], [-0.32, 0.5, 0.25, "#FFD21F"], [0.05, 0.18, 0.25, "#E2231A"], [0.34, 0.3, 0.25, "#FFFFFF"], [-0.1, 0.92, 0.25, "#FFFFFF"]].map(([x, y, z, c], i) => (
            <Bloc key={i} p={[x as number, y as number, z as number]} s={[0.17, 0.17, 0.03]} c={c as string} t={t} />
          ))}
        </>
      );
    }
    if (id === "bass" || id === "guit") return <Guitare basse={id === "bass"} t={t} />;
    if (id === "nar") {
      return (
        <>
          <Bloc p={[0, 0.98, -0.28]} s={[0.78, 0.3, 0.3]} c="#1E5C46" t={t} />
          <Bloc p={[-0.1, 0.82, 0.255]} s={[0.04, 0.5, 0.03]} c="#F2F2F2" t={t} />
          <Bloc p={[0.1, 0.82, 0.255]} s={[0.04, 0.5, 0.03]} c="#F2F2F2" t={t} />
          <Bloc p={[0, 0.2, 0.255]} s={[0.62, 0.3, 0.03]} c="#17493A" t={t} />
        </>
      );
    }
    if (id === "dj") {
      return (
        <>
          <Bloc p={[0, 0.5, 0.245]} s={[0.12, 1.0, 0.03]} c={VERT} t={t} />
          <Bloc p={[0.16, 0.5, 0.245]} s={[0.12, 1.0, 0.03]} c={ROUGE} t={t} />
        </>
      );
    }
    return null;
  }
  if (id === "voisin") {
    return (
      <>
        <Bloc p={[0, 0.26, 0.446]} s={[0.56, 0.11, 0.07]} c="#2A1F16" t={t} />
        <Bloc p={[-0.3, 0.19, 0.44]} s={[0.1, 0.16, 0.07]} c="#2A1F16" t={t} />
        <Bloc p={[0.3, 0.19, 0.44]} s={[0.1, 0.16, 0.07]} c="#2A1F16" t={t} />
      </>
    );
  }
  if (id === "dj") {
    return (
      <>
        <Bloc p={[0, 0.9, 0]} s={[0.94, 0.12, 0.94]} c={ROUGE} t={t} />
        <Bloc p={[0, 1.0, 0]} s={[0.96, 0.1, 0.96]} c={JAUNE} t={t} />
        <Bloc p={[0, 1.1, 0]} s={[0.98, 0.1, 0.98]} c={VERT} t={t} />
        <Bloc p={[0, 1.22, -0.02]} s={[0.88, 0.16, 0.88]} c="#14100C" t={t} />
        <Bloc p={[0, 0.7, -0.5]} s={[0.96, 0.4, 0.14]} c={VERT} t={t} />
        {[-1, 1].map((c) => (
          <group key={c}>
            <Bloc p={[c * 0.5, 0.4, 0]} s={[0.16, 0.5, 0.46]} c="#14141A" t={t} />
            <Bloc p={[c * 0.58, 0.4, 0]} s={[0.06, 0.34, 0.34]} c={c > 0 ? ROUGE : JAUNE} t={t} brut />
          </group>
        ))}
        <Bloc p={[0, 0.2, 0.42]} s={[0.5, 0.1, 0.04]} c="#FFFFFF" t={t} brut />
      </>
    );
  }
  return null;
};

type Lite = { id: string; a: Acteur };
const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number }> = ({ l, frame, t, T }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" T={T} />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" T={T} />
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
      const r = retouche(id, a, T, ev);
      const aa: Acteur = { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion, p: r.p ?? a.p };
      return { id, a: aa, d };
    });
}
const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; t: Teinte; yOmbre?: number; oOmbre?: number; detail?: number }> = ({ liste, frame, T, t, yOmbre = 0.06, oOmbre = 0.4, detail = 70 }) => (
  <>
    {liste.map(({ id, a, d }) => (
      <group key={id}>
        {d < detail ? <Perso l={{ id, a }} frame={frame} T={T} t={t} /> : <Silhouette a={a} t={t} />}
        {d < 60 && a.rx === 0 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + yOmbre} r={0.8 * a.echelle} o={oOmbre} etire={1.2} />}
      </group>
    ))}
  </>
);
/** Le chien et sa laisse, s'ils sont dans ce lieu. */
const ChienLaisse: React.FC<{ data: DonneesConte; T: number; lieu: Lieu; t: Teinte; rim?: string; s?: number }> = ({ data, T, lieu, t, rim, s = 0.8 }) => {
  const c = chienDe(data, T);
  if (!c || lieuDe(c.p) !== lieu) return null;
  const l = laisse(data, T);
  return (
    <>
      <Chien e={c} T={T} s={s} t={t} rim={rim} />
      {c.sil < 0.5 && lieu !== "salle" && <Ombre x={c.p[0]} z={c.p[2]} y={c.p[1] + 0.07} r={0.9} o={0.35} etire={1.5} angle={0} />}
      {l && lieuDe(l.a) === lieu && (
        <>
          <Cable a={l.a} b={l.b} sag={l.sag} n={7} w={0.07} c={ROUGE} t={t} />
          {l.sag < 0.3 && <Bk p={[l.b[0], l.b[1], l.b[2]]} s={[0.12, 0.22, 0.08]} c="#C9CED6" t={t} />}
        </>
      )}
    </>
  );
};

// ------------------------------------------------------------------ RUE ET PLACE
const Rue: React.FC<{ zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "rue", 170);
  const d = zones.donneesRue;
  const proches = d.woofers.filter((w) => Math.hypot(w.p[0] - cam[0], w.p[2] - cam[2]) < 85);
  const pulse = Math.pow(Math.abs(Math.sin((Math.PI * T) / BAT)), 3);
  const piles = useMemo(() => {
    const map = new Map<string, V3>();
    d.woofers.forEach((w) => {
      const k = `${Math.round(w.p[0] / 6)}|${Math.round(w.p[2] / 6)}`;
      const m = map.get(k);
      if (!m || w.p[1] > m[1]) map.set(k, [w.p[0], w.p[1], w.p[2]]);
    });
    return [...map.values()];
  }, [zones]);
  const pilesProches = piles.filter((p) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 70).sort((a, b) => Math.hypot(a[0] - cam[0], a[2] - cam[2]) - Math.hypot(b[0] - cam[0], b[2] - cam[2])).slice(0, 4);
  const lampes = d.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 100);
  const bassiste = liste.find((x) => x.id === "bass");
  const guit = liste.find((x) => x.id === "guit");
  const fem = liste.find((x) => x.id === "fem");
  const sourcesNotes: V3[] = [...pilesProches.map((p) => [p[0], p[1] + 3.2, p[2]] as V3)];
  if (T >= ev.musique0 && bassiste) sourcesNotes.push([bassiste.a.p[0], 3.2, bassiste.a.p[2]], [guit!.a.p[0], 3.2, guit!.a.p[2]]);
  const chien = chienDe(data, T);
  return (
    <>
      <Zone g={zones.rue} t={TINT.rue[0]} />
      <Zone g={zones.rueLum} t={TINT.rue[1]} />
      <Ciel cam={cam} v="couchant" />
      {/* panneau de la loi */}
      <mesh position={ru([0, PANNEAU_Y, PANNEAU_Z - 0.1])} renderOrder={2}>
        <planeGeometry args={[20, 7.78]} />
        <meshBasicMaterial map={texPanneau()} toneMapped={false} />
      </mesh>
      <Lueur p={ru([0, PANNEAU_Y, PANNEAU_Z + 2])} s={34} c="#FFD27A" o={0.22} />
      {/* enceintes : le cône pulse, l'anneau sort sur le temps */}
      {proches.map((w, i) => (
        <Lueur key={i} p={[w.p[0] + (w.p[0] > 0 ? -0.3 : 0.3), w.p[1], w.p[2]]} s={w.r * 5.4} c="#FF9A3A" o={0.18 + 0.55 * pulse} />
      ))}
      <Anneaux T={T} sources={pilesProches.map((p) => [p[0] + (p[0] > 0 ? -1.5 : 1.5), p[1] + 0.2, p[2]] as V3)} rayon={13} vie={1.5} o={0.7} />
      <Notes T={T} sources={sourcesNotes} taille={1.5} haut={6.5} vie={2.6} />
      {/* lanternes, halos du soir */}
      {lampes.map((l, i) => (
        <group key={i}>
          <Lueur p={l} s={9} c="#FFE2A0" o={0.5} />
          <Tache p={[l[0], 0.22, l[2]]} s={[10, 10]} c="#FFD890" o={0.3} />
        </group>
      ))}
      <Tache p={ru([0, 0.2, PLACE_C[2]])} s={[70, 70]} c="#FFB060" o={0.18} />
      <Poussiere T={T} centre={[cam[0], 5, cam[2] - 12]} demi={[18, 7, 26]} n={90} opacite={0.55} couleur="#FFE0A0" taille={0.16} />
      <Foule liste={liste} frame={frame} T={T} t={TA.rue} oOmbre={0.34} />
      <ChienLaisse data={data} T={T} lieu="rue" t={TA.rue} />
      {fem && null}
      {chien && null}
    </>
  );
};

// ------------------------------------------------------------------ MAISON JAUNE : l'enceinte s'allume toute seule
const Maison: React.FC<{ zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "maison", 120);
  const on = T >= ev.allume ? 1 : 0;
  const musique = T >= ev.musique;
  const pulse = musique ? Math.pow(Math.abs(Math.sin((Math.PI * T) / BAT)), 3) : 0;
  const hp = mz([PORCHE_ENC[0], 2.1, PORCHE_ENC[2] + 0.9]);
  const led = mz([PORCHE_ENC[0] + 0.72, 3.5, PORCHE_ENC[2] + 0.8]);
  const voisin = acteurAff(data, "voisin", T);
  const aspi = T >= ev.aspi && voisin ? (() => {
    const main = mainFin(voisin.p, voisin.ry, voisin.echelle, voisin.pose, -1);
    const ang = T * 1.6;
    const c: V3 = [voisin.p[0] + Math.cos(ang) * 2.5, 0, voisin.p[2] + Math.sin(ang) * 1.5 + 1.0];
    const ry = Math.atan2(voisin.p[0] - c[0], voisin.p[2] - c[2]);
    const front = rot(c, ry, [0, 0.72, 1.0]);
    return { main, c, ry, front };
  })() : null;
  return (
    <>
      <Zone g={zones.maison} t={TINT.maison[0]} />
      <Zone g={zones.maisonLum} t={TINT.maison[1]} />
      <Ciel cam={cam} v="couchant" />
      <group position={mz([PORCHE_ENC[0], 0.9, PORCHE_ENC[2]])}>
        <Enceinte T={T} on={on} t={TINT.maison[0]} />
      </group>
      {on > 0 && <Lueur p={led} s={2.4} c="#7CFF9A" o={0.8} />}
      {on > 0 && <Anneaux T={T} sources={[T < ev.musique ? led : hp]} rayon={T < ev.musique ? 3 : 12} vie={T < ev.musique ? 1.0 : 1.5} o={0.75} t0={ev.allume - 0.05} />}
      {musique && <Lueur p={hp} s={5.5} c="#FF9A3A" o={0.2 + 0.5 * pulse} />}
      <Notes T={T} sources={musique ? [hp, ...(T >= ev.balance && voisin ? [[voisin.p[0], 3.4, voisin.p[2]] as V3] : [])] : []} taille={1.5} haut={6} vie={2.8} />
      {zones.donneesMaison.fenetres.map((w, i) => (
        <Lueur key={i} p={[w[0], w[1] - 0.6, w[2] + 0.4]} s={5} c="#FFC870" o={0.22} />
      ))}
      <Tache p={mz([0, 0.2, 5.5])} s={[40, 26]} c="#FFB868" o={0.22} />
      <Poussiere T={T} centre={[cam[0], 4, cam[2] - 10]} demi={[16, 6, 22]} n={70} opacite={0.5} couleur="#FFE0A0" taille={0.15} />
      {aspi && (
        <>
          <group position={aspi.c}>
            <Aspirateur t={TA.maison} ry={aspi.ry} />
          </group>
          <Cable a={aspi.front} b={aspi.main.o} sag={1.1} n={9} w={0.12} c="#2A2A30" t={TA.maison} />
          <TubeAspi o={aspi.main.o} dir={aspi.main.dir} t={TA.maison} />
        </>
      )}
      <Foule liste={liste} frame={frame} T={T} t={TA.maison} oOmbre={0.34} />
      <ChienLaisse data={data} T={T} lieu="maison" t={TA.maison} />
    </>
  );
};

// ------------------------------------------------------------------ RUE SOUS LA PLUIE : grise, froide, silencieuse après la coupure
const RuePluie: React.FC<{ zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "pluie", 120);
  const vie = T < ev.coupure ? 1 : Math.max(0.28, 1 - (T - ev.coupure) / 0.35);
  const lampes = LAMPES_PLUIE.map((p) => pl(p)).filter((p) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 90);
  const fen = zones.donneesPluie.fenetres.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 80);
  const nar = acteurAff(data, "nar", T);
  const phone = nar && T >= ev.phone0 && T < ev.erreur + 1.0 ? mainFin(nar.p, nar.ry, nar.echelle, nar.pose, -1).o : null;
  const glow = T >= ev.fuite0;
  const col = ["#FF3A3A", "#FFD21F", "#2CE060"][Math.floor(T / BAT) % 3];
  return (
    <>
      <Zone g={zones.pluie} t={TINT.pluie[0]} />
      <Zone g={zones.pluieLum} t={TINT.pluie[1]} />
      <Ciel cam={cam} v="pluie" />
      <mesh position={pl([-9.12, 3.2, 1.0])} rotation={[0, Math.PI / 2, 0]} renderOrder={2}>
        <planeGeometry args={[6.6, 2.2]} />
        <meshBasicMaterial map={texBoutique()} toneMapped={false} color="#9AA4B8" />
      </mesh>
      {lampes.map((l, i) => (
        <group key={i}>
          <Lueur p={[l[0], l[1] + 0.1, l[2]]} s={10} c="#FFDCA0" o={0.55 * vie} />
          <Tache p={[l[0] > pl([0, 0, 0])[0] ? l[0] - 0.4 : l[0] + 0.4, 0.06, l[2]]} s={[12, 12]} c="#C8D8F0" o={0.36 * vie} />
        </group>
      ))}
      {fen.map((w, i) => (i % 3 === 0 || T < ev.coupure ? <Lueur key={i} p={[w[0] + (w[0] > pl([0, 0, 0])[0] ? -0.4 : 0.4), w[1], w[2]]} s={3.2} c="#FFD590" o={0.34 * (i % 3 === 0 ? Math.max(vie, 0.4) : vie)} /> : null))}
      {/* la lueur lointaine au fond de la ruelle : la source du son */}
      {glow && <Lueur p={pl([36, 3.2, -14])} s={16} c={col} o={0.22 + 0.2 * Math.pow(Math.abs(Math.sin((Math.PI * T) / BAT)), 2)} />}
      {glow && <Tache p={pl([20, 0.06, -14])} s={[34, 7]} c={col} o={0.16} />}
      <Pluie T={T} cam={cam} />
      <Nuage n={40} T={T} taille={9} couleur="#8A96AA" opacite={0.14} additif={false} fn={(i, t, o) => { o[0] = cam[0] + (alea(i * 3) - 0.5) * 40; o[1] = 0.8 + alea(i * 5 + 1) * 3; o[2] = cam[2] + (alea(i * 7 + 2) - 0.5) * 60 - t * 0.4; return true; }} />
      <Foule liste={liste} frame={frame} T={T} t={TA.pluie} oOmbre={0.3} />
      <ChienLaisse data={data} T={T} lieu="pluie" t={TA.pluie} />
      {phone && <Telephone p={[phone[0] + 0.1, phone[1] + 0.55, phone[2] + 0.25]} cam={cam} etat={T >= ev.erreur ? 1 : 0} s={1.35} />}
      <Voile cam={e.cam} couleur="#8A94A6" o={0.3} />
    </>
  );
};

// ------------------------------------------------------------------ ESCALIER : béton froid, lumière verte, plaque « STATION DE RADIO »
const Escalier: React.FC<{ zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "escalier", 90);
  const f = 0.85 + 0.15 * Math.sin(T * 9) * Math.sin(T * 3.1);
  const bas = Math.pow(Math.abs(Math.sin((Math.PI * T) / BAT)), 3);
  const ampoules = AMPOULES_ESC.map((p) => es(p));
  return (
    <>
      <Zone g={zones.escalier} t={TINT.escalier[0]} />
      <Zone g={zones.escalierLum} t={TINT.escalier[1]} />
      <mesh position={es([0, 7.15, PORTE_Z + 0.63])} renderOrder={2}>
        <planeGeometry args={[4.6, 2.3]} />
        <meshBasicMaterial map={texPlaqueRadio()} toneMapped={false} color="#E8F2E8" />
      </mesh>
      <Lueur p={es([0, 8.8, PORTE_Z + 1.0])} s={7} c="#7CFF9A" o={0.8 * f} />
      <mesh position={es([0, 5.5 + 0.0, PORTE_Z + 0.7])} visible={false}>
        <planeGeometry args={[0.1, 0.1]} />
      </mesh>
      {ampoules.map((p, i) => (
        <group key={i}>
          <Lueur p={[p[0], p[1] - 0.2, p[2]]} s={9} c="#8CFFAA" o={0.62 * (i === 0 ? f : 0.9)} />
          <Faisceau p={[p[0], p[1] - 0.3, p[2]]} dir={[0, -1, 0.02]} long={7} rayon={2.6} c="#8CFFAA" o={0.05} />
        </group>
      ))}
      <Lueur p={es([0, 2.6, PORTE_Z + 1.4])} s={11} c="#6CF28A" o={0.4 + 0.1 * bas} />
      <Lueur p={es([0, 0.6, PORTE_Z + 1.8])} s={9} c="#6CF28A" o={0.45 + 0.12 * bas} />
      <Tache p={es([0, 0.08, 1.2])} s={[14, 10]} c="#7CFF9A" o={0.36} />
      <Poussiere T={T} centre={es([0, 6, 5])} demi={[3.5, 4, 5]} n={70} opacite={0.5} couleur="#B0FFC8" taille={0.09} />
      <Nuage n={24} T={T} taille={6} couleur="#7CD8A0" opacite={0.12} additif={false} fn={(i, t, o) => { o[0] = (alea(i * 3) - 0.5) * 6; o[1] = solEscalier(8 + alea(i + 4) * 8) + 1 + alea(i * 5) * 3; o[2] = 600 + 2 + alea(i * 7 + 2) * 14 + Math.sin(t * 0.2 + i); return true; }} />
      <Foule liste={liste} frame={frame} T={T} t={TA.escalier} oOmbre={0.34} />
      {T >= ev.porte0 - 1 && null}
    </>
  );
};

// ------------------------------------------------------------------ SALLE SOUTERRAINE : foule noire, lasers, LED, DJ
const Salle: React.FC<{ zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const Tg = Math.min(T, ev.gel);
  const amp = ampFoule(Tg, ev);
  const liste = acteursDe(data, Tg, cam, "salle", 200);
  const triste = ev.tristesses;
  const laserO = Tg < ev.grave ? 0.45 : Tg < ev.lit ? 0.12 : 0.6;
  const O: V3 = [0, 0, -600];
  const foule = useMemo(() => SILHOUETTES.filter((s) => Math.hypot(s.x + 4.6, s.z - 27) > 3.4), []);
  const dansants = useMemo(() => SILHOUETTES.filter((s) => !s.fig && s.z < 40 && Math.abs(s.x) < 24).filter((_, i) => i % 3 === 0), []);
  const dj = liste.find((x) => x.id === "dj");
  const pulse = Math.pow(Math.abs(Math.sin((Math.PI * Tg) / BAT)), 3);
  const woofers = zones.donneesSalle.woofers.map((w) => sa(w.p));
  const frozen = Tg < ev.degel;
  const spots: V3[] = [RIG[2], RIG[3]];
  const cible = sa([0, 3.6, -17.4]);
  const lueurs = RIG.filter((p) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 120);
  const porteO = k01(T, ev.salle0 - 0.1, ev.salle0 + 0.3) * (1 - k01(T, ev.salle0 + 3.4, ev.salle0 + 4.4)) * 0.9;
  const lit = T >= ev.lit;
  return (
    <>
      <Zone g={zones.salle} t={TINT.salle[0]} />
      <Zone g={zones.salleLum} t={TINT.salle[1]} />
      <BarresLED T={Tg} origine={O} amp={Tg < ev.grave ? 1 : Tg < ev.lit ? 0.3 : 1} couleurs={Tg < ev.lit && Tg > ev.grave ? 0.3 : 1} />
      <Lueur p={sa([0, 9, -32])} s={90} c="#FF5CC8" o={0.3 * (Tg < ev.lit && Tg > ev.grave ? 0.5 : 1)} />
      <Lueur p={sa([-18, 7, -32])} s={50} c="#2CE6FF" o={0.2} />
      <Lueur p={sa([18, 7, -32])} s={50} c="#FFD21F" o={0.2} />
      <Tache p={sa([0, 1.5, -14])} s={[40, 24]} c="#B05CFF" o={0.3} />
      <Tache p={sa([0, 0.06, 3])} s={[34, 34]} c="#FFE0A0" o={lit ? 0.22 : 0.08} />
      {/* ferme de projecteurs et lasers */}
      {lueurs.map((p, i) => (
        <Lueur key={i} p={[p[0], p[1] - 1.0, p[2]]} s={3.4} c={["#9CF2FF", "#FFE23A", "#FF7AC8"][i % 3]} o={0.7} />
      ))}
      <Lasers T={Tg} sources={RIG.filter((_, i) => i !== 2 && i !== 3)} o={laserO} amp={Tg > ev.lit ? 1.25 : 1} />
      {spots.map((p, i) => (
        <Faisceau key={i} p={[p[0], p[1] - 1, p[2]]} dir={[cible[0] - p[0], cible[1] - p[1], cible[2] - p[2]]} long={Math.hypot(cible[0] - p[0], cible[1] - p[1], cible[2] - p[2])} rayon={3.2} c="#FFF0D0" o={0.12} />
      ))}
      {/* zone des silhouettes figées : lumière froide qui ne danse pas */}
      <Tache p={sa([FIGEES_C[0], 0.1, FIGEES_C[2]])} s={[22, 22]} c="#6C8CFF" o={frozen ? 0.4 : 0.15} />
      <Faisceau p={sa([FIGEES_C[0], 19, FIGEES_C[2]])} dir={[0, -1, 0]} long={19} rayon={7.5} c="#7C9CFF" o={frozen ? 0.1 : 0.03} />
      <Lueur p={sa([FIGEES_C[0], 12, FIGEES_C[2]])} s={26} c="#6C8CFF" o={frozen ? 0.28 : 0.1} />
      {/* fumée basse */}
      <Nuage n={140} T={Tg} taille={7} couleur="#7A4CB0" opacite={0.13} additif={false} fn={(i, t, o) => { o[0] = O[0] + (alea(i * 3) - 0.5) * 100 + Math.sin(t * 0.15 + i) * 3; o[1] = 0.8 + alea(i * 5 + 1) * 8; o[2] = O[2] + (alea(i * 7 + 2) - 0.3) * 90 + Math.cos(t * 0.12 + i) * 3; return true; }} />
      <Platines T={Tg} p={sa([0, TABLE_DJ.y + 0.34, (TABLE_DJ.z0 + TABLE_DJ.z1) / 2])} vitesse={Tg < ev.lit && Tg > ev.grave ? 0.2 : 1} />
      {porteO > 0.01 && <Lueur p={sa([0, 7.5, 73])} s={13} c="#FFF2C8" o={porteO * 0.4} />}
      {Tg > ev.visage - 1.6 && Tg < ev.visage + 1.2 && <Faisceau p={sa([-4.6, 19, 27])} dir={[0, -1, 0]} long={19} rayon={3.4} c="#FFD0F0" o={0.16} />}
      {/* la foule noire */}
      <FouleNoire T={Tg} amp={amp} origine={O} degel={ev.degel} liste={foule} />
      <SilhouetteHero p={sa([-4.6, 0, 27])} ry={-0.59} T={Tg} tourne={k01(Tg, ev.visage - 0.35, ev.visage + 0.35)} />
      <Tristesses T={Tg} t0={triste} t1={ev.transforme} liste={dansants} origine={O} />
      <Anneaux T={Tg} sources={woofers.slice(0, 6)} rayon={14} vie={1.5} o={Tg < ev.grave ? 0.5 : Tg < ev.lit ? 0 : 0.8} />
      <Notes T={Tg} sources={[sa([-19, 14.5, -11]), sa([19, 14.5, -11])]} taille={2.0} haut={7} vie={2.6} o={Tg < ev.lit && Tg > ev.grave ? 0 : 1} couleurs={[ROUGE, JAUNE, VERT, "#2CE6FF"]} />
      {/* acteurs */}
      <Foule liste={liste} frame={frame} T={Tg} t={TA.salle} yOmbre={0.06} oOmbre={0.0} detail={160} />
      <ChienLaisse data={data} T={Tg} lieu="salle" t={lit ? tt([1.2, 1.1, 1.08]) : TA.salle} rim="#FFC890" />
      {lit && <Lueur p={((): V3 => { const c = chienDe(data, Tg); return c ? [c.p[0], c.p[1] + 1.2, c.p[2]] : [0, 0, 0]; })()} s={7} c="#FFE0B0" o={0.45 * (1 - k01(Tg, ev.final, ev.final + 0.2))} />}
      {dj && <Lueur p={[dj.a.p[0], dj.a.p[1] + 2.2, dj.a.p[2] - 1.5]} s={14} c="#FFD0F0" o={0.32 * (0.7 + 0.3 * pulse)} />}
      {/* explosion finale : confettis, flash de couleurs */}
      <Confettis T={T} t0={ev.final} origine={sa([0, 4.2, 0.5])} ralenti={T < ev.gel ? 1 : 0.4} />
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeReggae: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireReggae(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  const final = T >= data.ev.final;
  return (
    <>
      {lieu === "rue" && <Rue zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "maison" && <Maison zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "pluie" && <RuePluie zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "escalier" && <Escalier zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "salle" && <Salle zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "salle" && final && <TexteFinal cam={e.cam} o={k01(T, data.ev.texte, data.ev.texte + 0.3) * (1 - k01(T, data.finNarration - 0.02, data.finNarration + 0.14))} />}
    </>
  );
};

void [BANC_X, BANC_Z, DJ_P, ESC, EST, MUR_LED, PORTE_H, ST, SilhouetteHero, Tige, texOnAir, texCiel, poseEcoute, VERT];
