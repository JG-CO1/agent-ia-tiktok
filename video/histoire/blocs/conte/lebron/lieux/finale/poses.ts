/**
 * Lieu « finale » (vidéo LeBron) — poses de basket (copie adaptée de la vidéo Jordan) (garde, dribble, vol de balle, tir en suspension, réception, célébration, étreinte, salut, applaudissements, abattement)
 * et cinématique inverse minimale : position (monde) du bout de la main, pour poser le ballon dans la main.
 * Conventions de l'avatar : bras x < 0 = vers l'avant, x ≈ −π = levés ; z > 0 = écarté ; pli < 0 = coude fléchi vers l'avant ; jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié.
 */
import { HANCHE, poseDebout, poseMarche, melPose, type Membre, type Pose } from "../../../../avatar";
import type { V3 } from "../../../../geo";
import type { Acteur } from "../../../../ville/foule";
import { mel } from "../../../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const L1 = 0.475;
const L2 = 0.5;
/** Jambe pliée : cuisse a (x < 0 = vers l'avant), genou b ; renvoie le membre et le décalage vertical du bassin qui garde les pieds au sol. */
function plie(a: number, b: number): { m: Membre; y: number } {
  return { m: mb(a, 0, b), y: L1 * Math.cos(a) + L2 * Math.cos(a + b) - (L1 + L2) };
}
const lisse = (k: number) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};

/** Défense : genoux fléchis, bras écartés, glissement latéral léger. */
export function poseGarde(T: number, g = 0): Pose {
  const s = Math.sin(T * 5 + g * 9);
  const j = plie(-0.62, 1.05);
  return { y: j.y, torse: 0.28, tete: [Math.sin(T * 0.8 + g) * 0.2, -0.05], jambeG: mb(-0.62 + s * 0.12, 0.22, 1.05), jambeD: mb(-0.62 - s * 0.12, -0.0, 1.05), brasG: mb(-0.55, 0.95 + s * 0.08, -0.45), brasD: mb(-0.55, 0.95 - s * 0.08, -0.45) };
}
/** Attente en attaque / sur ses gardes : genoux souples, mains devant. */
export function poseAttente(T: number, g = 0): Pose {
  const j = plie(-0.4, 0.75);
  const r = Math.sin(T * 1.6 + g) * 0.03;
  return { y: j.y, torse: 0.18, tete: [0, -0.02], jambeG: mb(-0.4, 0.1, 0.75), jambeD: mb(-0.4, -0.05, 0.75), brasG: mb(-0.9 + r, 0.2, -1.1), brasD: mb(-0.9 - r, 0.2, -1.1) };
}
/** Joueur de poste qui protège le ballon (bas, large, coudes écartés). */
export function posePoste(T: number): Pose {
  const j = plie(-0.55, 1.0);
  return { y: j.y, torse: 0.42, tete: [0, 0.05], jambeG: mb(-0.55, 0.3, 1.0), jambeD: mb(-0.55, -0.1, 1.0), brasG: mb(-0.9, 0.55, -1.0 + Math.sin(T * 3) * 0.05), brasD: mb(-0.9, 0.55, -1.0) };
}
/** Course avec ballon : la course de ville/anim est fournie en `base` ; le bras droit dribble (`b` = hauteur de la balle 0..1). */
export function poseCourseBalle(base: Pose, b: number): Pose {
  return { ...base, brasD: mb(-0.5 - 0.55 * b, -0.18, -0.25 - 0.9 * b), torse: (base.torse ?? 0) + 0.05 };
}
/** Dribble sur place (hésitation avant le tir) : bras droit qui pousse la balle, tête haute. */
export function poseDribbleStatique(T: number, b: number): Pose {
  const j = plie(-0.45, 0.85);
  const s = Math.sin(T * 6) * 0.05;
  return { y: j.y, torse: 0.24, tete: [0, -0.08], jambeG: mb(-0.45 + s, 0.12, 0.85), jambeD: mb(-0.35 - s, -0.1, 0.85), brasG: mb(-0.9, 0.55, -0.55), brasD: mb(-0.5 - 0.55 * b, -0.2, -0.25 - 0.9 * b) };
}
/** Vol de balle : élan, bras gauche qui fauche (k : 0 → 1). */
export function poseVol(k: number): Pose {
  const u = lisse(k);
  const j = plie(mel(-0.55, -1.0, u), mel(0.9, 0.55, u));
  return {
    y: j.y - 0.05,
    torse: mel(0.3, 0.52, u),
    tete: [0.1, 0.0],
    jambeG: mb(mel(-0.55, -1.05, u), 0.1, mel(0.9, 0.5, u)),
    jambeD: mb(mel(-0.4, 0.55, u), -0.1, mel(0.8, 0.35, u)),
    brasG: mb(mel(-0.6, -1.55, u), mel(0.5, 0.18, u), mel(-0.5, -0.1, u)),
    brasD: mb(mel(-0.6, 0.55, u), 0.35, -0.25),
  };
}
/**
 * Tir en suspension (k : 0 → 1) : 0–0,22 flexion, 0,22–0,55 montée (ballon au-dessus de la tête), 0,55–0,68 lâcher (bras tendu), 0,68–1 geste suivi.
 * Le décalage vertical du saut est fourni à part (`dyTir`).
 */
export function poseTir(k: number): Pose {
  if (k < 0.22) {
    const u = lisse(k / 0.22);
    const j = plie(mel(-0.4, -0.75, u), mel(0.75, 1.25, u));
    return { y: j.y, torse: mel(0.18, 0.34, u), tete: [0, mel(-0.05, 0.05, u)], jambeG: mb(mel(-0.4, -0.75, u), 0.08, mel(0.75, 1.25, u)), jambeD: mb(mel(-0.4, -0.75, u), -0.05, mel(0.75, 1.25, u)), brasG: mb(-1.0, 0.2, -1.2), brasD: mb(mel(-0.9, -1.0, u), -0.15, mel(-1.2, -1.6, u)) };
  }
  if (k < 0.55) {
    const u = lisse((k - 0.22) / 0.33);
    return { y: mel(-0.35, 0.0, u), torse: mel(0.34, 0.0, u), tete: [0, mel(0.05, -0.2, u)], jambeG: mb(mel(-0.75, 0.1, u), 0.08, mel(1.25, 0.5, u)), jambeD: mb(mel(-0.75, -0.2, u), -0.05, mel(1.25, 0.35, u)), brasG: mb(mel(-1.0, -2.35, u), mel(0.2, 0.3, u), mel(-1.2, -0.9, u)), brasD: mb(mel(-1.0, -2.75, u), mel(-0.15, -0.05, u), mel(-1.6, -0.45, u)) };
  }
  if (k < 0.68) {
    const u = lisse((k - 0.55) / 0.13);
    return { y: 0, torse: mel(0.0, -0.12, u), tete: [0, -0.22], jambeG: mb(0.1, 0.08, 0.5), jambeD: mb(-0.2, -0.05, 0.35), brasG: mb(mel(-2.35, -2.6, u), mel(0.3, 0.45, u), mel(-0.9, -0.2, u)), brasD: mb(mel(-2.75, -2.95, u), -0.05, mel(-0.45, 0.25, u)) };
  }
  const u = lisse((k - 0.68) / 0.32);
  return { y: mel(0, -0.08, u), torse: mel(-0.12, 0.06, u), tete: [0, mel(-0.22, -0.05, u)], jambeG: mb(mel(0.1, -0.1, u), 0.08, mel(0.5, 0.7, u)), jambeD: mb(mel(-0.2, -0.1, u), -0.05, mel(0.35, 0.7, u)), brasG: mb(mel(-2.6, -0.5, u), mel(0.45, 0.35, u), mel(-0.2, -0.3, u)), brasD: mb(mel(-2.95, -2.7, u), -0.05, mel(0.25, 0.85, u)) };
}
/** Geste suivi figé : bras droit levé, poignet cassé, bras gauche retombé, regard sur le panier. */
export function poseGesteSuivi(T: number): Pose {
  const j = plie(-0.1, 0.25);
  const r = Math.sin(T * 1.5) * 0.02;
  return { y: j.y, torse: 0.04, tete: [0, -0.1], jambeG: mb(-0.1, 0.1, 0.25), jambeD: mb(-0.1, -0.05, 0.25), brasG: mb(-0.5, 0.35, -0.3), brasD: mb(-2.7 + r, -0.05, 0.85) };
}
/** Bras écartés levés vers la salle (célébration, visage tourné vers le haut). */
export function poseBrasEcartes(T: number, g = 0): Pose {
  const r = Math.sin(T * 4 + g) * 0.05;
  return { y: -0.02, torse: -0.15, tete: [0, -0.4], jambeG: mb(-0.1, 0.12, 0.2), jambeD: mb(-0.1, 0.0, 0.2), brasG: mb(-0.5 + r, 1.7, -0.1), brasD: mb(-0.5 - r, 1.7, -0.1) };
}
/** Bras levés (poings), petits sauts : `h` = hauteur de saut en phase (0..1). */
export function poseCelebre(T: number, g = 0): Pose {
  const s = Math.sin(T * 7 + g * 6);
  return { y: Math.abs(s) * 0.12, torse: -0.12, tete: [0, -0.3], jambeG: mb(-0.1 + s * 0.1, 0.1, 0.35), jambeD: mb(-0.1 - s * 0.1, 0.0, 0.35), brasG: mb(-2.8 + s * 0.2, 0.4, -0.2), brasD: mb(-2.8 - s * 0.2, 0.4, -0.2) };
}
/** Un bras levé tenant le ballon, l'autre le long du corps. */
export function poseBalleLevee(T: number): Pose {
  const r = Math.sin(T * 2.2) * 0.04;
  return { y: -0.02, torse: -0.1, tete: [0, -0.28], jambeG: mb(-0.08, 0.12, 0.15), jambeD: mb(-0.08, 0.0, 0.15), brasG: mb(-0.2, 0.55, -0.1), brasD: mb(-2.95 + r, -0.2, -0.05) };
}
/** Étreinte : bras refermés devant, torse un peu penché ; `g` décale l'ondulation. */
export function poseEtreinte(T: number, g = 0): Pose {
  const r = Math.sin(T * 3 + g * 5) * 0.06;
  return { y: -0.03, torse: 0.12 + r, tete: [0.3, 0.1], jambeG: mb(-0.1, 0.1, 0.3), jambeD: mb(-0.1, 0.0, 0.3), brasG: mb(-1.25, -0.35, -1.0), brasD: mb(-1.4, 0.3, -0.85) };
}
/** Abattu : mains sur la tête / les hanches, tête basse. */
export function poseAbattu(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.03;
  return { y: -0.02, torse: 0.18, tete: [0, 0.4], jambeG: mb(-0.05, 0.1, 0.1), jambeD: mb(-0.05, 0.0, 0.1), brasG: mb(-2.1 + r, 0.2, -2.05), brasD: mb(-2.1 - r, 0.2, -2.05) };
}
export function poseMainsHanches(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.03;
  return { y: -0.01, torse: 0.1, tete: [Math.sin(T * 0.4 + g) * 0.25, 0.2], jambeG: mb(-0.05, 0.12, 0.1), jambeD: mb(-0.05, 0.0, 0.1), brasG: mb(0.15 + r, 0.65, -0.95), brasD: mb(0.15 - r, 0.65, -0.95) };
}
/** Applaudit : mains qui se rejoignent devant la poitrine (4 Hz). */
export function poseApplaudit(T: number, g = 0): Pose {
  const c = Math.sin(T * 9 + g * 7);
  return { y: 0, torse: 0.04, tete: [Math.sin(T * 0.6 + g) * 0.2, -0.05], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.25, 0.12 - 0.12 * c, -1.25 + 0.15 * c), brasD: mb(-1.25, 0.12 - 0.12 * c, -1.25 + 0.15 * c) };
}
/** Salue la salle : main droite levée qui balaie, tête relevée. */
export function poseSalue(T: number): Pose {
  const w = Math.sin(T * 3.2);
  return { y: 0, torse: -0.04, tete: [Math.sin(T * 0.8) * 0.3, -0.12], jambeG: mb(-0.04, 0.1), jambeD: mb(0.04, 0.1), brasG: mb(0.05, 0.1, -0.1), brasD: mb(-2.45 + w * 0.08, -0.55 + w * 0.12, -0.25) };
}
/** Marche lente, tête haute. */
export function poseMarcheFiere(phase: number): Pose {
  const p = poseMarche(phase, 0.85);
  return { ...p, torse: 0.02, tete: [0, -0.05] };
}
/** Bras croisés (entraîneur). */
export function poseBrasCroises(T: number, g = 0): Pose {
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.5 + g) * 0.3, 0.05], jambeG: mb(-0.03, 0.1), jambeD: mb(0.03, 0.1), brasG: mb(-1.0, -0.55, -2.0), brasD: mb(-1.15, -0.55, -2.0) };
}
/** Assis sur le banc, mains sur les genoux, qui regarde le jeu. */
export function poseBanc(T: number, h: number, g = 0): Pose {
  return { y: h - HANCHE, torse: 0.1, tete: [Math.sin(T * 0.5 + g) * 0.3, 0.02], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-0.7, 0.05, -0.6), brasD: mb(-0.7, 0.05, -0.6) };
}
/** Assis au bureau, lit un dossier : tête penchée, mains tenant le dossier. */
export function poseLit(T: number, h: number): Pose {
  const r = Math.sin(T * 0.9) * 0.02;
  return { y: h - HANCHE, torse: 0.18, tete: [0.05, 0.42], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-1.15 + r, 0.1, -0.7), brasD: mb(-1.15 - r, 0.1, -0.7) };
}
/** Assis au bureau, referme le dossier d'une main (k : 0 → 1). */
export function poseReferme(k: number, h: number): Pose {
  const u = lisse(k);
  return { y: h - HANCHE, torse: mel(0.18, 0.04, u), tete: [0, mel(0.42, 0.05, u)], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-1.15, 0.1, -0.7), brasD: mb(mel(-1.15, -1.0, u), mel(0.1, -0.1, u), mel(-0.7, -0.5, u)) };
}
/** Porte un dossier devant lui en marchant. */
export function poseMarcheDossier(base: Pose): Pose {
  return { ...base, brasG: mb(-1.0, -0.25, -1.3), brasD: mb(-1.0, -0.25, -1.3) };
}
/** Dossier posé sur le bureau puis geste de la main (k : 0 → 1). */
export function posePoseDossier(k: number): Pose {
  const u = lisse(k);
  return { y: -0.02, torse: mel(0.05, 0.25, Math.sin(u * Math.PI)), tete: [0, 0.1], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(mel(-1.0, -0.6, u), mel(-0.25, 0.05, u), mel(-1.3, -0.5, u)), brasD: mb(mel(-1.0, -0.6, u), mel(-0.25, 0.05, u), mel(-1.3, -0.5, u)) };
}

// ------------------------------------------------------------------ ajouts LeBron (finale 2016)
/** Penché, mains sur les genoux, tête basse (au bord de l'élimination). `k` : 0 = tête basse, 1 = tête relevée. */
export function poseMainsGenoux(T: number, k = 0): Pose {
  const u = lisse(k);
  const j = plie(-0.55, 0.85);
  const r = Math.sin(T * 2.2) * 0.03;
  return { y: j.y, torse: mel(0.85, 0.55, u) + r, tete: [0, mel(0.22, -0.45, u)], jambeG: mb(-0.55, 0.14, 0.85), jambeD: mb(-0.55, -0.06, 0.85), brasG: mb(-0.62, 0.14, -0.05), brasD: mb(-0.62, 0.14, -0.05) };
}
/** Double pas (lay-up) : genou droit levé, ballon porté haut par la main droite (k : 0 → 1 sur le saut). */
export function poseLayup(k: number): Pose {
  const u = lisse(k / 0.5);
  return {
    y: 0,
    torse: mel(0.2, -0.05, u),
    tete: [0, -0.3],
    jambeG: mb(0.2, 0.06, 0.35),
    jambeD: mb(mel(-0.6, -1.45, u), -0.05, mel(0.9, 1.6, u)),
    brasG: mb(mel(-1.0, -1.7, u), 0.35, -0.6),
    brasD: mb(mel(-1.1, -2.85, u), -0.1, mel(-1.2, -0.15, u)),
  };
}
/** Contre en pleine course : jambes repliées, bras droit tendu vers le haut et l'avant (k : 0 → 1 sur le saut). */
export function poseContre(k: number): Pose {
  const u = lisse(k / 0.45);
  const v = lisse((k - 0.55) / 0.45);
  return {
    y: 0,
    torse: mel(0.35, -0.15, u) + 0.25 * v,
    tete: [0, mel(0.0, -0.45, u)],
    jambeG: mb(mel(-0.9, -0.3, u), 0.12, mel(1.4, 1.1, u)),
    jambeD: mb(mel(-0.3, 0.35, u), -0.05, mel(1.0, 1.5, u)),
    brasG: mb(mel(-0.7, -1.2, u), 0.55, -0.4),
    brasD: mb(mel(-1.0, -2.75, u) + 0.9 * v, -0.08, mel(-0.6, 0.0, u)),
  };
}
/** À genoux, visage dans les mains (émotion du titre). */
export function poseAgenouille(T: number): Pose {
  const r = Math.sin(T * 1.8) * 0.04;
  return { y: -0.27, torse: 0.42 + r, tete: [0, 0.5], jambeG: mb(0.02, 0.12, 1.55), jambeD: mb(0.02, -0.02, 1.55), brasG: mb(-2.0 + r, 0.25, -2.1), brasD: mb(-2.0 - r, 0.25, -2.1) };
}
/** Mains jointes au centre du cercle (rassemblement de l'équipe). */
export function poseMainsCentre(T: number, g = 0): Pose {
  const j = plie(-0.3, 0.55);
  const r = Math.sin(T * 2 + g) * 0.04;
  return { y: j.y, torse: 0.35, tete: [0, 0.15], jambeG: mb(-0.3, 0.14, 0.55), jambeD: mb(-0.3, -0.04, 0.55), brasG: mb(-1.35 + r, 0.0, -0.25), brasD: mb(-1.35 - r, 0.0, -0.25) };
}
export { poseDebout, melPose };

// ------------------------------------------------------------------ cinématique inverse : bout de la main (monde)
/**
 * Position monde du bout de la main (`bout` = prolongement au-delà du poignet, ex. 0,3 pour le centre d'un ballon tenu), pour la pose `p` de l'acteur `a`.
 * cote = −1 : main droite (x local négatif), +1 : main gauche.
 */
export function pointMain(a: Acteur, p: Pose, cote: 1 | -1, bout = 0.0, dy = 0): V3 {
  const m = cote === 1 ? p.brasG : p.brasD;
  const pli = m.pli ?? 0;
  // dans le repère du bras : épaule en haut, avant-bras plié au coude
  const L = 0.5 + bout;
  let vx = 0;
  let vy = -0.4 - L * Math.cos(pli);
  let vz = -L * Math.sin(pli);
  // rotation du bras : d'abord autour de z (écartement), puis autour de x (élévation)
  const phi = cote * (m.z ?? 0);
  let t = vx * Math.cos(phi) - vy * Math.sin(phi);
  vy = vx * Math.sin(phi) + vy * Math.cos(phi);
  vx = t;
  t = vy * Math.cos(m.x) - vz * Math.sin(m.x);
  vz = vy * Math.sin(m.x) + vz * Math.cos(m.x);
  vy = t;
  // épaule dans le repère du torse, puis torse penché autour des hanches
  let sx = vx + cote * 0.68;
  let sy = vy + 0.9;
  let sz = vz;
  const tq = p.torse ?? 0;
  t = sy * Math.cos(tq) - sz * Math.sin(tq);
  sz = sy * Math.sin(tq) + sz * Math.cos(tq);
  sy = t;
  sy += HANCHE + (p.y ?? 0);
  const e = a.echelle;
  const c = Math.cos(a.ry);
  const s = Math.sin(a.ry);
  return [a.p[0] + (sx * c + sz * s) * e, a.p[1] + dy + sy * e, a.p[2] + (-sx * s + sz * c) * e];
}
