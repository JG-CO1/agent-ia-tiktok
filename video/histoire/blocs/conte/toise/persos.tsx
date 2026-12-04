/**
 * « Règle n°1 » — personnages dessinés : poses retouchées par instant (narrateur voûté, mère aux talons et à la robe qui traîne, Toiseur, foule),
 * accessoires aplats (chignon, manches trop longues, jupe à traîne, semelles-plateformes, chapeau haut, épis) et acteur « tel que dessiné » (cap, pose et
 * hauteur des semelles retouchés) que les caméras doivent viser.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import type { Emotion } from "../../textures";
import { OBJETS, Ombre, visibles, type DonneesConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { E_FILS, E_MERE, NORD, EST, SEMELLE, T_MERE, T_MERE_NUE, SUD } from "./histoire";
import {
  poseAgenouille, poseArrache, poseAtteint, poseBoule, poseCuisine, poseEcrase, poseEtire, poseFiere, poseGarcon, poseLampe, poseLevier, poseManches, poseMere, poseRegistre, poseRegle, poseRelevee,
  poseSidere, poseSurpris, poseTalons, poseTampon, poseToiseur, poseVoute, poseDort, poseAttend, poseStupeur, voute,
} from "./poses";

export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
type PF = (T: number) => Pose;
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });

/** Enchaîne des poses : chaque segment démarre à son instant ; fondu de `blend` s avant le suivant. */
export function seq(T: number, segs: Array<[number, PF]>, blend = 0.3): Pose {
  let i = 0;
  for (let k = 0; k < segs.length; k++) if (T >= segs[k][0]) i = k;
  const a = segs[i][1](T);
  const n = segs[i + 1];
  if (!n) return a;
  const k = k01(T, n[0] - blend, n[0]);
  return k > 0 ? melPose(a, n[1](T), k) : a;
}

export type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; rx?: number; envers?: boolean };

/** Se déplace-t-il (marche) à cet instant ? (écarte les téléportations d'un lieu à l'autre) */
function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.04 && d < 1.2;
}
const poseCuisineH = (T: number): Pose => {
  const s = Math.sin(T * 5);
  return { y: 0, torse: 0.06, tete: [0, -0.15], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-1.5, 0.2, -0.45), brasD: mb(-1.62 + 0.08 * s, -0.1, -0.35) };
};
const poseServir = (T: number): Pose => {
  const s = Math.sin(T * 4);
  return { y: 0, torse: 0.08, tete: [0.2, 0.1], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-0.5, 0.15, -1.0), brasD: mb(-1.15 + 0.1 * s, -0.1, -0.7) };
};
const poseHumble = (T: number): Pose => ({ ...poseMere(T), tete: [0, -0.34] });
const poseCaresse = (T: number): Pose => ({ ...poseMere(T), tete: [0, -0.3], brasD: mb(-1.95 + Math.sin(T * 2) * 0.03, -0.12, -0.55), brasG: mb(-0.75, 0.3, -1.45) });

function retoucheFils(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const r: Retouche = {};
  if (mv) {
    if (T < ev.s4) r.pose = voute(a.pose, 1);
    else if (T < ev.s6) r.pose = { ...a.pose, brasD: poseLampe(T).brasD };
    else r.pose = a.pose;
    return r;
  }
  r.pose = seq(T, [
    [-1, (t) => poseGarcon(t)],
    [ev.curseurG, (t) => poseEcrase(t, 0.35)],
    [ev.curseurG + 1.7, (t) => poseGarcon(t)],
    [ev.revues, (t) => poseVoute(t, 0.45)],
    [ev.s3 - 0.1, (t) => poseVoute(t, 0.55)],
    [ev.m159 - 0.3, (t) => poseGarcon(t)],
    [ev.grandit - 0.15, (t) => poseEtire(t, 1)],
    [ev.grandit + 0.9, (t) => poseVoute(t, 1)],
    [ev.genoux - 0.1, (t) => poseAgenouille(t)],
    [ev.boule - 0.1, (t) => poseBoule(t)],
    [ev.s4 - 0.01, (t) => poseVoute(t, 1)],
    [ev.s5 - 0.15, (t) => poseLampe(t, 0, 0)],
    [ev.papierPeint + 0.1, (t) => poseArrache(t, 0.5)],
    [ev.pan3 + 0.9, (t) => poseSidere(t, -0.25)],
    [ev.cadre + 0.4, (t) => poseLampe(t, -0.2, 0.3)],
    [ev.traitsMontent - 0.3, (t) => poseLampe(t, -0.5, 1.4)],
    [ev.trait257 - 0.4, (t) => poseSidere(t, -0.7)],
    [ev.geante, (t) => poseLampe(t, -0.35, 0.5)],
    [ev.surpris - 0.05, (t) => poseSurpris(t)],
    [ev.surpris + 1.0, (t) => ({ ...poseGarcon(t), brasD: poseLampe(t).brasD })],
    [ev.talonsRetires + 1.3, (t) => ({ ...poseGarcon(t), tete: [0, 0.18], brasD: poseSidere(t).brasD })],
    [ev.plusGrand + 0.1, (t) => ({ ...poseSidere(t, 0.1), tete: [0, 0.2] })],
    [ev.plusGrand + 0.8, (t) => poseSidere(t, 0.05)],
    [ev.s9 - 0.14, (t) => poseGarcon(t)],
  ]);
  // le garçon se retourne, surpris, puis fait face à sa mère
  if (T >= ev.surpris + 0.05 && T < ev.s8 + 3) r.ry = NORD + (EST - NORD) * k01(T, ev.surpris + 0.15, ev.surpris + 0.9);
  if (T >= ev.surpris - 0.05 && T < ev.surpris + 1.0) r.emotion = "effraye";
  return r;
}

function retoucheMere(a: Acteur, T: number, ev: Record<string, number>, mv: boolean, id: string): Retouche {
  const r: Retouche = {};
  if (id === "mereT") {
    r.pose = poseFiere(T);
    return r;
  }
  if (T >= ev.talonsLit - 0.05 && T < ev.surpris - 0.3) {
    r.pose = poseDort(T);
    r.rx = -Math.PI / 2;
    r.emotion = "dort";
    return r;
  }
  if (mv) {
    const calme = melPose(poseMere(T), a.pose, 0.55);
    if (T >= ev.marche3 && T < ev.marche3 + 2.2) r.pose = { ...calme, brasD: mb(-1.55, -0.1, -0.55) };
    else r.pose = calme;
    return r;
  }
  const k = Math.max(0, Math.min(2, (T - ev.talonsRetires) / 0.75));
  r.pose = seq(T, [
    [-1, (t) => poseFiere(t)],
    [ev.cm1 + 0.4, (t) => ({ ...poseMere(t), tete: [-0.3, 0.05] })],
    [ev.curseurD + 1.5, (t) => poseMere(t)],
    [ev.s3 - 0.1, (t) => poseFiere(t, 1.2)],
    [ev.m159 + 0.9, (t) => poseMere(t)],
    [ev.genoux - 0.1, (t) => poseServir(t)],
    [ev.boule, (t) => poseMere(t)],
    [ev.manches - 0.05, (t) => poseManches(t)],
    [ev.cuisine - 0.04, (t) => poseCuisineH(t)],
    [ev.montee - 0.05, (t) => poseAtteint(t, 0.5)],
    [ev.tabouret - 0.1, (t) => poseCuisine(t)],
    [ev.surpris + 1.8, (t) => poseMere(t)],
    [ev.talonsRetires - 0.05, (t) => poseTalons(t, Math.max(0, Math.min(2, (t - ev.talonsRetires) / 0.75)))],
    [ev.talonsRetires + 1.6, (t) => poseHumble(t)],
    [ev.arreter - 0.2, (t) => poseCaresse(t)],
    [ev.arreter + 1.6, (t) => poseHumble(t)],
    [ev.s9 - 0.14, (t) => poseRelevee(t, 0.6)],
  ]);
  void k;
  if (T >= ev.s4 - 0.5 && T < ev.cuisine) r.emotion = "sourire";
  if (T >= ev.talonsRetires + 1.5 && T < ev.s9 - 0.2) r.emotion = T > ev.arreter + 1.5 ? "larmes" : "apaise";
  if (T >= ev.s9) r.emotion = T >= ev.sourit - 0.2 ? "sourire" : "apaise";
  return r;
}

function retoucheToiseur(T: number, ev: Record<string, number>): Retouche {
  return {
    pose: seq(T, [
      [-1, (t) => poseToiseur(t)],
      [ev.toise160 - 0.2, (t) => poseRegle(t)],
      [ev.toise160 + 1.4, (t) => poseToiseur(t)],
      [ev.curseurD + 0.4, (t) => poseRegistre(t)],
      [ev.tampon - 0.4, (t) => poseTampon(t, 0.2 + 0.8 * Math.abs(Math.sin((t - ev.tampon + 0.4) * 5.5)))],
      [ev.tampon + 1.0, (t) => poseToiseur(t)],
      [ev.s9 - 0.2, (t) => poseLevier(t, 0.0)],
    ]),
  };
}

function retoucheFoule(id: string, a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = id.charCodeAt(id.length - 1) * 0.7;
  if (mv) return { pose: a.pose };
  if (/^fm/.test(id)) return { pose: poseMere(T, g) };
  if (id === "fe2") return { pose: poseAttend(T, g, 1) };
  if (/^fe/.test(id)) return { pose: T > ev.revues - 0.2 && T < ev.revues + 1.2 ? poseStupeur(T, g) : poseAttend(T, g, 0) };
  if (id === "f1") return { pose: poseMere(T, g) };
  if (id === "f2") return { pose: poseAttend(T, g, 0) };
  return {};
}

export function retouche(id: string, a: Acteur, T: number, data: DonneesConte): Retouche {
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  if (id === "fils" || id === "filsT") return id === "fils" ? retoucheFils(a, T, ev, mv) : { pose: poseGarcon(T) };
  if (id === "mere" || id === "mereT") return retoucheMere(a, T, ev, mv, id);
  if (id === "toiseur") return retoucheToiseur(T, ev);
  return retoucheFoule(id, a, T, ev, mv);
}

/** Hauteur des semelles à cet instant (unités monde) : 0,42 avec les talons ; 0 une fois les talons retirés. */
export function semelle(id: string, T: number, ev: Record<string, number>): number {
  if (id === "mereT") return SEMELLE;
  if (id !== "mere") return 0;
  return SEMELLE * (1 - k01(T, ev.talonsRetires + 0.35, ev.talonsRetires + 0.95));
}

/** Acteur tel qu'il est dessiné (cap, pose, hauteur des semelles retouchés) : les caméras doivent viser celui-là. */
export function acteurAff(data: DonneesConte, id: string, T: number): Acteur | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const r = retouche(id, a, T, data);
  const rx = r.rx ?? a.rx;
  const dy = rx === 0 && !(id === "fils" && T >= data.ev.boule - 0.1 && T < data.ev.s4) ? semelle(id, T, data.ev) : 0;
  const nue = id === "mere" && T >= data.ev.talonsRetires + 0.45;
  return { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, rx, p: [a.p[0], a.p[1] + dy, a.p[2]], emotion: r.emotion ?? a.emotion, tenue: nue ? T_MERE_NUE : id === "fils" && T >= data.ev.s9 - 0.2 ? { ...a.tenue, chaussures: a.tenue.peau } : a.tenue, objet: r.objet !== undefined ? r.objet : a.objet };
}

// ------------------------------------------------------------------ Accessoires
const VERT = "#4F7A46";
const VERT_F = "#36573A";
const SEM = "#5A2A18";
const T_ = (t: Teinte) => t;

/** Jupe longue à traîne : devant plus courte (les chaussures se voient), flancs et dos jusqu'au sol, traîne qui s'étale par terre. `y0` = sol réel (repère de l'avatar). */
export const Jupe: React.FC<{ y0: number; t: Teinte; couleur?: string; bord?: string; traine?: number; devant?: number }> = ({ y0, t, couleur = VERT, bord = VERT_F, traine = 1, devant = 0.36 }) => {
  const haut = 0.93;
  const h = haut - y0;
  return (
    <>
      <Bloc p={[0, (haut + y0 + devant) / 2, 0.02]} s={[1.14, haut - y0 - devant, 0.68]} c={couleur} t={t} />
      <Bloc p={[0, y0 + 0.07 + devant, 0.36]} s={[1.0, 0.1, 0.06]} c={bord} t={t} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloc p={[s * 0.6, y0 + h / 2, 0.0]} s={[0.22, h, 0.7]} c={couleur} t={t} />
          <Bloc p={[s * 0.6, y0 + 0.07, 0.0]} s={[0.26, 0.14, 0.76]} c={bord} t={t} />
        </group>
      ))}
      <Bloc p={[0, y0 + h / 2, -0.5]} s={[1.3, h, 0.42]} c={couleur} t={t} />
      <Bloc p={[0, y0 + 0.07, -0.5]} s={[1.36, 0.14, 0.5]} c={bord} t={t} />
      <Bloc p={[0, y0 + 0.045, -1.0]} s={[1.5, 0.09, 0.9 * traine]} c={couleur} t={t} />
      <Bloc p={[0, y0 + 0.035, -1.75 * traine]} s={[1.2, 0.07, 0.8 * traine]} c={bord} t={t} />
    </>
  );
};
/** Semelles-plateformes sous les deux pieds (repère de l'avatar : du sol réel `y0` jusqu'à la plante des pieds, y = 0). */
export const Semelles: React.FC<{ y0: number; t: Teinte }> = ({ y0, t }) => (
  <>
    {[-1, 1].map((s) => (
      <group key={s}>
        <Bloc p={[s * 0.23, y0 / 2, 0.06]} s={[0.52, -y0, 0.86]} c={SEM} t={t} />
        <Bloc p={[s * 0.23, -0.02, 0.06]} s={[0.54, 0.04, 0.88]} c="#D9B070" t={t} />
      </group>
    ))}
  </>
);
/** Escarpin-plateforme posé par terre (après l'avoir retiré). */
export const Escarpin: React.FC<{ p: V3; ry: number; t: Teinte; couche?: boolean }> = ({ p, ry, t, couche }) => (
  <group position={p} rotation={[0, ry, couche ? 1.2 : 0]}>
    <Bloc p={[0, 0.2, 0]} s={[0.5, 0.4, 0.82]} c={SEM} t={t} />
    <Bloc p={[0, 0.44, 0.0]} s={[0.46, 0.12, 0.78]} c="#D9B070" t={t} />
    <Bloc p={[0, 0.62, -0.1]} s={[0.46, 0.3, 0.56]} c="#2E1C12" t={t} />
    <Bloc p={[0, 0.5, 0.26]} s={[0.46, 0.14, 0.3]} c="#2E1C12" t={t} />
    <Bloc p={[0, 0.74, -0.1]} s={[0.5, 0.05, 0.1]} c="#D9B070" t={t} />
  </group>
);
const Cuffs: React.FC<{ t: Teinte; bat?: number }> = ({ t, bat = 0 }) => (
  <group rotation={[bat, 0, 0]}>
    <Bloc p={[0, -0.05, 0]} s={[0.55, 0.52, 0.55]} c={VERT} t={t} />
    <Bloc p={[0, -0.3, 0]} s={[0.58, 0.07, 0.58]} c={VERT_F} t={t} />
  </group>
);
const Cuillere: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.3, 0.05]} s={[0.05, 0.5, 0.05]} c="#C9A878" t={t} />
    <Bloc p={[0, -0.6, 0.08]} s={[0.16, 0.06, 0.2]} c="#C9A878" t={t} />
  </>
);
const Tampon: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.2, 0]} s={[0.12, 0.4, 0.12]} c="#6B4527" t={t} />
    <Bloc p={[0, -0.46, 0]} s={[0.42, 0.14, 0.34]} c="#A9482A" t={t} />
  </>
);

type Famille = "fils" | "mere" | "toiseur" | "autre";
const famille = (id: string): Famille => (id.startsWith("fils") ? "fils" : id.startsWith("mere") ? "mere" : id === "toiseur" ? "toiseur" : "autre");

const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" | "sol"; a: Acteur; T: number; ev: Record<string, number> }> = ({ id, t, zone, a, T, ev }) => {
  const fam = famille(id);
  const E = a.echelle;
  if (zone === "sol") {
    if (fam === "mere") {
      const off = semelle(id, T, ev);
      const y0 = -off / E;
      return (
        <>
          <Jupe y0={y0} t={t} traine={T >= ev.talonsRetires + 0.5 && id === "mere" ? 1.15 : 1} />
          {off > 0.02 && <Semelles y0={y0} t={t} />}
        </>
      );
    }
    return null;
  }
  if (zone === "corps") {
    if (fam === "fils") return (
      <>
        <Bloc p={[0, 0.62, 0.0]} s={[0.94, 0.12, 0.48]} c="#A9482A" t={t} />
        <Bloc p={[0, 0.96, 0.02]} s={[0.56, 0.1, 0.5]} c="#B5782A" t={t} />
        <Bloc p={[0, 0.02, 0]} s={[0.96, 0.1, 0.5]} c="#3A2416" t={t} />
        <Bloc p={[0.0, 0.0, 0.26]} s={[0.12, 0.1, 0.03]} c="#D9A93C" t={t} />
      </>
    );
    if (fam === "mere") return (
      <>
        <Bloc p={[0, 0.96, 0.02]} s={[0.62, 0.1, 0.52]} c="#EDD8A4" t={t} />
        <Bloc p={[0, 0.06, 0]} s={[0.96, 0.12, 0.5]} c={VERT_F} t={t} />
        <Bloc p={[0, 0.7, 0.265]} s={[0.1, 0.1, 0.03]} c="#D9A93C" t={t} />
      </>
    );
    if (fam === "toiseur") return (
      <>
        {[0.2, 0.45, 0.7].map((y) => (
          <Bloc key={y} p={[0.0, y, 0.255]} s={[0.1, 0.1, 0.03]} c="#D9A93C" t={t} />
        ))}
        {[-1, 1].map((s) => (
          <Bloc key={s} p={[s * 0.52, 0.98, 0]} s={[0.34, 0.1, 0.52]} c="#4A4E52" t={t} />
        ))}
        <Bloc p={[0, 0.82, 0.25]} s={[0.5, 0.14, 0.04]} c="#EDE6D8" t={t} />
        <Bloc p={[0.0, -0.3, 0.0]} s={[1.08, 0.5, 0.64]} c="#8A8D91" t={t} />
        <Bloc p={[0.0, -0.58, 0.0]} s={[1.14, 0.1, 0.68]} c="#5A5D61" t={t} />
      </>
    );
    return null;
  }
  // tête
  if (fam === "fils") {
    return (
      <>
        {[[-0.26, 0.98, 0.1, 0.2], [0, 1.06, -0.06, -0.1], [0.24, 0.99, 0.12, -0.25], [-0.1, 1.02, -0.22, 0.15], [0.14, 1.04, 0.22, 0.3]].map(([x, y, z, r], i) => (
          <Bloc key={i} p={[x, y, z]} s={[0.17, 0.3, 0.17]} c="#1E1612" t={t} r={[r * 0.5, 0, r]} />
        ))}
      </>
    );
  }
  if (fam === "mere") {
    return (
      <>
        <Bloc p={[0, 1.12, -0.24]} s={[0.5, 0.36, 0.42]} c="#8B5A36" t={t} />
        <Bloc p={[0, 1.34, -0.24]} s={[0.28, 0.12, 0.26]} c="#8B5A36" t={t} />
        <Bloc p={[0, 0.76, 0.43]} s={[0.88, 0.08, 0.08]} c="#EDD8A4" t={t} />
        <Bloc p={[0, 0.5, -0.43]} s={[0.9, 0.6, 0.12]} c="#8B5A36" t={t} />
      </>
    );
  }
  if (fam === "toiseur") {
    return (
      <>
        <Bloc p={[0, 0.88, 0]} s={[1.4, 0.08, 1.4]} c="#26211F" t={t} />
        <Bloc p={[0, 1.5, 0]} s={[0.88, 1.2, 0.88]} c="#2E2926" t={t} />
        <Bloc p={[0, 1.0, 0]} s={[0.94, 0.16, 0.94]} c="#B08A2E" t={t} />
        <Bloc p={[0, 0.18, 0.44]} s={[0.66, 0.1, 0.08]} c="#A5A5A5" t={t} />
        {[-1, 1].map((s) => (
          <Bloc key={s} p={[s * 0.34, 0.1, 0.44]} s={[0.12, 0.2, 0.08]} c="#A5A5A5" t={t} r={[0, 0, s * 0.3]} />
        ))}
        <Bloc p={[0, 0.58, 0.44]} s={[0.74, 0.08, 0.07]} c="#8A8A8A" t={t} />
      </>
    );
  }
  return null;
}

export type Lite = { id: string; a: Acteur };
export const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number; ev: Record<string, number> }> = ({ l, frame, t, T, ev }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const fam = famille(id);
  const mainD =
    a.objet && OBJETS[a.objet] ? (
      OBJETS[a.objet](T)
    ) : fam === "mere" ? (
      <Cuffs t={t} />
    ) : id === "fils" && T >= ev.genoux - 0.1 && T < ev.boule - 0.1 ? (
      <Cuillere t={t} />
    ) : fam === "toiseur" && T >= ev.tampon - 0.4 && T < ev.tampon + 1.0 ? (
      <Tampon t={t} />
    ) : undefined;
  const mainG = fam === "mere" ? <Cuffs t={t} /> : undefined;
  const boule = id === "fils" && T >= ev.boule - 0.1 && T < ev.s4;
  const av = (
    <Avatar p={boule ? [0, 0, 0] : a.p} ry={boule ? 0 : a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={boule ? 0 : a.rx} mainD={mainD} mainG={mainG}>
      <Accessoires id={id} t={t} zone="sol" a={a} T={T} ev={ev} />
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" a={a} T={T} ev={ev} />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" a={a} T={T} ev={ev} />
        </group>
      </group>
    </Avatar>
  );
  // le garçon couché en boule sur le côté : tout le corps tourné d'un quart de tour autour de son axe de face
  return boule ? <group position={a.p} rotation={[0, 0, Math.PI / 2]}>{av}</group> : av;
};

/** Acteurs d'un lieu (tels que dessinés). */
export function acteursDe(data: DonneesConte, T: number, cam: V3, lieu: (p: V3) => boolean, portee: number) {
  return visibles(data, T, cam, portee)
    .filter((v) => lieu(v.a.p))
    .map(({ id, d }) => {
      const a = acteurAff(data, id, T) as Acteur;
      return { id, a, d };
    })
    .filter((x) => !(x.id.endsWith("T") && x.a.p[2] < -200));
}
export const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; ev: Record<string, number>; t: Teinte; yOmbre?: number; oOmbre?: number }> = ({ liste, frame, T, ev, t, yOmbre = 0.06, oOmbre = 0.4 }) => (
  <>
    {liste.map(({ id, a, d }) => (
      <group key={id}>
        <Perso l={{ id, a }} frame={frame} T={T} t={t} ev={ev} />
        {d < 70 && a.rx === 0 && !(id === "fils" && T >= ev.boule - 0.1 && T < ev.s4) && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] - semelle(id, T, ev) + yOmbre} r={0.85 * a.echelle} o={oOmbre} etire={1.2} />}
      </group>
    ))}
  </>
);
void [E_FILS, E_MERE, T_MERE, SUD, mel, T_];
