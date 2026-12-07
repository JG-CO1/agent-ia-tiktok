/**
 * « Règle n°4 de la ville » — personnages dessinés : poses retouchées instant par instant (narrateur, maman, Léo, enfants, foules, fillette du souvenir et ses parents),
 * accessoires en aplats (rubans, casquette, foulard, sac), bouche ouverte pour crier, paume tamponnée (ocre ou turquoise) visible quand la main se lève.
 * `acteurAff` donne l'acteur tel qu'il est dessiné : les caméras doivent viser celui-là.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, teinter, type Pose, type Teinte, type Tenue } from "../../avatar";
import type { Emotion } from "../../textures";
import { Ombre, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { T_LEO, T_MERE } from "./histoire";
import { Paume } from "./objets";
import {
  poseAttend, poseCrie, poseCriePoings, poseDeposeD, poseDeposeG, poseEpie, poseFouille, poseFrottePaume, poseLache, poseMainMur, poseMains, poseMilieu, poseNon, poseRame,
  poseRamasse, poseRange, poseRepos, poseRetenu, poseRetourne, poseSac, poseSouffle, poseSupplie, poseTendMainD, poseTendMainG, poseTientPhoto, poseTire, poseTiree, poseMontrePaume, melPose,
} from "./poses";

export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const dans = (T: number, a: number, b: number) => T >= a && T < b;
export type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; tenue?: Tenue; bouche?: number; tampon?: "O" | "T"; sansClin?: boolean };
export type ActeurAff = Acteur & { bouche: number; tampon?: "O" | "T" };

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.03 && d < 2.6;
}
/** Vitesse (unités/s) autour de T. */
export function vitesseDe(data: DonneesConte, id: string, T: number): number {
  const a = data.acteur(id, T - 0.1);
  const b = data.acteur(id, T + 0.1);
  if (!a || !b) return 0;
  return Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) / 0.2;
}
const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
/** Interpolation d'angle par le plus court chemin. */
const lacetVers = (a: number, b: number, k: number) => a + angDiff(a, b) * k;

// ------------------------------------------------------------------ Rôles
type Ctx = { a: Acteur; T: number; ev: Record<string, number>; mv: boolean; g: number; data: DonneesConte; v: number };

function roleGar(c: Ctx): Retouche {
  const { a, T, ev, mv, g, v } = c;
  const r: Retouche = {};
  const sc = ev;
  // émotions
  r.emotion = T < sc.tour ? "inquiet" : T < sc.s3 ? "triste" : T < sc.s4 ? "triste" : T < sc.crient ? "inquiet" : T < sc.maman4 ? "effraye" : T < sc.s5 ? "triste" : T < sc.s6 ? "inquiet" : T < sc.s8 ? "inquiet"
    : T < sc.retour ? "inquiet" : T < sc.elle8 ? "surpris" : T < sc.s9 ? "triste" : T < sc.prends - 0.3 ? "resolu" : "apaise";
  if (mv) return r;
  // le garçon retenu par sa mère (scène 1-2)
  const kr = k01(T, sc.supplie - 0.3, sc.supplie + 0.3) * (1 - k01(T, sc.s2 + 2.7, sc.s2 + 3.2));
  if (T < sc.s3 - 1.0) {
    if (kr > 0.01) r.pose = poseRetenu(T, g, kr);
    else r.pose = { ...poseRepos(T, g), tete: [Math.sin(T * 0.7) * 0.35, 0.02] };
    return r;
  }
  // sur le quai : il regarde Léo de l'autre côté de l'eau
  if (dans(T, sc.s3, sc.plusp)) {
    r.pose = { ...poseRepos(T, g), tete: [0, 0.0 + Math.sin(T * 0.9) * 0.02] };
    r.ry = Math.PI / 2;
    return r;
  }
  // sur le pont : entre les deux rives qui crient
  if (dans(T, sc.pont4, sc.s5 + 1.3)) {
    const k = k01(T, sc.crient - 0.2, sc.crient + 0.3) * (1 - k01(T, sc.maman4 + 1.2, sc.maman4 + 2.0));
    r.pose = { ...poseAttend(T, g), tete: [Math.sin(T * (1.1 + 0.9 * k)) * (0.35 + 0.65 * k), 0.04 - 0.08 * k], torse: -0.05 * k };
    return r;
  }
  // il guette derrière la borne, puis comprend
  if (dans(T, sc.sort + 0.5, sc.retour + 0.2)) {
    r.pose = poseEpie(T, g);
    return r;
  }
  if (dans(T, sc.retour + 0.2, sc.s9 - 0.35)) {
    const up = k01(T, sc.retour + 0.2, sc.retour + 0.9);
    const mains = k01(T, sc.elle8 - 0.2, sc.elle8 + 0.4);
    r.pose = melPose(melPose(poseEpie(T, g), poseAttend(T, g), up), poseMains(T, 1, g), mains);
    return r;
  }
  // scène 9 : sur le pont, aucune main sur aucun mur, puis il prend celle de maman
  if (T >= sc.s9 - 0.35) {
    const k = k01(T, sc.prends - 0.35, sc.prends + 0.25);
    const gauche = k01(T, sc.aucun - 0.5, sc.aucun - 0.1) * (1 - k01(T, sc.aucun + 0.3, sc.aucun + 0.7));
    const droite = k01(T, sc.aucun + 0.3, sc.aucun + 0.7) * (1 - k01(T, sc.prends - 0.8, sc.prends - 0.4));
    const base = poseAttend(T, g);
    const regard = k > 0.3 ? 0.35 : gauche > 0.01 || droite > 0.01 ? (droite - gauche) * 1.0 : 0;
    r.pose = melPose({ ...base, tete: [regard, 0.0] }, poseTendMainG(T, 1, g), k);
    // les paumes nues : bras légèrement écartés quand il dit qu'il ne touche aucun mur
    if (k < 0.02 && dans(T, sc.aucun - 0.5, sc.prends - 0.4)) r.pose = { ...r.pose, brasG: { x: -0.2, z: 0.5, pli: -0.3 }, brasD: { x: -0.2, z: 0.5, pli: -0.3 } };
    if (T < sc.s9 + 1.2 && v > 1) return r;
    return r;
  }
  r.pose = poseRepos(T, g);
  return r;
}

function roleMere(c: Ctx): Retouche {
  const { T, ev, mv, g, a, v } = c;
  const r: Retouche = {};
  r.emotion = T < ev.s2 + 3 ? "inquiet" : T < ev.s5 ? "triste" : T < ev.s7 ? "resolu" : T < ev.prends ? "triste" : "apaise";
  // elle enlève le sac dans la maison : le sac apparaît sur son épaule à la sortie
  if (T >= ev.sort - 0.45 && T < ev.s7) r.tenue = { ...T_MERE, sac: "#C2AE86" };
  // scène 1 : elle accourt, supplie, serre son bras
  const sup = k01(T, ev.supplie - 0.4, ev.supplie) * (1 - k01(T, ev.s2 + 2.6, ev.s2 + 3.0));
  if (mv && v > 4.6) return r;
  if (dans(T, ev.tour, ev.s2 + 3.0) && !mv) {
    r.pose = poseSupplie(T, g, Math.max(0.2, sup));
    const gar = c.data.acteur("gar", T);
    if (gar) r.ry = Math.atan2(gar.p[0] - a.p[0], gar.p[2] - a.p[2]);
    return r;
  }
  if (mv && T < ev.s2 + 3.0) return r;
  // sur le seuil : « non » de la tête
  if (dans(T, ev.seuil - 0.4, ev.vit - 0.1) && !mv) {
    r.pose = poseNon(T, g);
    r.ry = 0;
    return r;
  }
  // le sac sur l'épaule en marchant
  if (mv && T >= ev.sort - 0.45 && T < ev.s6 + 0.9) {
    r.pose = { ...a.pose, brasD: poseSac(T, g).brasD, tete: [0, 0.14] };
    return r;
  }
  // dans la barque
  if (dans(T, ev.s6 + 0.7, ev.s7 + 0.2)) {
    const vit = vitesseDe(c.data, "mere", T);
    const left = k01(T, ev.barque + 0.85, ev.barque + 1.15) * (1 - k01(T, ev.glisse + 0.2, ev.glisse + 0.5));
    const right = k01(T, ev.familles + 0.3, ev.familles + 0.6) * (1 - k01(T, ev.separees + 0.2, ev.separees + 0.55));
    const rame = Math.min(1, vit / 2.5);
    let p = poseRame(T, g, 0.2 + 0.8 * rame);
    if (left > 0.01) p = poseDeposeG(T, left, g);
    else if (right > 0.01) p = poseDeposeD(T, right, g);
    r.pose = p;
    // elle porte la barque : le dos tourné à sa direction (elle rame face à la poupe)
    return r;
  }
  // au milieu du pont : immobile, la tête baissée, jusqu'à la main tendue
  if (T >= ev.retour - 0.5) {
    const k = k01(T, ev.prends - 0.2, ev.prends + 0.3);
    r.pose = melPose(poseMilieu(T, g), poseTendMainD(T, 1, g), k);
    if (k > 0.05) r.ry = lacetVers(a.ry, 0, k01(T, ev.prends - 0.35, ev.prends + 0.15));
    else r.ry = Math.PI / 2;
    return r;
  }
  r.pose = poseAttend(T, g);
  return r;
}

function roleLeo(c: Ctx): Retouche {
  const { a, T, ev, mv, g } = c;
  const r: Retouche = {};
  const choisi = T >= ev.turquoise + 0.25;
  r.tenue = T_LEO(choisi);
  r.emotion = T < ev.choisi ? "resolu" : T < ev.plusp ? "sourire" : T < ev.s9 ? "triste" : "resolu";
  // au mur : main à plat, puis lève la paume (le tampon) en courant vers l'eau
  if (!mv && T >= ev.choisi - 0.4 && T < ev.turquoise + 0.5) {
    const k = k01(T, ev.choisi - 0.4, ev.choisi + 0.1);
    r.pose = poseMainMur(T, k, g);
    r.ry = Math.PI / 2;
    if (T >= ev.turquoise - 0.05) r.tampon = "T";
    return r;
  }
  if (mv && T >= ev.turquoise + 0.5 && T < ev.plusp) {
    r.tampon = "T";
    r.pose = { ...a.pose, brasD: poseMontrePaume(T, 1, g).brasD };
    return r;
  }
  // sur le quai, la paume bleue tendue vers lui
  if (!mv && T >= ev.turquoise + 0.5 && T < ev.plusp + 0.9) {
    r.tampon = "T";
    const k = k01(T, ev.turquoise + 0.5, ev.turquoise + 1.0);
    r.pose = poseMontrePaume(T, k, g);
    r.ry = -Math.PI / 2;
    return r;
  }
  if (T >= ev.plusp + 0.9 && T < ev.s9) {
    r.tampon = "T";
    r.pose = poseAttend(T, g);
    r.ry = -Math.PI / 2;
    return r;
  }
  if (T >= ev.s9) {
    r.tampon = "T";
    if (mv) {
      r.pose = { ...a.pose, brasD: poseMontrePaume(T, 1, g).brasD };
      return r;
    }
    r.pose = poseSouffle(T, g);
  }
  return r;
}

function roleEnfant(id: string, c: Ctx): Retouche {
  const { a, T, ev, mv, g } = c;
  const r: Retouche = {};
  if (id === "e1") {
    r.emotion = T < ev.pose ? "neutre" : T < ev.tamponne ? "resolu" : T < ev.apres ? "surpris" : "triste";
    if (!mv && T >= ev.pose - 0.1 && T < ev.tamponne + 0.15) {
      const k = k01(T, ev.pose - 0.1, ev.mur + 0.1);
      r.pose = poseMainMur(T, k, g);
      r.ry = -Math.PI / 2;
      return r;
    }
    if (T >= ev.tamponne + 0.15 && T < ev.apres - 0.4) {
      r.tampon = "O";
      const tourne = k01(T, ev.tamponne + 0.15, ev.tamponne + 0.6);
      const montre = k01(T, ev.tamponne + 0.1, ev.tamponne + 0.55) * (1 - k01(T, ev.frotte - 0.15, ev.frotte + 0.1));
      r.ry = lacetVers(-Math.PI / 2, Math.PI / 2, tourne);
      const frotte = k01(T, ev.frotte - 0.15, ev.frotte + 0.2);
      r.pose = melPose(poseMontrePaume(T, montre, g), poseFrottePaume(T, g), frotte);
      if (frotte > 0.5) r.tampon = "O";
      return r;
    }
    if (T >= ev.apres - 0.4) r.tampon = "O";
    if (mv) return r;
    r.pose = poseAttend(T, g);
    return r;
  }
  if (/^e[2-7]$/.test(id)) {
    const k = c.data.acteur(id, T);
    void k;
    // file d'attente : le premier de la file pose la main quand le précédent part
    r.emotion = T >= ev.crient - 0.1 && T < ev.maman4 + 0.3 ? "surpris" : "neutre";
    if (dans(T, ev.crient - 0.2, ev.maman4 + 0.3) && !mv) {
      r.pose = poseCrie(T, g, 0.8);
      r.bouche = bouchePulse(T, g);
      return r;
    }
    if (mv) return r;
    r.pose = Math.sin(T * 0.4 + g) > 0.2 ? poseAttend(T, g) : poseRepos(T, g);
    if (id === "e2" && T >= ev.apres - 0.1 && T < ev.apres + 1.6) r.pose = poseMainMur(T, k01(T, ev.apres + 0.3, ev.apres + 0.8), g);
    return r;
  }
  if (id === "b1") {
    r.emotion = T < ev.traverse ? "curieux" : "surpris";
    if (dans(T, ev.traverse + 0.1, ev.s4 - 1.2) && !mv) {
      const k = k01(T, ev.traverse + 0.2, ev.traverse + 0.5);
      r.pose = melPose(poseAttend(T, g), { ...poseRepos(T, g), brasG: { x: -1.0, z: 0.1, pli: -0.4 }, brasD: { x: -1.0, z: -0.1, pli: -0.4 }, tete: [0.2, 0.2] }, k);
      return r;
    }
    return r;
  }
  return r;
}

/** Ouverture de bouche d'un cri qui pulse (« Choi-sis ! »). */
function bouchePulse(T: number, g: number): number {
  const s = Math.sin(T * 8 + g * 2.3) + Math.sin(T * 3.1 + g);
  return Math.max(0, Math.min(1, 0.5 + s * 0.4));
}

function roleFoule(id: string, c: Ctx): Retouche {
  const { T, ev, mv, g, a } = c;
  const r: Retouche = {};
  const turq = id.startsWith("gr") || /^t\d/.test(id);
  const cri = dans(T, ev.crient - 0.15 + (g % 0.7) * 0.2, ev.maman4 + 0.5 + (g % 0.5) * 0.3);
  if (cri && !mv) {
    r.pose = (g * 7) % 3 < 1 ? poseCriePoings(T, g, 0.9) : poseCrie(T, g, 1);
    r.bouche = bouchePulse(T, g);
    r.emotion = "colere";
    // tourné vers le pont
    r.ry = turq ? -Math.PI / 2 : Math.PI / 2;
    return r;
  }
  if (T >= ev.rive - 0.2 && T < ev.rive + 0.5 && !mv) {
    r.emotion = "surpris";
  }
  if (T >= ev.et - 0.2 && !mv) {
    r.pose = poseSouffle(T, g);
    r.emotion = "sourire";
    return r;
  }
  r.emotion = "neutre";
  if (mv) return r;
  // en attente : respiration, regards par à-coups vers le pont
  r.pose = { ...poseRepos(T, g), tete: [Math.sin(T * 0.6 + g * 3) * 0.5, 0.02] };
  void a;
  return r;
}

function roleSouvenir(id: string, c: Ctx): Retouche {
  const { T, ev, g, mv } = c;
  const r: Retouche = {};
  const tir = k01(T, ev.separe - 0.2, ev.separe + 0.4) * (1 - k01(T, ev.lache - 0.05, ev.lache + 0.2));
  if (id === "pf") {
    r.emotion = T < ev.separe ? "triste" : T < ev.lache ? "effraye" : "triste";
    if (T < ev.separe - 0.2) r.pose = { ...poseAttend(T, g), brasG: { x: -0.1, z: 0.9, pli: -0.1 }, brasD: { x: -0.1, z: 0.9, pli: -0.1 } };
    else if (T < ev.lache + 0.2) r.pose = poseTiree(T, Math.max(0.3, tir), g);
    else r.pose = melPose(poseTiree(T, 1, g), { ...poseAttend(T, g), tete: [0, 0.45] }, k01(T, ev.lache + 0.1, ev.lache + 0.7));
    r.ry = 0;
    return r;
  }
  if (id === "pere" || id === "mereF") {
    const cote: 1 | -1 = id === "pere" ? 1 : -1;
    r.emotion = T < ev.separe ? "inquiet" : T < ev.lache ? "colere" : "triste";
    if (mv) return r;
    if (T < ev.lache) {
      r.pose = poseTire(T, cote, 0.35 + 0.65 * tir, g);
      r.ry = 0;
      return r;
    }
    r.pose = poseLache(T, g);
    return r;
  }
  if (/^bat/.test(id)) {
    r.emotion = "resolu";
    if (!mv) {
      const k = k01(T, ev.batit0 + 1.5, ev.batit0 + 2.0);
      r.pose = { ...poseRange(T, g), torse: 0.08 * k, tete: [0, 0.1] };
      if (T > ev.regle8 + 1) r.pose = poseAttend(T, g);
    }
    return r;
  }
  return r;
}

/** Maman dans sa pièce : elle range, puis prend le sac. */
function roleMereS(c: Ctx): Retouche {
  const { T, ev, mv, g, a } = c;
  const r: Retouche = {};
  r.emotion = "triste";
  if (mv) return r;
  if (T < ev.nuit - 0.5) {
    r.pose = poseRange(T, g);
    return r;
  }
  if (T < ev.sort - 0.5) {
    r.pose = poseRamasse(T, g);
    r.emotion = "resolu";
    return r;
  }
  r.pose = melPose(poseRamasse(T, g), poseSac(T, g), k01(T, ev.sort - 0.5, ev.sort - 0.1));
  r.emotion = "resolu";
  if (T >= ev.sort - 0.3) r.tenue = { ...T_MERE, sac: "#C2AE86" };
  void a;
  return r;
}

/** Narrateur au grenier : fouille la caisse, trouve la photo, la retourne. */
function roleGarG(c: Ctx): Retouche {
  const { T, ev, mv, g } = c;
  const r: Retouche = {};
  r.emotion = T < ev.photo ? "curieux" : T < ev.tirent ? "surpris" : T < ev.dos ? "triste" : "inquiet";
  if (mv) return r;
  if (T < ev.photo - 0.2) {
    r.pose = poseFouille(T, g, k01(T, ev.s7 + 0.2, ev.s7 + 0.9));
    return r;
  }
  if (T < ev.dos - 0.1) {
    r.pose = poseTientPhoto(T, k01(T, ev.photo - 0.2, ev.photo + 0.4), g);
    return r;
  }
  r.pose = poseRetourne(T, g);
  return r;
}

export function retouche(id: string, a: Acteur, T: number, mv: boolean, v: number, data: DonneesConte): Retouche {
  const ev = data.ev;
  const c: Ctx = { a, T, ev, mv, g: a.graine * 10, data, v };
  if (id === "gar") return roleGar(c);
  if (id === "mere") return roleMere(c);
  if (id === "leo") return roleLeo(c);
  if (id === "mereS") return roleMereS(c);
  if (id === "garG") return roleGarG(c);
  if (/^e\d|^b1$/.test(id)) return roleEnfant(id, c);
  if (/^(gl|gr|t\d)/.test(id)) return roleFoule(id, c);
  if (id === "pf" || id === "pere" || id === "mereF" || /^bat/.test(id)) return roleSouvenir(id, c);
  return {};
}

/** Acteur tel qu'il est dessiné. */
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const mv = enMarche(data, id, T);
  const v = vitesseDe(data, id, T);
  const r = retouche(id, a, T, mv, v, data);
  const pose = r.pose ?? a.pose;
  return { ...a, ry: r.ry ?? a.ry, pose, emotion: r.emotion ?? a.emotion, tenue: r.tenue ?? a.tenue, bouche: r.bouche ?? 0, tampon: r.tampon };
}
// ------------------------------------------------------------------ Accessoires
const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" }> = ({ id, t, zone }) => {
  if (zone === "tete") {
    if (id === "pf") return (
      <>
        <Bloc p={[-0.5, 0.62, -0.02]} s={[0.12, 0.2, 0.2]} c="#EFEAE0" t={t} />
        <Bloc p={[0.5, 0.62, -0.02]} s={[0.12, 0.2, 0.2]} c="#EFEAE0" t={t} />
      </>
    );
    if (id === "pere") return (
      <>
        <Bloc p={[0, 0.92, 0]} s={[0.9, 0.16, 0.9]} c="#B85A12" t={t} />
        <Bloc p={[0, 0.84, 0.54]} s={[0.78, 0.07, 0.3]} c="#7A3C0C" t={t} />
      </>
    );
    if (id === "mereF") return <Bloc p={[0, 0.92, -0.02]} s={[0.9, 0.12, 0.9]} c="#0F7F86" t={t} />;
    if (id === "mere" || id === "mereS") return (
      <>
        <Bloc p={[0.0, 0.32, -0.44]} s={[0.9, 0.5, 0.12]} c="#4A2E20" t={t} />
        <Bloc p={[0.46, 0.46, -0.1]} s={[0.1, 0.34, 0.5]} c="#4A2E20" t={t} />
        <Bloc p={[-0.46, 0.46, -0.1]} s={[0.1, 0.34, 0.5]} c="#4A2E20" t={t} />
      </>
    );
    return null;
  }
  if (id === "mere" || id === "mereS") return <Bloc p={[0, 0.98, 0]} s={[0.72, 0.1, 0.52]} c="#B6B8C2" t={t} />;
  if (id === "leo") return <Bloc p={[0, 0.98, 0.0]} s={[0.66, 0.1, 0.5]} c="#E8E2D2" t={t} />;
  return null;
};

/** Bouche ouverte : patch de peau qui masque la bouche du décalque, et bouche sombre plus ou moins ouverte. */
const BoucheCri: React.FC<{ o: number; peau: string; t: Teinte }> = ({ o, peau, t }) => {
  if (o < 0.12) return null;
  const c = teinter(peau, t);
  const w = 0.14 + 0.07 * o;
  const h = 0.04 + 0.14 * o;
  return (
    <>
      <mesh position={[0, 0.2, 0.409]} renderOrder={8}>
        <planeGeometry args={[0.46, 0.22]} />
        <meshBasicMaterial color={c} />
      </mesh>
      <mesh position={[0, 0.2, 0.412]} renderOrder={9}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={new THREE.Color(0.2 * t[0], 0.05 * t[1], 0.07 * t[2])} />
      </mesh>
    </>
  );
};

export const Perso: React.FC<{ id: string; a: ActeurAff; frame: number; t: Teinte }> = ({ id, a, frame, t }) => {
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const mainD = a.tampon ? <Paume turquoise={a.tampon === "T"} /> : undefined;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={1} rx={a.rx} mainD={mainD}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" />
          <BoucheCri o={a.bouche} peau={a.tenue.peau} t={t} />
        </group>
      </group>
    </Avatar>
  );
};

export type Vis = { id: string; a: ActeurAff; d: number };
/** Acteurs visibles depuis la caméra (tels que dessinés), sans la barque ni les figurants rangés hors champ. */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number): Vis[] {
  const out: Vis[] = [];
  for (const h of data.habitants) {
    if (h.id === "barque") continue;
    const a = acteurAff(data, h.id, T);
    if (!a || (Math.abs(a.p[2] + 420) < 0.5 && Math.abs(a.p[0]) < 0.5)) continue;
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}

/** Silhouette (personnage éloigné : quelques blocs). */
export const Silh: React.FC<{ a: ActeurAff; t: Teinte }> = ({ a, t }) => {
  const e = a.echelle;
  const dy = a.pose.y ?? 0;
  const bras = a.pose.brasG.x < -1.2 || a.pose.brasD.x < -1.2;
  return (
    <group position={a.p} rotation={[a.rx, a.ry, 0, "YXZ"]} scale={e}>
      <Bloc p={[0, 0.5, 0]} s={[0.7, 1.0, 0.4]} c={a.tenue.bas} t={t} />
      <Bloc p={[0, 1.45 + dy, 0]} s={[0.92, 1.0, 0.46]} c={a.tenue.haut} t={t} />
      <Bloc p={[0, 2.35 + dy, 0]} s={[0.8, 0.8, 0.8]} c={a.tenue.peau} t={t} />
      <Bloc p={[0, 2.8 + dy, -0.02]} s={[0.88, 0.22, 0.88]} c={a.tenue.cheveux} t={t} />
      {bras && <Bloc p={[0, 2.5 + dy, 0.2]} s={[1.5, 0.3, 0.5]} c={a.tenue.haut} t={t} />}
      {a.bouche > 0.2 && <Bloc p={[0, 2.18 + dy, 0.42]} s={[0.2, 0.2, 0.05]} c="#3A1018" t={t} />}
    </group>
  );
};

export const Foule: React.FC<{ liste: Vis[]; frame: number; teinte: (p: V3, a: ActeurAff, id: string) => Teinte; nbDetail?: number; ombres?: boolean }> = ({ liste, frame, teinte, nbDetail = 18, ombres = true }) => (
  <>
    {liste.map(({ id, a, d }, i) => (
      <group key={id}>
        {i < nbDetail ? <Perso id={id} a={a} frame={frame} t={teinte(a.p, a, id)} /> : <Silh a={a} t={teinte(a.p, a, id)} />}
        {ombres && d < 70 && a.rx === 0 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.06} r={0.85 * a.echelle} o={0.4} etire={1.3} />}
      </group>
    ))}
  </>
);

void [poseNon, poseCriePoings];
