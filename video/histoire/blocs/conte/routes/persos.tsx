/**
 * « Règle n°7 » (routes) — personnages dessinés. `acteurAff` donne l'acteur tel qu'il est dessiné (pose, lacet, visage, accessoires) : les caméras visent celui-là.
 * Le narrateur (blouson brique, écharpe), lui enfant (cartable) et sa mère (manteau bleu) dans les souvenirs, le vieil homme (canne) et la dame (parapluie), le boulanger (toque, plateau),
 * la voisine (perche, barque), les habitants, la silhouette lumineuse de la mère. Visages dessinés par-dessus celui de l'avatar ; la bouche ne s'anime que sur les répliques du vieil homme et de la dame.
 * Jamais figés : respiration, regards qui suivent, gestes, marche.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, teinter, type Pose, type Teinte, type Tenue } from "../../avatar";
import { Lueur, Ombre, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { type Ev, LOIN, coupe, lueurMere, souvenir } from "./histoire";
import { sol } from "./monde";
import { Canne, Craie, Parapluie, Perche, Plateau } from "./objets";
import { BRAS_PLATEAU, avecTete, poseCraie, poseEtonne, poseLeve, poseMainMur, poseMontre, poseParapluie, posePenche, posePoings, poseRame, poseRepos, poseVieux } from "./poses";
import { type Bouche, type Sourcils, type Trait, type Yeux, texVisage } from "./toile";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const PI = Math.PI;
const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return d;
};
const lacetVers = (a: number, b: number, k: number) => a + angDiff(a, b) * k;

export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[]; ouv?: number };
const F: Record<string, Face> = {
  neutre: { yeux: "normal", sourcils: "plat", bouche: "ferme" },
  doux: { yeux: "normal", sourcils: "doux", bouche: "doux" },
  sourire: { yeux: "normal", sourcils: "doux", bouche: "sourire" },
  rire: { yeux: "joie", sourcils: "haut", bouche: "rire" },
  resolu: { yeux: "plisse", sourcils: "colere", bouche: "pince" },
  surpris: { yeux: "grand", sourcils: "haut", bouche: "o" },
  inquiet: { yeux: "grand", sourcils: "inquiet", bouche: "triste" },
  peur: { yeux: "grand", sourcils: "inquiet", bouche: "o" },
  triste: { yeux: "bas", sourcils: "triste", bouche: "triste" },
  emerveille: { yeux: "grand", sourcils: "haut", bouche: "doux" },
  emu: { yeux: "normal", sourcils: "triste", bouche: "doux", traits: ["larme"] },
  ferme: { yeux: "ferme", sourcils: "triste", bouche: "ferme", traits: ["larme"] },
  paix: { yeux: "ferme", sourcils: "doux", bouche: "sourire", traits: ["larme"] },
  severe: { yeux: "plisse", sourcils: "inquiet", bouche: "triste" },
  tendre: { yeux: "bas", sourcils: "triste", bouche: "sourire" },
  malice: { yeux: "normal", sourcils: "haut", bouche: "sourire" },
};

export type ActeurAff = Acteur & {
  id: string;
  face: Face;
  /** traits propres au personnage (joues, cils, rides…) et couleur du poil (sourcils, moustache) */
  traits: Trait[];
  poil?: string;
  opacite?: number;
  /** accessoires */
  echarpe?: boolean;
  cartable?: boolean;
  toque?: boolean;
  plateau?: boolean;
  perche?: boolean;
  canne?: boolean;
  parapluie?: boolean;
  craie?: boolean;
  lumineux?: number;
};
type Retouche = { pose?: Pose; ry?: number; p?: V3; face?: Face };

/** Vitesse de déplacement (u/s) autour de T. */
function vitesse(data: DonneesConte, id: string, T: number): number {
  const a = data.acteur(id, T - 0.06);
  const b = data.acteur(id, T + 0.06);
  if (!a || !b) return 0;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 8 ? 0 : d / 0.12;
}
/** Bouche qui parle (0 à 2) entre deux instants. */
const parle = (T: number, a: number, b: number) => (T >= a && T < b ? [1, 2, 1, 0, 2, 1][Math.floor((T - a) * 11) % 6] : 0);

// ------------------------------------------------------------------ Le narrateur
function roleMoi(a: Acteur, T: number, ev: Ev, v: number): Retouche {
  const g = a.graine;
  const mv = v > 0.4;
  // scènes 1 et 2 : devant le panneau de la règle, il lève les yeux
  if (T < coupe(ev.s2)) return { pose: poseLeve(T, g, 0.05, -0.38), face: F.neutre };
  // scène 3 : face à l'école ; il serre les poings, fait demi-tour
  if (T < coupe(ev.s3)) {
    if (T < coupe(ev.jeveux)) {
      const k = k01(T, ev.desobeir - 0.25, ev.desobeir + 0.25);
      return { pose: avecTete(posePoings(T, g, 0.5 * k), 0, lerp(0.12, -0.02, k)), face: k > 0.5 ? F.resolu : { ...F.neutre, sourcils: "triste" } };
    }
    const tourne = k01(T, ev.toujours - 0.28, ev.toujours + 0.18);
    const poings = posePoings(T, g, 1);
    if (mv) return { pose: melPose(a.pose, poings, 0.35), face: F.resolu };
    return { pose: avecTete(poings, 0, lerp(0.22, 0.0, k01(T, ev.cest3 - 0.1, ev.cest3 + 0.3))), ry: lacetVers(0, PI, tourne), face: T < ev.cest3 ? F.triste : F.resolu };
  }
  // scène 4 : le vieil homme lui prend le bras, la dame le prévient ; il continue
  if (T < coupe(ev.s4)) {
    if (mv) return { pose: melPose(a.pose, posePoings(T, g, 1), T > ev.je4 ? 0.4 : 0.15), face: T > ev.je4 ? F.resolu : F.neutre };
    const tenu = k01(T, ev.attrape - 0.05, ev.attrape + 0.3);
    const versDame = k01(T, ev.une - 0.15, ev.une + 0.25);
    const base = poseRepos(T, g);
    const pose: Pose = { ...base, torse: 0.02, tete: [lerp(lerp(0, -0.85, tenu), -0.42, versDame), lerp(0, 0.06, tenu)], brasD: { x: lerp(base.brasD.x, 0.2, tenu), z: lerp(0.06, 0.42, tenu), pli: -0.3 * tenu } };
    return { pose, face: T < ev.attrape + 0.1 ? F.neutre : T < ev.guil1 ? F.surpris : T < ev.une ? F.inquiet : T < ev.aiment ? { ...F.inquiet, regard: [-0.5, 0] } : F.resolu };
  }
  // scène 5 : la ville se défait
  if (T < coupe(ev.s5)) {
    if (T < coupe(ev.deuxieme)) {
      if (mv) return { pose: avecTete(a.pose, 0.3, -0.2), face: F.inquiet };
      return { pose: melPose(poseLeve(T, g, 0.55, -0.42), poseEtonne(T, g, 1), 0.5 * k01(T, ev.pivotent - 0.1, ev.pivotent + 0.3)), face: T < ev.pivotent ? F.inquiet : F.peur };
    }
    if (T < coupe(ev.lesp)) {
      const eff = k01(T, ev.efface - 0.1, ev.efface + 0.4);
      if (mv) return { pose: avecTete(a.pose, -0.5, -0.05), face: F.inquiet };
      return { pose: avecTete(poseEtonne(T, g, 0.4 + 0.6 * eff), -0.95, -0.12), face: eff > 0.4 ? F.peur : F.surpris };
    }
    if (T < coupe(ev.je5)) {
      const l = T < ev.avant - 0.2 ? -0.4 : T < ev.trop - 0.2 ? 0.45 : -0.4;
      return { pose: avecTete(a.pose, l, -0.34), face: F.peur };
    }
    return { pose: a.pose, face: { ...F.peur, bouche: "triste" } };
  }
  // scène 6 : la rue d'enfance, le mur, la craie
  if (T < coupe(ev.s6)) {
    if (T < coupe(ev.mais)) {
      if (T < ev.elle - 0.08) return { pose: a.pose, face: F.peur };
      const calme = k01(T, ev.la6, ev.enfance + 0.4);
      const st = poseEtonne(T, g, 1 - 0.75 * calme);
      return { pose: mv ? melPose(a.pose, st, 0.55) : st, face: T < ev.la6 ? F.surpris : T < ev.enfance + 0.3 ? F.emerveille : F.emu };
    }
    if (mv) return { pose: avecTete(a.pose, 0.35, 0.02), face: F.emerveille };
    const main = k01(T, ev.traces - 0.2, ev.traces + 0.35);
    // il regarde le mur, puis autour de lui (l'autre mur, le sol), puis pose la main
    const autour = k01(T, ev.dizaines - 0.1, ev.dizaines + 0.5) * (1 - k01(T, ev.traces - 0.3, ev.traces + 0.1));
    const sol_ = k01(T, ev.tous - 0.1, ev.tous + 0.3) * (1 - k01(T, ev.traces - 0.3, ev.traces + 0.1));
    const base = poseRepos(T, g);
    const lacet = lerp(lerp(0.6, -0.7 + Math.sin((T - ev.dizaines) * 2.2) * 0.35, autour), 0.5, main);
    const p = melPose(avecTete(base, lacet, lerp(lerp(-0.02, 0.0, autour), 0.34, sol_)), poseMainMur(T, g, 1), main);
    return { pose: p, face: T < ev.traits ? F.emerveille : T < ev.dizaines ? F.surpris : T < ev.traces - 0.2 ? F.emerveille : F.emu };
  }
  // scène 7 (présent) : la main sur le mur
  if (T < coupe(ev.non)) {
    const p = poseMainMur(T, g, 1);
    return { pose: avecTete(p, lerp(0.55, 0.15, k01(T, ev.regle7 - 0.5, ev.regle7 + 0.1)), 0.08), face: T < ev.regle7 - 0.3 ? F.emu : { ...F.emu, sourcils: "inquiet" } };
  }
  // scène 8 : il comprend, il lâche le mur, il repart par un chemin neuf
  if (T < coupe(ev.rue8)) {
    if (T < ev.besoin + 0.2) {
      const lache = k01(T, ev.grandir + 0.15, ev.grandir + 0.7);
      const p = poseMainMur(T, g, 1 - lache);
      const bas = k01(T, ev.elle8 - 0.2, ev.elle8 + 0.4) * (1 - k01(T, ev.besoin - 0.3, ev.besoin + 0.1));
      const face = T < ev.elle8 ? F.emu : T < ev.moi8 ? F.triste : T < ev.grandir + 0.35 ? F.ferme : T < ev.besoin - 0.15 ? F.paix : { ...F.doux, traits: ["larme" as Trait] };
      return { pose: avecTete(p, lerp(0.3, 0.05, lache), lerp(0.04, 0.24, bas)), face };
    }
    return { pose: mv ? avecTete(a.pose, 0, -0.03) : poseRepos(T, g), face: { ...F.doux, traits: ["larme"] } };
  }
  if (T < coupe(ev.s8)) {
    // elle marche à sa gauche : il sourit, tourne un peu la tête
    const sent = k01(T, ev.chacun - 0.2, ev.chacun + 0.3) * (1 - k01(T, ev.detours + 0.1, ev.detours + 0.6));
    return { pose: avecTete(a.pose, 0.42 * sent, 0.0), face: T < ev.marche ? F.doux : { ...F.sourire, traits: ["larme"] } };
  }
  // scène 9 : il s'éloigne, tranquille
  return { pose: avecTete(a.pose, Math.sin(T * 0.7) * 0.12, -0.04), face: F.sourire };
}

// ------------------------------------------------------------------ Le vieil homme, la dame
function roleVieux(a: Acteur, T: number, ev: Ev, v: number): Retouche {
  const g = a.graine;
  if (v > 0.3) {
    const pv = poseVieux(T, g, 0);
    return { pose: { ...a.pose, torse: 0.2, brasG: pv.brasG, tete: [0, -0.1] }, face: F.severe };
  }
  const tend = k01(T, ev.attrape - 0.28, ev.attrape + 0.08) * (1 - k01(T, ev.je4 + 0.05, ev.je4 + 0.4));
  const suit = k01(T, ev.je4 + 0.1, ev.je4 + 0.7);
  const p = poseVieux(T, g, tend);
  const hoche = T >= ev.ne && T < ev.finVieux ? Math.sin((T - ev.ne) * 7) * 0.07 : 0;
  return {
    pose: { ...p, tete: [lerp(-0.1, -0.5, suit), -0.14 + hoche] },
    ry: lacetVers(-PI / 2 - 0.45, -PI / 2 - 1.0, suit),
    face: { ...(T < ev.je4 ? F.severe : F.triste), ouv: parle(T, ev.ne, ev.finVieux - 0.1) },
  };
}
function roleDame(a: Acteur, T: number, ev: Ev): Retouche {
  const g = a.graine;
  const p = poseParapluie(T, g);
  const non = T >= ev.une + 0.05 && T < ev.guil2 + 0.15 ? Math.sin((T - ev.une) * 8.5) * 0.4 : 0;
  const suit = k01(T, ev.je4 + 0.1, ev.je4 + 0.7);
  return { pose: { ...p, tete: [non + lerp(0, 0.25, suit), 0.04] }, face: { ...(T < ev.guil2 ? F.severe : F.inquiet), ouv: parle(T, ev.les4, ev.finDame - 0.1) } };
}

// ------------------------------------------------------------------ Le boulanger, la voisine, le passant, les habitants
function roleBoulanger(a: Acteur, T: number): Retouche {
  return { pose: { ...a.pose, torse: 0.02, brasG: BRAS_PLATEAU, brasD: BRAS_PLATEAU, tete: [Math.sin(T * 0.8) * 0.25, 0.02] }, face: F.sourire };
}
function roleVoisine(a: Acteur, T: number): Retouche {
  return { pose: poseRame(T, a.graine), ry: 0, face: F.sourire };
}
function roleRetour(a: Acteur, T: number, ev: Ev, v: number): Retouche {
  const g = a.graine;
  if (T < ev.reviens - 0.05) return { pose: a.pose, face: F.neutre };
  if (T < ev.reviens + 0.45) {
    // il s'arrête, hésite, se retourne
    const k = k01(T, ev.reviens + 0.05, ev.reviens + 0.42);
    return { pose: avecTete(poseRepos(T, g), lerp(0.7, 0, k), 0), ry: lacetVers(PI, 0, k), face: F.doux };
  }
  if (v > 0.4) return { pose: a.pose, face: T < ev.s2 ? F.surpris : F.inquiet };
  const peur = k01(T, ev.panneaux, ev.panneaux + 0.4);
  return { pose: melPose(poseLeve(T, g, 0.75, -0.4), poseEtonne(T, g, 1), 0.6 * peur), face: peur > 0.5 ? F.peur : F.surpris };
}
function roleHabitant(id: string, a: Acteur, T: number): Retouche {
  const n = Number(id.slice(1)) || 0;
  const reg = Math.sin(T * 0.5 + n) * 0.3;
  return { pose: avecTete(a.pose, reg, n % 3 === 0 ? -0.16 : 0), face: n % 4 === 0 ? F.sourire : n % 4 === 1 ? F.neutre : n % 4 === 2 ? F.doux : { ...F.neutre, sourcils: "haut" } };
}

// ------------------------------------------------------------------ Les souvenirs : la mère et l'enfant
/** Main tendue vers l'autre (bras à peine écarté pour elle, levé pour lui). */
const MAIN_MERE = { x: 0.03, z: 0.36, pli: -0.04 };
const MAIN_ENFANT = { x: 0.0, z: 1.28, pli: 0.0 };
function roleMere(a: Acteur, T: number, ev: Ev, v: number): Retouche {
  const g = a.graine;
  const y = sol(a.p[0], a.p[2]);
  const p: V3 = y > 0.01 ? [a.p[0], y, a.p[2]] : a.p;
  if (souvenir(T, ev) === 1) {
    const reg = k01(T, ev.chaquesoir - 0.3, ev.chaquesoir + 0.3);
    return { pose: { ...a.pose, brasG: MAIN_MERE, tete: [0.5 * reg, 0.2 * reg] }, face: { ...F.sourire, regard: [0.4 * reg, 0.3 * reg] } };
  }
  if (T < coupe(ev.elle7)) {
    // elle trace à la craie, lève les yeux vers lui
    const leve = k01(T, ev.chaque7 - 0.1, ev.chaque7 + 0.35);
    const pc = poseCraie(T, g);
    return { pose: { ...pc, tete: [0.5 * leve, lerp(0.2, -0.28, leve)] }, face: leve > 0.5 ? F.malice : F.sourire };
  }
  if (T < coupe(ev.pour)) {
    // au carrefour : elle s'arrête, montre un autre chemin, y entraîne l'enfant
    const montre = k01(T, coupe(ev.elle7) + 0.4, coupe(ev.elle7) + 0.62);
    if (v > 0.4 && T < coupe(ev.elle7) + 0.45) return { pose: { ...a.pose, brasG: MAIN_MERE }, face: F.sourire };
    const pm = poseMontre(T, g, montre);
    if (v > 0.4) return { pose: melPose(a.pose, pm, 0.75), face: F.malice };
    return { pose: pm, ry: lacetVers(PI, PI / 2 + 0.5, k01(T, ev.detour - 0.2, ev.detour + 0.1)), face: F.malice };
  }
  if (T < coupe(ev.dure)) return { pose: { ...a.pose, brasG: { x: 0.0, z: 0.62, pli: -0.1 }, tete: [0.5, 0.05] }, face: F.sourire };
  if (T < coupe(ev.longtemps)) return { pose: { ...a.pose, brasG: MAIN_MERE, tete: [0.3, 0.1] }, face: F.rire };
  // la passerelle : au sommet, elle le regarde
  const arret = k01(T, ev.que7 - 0.1, ev.que7 + 0.3);
  const base = v > 0.4 ? a.pose : poseRepos(T, g);
  return { p, pose: { ...base, brasG: MAIN_MERE, tete: [lerp(0.3, 0.95, arret), lerp(0.08, 0.3, arret)] }, face: arret > 0.4 ? { ...F.tendre, regard: [0.3, 0.4] } : F.sourire };
}
function roleEnfant(a: Acteur, T: number, ev: Ev, v: number): Retouche {
  const g = a.graine;
  const y = sol(a.p[0], a.p[2]);
  const p: V3 = y > 0.01 ? [a.p[0], y, a.p[2]] : a.p;
  const saut = Math.abs(Math.sin(T * 7 + g)) * 0.06;
  if (souvenir(T, ev) === 1) {
    const reg = k01(T, ev.route3, ev.chaquesoir);
    return { pose: { ...a.pose, y: (a.pose.y ?? 0) + saut, brasD: MAIN_ENFANT, brasG: { x: Math.sin(T * 6) * 0.5, z: 0.25, pli: -0.3 }, tete: [-0.6 * reg, -0.3 * reg] }, face: T < ev.chaquesoir ? F.sourire : F.rire };
  }
  if (T < coupe(ev.elle7)) return { pose: posePenche(T, g), face: F.rire };
  if (T < coupe(ev.pour)) {
    if (T < ev.detour - 0.12) {
      const st = k01(T, coupe(ev.elle7) + 0.4, coupe(ev.elle7) + 0.6);
      return { pose: v > 0.4 ? { ...a.pose, brasD: MAIN_ENFANT } : avecTete(poseEtonne(T, g, st), -0.7, -0.35), face: st > 0.5 ? F.surpris : F.sourire };
    }
    // il rit et file devant, les bras en l'air
    return { pose: { ...a.pose, brasG: { x: -2.5 + Math.sin(T * 12) * 0.2, z: 0.4, pli: -0.2 }, brasD: { x: -2.5 - Math.sin(T * 12) * 0.2, z: 0.4, pli: -0.2 } }, face: F.rire };
  }
  if (T < coupe(ev.dure)) {
    // en équilibre sur la margelle : une main dans celle de sa mère, l'autre en balancier
    return { pose: { ...a.pose, brasD: { x: 0, z: 0.95, pli: 0 }, brasG: { x: 0, z: 1.3 + Math.sin(T * 5) * 0.25, pli: 0 }, roulis: Math.sin(T * 5) * 0.08, tete: [0, 0.22] }, face: F.sourire };
  }
  if (T < coupe(ev.longtemps)) return { pose: { ...a.pose, y: (a.pose.y ?? 0) + saut, brasD: MAIN_ENFANT, tete: [-0.4, -0.2] }, face: F.rire };
  const arret = k01(T, ev.que7 - 0.1, ev.que7 + 0.3);
  const base = v > 0.4 ? a.pose : poseRepos(T, g);
  return { p, pose: { ...base, y: (base.y ?? 0) + saut * (1 - arret), brasD: MAIN_ENFANT, tete: [lerp(-0.3, -0.95, arret), lerp(-0.1, -0.4, arret)] }, face: arret > 0.6 ? F.sourire : F.rire };
}
function roleLueur(a: Acteur, T: number, ev: Ev): Retouche {
  void [T, ev];
  return { pose: { ...a.pose, brasD: { x: 0.02, z: 0.34, pli: -0.05 }, tete: [-0.55, 0.12] }, face: { ...F.tendre, regard: [-0.4, 0.2] } };
}

const TRAITS: Record<string, { traits: Trait[]; poil?: string }> = {
  moi: { traits: [] },
  m_enfant: { traits: ["joues", "taches"] },
  m_mere: { traits: ["cils", "joues"], poil: "#5A3620" },
  lueur: { traits: ["cils"], poil: "#5A3620" },
  vieux: { traits: ["rides", "moustache"], poil: "#E8E4DC" },
  dame: { traits: ["rides", "cils"], poil: "#8A8488" },
  boulanger: { traits: ["joues", "moustache"], poil: "#3A2A20" },
  voisine: { traits: ["cils"] },
};

/** L'acteur tel qu'il est dessiné à l'instant T. */
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const ev = data.ev;
  const v = vitesse(data, id, T);
  let r: Retouche = {};
  if (id === "moi") r = roleMoi(a, T, ev, v);
  else if (id === "vieux") r = roleVieux(a, T, ev, v);
  else if (id === "dame") r = roleDame(a, T, ev);
  else if (id === "boulanger") r = roleBoulanger(a, T);
  else if (id === "voisine") r = roleVoisine(a, T);
  else if (id === "retour") r = roleRetour(a, T, ev, v);
  else if (id === "m_mere") r = roleMere(a, T, ev, v);
  else if (id === "m_enfant") r = roleEnfant(a, T, ev, v);
  else if (id === "lueur") r = roleLueur(a, T, ev);
  else if (id.startsWith("m_e")) r = { pose: a.pose, face: F.rire };
  else r = roleHabitant(id, a, T);
  const n = Number(id.replace(/\D/g, "")) || 0;
  const tr = TRAITS[id] ?? { traits: (id.startsWith("m_e") ? ["joues"] : n % 3 === 1 ? ["cils"] : n % 5 === 0 ? ["joues"] : []) as Trait[] };
  const lum = id === "lueur" ? lueurMere(T, ev) : undefined;
  return {
    ...a,
    id,
    p: r.p ?? a.p,
    ry: r.ry ?? a.ry,
    pose: r.pose ?? a.pose,
    face: r.face ?? F.neutre,
    traits: tr.traits,
    poil: tr.poil,
    echarpe: id === "moi",
    cartable: id === "m_enfant" || id.startsWith("m_e"),
    toque: id === "boulanger",
    plateau: id === "boulanger",
    perche: id === "voisine",
    canne: id === "vieux",
    parapluie: id === "dame",
    craie: id === "m_mere" && souvenir(T, ev) === 2 && T < coupe(ev.elle7),
    lumineux: lum,
    opacite: lum !== undefined ? 0.62 * lum : undefined,
  };
}

// ------------------------------------------------------------------ Rendu
const LUMIERE: Teinte = [1.75, 1.5, 1.05];
export const Perso: React.FC<{ a: ActeurAff; frame: number; t: Teinte; T: number }> = ({ a, frame, t: t0, T }) => {
  const t = a.lumineux !== undefined ? LUMIERE : t0;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const seatY = HANCHE + (a.pose.y ?? 0);
  const clin = (frame + a.graine * 37) % 104 > 99;
  const reg = a.face.regard ?? [0, 0];
  const tex = texVisage({ peau: a.tenue.peau, yeux: a.face.yeux, regard: [Math.round(reg[0] * 4) / 4, Math.round(reg[1] * 4) / 4], sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.face.ouv ?? 0, traits: [...a.traits, ...(a.face.traits ?? [])], clin, poil: a.poil });
  const o = a.opacite ?? 1;
  if (o < 0.02) return null;
  const mainD = a.parapluie ? <Parapluie t={t} /> : a.craie ? <Craie /> : undefined;
  const mainG = a.canne ? <Canne t={t} /> : undefined;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion="neutre" frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin opacite={o} rx={a.rx} mainD={mainD} mainG={mainG}>
      <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, a.pose.roulis ?? 0]}>
        {a.echarpe && (
          <>
            <Bloc p={[0, 0.98, 0.01]} s={[1.0, 0.22, 0.6]} c="#F2D9A8" t={t} />
            <Bloc p={[0.24, 0.66, 0.27]} s={[0.24, 0.56, 0.07]} c="#F2D9A8" t={t} r={[0, 0, -0.08]} />
            <Bloc p={[0.24, 0.42, 0.275]} s={[0.24, 0.08, 0.075]} c="#D9A860" t={t} r={[0, 0, -0.08]} />
          </>
        )}
        {a.cartable && (
          <>
            <Bloc p={[0, 0.52, -0.4]} s={[0.76, 0.8, 0.34]} c="#E0A030" t={t} />
            <Bloc p={[0, 0.78, -0.59]} s={[0.78, 0.3, 0.06]} c="#B87A20" t={t} />
            <Bloc p={[-0.3, 0.62, 0.245]} s={[0.1, 0.7, 0.03]} c="#B87A20" t={t} />
            <Bloc p={[0.3, 0.62, 0.245]} s={[0.1, 0.7, 0.03]} c="#B87A20" t={t} />
          </>
        )}
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, a.pose.roulisTete ?? 0, "YXZ"]}>
          <mesh position={[0, 0.4, 0.412]}>
            <planeGeometry args={[0.8, 0.8]} />
            <meshBasicMaterial map={tex} color={teinter("#FFFFFF", t)} transparent={o < 1} opacity={o} depthWrite={o >= 1} />
          </mesh>
          {a.toque && (
            <>
              <Bloc p={[0, 1.02, 0]} s={[0.78, 0.2, 0.78]} c="#F4F0E8" t={t} />
              <Bloc p={[0, 1.3, 0]} s={[0.98, 0.4, 0.98]} c="#FFFFFF" t={t} />
            </>
          )}
        </group>
      </group>
      {a.plateau && <Plateau t={t} y={seatY + 0.42} />}
      {a.perche && <Perche t={t} u={Math.sin(T * 1.9 + a.graine)} />}
    </Avatar>
  );
};

export type Vis = { id: string; a: ActeurAff; d: number };
/** Les acteurs visibles : pendant un souvenir, seuls ceux du souvenir ; sinon, seulement ceux du présent. */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number): Vis[] {
  const out: Vis[] = [];
  const sv = souvenir(T, data.ev) > 0;
  for (const h of data.habitants) {
    if (h.id.startsWith("m_") !== sv) continue;
    const a = acteurAff(data, h.id, T);
    if (!a || a.p[1] < LOIN[1] + 5) continue;
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}

/** Silhouette (personnage éloigné : quelques blocs). */
export const Silh: React.FC<{ a: ActeurAff; t: Teinte }> = ({ a, t }) => {
  const e = a.echelle;
  const dy = a.pose.y ?? 0;
  return (
    <group position={a.p} rotation={[a.rx, a.ry, 0, "YXZ"]} scale={e}>
      <Bloc p={[0, 0.5, 0]} s={[0.7, 1.0, 0.4]} c={a.tenue.robe ?? a.tenue.bas} t={t} />
      <Bloc p={[0, 1.45 + dy, 0]} s={[0.92, 1.0, 0.46]} c={a.tenue.haut} t={t} />
      <Bloc p={[0, 2.35 + dy, 0]} s={[0.8, 0.8, 0.8]} c={a.tenue.peau} t={t} />
      <Bloc p={[0, 2.8 + dy, -0.02]} s={[0.88, 0.22, 0.88]} c={a.tenue.cheveux} t={t} />
    </group>
  );
};

export const Foule: React.FC<{ liste: Vis[]; frame: number; T: number; teinte: (p: V3, a: ActeurAff) => Teinte; nbDetail?: number }> = ({ liste, frame, T, teinte, nbDetail = 16 }) => (
  <>
    {liste.map(({ id, a, d }, i) => (
      <group key={id}>
        {i < nbDetail || d < 40 ? <Perso a={a} frame={frame} t={teinte(a.p, a)} T={T} /> : <Silh a={a} t={teinte(a.p, a)} />}
        {d < 80 && a.rx === 0 && a.lumineux === undefined && a.id !== "voisine" && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.8 * a.echelle} o={0.3} etire={1.9} angle={1.1} />}
        {a.lumineux !== undefined && a.lumineux > 0.02 && <Lueur p={[a.p[0], a.p[1] + 1.7, a.p[2]]} s={6.5} c="#FFE2A8" o={0.42 * a.lumineux} />}
      </group>
    ))}
  </>
);
export type { Tenue };
