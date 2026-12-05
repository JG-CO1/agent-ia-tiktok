/**
 * « Règle n°2 : une seule photo par maison » — personnages dessinés : poses retouchées instant par instant (narrateur, mère, monsieur Étienne, famille de la
 * voisine, silhouettes du flash-back), accessoires aplats (chignon, barbe, ceinture d'outils, cardigan, jupes, couettes), visage EFFACÉ (bloc blanc) et
 * opacité fantôme. `acteurAff` donne l'acteur tel qu'il est dessiné : les caméras doivent viser celui-là.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import type { Emotion } from "../../textures";
import { Ombre, visibles, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { Appareil, Bebe, Cadre, Gateau } from "./objets";
import { texPhotoVoisins } from "./toile";
import { ECH_PIED, EST, E_GAR, E_MERE, OUEST, nR } from "./histoire";
import {
  poseAdmire, poseBanc, poseBoite, poseCoeur, poseDepose, poseEmu, poseEnfantJoue, poseEtreint, poseHesite, poseLeve, poseMains, poseMarteau, poseOuvre, poseRepos, poseSalue, poseTable, poseTend, poseTient,
  poseTire, poseTraine, poseVise,
} from "./poses";

export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; opacite?: number; efface?: number };

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.04 && d < 2.2;
}
const dans = (T: number, a: number, b: number) => T >= a && T < b;
/** Visage tourné (lacet) vers un point du monde : valeur de `pose.tete[0]` pour regarder vers (x, z) depuis l'acteur. */
function regardeVers(a: Acteur, x: number, z: number, max = 0.9): number {
  const cap = Math.atan2(x - a.p[0], z - a.p[2]);
  let d = cap - a.ry;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return Math.max(-max, Math.min(max, -d));
}

function retoucheGar(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine * 10;
  const r: Retouche = {};
  // tournant à la fin de la scène 9 : il se retourne vers la porte
  if (T >= ev.pere9 && T < ev.pere9 + 0.4) r.ry = nR(Math.PI) + (nR(0) - nR(Math.PI)) * k01(T, ev.pere9, ev.pere9 + 0.4);
  if (mv) return r;
  if (dans(T, 14, ev.s4)) r.pose = poseAdmire(T, g);
  else if (dans(T, ev.s4, ev.s5)) {
    r.pose = T >= ev.coeur - 0.2 ? poseCoeur(T, g) : poseRepos(T, g);
    if (T >= ev.coeur - 0.2) r.emotion = "apaise";
  } else if (dans(T, ev.s5, ev.s6)) r.pose = { ...poseTable(T, g, 0.16), y: a.pose.y };
  else if (dans(T, ev.s6, ev.s8)) {
    if (T < ev.decroche - 0.3) r.pose = poseAdmire(T, g);
    else if (T < ev.decroche + 0.9) r.pose = poseLeve(T, g, k01(T, ev.decroche - 0.3, ev.decroche));
    else r.pose = { ...poseTient(T, g, 0.1), tete: [0, 0.34] };
    if (T >= ev.jetaime - 0.2 && T < ev.pere) r.emotion = "larmes";
    if (T >= ev.s7 && T < ev.pere) r.emotion = "surpris";
    if (T >= ev.pere) r.emotion = "larmes";
  } else if (dans(T, ev.s8, ev.accroche8)) {
    if (T < ev.minuteur + 0.4) r.pose = poseTient(T, g, 0.0);
    else if (dans(T, ev.lui - 0.45, ev.traine - 0.03)) {
      r.pose = T < ev.lui - 0.05 ? poseTend(T, g) : poseTire(T);
      r.emotion = "resolu";
    } else if (T >= ev.flash + 0.05) {
      r.pose = { ...poseRepos(T, g), y: Math.abs(Math.sin(T * 7)) * 0.05, brasG: { x: -0.5, z: 0.5, pli: -0.5 } };
      r.emotion = "sourire";
    } else r.pose = poseRepos(T, g);
  } else if (dans(T, ev.accroche8, ev.s9)) r.pose = poseLeve(T, g, 1 - k01(T, ev.accroche8 + 0.2, ev.accroche8 + 0.5));
  else if (T >= ev.s9) {
    if (T < ev.pere9) r.pose = poseAdmire(T, g);
    else if (T >= ev.bras + 0.35) r.pose = poseEtreint(T, k01(T, ev.bras + 0.3, ev.bras + 0.8), 2.5);
    else r.pose = r.pose ?? poseRepos(T, g);
    if (T >= ev.bras) r.emotion = "larmes";
  }
  return r;
}

function retoucheMere(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine * 10;
  const r: Retouche = {};
  if (T >= ev.pere9 && T < ev.pere9 + 0.4) r.ry = nR(Math.PI) + (nR(0) - nR(Math.PI)) * k01(T, ev.pere9, ev.pere9 + 0.4);
  if (dans(T, ev.s5, ev.s6)) {
    const porte = !!a.objet;
    if (dans(T, ev.pl1 - 0.35, ev.pl1 + 0.3)) r.pose = poseDepose(T, k01(T, ev.pl1 - 0.35, ev.pl1 - 0.05), g);
    else if (dans(T, ev.pl2 - 0.35, ev.pl2 + 0.25)) r.pose = poseDepose(T, k01(T, ev.pl2 - 0.35, ev.pl2 - 0.05), g);
    else if (dans(T, ev.pl3 - 0.1, ev.pl3 + 0.6)) {
      r.pose = poseDepose(T, k01(T, ev.pl3 - 0.1, ev.pl3 + 0.15), g);
      r.emotion = "triste";
    } else if (!mv && porte && T > ev.pl1 + 0.4) r.pose = poseHesite(T, g);
    else if (mv) r.pose = porte ? melPose(a.pose, poseTient(T, g, 0.1), 0.55) : a.pose;
    else if (T > ev.pl3 + 0.6) r.pose = poseMains(T, g);
    else r.pose = poseTient(T, g, 0.1);
    return r;
  }
  if (mv) return r;
  if (dans(T, 14, ev.s4)) r.pose = poseAdmire(T, g);
  else if (dans(T, ev.s4, ev.s5)) {
    r.pose = T >= ev.etrange - 0.2 ? poseMains(T, g) : poseRepos(T, g);
    if (T >= ev.etrange - 0.2) r.emotion = "inquiet";
  } else if (dans(T, ev.s8, ev.accroche8)) {
    r.pose = T >= ev.flash + 0.05 ? { ...poseRepos(T, g), y: Math.abs(Math.sin(T * 6 + 1)) * 0.04, brasD: { x: -0.4, z: -0.5, pli: -0.5 } } : poseMains(T, g);
    if (T >= ev.flash + 0.05) r.emotion = "sourire";
  } else if (T >= ev.s9) {
    if (T < ev.murmure - 0.1) r.pose = poseAdmire(T, g);
    else if (T < ev.pere9) r.pose = poseMains(T, g);
    else if (T >= ev.bras + 0.35) r.pose = poseEtreint(T, k01(T, ev.bras + 0.3, ev.bras + 0.8), 0.5);
    else r.pose = poseMains(T, g);
    if (T >= ev.murmure && T < ev.murmure + 0.7) r.emotion = "inquiet";
    else if (T >= ev.murmure + 0.7 && T < ev.etienne9 + 0.35) r.emotion = "surpris";
    else if (T >= ev.etienne9 + 0.35 && T < ev.bras) r.emotion = "larmes";
    else if (T >= ev.bras) r.emotion = "larmes";
  }
  return r;
}

function retoucheEtienne(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine * 10;
  const r: Retouche = {};
  if (T < ev.s4 - 0.1) r.pose = dans(T, ev.etienne - 0.4, ev.enFace + 0.9) ? poseSalue(T, g) : poseRepos(T, g);
  else if (T < ev.demande - 0.45) {
    r.pose = poseMarteau(T, g);
    r.objet = "ph_marteau";
  } else if (T < ev.demande - 0.1 && a.p[1] > 0.3) r.pose = poseLeve(T, g, 1);
  else if (T < ev.sait - 0.1) {
    if (dans(T, ev.seuil - 0.3, ev.seuil + 0.55)) r.pose = poseDepose(T, k01(T, ev.seuil - 0.3, ev.seuil - 0.05), g);
    else if (mv) r.pose = poseBoite(T * 6);
    else r.pose = poseRepos(T, g);
  } else if (dans(T, ev.sait, ev.lui - 0.1)) r.pose = poseBanc(T, g);
  else if (dans(T, ev.lui - 0.12, ev.traine)) {
    r.pose = poseTraine(T);
    r.emotion = "surpris";
  } else if (dans(T, ev.traine, ev.flash + 0.05) || mv) r.pose = mv ? poseTraine(T) : a.pose;
  else if (dans(T, ev.flash + 0.05, ev.accroche8)) {
    r.pose = { ...poseRepos(T, g), y: Math.abs(Math.sin(T * 6 + 2)) * 0.04 };
    r.emotion = "sourire";
  } else if (T >= ev.pere9 - 0.4) {
    if (T >= ev.bras + 0.35) r.pose = poseEtreint(T, k01(T, ev.bras + 0.3, ev.bras + 0.8), 0.2);
    else if (T >= ev.bras - 0.2) r.pose = poseOuvre(T, k01(T, ev.bras - 0.2, ev.bras + 0.25), g);
    else r.pose = poseRepos(T, g);
    if (T >= ev.bras - 0.2) r.emotion = "larmes";
    else if (T >= ev.seuil9) r.emotion = "apaise";
  }
  return r;
}

const vRoom = (ry0: number) => ry0 - Math.PI + 0.2;
function retoucheVoisins(id: string, a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine * 10;
  const r: Retouche = {};
  if (id === "vm") {
    if (T < ev.accroche + 0.36) r.pose = poseLeve(T, g, k01(T, ev.s2, ev.s2 + 0.3) * (1 - 0.5 * k01(T, ev.accroche, ev.accroche + 0.3)));
    else if (!mv) r.pose = T < ev.matin ? poseAdmire(T, g) : poseRepos(T, g);
    if (T >= ev.matin && T < ev.rue) r.emotion = "neutre";
  } else if (id === "vf") {
    if (!mv) r.pose = poseEnfantJoue(T, g);
  } else if (id === "vp") {
    const e = k01(T, ev.efface, ev.efface + 0.55);
    r.efface = e;
    // il se tourne vers la pièce comme s'il sentait quelque chose, avant que son visage ne s'efface
    r.ry = a.ry + (vRoom(a.ry) - a.ry) * k01(T, ev.efface - 1.0, ev.efface - 0.5) * (T < ev.matin + 0.4 ? 1 : 0);
    if (T >= ev.efface + 0.5 && !mv) r.pose = poseTend(T, g);
    if (T >= ev.efface + 0.5) r.emotion = "inquiet";
    // il s'estompe peu à peu
    r.opacite = T < ev.efface + 1.0 ? 1 : 1 - 0.7 * k01(T, ev.efface + 1.0, ev.matin + 0.8) - 0.3 * k01(T, ev.voix, ev.disparu + 0.5);
    if (T >= ev.matin + 0.5 && mv) r.pose = poseTend(T, g);
  }
  return r;
}

function retoucheFlash(id: string, T: number, ev: Record<string, number>): Retouche {
  const g = id === "peF" ? 0.7 : 0.9;
  if (id === "peF") {
    const e = k01(T, ev.oubliePere - 0.3, ev.oubliePere + 0.5);
    return {
      pose: T < ev.oubliePere + 0.1 ? poseVise(T, g) : poseRepos(T, g),
      efface: e,
      opacite: 0.55 * (1 - 0.85 * k01(T, ev.oubliePere + 0.2, ev.oubliePere + 1.5)),
      objet: T < ev.oubliePere + 0.1 ? "ph_appareil" : "",
    };
  }
  return { pose: { ...poseTient(T, g, 0.1), tete: [0.1, 0.0] }, opacite: 0.55, objet: "ph_bebe", emotion: "sourire" };
}

export function retouche(id: string, a: Acteur, T: number, data: DonneesConte): Retouche {
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  if (id === "gar") return retoucheGar(a, T, ev, mv);
  if (id === "mere") return retoucheMere(a, T, ev, mv);
  if (id === "pere") return retoucheEtienne(a, T, ev, mv);
  if (id === "peF" || id === "meF") return retoucheFlash(id, T, ev);
  if (id === "vm" || id === "vf" || id === "vp") return retoucheVoisins(id, a, T, ev, mv);
  return {};
}

/** Acteur tel qu'il est dessiné (cap, pose, objet, regard retouchés). */
export type ActeurAff = Acteur & { efface: number; opacite: number };
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const r = retouche(id, a, T, data);
  const pose = r.pose ?? a.pose;
  return {
    ...a,
    ry: r.ry ?? a.ry,
    pose,
    emotion: r.emotion ?? a.emotion,
    objet: r.objet !== undefined ? r.objet : a.objet,
    efface: r.efface ?? 0,
    opacite: r.opacite ?? (a.fantome ? 0.5 : 1),
  };
}

// ------------------------------------------------------------------ La photo tenue par le narrateur (accessoire du monde)
export type PhotoMain = { p: V3; ry: number; echelle: number };
/** Position de la photo décrochée dans les mains du narrateur (null si elle n'est pas dans ses mains). Origine = centre. */
export function photoMain(data: DonneesConte, T: number): PhotoMain | null {
  const ev = data.ev;
  if (T < ev.decroche + 0.15 || T > ev.rue7 - 1.6 + 0.3) return null;
  const a = acteurAff(data, "gar", T);
  if (!a) return null;
  const e = a.echelle;
  const flip = k01(T, ev.dos - 0.5, ev.dos + 0.25);
  // face (photo) vers lui avant le retournement, dos écrit vers lui après (la caméra derrière son épaule voit le côté qui lui fait face)
  const ryFace = a.ry + Math.PI * (1 - flip);
  const lift = k01(T, ev.decroche + 0.15, ev.decroche + 0.85);
  const h = 3.0 + (1 - lift) * 0.5;
  const d = 1.2 + (1 - lift) * 0.6;
  const p: V3 = [a.p[0] + Math.sin(a.ry) * d * e, a.p[1] + h * e, a.p[2] + Math.cos(a.ry) * d * e];
  return { p, ry: ryFace, echelle: 0.82 };
}

// ------------------------------------------------------------------ Accessoires
const T_ = (t: Teinte) => t;
type Famille = "gar" | "mere" | "pere" | "vm" | "vp" | "vf" | "peF" | "meF" | "autre";
const famille = (id: string): Famille => (["gar", "mere", "pere", "vm", "vp", "vf", "peF", "meF"].includes(id) ? (id as Famille) : "autre");

const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete"; efface: number }> = ({ id, t, zone, efface }) => {
  const fam = famille(id);
  if (zone === "corps") {
    if (fam === "gar") return (
      <>
        <Bloc p={[0, 0.02, 0]} s={[0.96, 0.12, 0.5]} c="#E8625A" t={t} />
        <Bloc p={[0, 0.98, 0.0]} s={[0.62, 0.1, 0.5]} c="#F58A82" t={t} />
        <Bloc p={[0, 0.58, 0.245]} s={[0.4, 0.22, 0.03]} c="#D9544C" t={t} />
      </>
    );
    if (fam === "mere" || fam === "meF") return (
      <>
        <Bloc p={[0, -0.34, 0]} s={[1.06, 0.78, 0.62]} c="#F7D35A" t={t} />
        <Bloc p={[0, -0.7, 0]} s={[1.18, 0.12, 0.72]} c="#E8B93A" t={t} />
        <Bloc p={[0, 0.88, 0.0]} s={[0.56, 0.1, 0.5]} c="#FFF2C9" t={t} />
        <Bloc p={[0, 0.1, 0.0]} s={[0.96, 0.1, 0.5]} c="#E8B93A" t={t} />
      </>
    );
    if (fam === "pere" || fam === "peF") return (
      <>
        {[0.25, 0.5, 0.75].map((y) => (
          <Bloc key={y} p={[0, y, 0.25]} s={[0.1, 0.1, 0.03]} c="#D9A93C" t={t} />
        ))}
        <Bloc p={[0, 0.5, 0.24]} s={[0.06, 0.96, 0.03]} c="#6E9A68" t={t} />
        {[-1, 1].map((s) => (
          <Bloc key={s} p={[s * 0.5, 0.96, 0]} s={[0.34, 0.1, 0.52]} c="#6E9A68" t={t} />
        ))}
        <Bloc p={[0, 0.02, 0]} s={[1.0, 0.16, 0.54]} c="#7A4B2A" t={t} />
        <Bloc p={[0, 0.02, 0.28]} s={[0.16, 0.12, 0.04]} c="#D9A93C" t={t} />
        <Bloc p={[0.58, -0.16, 0.0]} s={[0.16, 0.42, 0.16]} c="#8A8D91" t={t} />
        <Bloc p={[0.58, -0.4, 0.0]} s={[0.12, 0.08, 0.22]} c="#B5703A" t={t} />
      </>
    );
    if (fam === "vm") return <Bloc p={[0, -0.34, 0]} s={[1.06, 0.8, 0.62]} c="#F4A6B8" t={t} />;
    if (fam === "vf") return <Bloc p={[0, -0.3, 0]} s={[1.04, 0.7, 0.6]} c="#B79BE0" t={t} />;
    if (fam === "vp") return <Bloc p={[0, 0.98, 0.0]} s={[0.62, 0.1, 0.5]} c="#9CCBF0" t={t} />;
    return null;
  }
  // tête : l'origine est le pivot de la tête, le visage est à z ≈ 0,4
  if (fam === "gar") return (
    <>
      {[[-0.26, 0.98, 0.1, 0.2], [0, 1.06, -0.06, -0.1], [0.24, 0.99, 0.12, -0.25], [0.1, 1.04, 0.2, 0.3]].map(([x, y, z, r], i) => (
        <Bloc key={i} p={[x, y - 0.1, z]} s={[0.18, 0.26, 0.18]} c="#7A5538" t={t} r={[r * 0.5, 0, r]} />
      ))}
      <Bloc p={[0, 0.84, 0.36]} s={[0.78, 0.12, 0.1]} c="#7A5538" t={t} />
    </>
  );
  if (fam === "mere" || fam === "meF") return (
    <>
      <Bloc p={[0, 1.04, -0.22]} s={[0.5, 0.36, 0.42]} c="#8B5A36" t={t} />
      <Bloc p={[0, 1.26, -0.22]} s={[0.28, 0.12, 0.26]} c="#8B5A36" t={t} />
      <Bloc p={[0, 0.82, 0.38]} s={[0.84, 0.1, 0.1]} c="#8B5A36" t={t} />
      <Bloc p={[0, 0.5, -0.42]} s={[0.88, 0.6, 0.12]} c="#8B5A36" t={t} />
    </>
  );
  if (fam === "pere" || fam === "peF") return (
    <>
      <Bloc p={[0, 0.17, 0.4]} s={[0.66, 0.3, 0.1]} c="#4B3426" t={t} opacite={efface > 0.5 ? 0 : undefined} />
      <Bloc p={[0, 0.34, 0.43]} s={[0.4, 0.06, 0.08]} c="#4B3426" t={t} opacite={efface > 0.5 ? 0 : undefined} />
      {[-1, 1].map((s) => (
        <Bloc key={s} p={[s * 0.4, 0.4, 0.34]} s={[0.1, 0.4, 0.14]} c="#4B3426" t={t} />
      ))}
      <Bloc p={[0, 0.9, 0.2]} s={[0.84, 0.14, 0.5]} c="#4B3426" t={t} />
    </>
  );
  if (fam === "vm") return <Bloc p={[0, 0.9, -0.1]} s={[0.84, 0.16, 0.84]} c="#5A3A2A" t={t} />;
  if (fam === "vf") return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloc p={[s * 0.5, 0.6, -0.1]} s={[0.18, 0.5, 0.2]} c="#C98A3E" t={t} />
          <Bloc p={[s * 0.5, 0.88, -0.1]} s={[0.22, 0.14, 0.22]} c="#F58AAA" t={t} />
        </group>
      ))}
    </>
  );
  return null;
};

/** Visage effacé : un bloc blanc, lisse, à la place du visage. */
const VisageBlanc: React.FC<{ k: number; t: Teinte; o: number }> = ({ k, t, o }) => {
  if (k < 0.01 || o < 0.02) return null;
  return (
    <>
      <Bloc p={[0, 0.5, 0.415]} s={[0.84, 0.84, 0.04 + 0.03 * k]} c="#F8F6F0" t={[1.1 * t[0], 1.1 * t[1], 1.1 * t[2]]} opacite={Math.min(1, k) * o} brut />
    </>
  );
};

const Marteau: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.28, 0.1]} s={[0.1, 0.62, 0.1]} c="#9A6B3C" t={t} />
    <Bloc p={[0, -0.62, 0.1]} s={[0.22, 0.16, 0.4]} c="#8A8D91" t={t} />
  </>
);

export type Lite = { id: string; a: ActeurAff };
export const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number; ev: Record<string, number> }> = ({ l, frame, t, T, ev }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const objet = a.objet ?? "";
  const mainD =
    objet === "ph_assiette" ? (
      <>
        <Bloc p={[0, -0.1, 0.35]} s={[0.96, 0.08, 0.96]} c="#F4EFE4" t={t} />
        <Bloc p={[0, -0.04, 0.35]} s={[0.66, 0.06, 0.66]} c="#F7B7A3" t={t} />
      </>
    ) : objet === "ph_gateau" ? (
      <group position={[0, -0.18, 0.5]} scale={0.7}>
        <Gateau T={T} t={t} />
      </group>
    ) : objet === "ph_marteau" ? (
      <Marteau t={t} />
    ) : objet === "ph_appareil" ? (
      <group position={[0, 0.0, 0.2]} rotation={[0, 0, 0]} scale={0.8}>
        <Appareil T={T} led={0} t={t} />
      </group>
    ) : objet === "ph_bebe" ? (
      <Bebe t={t} />
    ) : objet === "ph_cadre" ? (
      <group position={[0, -0.2, 0.45]} scale={0.45}>
        <Cadre tex={texPhotoVoisins()} l={2.0} h={2.5} t={t} />
      </group>
    ) : undefined;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={a.opacite} rx={a.rx} mainD={mainD}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" efface={a.efface} />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" efface={a.efface} />
          <VisageBlanc k={a.efface} t={t} o={a.opacite} />
        </group>
      </group>
    </Avatar>
  );
};

/** Acteurs visibles depuis la caméra (tels que dessinés). */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number) {
  return visibles(data, T, cam, portee)
    .map(({ id, d }) => {
      const a = acteurAff(data, id, T) as ActeurAff;
      return { id, a, d };
    })
    .filter((x) => x.a.p[2] > -300);
}
export const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; ev: Record<string, number>; teinte: (p: V3) => Teinte; yOmbre?: number }> = ({ liste, frame, T, ev, teinte, yOmbre = 0.06 }) => (
  <>
    {liste.map(({ id, a, d }) => (
      <group key={id}>
        <Perso l={{ id, a }} frame={frame} T={T} t={teinte(a.p)} ev={ev} />
        {d < 90 && a.rx === 0 && a.opacite > 0.3 && <Ombre x={a.p[0]} z={a.p[2]} y={(a.p[1] > 0.45 && a.objet !== "" ? 0 : a.p[1]) + yOmbre} r={0.85 * a.echelle} o={0.34 * Math.min(1, a.opacite)} etire={1.25} />}
      </group>
    ))}
  </>
);
void [T_, EST, OUEST, E_GAR, E_MERE, ECH_PIED, poseEmu, regardeVers];
