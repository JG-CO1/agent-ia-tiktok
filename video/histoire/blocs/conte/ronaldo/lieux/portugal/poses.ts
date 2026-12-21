/**
 * Poses de football (vidéo Ronaldo, agent D, lieu « portugal ») : frappe, gardien (attente, plongeon), célébrations, abattement, alignement des tirs au but,
 * coupe soulevée, ramasser un objet. Copie adaptée des poses LeBron / Jordan (aucun import d'un autre lieu).
 * Conventions de l'avatar : bras x < 0 = vers l'avant, x ≈ −π = levés ; z > 0 = écarté ; pli < 0 = coude fléchi vers l'avant ;
 * jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié.
 */
import { poseDebout, poseMarche, melPose, type Membre, type Pose } from "../../../../avatar";
import { poseCourse } from "../../../../ville/anim";

export { poseDebout, poseMarche, poseCourse, melPose };
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const L1 = 0.475;
const L2 = 0.5;
const lisse = (k: number) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
/** décalage du bassin qui garde le pied au sol pour une jambe pliée (cuisse a, genou b) */
const yPlie = (a: number, b: number) => L1 * Math.cos(a) + L2 * Math.cos(a + b) - (L1 + L2);

/** Frappe du pied droit (k : 0 → 1) : armé (0–0,45), frappe (0,45–0,6), accompagnement (0,6–1). */
export function poseFrappe(k: number): Pose {
  const arme = lisse(k / 0.45);
  const fr = lisse((k - 0.45) / 0.15);
  const acc = lisse((k - 0.6) / 0.4);
  const jx = k < 0.45 ? mel(-0.2, 1.0, arme) : k < 0.6 ? mel(1.0, -1.25, fr) : mel(-1.25, -0.5, acc);
  const jp = k < 0.45 ? mel(0.2, 1.5, arme) : k < 0.6 ? mel(1.5, 0.08, fr) : mel(0.08, 0.3, acc);
  const appui = mel(0.35, 0.5, arme);
  return {
    y: yPlie(-0.25, appui) + 0.02,
    torse: k < 0.45 ? mel(0.1, -0.08, arme) : mel(-0.08, 0.12, fr),
    tete: [0, 0.3],
    jambeG: mb(-0.25, 0.1, appui),
    jambeD: mb(jx, -0.05, jp),
    brasG: mb(mel(-0.4, -0.9, arme), mel(0.4, 1.1, arme), -0.3),
    brasD: mb(mel(0.3, 0.6, arme) - 0.9 * fr, mel(0.3, 0.6, arme), -0.25),
  };
}
/** Gardien en attente : jambes fléchies, bras écartés vers le bas, léger balancement. */
export function poseGardien(T: number, g = 0): Pose {
  const s = Math.sin(T * 4 + g * 5) * 0.08;
  const a = -0.5;
  const b = 0.9;
  return { y: yPlie(a, b), torse: 0.32, tete: [0, -0.1], jambeG: mb(a + s, 0.25, b), jambeD: mb(a - s, 0.25, b), brasG: mb(-0.55, 0.85 + s, -0.4), brasD: mb(-0.55, 0.85 - s, -0.4) };
}
/** Gardien en plongeon (bras tendus au-dessus de la tête, jambes allongées) ; le roulis du corps est appliqué à part. */
export function posePlongeon(k: number): Pose {
  const u = lisse(k / 0.35);
  return { y: 0, torse: mel(0.3, 0.0, u), tete: [0, mel(0, -0.2, u)], jambeG: mb(mel(-0.5, 0.1, u), mel(0.2, 0.25, u), mel(0.9, 0.3, u)), jambeD: mb(mel(-0.5, -0.1, u), 0.05, mel(0.9, 0.5, u)), brasG: mb(mel(-0.6, -2.9, u), mel(0.8, 0.35, u), -0.1), brasD: mb(mel(-0.6, -2.9, u), mel(0.8, 0.35, u), -0.1) };
}
/** Bras levés (poings), petits sauts. */
export function poseCelebre(T: number, g = 0): Pose {
  const s = Math.sin(T * 7 + g * 6);
  return { y: Math.abs(s) * 0.14, torse: -0.12, tete: [0, -0.35], jambeG: mb(-0.1 + s * 0.12, 0.1, 0.35), jambeD: mb(-0.1 - s * 0.12, 0.0, 0.35), brasG: mb(-2.8 + s * 0.2, 0.4, -0.2), brasD: mb(-2.8 - s * 0.2, 0.4, -0.2) };
}
/** Course bras écartés (célébration « avion »). */
export function poseAvion(phase: number): Pose {
  const p = poseCourse(phase);
  const r = Math.sin(phase * 0.5) * 0.1;
  return { ...p, torse: 0.12, tete: [0, -0.2], brasG: mb(-0.35, 1.45 + r, -0.1), brasD: mb(-0.35, 1.45 - r, -0.1) };
}
/** Bras écartés levés vers la foule, visage vers le ciel. */
export function poseBrasEcartes(T: number, g = 0): Pose {
  const r = Math.sin(T * 3 + g) * 0.06;
  return { y: -0.02, torse: -0.15, tete: [0, -0.45], jambeG: mb(-0.1, 0.14, 0.2), jambeD: mb(-0.1, 0.02, 0.2), brasG: mb(-0.5 + r, 1.75, -0.1), brasD: mb(-0.5 - r, 1.75, -0.1) };
}
/** À genoux ; `leve` = 0 : visage dans les mains ; 1 : bras levés vers le ciel. */
export function poseAgenouille(T: number, leve = 0): Pose {
  const r = Math.sin(T * 1.8) * 0.04;
  const u = lisse(leve);
  return {
    y: -0.27,
    torse: mel(0.42, -0.1, u) + r,
    tete: [0, mel(0.5, -0.5, u)],
    jambeG: mb(0.02, 0.12, 1.55),
    jambeD: mb(0.02, -0.02, 1.55),
    brasG: mb(mel(-2.0, -2.7, u) + r, mel(0.25, 0.55, u), mel(-2.1, -0.2, u)),
    brasD: mb(mel(-2.0, -2.7, u) - r, mel(0.25, 0.55, u), mel(-2.1, -0.2, u)),
  };
}
/** Accroupi, mains sur la tête (finale perdue). */
export function poseAccroupiTete(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.03;
  return { y: -0.62, torse: 0.55 + r, tete: [0, 0.55], jambeG: mb(-1.75, 0.18, 2.3), jambeD: mb(-1.75, 0.0, 2.3), brasG: mb(-2.25, 0.3, -2.05), brasD: mb(-2.25, 0.3, -2.05) };
}
/** Debout, mains sur la tête, tête basse. */
export function poseAbattu(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.03;
  return { y: -0.02, torse: 0.18, tete: [0, 0.42], jambeG: mb(-0.05, 0.1, 0.1), jambeD: mb(-0.05, 0.0, 0.1), brasG: mb(-2.1 + r, 0.2, -2.05), brasD: mb(-2.1 - r, 0.2, -2.05) };
}
/** Tête basse, bras ballants. */
export function poseTeteBasse(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.03;
  return { y: -0.02, torse: 0.14, tete: [Math.sin(T * 0.3 + g) * 0.1, 0.5], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(r, 0.06, -0.1), brasD: mb(-r, 0.06, -0.1) };
}
export function poseMainsHanches(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.03;
  return { y: -0.01, torse: 0.1, tete: [Math.sin(T * 0.4 + g) * 0.25, 0.2], jambeG: mb(-0.05, 0.12, 0.1), jambeD: mb(-0.05, 0.0, 0.1), brasG: mb(0.15 + r, 0.65, -0.95), brasD: mb(0.15 - r, 0.65, -0.95) };
}
/** Alignés au rond central pendant les tirs au but : bras sur les épaules des voisins. */
export function poseEpaules(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.5 + g * 3) * 0.04;
  return { y: -0.01, torse: 0.06, tete: [0, 0.05], jambeG: mb(-0.02, 0.1), jambeD: mb(0.02, 0.1), brasG: mb(-0.15, 1.4 + r, -0.35), brasD: mb(-0.15, 1.4 - r, -0.35) };
}
/** Applaudit : mains qui se rejoignent devant la poitrine. */
export function poseApplaudit(T: number, g = 0): Pose {
  const c = Math.sin(T * 9 + g * 7);
  return { y: 0, torse: 0.04, tete: [Math.sin(T * 0.6 + g) * 0.2, -0.05], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.25, 0.12 - 0.12 * c, -1.25 + 0.15 * c), brasD: mb(-1.25, 0.12 - 0.12 * c, -1.25 + 0.15 * c) };
}
/** Coupe soulevée à deux mains au-dessus de la tête (k : 0 → 1 = montée). */
export function poseSouleve(T: number, k = 1): Pose {
  const u = lisse(k);
  const r = Math.sin(T * 2.4) * 0.04;
  return { y: -0.02, torse: mel(0.05, -0.12, u), tete: [0, mel(0, -0.45, u)], jambeG: mb(-0.06, 0.14, 0.15), jambeD: mb(-0.06, 0.02, 0.15), brasG: mb(mel(-1.2, -2.95, u) + r, 0.12, mel(-1.0, -0.05, u)), brasD: mb(mel(-1.2, -2.95, u) - r, 0.12, mel(-1.0, -0.05, u)) };
}
/** Se penche pour ramasser (k : 0 → 1 → bas), main droite vers le sol. */
export function posePenche(k: number): Pose {
  const u = lisse(k);
  return { y: yPlie(mel(0, -0.7, u), mel(0, 1.2, u)), torse: mel(0.05, 0.85, u), tete: [0, mel(0.1, 0.4, u)], jambeG: mb(mel(0, -0.7, u), 0.1, mel(0, 1.2, u)), jambeD: mb(mel(0, -0.7, u), 0.0, mel(0, 1.2, u)), brasG: mb(mel(0, -0.3, u), 0.15, -0.2), brasD: mb(mel(0, -1.1, u), 0.05, mel(0, -0.15, u)) };
}
/** Tient un objet devant la poitrine (trophée de meilleur joueur), regard baissé sur l'objet. */
export function poseTient(T: number, regardBas = 0.3): Pose {
  const r = Math.sin(T * 1.4) * 0.02;
  return { y: -0.01, torse: 0.04, tete: [0, regardBas], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(-1.0 + r, -0.25, -1.1), brasD: mb(-1.0 - r, -0.25, -1.1) };
}

// ====================================================================== poses propres au lieu (vestiaire, blessure, brancard, brassard)
/** Assis sur un banc (bassin à `h` au-dessus du sol de l'avatar), tête basse, mains sur les cuisses. */
export function poseAssisBanc(T: number, h: number, bas = 0.35): Pose {
  const r = Math.sin(T * 1.1) * 0.02;
  return { y: h - 0.95, torse: 0.18, tete: [Math.sin(T * 0.35) * 0.08, bas], jambeG: mb(-1.45, 0.06, 1.35), jambeD: mb(-1.45, 0.02, 1.35), brasG: mb(-0.75 + r, 0.12, -0.55), brasD: mb(-0.75 - r, 0.08, -0.55) };
}
/** Assis au sol après un contact : jambe gauche repliée, mains sur le genou gauche, tête baissée. */
export function poseAuSol(T: number): Pose {
  const r = Math.sin(T * 1.6) * 0.03;
  return { y: -0.66, torse: 0.42 + r, tete: [0.1, 0.45], jambeG: mb(-1.05, 0.12, 1.75), jambeD: mb(-1.5, -0.05, 0.2), brasG: mb(-1.05, 0.05, -0.55), brasD: mb(-0.95, -0.45, -0.75) };
}
/** Un genou à terre (kiné, soigneur), bras tendus vers l'avant (soin). */
export function poseSoin(T: number, g = 0): Pose {
  const r = Math.sin(T * 2.2 + g) * 0.05;
  return { y: -0.4, torse: 0.4, tete: [0, 0.35], jambeG: mb(-1.5, 0.05, 1.5), jambeD: mb(0.15, 0.02, 1.7), brasG: mb(-1.15 + r, 0.08, -0.35), brasD: mb(-1.15 - r, -0.08, -0.35) };
}
/** Porteur de brancard en marche : bras le long du corps, mains serrées sur les brancards. */
export function poseBrancard(phase: number): Pose {
  const p = poseMarche(phase, 0.8);
  return { ...p, torse: 0.08, brasG: mb(-0.25, 0.18, -0.25), brasD: mb(-0.25, 0.18, -0.25) };
}
/** Allongé (à poser avec `rx = −π/2`) : bras le long du corps, genou gauche légèrement plié. */
export function poseAllonge(): Pose {
  return { y: 0, torse: 0, tete: [0, -0.1], jambeG: mb(-0.25, 0.05, 0.5), jambeD: mb(0, 0.02, 0.05), brasG: mb(-0.1, 0.12, -0.2), brasD: mb(-0.2, 0.1, -0.6) };
}
/** Retire le bandeau (k : 0 → 1 : mains qui montent à la tête puis redescendent devant la poitrine, le bandeau dans la main droite). */
export function poseRetire(k: number): Pose {
  const monte = lisse(k / 0.45);
  const desc = lisse((k - 0.55) / 0.45);
  const x = mel(mel(-0.05, -2.75, monte), -1.15, desc);
  return { y: -0.01, torse: 0.04, tete: [0, mel(0.05, 0.3, desc)], jambeG: mb(-0.03, 0.08), jambeD: mb(0.03, 0.08), brasG: mb(mel(x, -0.2, desc), 0.35 - 0.2 * desc, mel(-1.3, -0.2, desc)), brasD: mb(x, 0.35 - 0.3 * desc, mel(-1.3, -0.55, desc)) };
}
/** Penché pour poser un objet devant soi (k : 0 → 1 → posé), main droite tendue. */
export function posePose(k: number): Pose {
  const u = lisse(k);
  return { y: yPlie(mel(0, -0.45, u), mel(0, 0.8, u)), torse: mel(0.05, 0.65, u), tete: [0, mel(0.3, 0.55, u)], jambeG: mb(mel(0, -0.45, u), 0.1, mel(0, 0.8, u)), jambeD: mb(mel(0, -0.45, u), 0.0, mel(0, 0.8, u)), brasG: mb(-0.15, 0.15, -0.2), brasD: mb(mel(-1.15, -1.25, u), -0.05, mel(-0.55, -0.1, u)) };
}
/** Salue la foule : bras droit levé, main ouverte, léger balancement. */
export function poseSalue(T: number, g = 0): Pose {
  const r = Math.sin(T * 2.2 + g) * 0.12;
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.5 + g) * 0.3, -0.2], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-0.1, 0.1, -0.1), brasD: mb(-2.6, -0.35 + r, -0.15) };
}
/** Tête (k : 0 → 1) : saut, buste en arrière puis coup de tête vers l'avant. */
export function poseTete(k: number): Pose {
  const s = Math.sin(Math.PI * Math.min(1, k));
  const coup = lisse((k - 0.45) / 0.2);
  return { y: 0.05, torse: mel(-0.35, 0.3, coup), tete: [0, mel(-0.5, 0.25, coup)], jambeG: mb(-0.4 * s, 0.05, 0.9 * s), jambeD: mb(0.1 * s, 0.05, 1.2 * s), brasG: mb(-1.2, 0.6, -0.3), brasD: mb(-1.2, 0.6, -0.3) };
}
