/**
 * « École / Diapason » — décor dynamique : la cour et la façade aux neuf étages colorés, le Diapason de laiton, les pigeons du vieux beffroi et sa
 * cloche, le hall et la classe haute au soleil, le sous-sol (classe des Grondements, couloir, porte condamnée, puits à la corde coupée),
 * le bureau de M. Falsetto, la chambre du souvenir. Seul le lieu où se trouve la caméra est dessiné (zones éloignées de plus de 400 unités).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Faisceau, Lueur, OBJETS, Ombre, Silhouette, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import {
  CERCLE, CLOCHE, COUL, CORDE_BAS, CORDE_X, DIAP, FH, FZ, H_PALIER, H_TOIT, PERCHOIRS, POULIE_Y, PODIUM, PORTE_SS, TABLE_VERRES, TOUR,
  bu, ch, construireEcole, hl, ht, ss, type ZonesEcole,
} from "./monde";
import {
  E_PERE, RING, W_FAL, W_PERE, anneau, capVersTour, evenements, passages, type Passage,
} from "./histoire";
import { Anneaux, Canne, Cloche, Corde, Diapason, Eclat, Etiquette, Etincelles, Image as Img, Micro, Nuage, Notes, Pigeon, Poussiere, Verre, type EtatDiapason } from "./objets";
import {
  poseAssise, poseChante, poseCoeur, poseDebout, poseDetermine, poseDetourne, poseEleve, poseFalsetto, poseFalsettoDeclame, poseFalsettoLache, poseFalsettoTend,
  poseFixe, poseFrotte, poseHonte, posePresent, poseRegardeHaut, poseRicane, poseOreilles, poseSol, poseStupeur, poseTire, poseTouche, poseBerce, poseDouxDebout,
} from "./poses";
import {
  COUL_ETAGE, couleurChiffre, texBanniere, texCielEtoile, texDevise, texDrapeau, texEnseigne, texEtage, texGrondements, texInitiales, texPhotoPere, texSonnerie, texSousSol,
  texTableau, texTableauEtages,
} from "./toile";

export const cielEcole = (e?: EtatConte) => e?.ciel ?? "#A9BFCE";

export type Lieu = "cour" | "hall" | "sous" | "bureau" | "chambre";
export const lieuDe = (p: V3): Lieu => (p[2] > 300 ? "bureau" : p[2] < -300 ? "chambre" : p[0] > 300 ? "hall" : p[0] < -300 ? "sous" : "cour");
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const tt = (c: [number, number, number]): Teinte => c;
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const lerpAng = (a: number, b: number, k: number) => {
  let d = (((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  if (d > Math.PI) d -= 2 * Math.PI;
  return a + d * k;
};

// ------------------------------------------------------------------ Ambiances
const TINT_BASE: Record<Lieu, [Teinte, Teinte]> = {
  cour: [tt([0.92, 0.97, 1.05]), tt([1.25, 1.22, 1.12])],
  hall: [tt([1.04, 1.02, 0.97]), tt([1.2, 1.15, 1.0])],
  sous: [tt([0.88, 0.98, 0.88]), tt([1.15, 1.2, 0.95])],
  bureau: [tt([1.1, 0.96, 1.02]), tt([1.25, 1.1, 0.95])],
  chambre: [tt([1.2, 0.98, 0.76]), tt([1.3, 1.08, 0.82])],
};
const melT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Teinte d'un lieu à l'instant T : le sous-sol la nuit (scène 6) est sombre ; la cour devient dorée quand la cloche chante. */
function teintes(lieu: Lieu, T: number, ev: Record<string, number>): [Teinte, Teinte] {
  const [b, l] = TINT_BASE[lieu];
  if (lieu === "cour") {
    const d = k01(T, ev.clocheChante - 0.4, ev.clocheChante + 1.6) * 0.7 + k01(T, ev.cloche, ev.clocheChante) * 0.15;
    return [melT(b, tt([1.12, 1.02, 0.78]), d), melT(l, tt([1.35, 1.2, 0.85]), d)];
  }
  if (lieu === "sous") {
    const nuit = k01(T, ev.corridor0 - 0.2, ev.corridor0 + 0.1) * (1 - k01(T, ev.appel0 - 0.5, ev.appel0));
    return [melT(b, tt([0.52, 0.6, 0.58]), nuit), melT(l, tt([1.05, 1.1, 0.9]), nuit)];
  }
  return [b, l];
}

// ------------------------------------------------------------------ Ciel
const Nuages: React.FC<{ cam: V3; couleur?: string; o?: number; haut?: number }> = ({ cam, couleur = "#F2F6FA", o = 0.5, haut = 1 }) => (
  <group position={cam}>
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 + alea(i) * 0.3;
      const r = 300 + alea(i + 3) * 40;
      const s = 120 + alea(i + 7) * 110;
      return (
        <sprite key={i} position={[Math.sin(a) * r, (60 + alea(i + 9) * 80) * haut, Math.cos(a) * r]} scale={[s * 1.8, s * 0.55, 1]} renderOrder={-8}>
          <spriteMaterial map={halo()} color={couleur} transparent opacity={o * (0.6 + 0.4 * alea(i + 11))} depthWrite={false} fog={false} />
        </sprite>
      );
    })}
  </group>
);

// ------------------------------------------------------------------ Le Diapason : écran, niveaux
export function etatDiapason(T: number, ev: Record<string, number>): EtatDiapason {
  const dim = { texte: "· · ·", couleur: "#46606E", secousse: 0, chaleur: 0, niveau: 0, lueur: 0 };
  const fin = ev.finDiapason;
  if (T >= fin + 0.2) return { ...dim, texte: "", couleur: "#10181C", lueur: 0, chaleur: 0.3 * (1 - k01(T, fin + 0.2, fin + 2)) };
  // fin : le nombre retombe, la machine éclate
  if (T >= fin - 1.2) {
    const k = entre(T, fin - 1.2, fin);
    const v = Math.round(1760 * (1 - k) * (1 - k));
    return { texte: String(v), couleur: "#FF7A4A", secousse: 0.03 + 0.09 * k, chaleur: 0.8 + 0.2 * k, niveau: Math.round(9 * (1 - k)), lueur: 1 };
  }
  // la cloche chante : la machine retient son souffle, chiffre doré qui monte
  if (T >= ev.cloche) {
    const k = entre(T, ev.cloche, ev.clocheChante + 3);
    return { texte: T < ev.clocheChante ? "ERR" : String(Math.round(440 + 1320 * k)), couleur: "#FFD060", secousse: 0.02, chaleur: 0.5, niveau: 9, lueur: 0.7 };
  }
  // le Diapason s'affole
  if (T >= ev.diapasonAffole) {
    const k = entre(T, ev.diapasonAffole, ev.cloche);
    const seq = ["880", "12", "999", "0", "440", "1760", "3", "666", "!!!", "7000"];
    const i = Math.floor(T * 17) % seq.length;
    return { texte: seq[i], couleur: ["#FF5A4A", "#FFD060", "#FF9A4A", "#EA4A8A"][i % 4], secousse: 0.05 + 0.08 * k, chaleur: 0.4 + 0.6 * k, niveau: (Math.floor(T * 21) % 10), lueur: 1 };
  }
  // sa note : il vibre doucement
  if (T >= ev.chanteNote) return { texte: "· · ·", couleur: "#7FD3E8", secousse: 0.03 * k01(T, ev.chanteNote, ev.chanteNote + 1.2), chaleur: 0.1, niveau: 0, lueur: 0.5 };
  // passages ordinaires
  let best: Passage | null = null;
  for (const p of passages(ev)) if (T >= p.t - 0.02 && (!best || p.t > best.t)) best = p;
  if (!best) return dim;
  const aff = best.id === "nar" ? ev.zero : best.t + 0.38;
  if (T < aff) return { ...dim, texte: "· · ·", couleur: "#9AD7FF", secousse: 0.012, lueur: 0.5 };
  const hold = best.id === "nar" || best.id.startsWith("n") ? 2.1 : 1.6;
  if (T < aff + hold) return { texte: String(best.v), couleur: couleurChiffre(best.v), secousse: 0.008, chaleur: 0, niveau: best.niveau, lueur: best.v > 0 ? 0.9 : 0.1 };
  return dim;
}

// ------------------------------------------------------------------ Vibrations (verres, vitres, cloche)
/** Amplitude de tremblement des verres : chaque « Présent » du narrateur, puis la fin. */
export function tremble(T: number, ev: Record<string, number>): number {
  let a = 0;
  const tp = [ev.p_nar, ev.presentIndice, ev.present1, ev.present2, ev.present3];
  tp.forEach((t, i) => {
    const u = T - t;
    if (u >= 0 && u < 1.6) a = Math.max(a, (i === 0 ? 0.35 : 1) * Math.exp(-u * 1.6) * Math.min(1, u * 14));
  });
  const v = T - ev.verres;
  if (v >= 0 && v < 1.7) a = Math.max(a, 1.2 * Math.exp(-v * 1.1) * Math.min(1, v * 14));
  if (T >= ev.chanteNote && T < ev.finDiapason) a = Math.max(a, 0.45 + 0.9 * k01(T, ev.diapasonAffole, ev.cloche));
  return a;
}
/** Angle de balancement de la cloche (axe z) et lueur dorée. */
export function cloche(T: number, ev: Record<string, number>): { angle: number; glow: number; amp: number } {
  const u = T - ev.cloche;
  if (u < 0) return { angle: 0, glow: 0, amp: 0 };
  const amp = 0.62 * lisse(entre(T, ev.cloche, ev.clocheChante + 0.6)) * (1 - 0.2 * k01(T, ev.clocheChante + 6, ev.finDiapason));
  const ph = (2 * Math.PI * u) / 2.7;
  const glow = k01(T, ev.clocheChante - 0.25, ev.clocheChante + 0.5) * (0.85 + 0.15 * Math.sin(ph * 2));
  return { angle: amp * Math.sin(ph), glow: T >= ev.finDiapason ? glow * (1 - k01(T, ev.finDiapason, ev.finDiapason + 1.6)) : glow, amp };
}

// ------------------------------------------------------------------ Personnages : poses retouchées, bouche ouverte, accessoires
type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; bouche?: number; opa?: number; teinte?: Teinte; cache?: boolean };
const famille = (id: string) => (id === "nar" ? "nar" : id === "fal" ? "fal" : id === "pere" || id === "pereOr" ? "pere" : id === "petit" ? "petit" : "eleve");
const hSeat = (e: number, siege = 1.3) => siege / e + 0.23;
const vol = (T: number, a: number, b: number, f = 9) => (T >= a && T < b ? 0.55 + 0.4 * Math.sin(T * f) : 0);

function retoucheBase(id: string, a: Acteur, T: number, ev: Record<string, number>, bouge: boolean): Retouche {
  const g = ((id.charCodeAt(id.length - 1) || 1) % 11) * 0.7 + (id.length > 1 ? Number(id.slice(1)) || 0 : 0) * 0.31;
  const ps = passages(ev);
  // ---------------- le narrateur
  if (id === "nar") {
    const sing = T >= ev.chanteNote && T < ev.chanteFin;
    const present = ps.filter((p) => p.id === "nar" || /^n\d$/.test(p.id)).find((p) => T >= p.t - 0.04 && T < p.t + 0.46);
    const base: Retouche = present ? { pose: posePresent(T, k01(T, present.t - 0.04, present.t + 0.1)), bouche: vol(T, present.t, present.t + 0.44, 14) } : {};
    if (present) return base;
    if (T < ev.hall0 - 0.1) return bouge ? {} : { pose: poseHonte(T, g), emotion: T >= ev.zero + 0.1 ? "triste" : undefined };
    if (T < ev.descend0 + 0.05) return bouge ? {} : { pose: poseHonte(T, g) };
    if (T < ev.classe0) return {};
    if (T < ev.bureau0) return { pose: poseFrotte(T, 0.4), objet: "eponge" };
    if (T < ev.souvenir0 - 0.3) return { pose: poseHonte(T, 0.3), emotion: T > ev.declame ? "colere" : "triste" };
    if (T < ev.presentIndice - 1.6) return { pose: poseCoeur(T, k01(T, ev.note0, ev.note0 + 0.8)), emotion: "triste", ry: -Math.PI / 2 };
    if (T < ev.corridor0 - 0.1) return bouge ? {} : { pose: poseHonte(T, g) };
    if (T < ev.porte0 + 0.3) return bouge ? {} : { pose: poseRegardeHaut(T, 0, 0.1) };
    if (T < ev.planches - 0.15) return bouge ? {} : { pose: poseDetermine(T, 0.6) };
    if (T < ev.porteOuvre + 0.4) return { pose: poseTire(T, k01(T, ev.planches - 0.15, ev.planches + 0.1)) };
    if (T < ev.corde - 0.12) return { pose: poseDetermine(T, 0.4), emotion: "surpris" };
    if (T < ev.initiales - 0.2) return bouge ? {} : { pose: poseRegardeHaut(T, 0, -0.75), emotion: "surpris" };
    if (T < ev.appel0 - 0.2) return { pose: poseTouche(T, k01(T, ev.initiales - 0.1, ev.initiales + 0.4)), emotion: T > ev.pere - 0.2 ? "larmes" : "surpris" };
    // estrade
    if (T < ev.disPresent + 0.9) return { pose: poseHonte(T, g), emotion: "inquiet" };
    if (T < ev.chanteNote - 0.25) return { pose: poseDetermine(T, k01(T, ev.disPresent + 0.9, ev.chanteNote - 0.3)), emotion: "resolu" };
    if (sing) return { pose: poseChante(T, k01(T, ev.chanteNote - 0.25, ev.chanteNote + 0.45)), bouche: 0.6 + 0.3 * Math.sin(T * 7.5), emotion: "apaise" };
    if (T < ev.reveiller - 0.2) return { pose: poseChante(T, 0.55 * (1 - k01(T, ev.chanteFin, ev.chanteFin + 0.8)) + 0.12), emotion: "larmes", bouche: 0 };
    return { pose: poseRegardeHaut(T, 0, -0.7), emotion: "apaise" };
  }
  // ---------------- M. Falsetto
  if (id === "fal") {
    const bureau = T >= ev.bureau0 - 0.6 && T < ev.souvenir0;
    if (bureau) {
      const k = k01(T, ev.declame - 0.15, ev.declame + 0.35);
      return { pose: melPose(poseFalsetto(T, 0.5), poseFalsettoDeclame(T, 1), k), bouche: vol(T, ev.declame, ev.declame + 1.5, 6.5), emotion: k > 0.5 ? "sinistre" : "resolu" };
    }
    if (T < ev.appel0 - 0.2) return { pose: poseFalsetto(T, 0.5) };
    if (T < ev.lacheMic) {
      const tend = k01(T, ev.micro - 1.0, ev.micro - 0.45);
      const parle = vol(T, ev.disPresent, ev.disPresent + 0.9, 6.5) + vol(T, ev.tuPars - 0.95, ev.tuPars + 0.55, 6.8);
      const emo: Emotion = T >= ev.chanteNote + 0.6 ? "surpris" : T >= ev.disPresent ? "sinistre" : "resolu";
      return { pose: melPose(poseFalsetto(T, 0.5), poseFalsettoTend(T, 1), tend), objet: T >= ev.micro - 0.9 ? "micro" : "", bouche: Math.min(1, parle), emotion: emo };
    }
    const k = k01(T, ev.lacheMic, ev.lacheMic + 0.2);
    return { pose: melPose(poseFalsettoTend(T, 1), poseFalsettoLache(T, 1), k), objet: "", emotion: T > ev.clocheChante + 0.2 ? "vide" : "effraye", bouche: 0.8 };
  }
  // ---------------- le père (souvenir) et son éclat doré
  if (id === "pere") {
    const o = 1 - k01(T, ev.mort + 0.2, ev.mort + 1.4);
    return { pose: poseBerce(T, k01(T, ev.souvenir0, ev.souvenir0 + 0.8)), bouche: vol(T, ev.chantePere0, ev.mort - 0.1, 5), opa: o, cache: o < 0.02 };
  }
  if (id === "pereOr") {
    const u = entre(T, ev.pereOr0, ev.pereOr1);
    const o = Math.sin(Math.PI * u) * 0.85;
    return { pose: poseDouxDebout(T), opa: o, teinte: [2.0, 1.45, 0.55], cache: o < 0.02 };
  }
  // ---------------- la file du matin
  if (/^q\d+$/.test(id)) {
    const p = ps.find((x) => x.id === id);
    if (p && T >= p.t - 0.05 && T < p.t + 0.5) return { pose: posePresent(T, k01(T, p.t - 0.05, p.t + 0.1)), bouche: vol(T, p.t, p.t + 0.42, 14), emotion: "sourire" };
    if (p && T >= p.t + 0.5 && T < p.t + 1.0 && !bouge) return { pose: poseFixe(T, g), emotion: p.v > 600 ? "sourire" : "neutre" };
    return bouge ? {} : { pose: poseFixe(T, g) };
  }
  // ---------------- élèves de la classe haute (assis au soleil)
  if (/^[uw]\d+$/.test(id)) {
    if (a.p[0] > 300 && a.p[1] < 1 && !bouge) {
      const e = a.echelle;
      return { pose: poseEleve(T, hSeat(e), g, id.endsWith("1") || id.endsWith("4")), emotion: "sourire" };
    }
    return {};
  }
  // ---------------- élèves graves qui descendent
  if (/^g\d+$/.test(id)) return bouge ? {} : { pose: poseHonte(T, g) };
  // ---------------- la classe des Grondements
  if (/^z[1-6]$/.test(id)) return { pose: poseSol(T, g) };
  if (/^z[78]$/.test(id)) return { pose: poseFrotte(T, g * 1.7), objet: "eponge" };
  // ---------------- la foule du matin (indices)
  if (/^m\d+$/.test(id)) {
    const i = Number(id.slice(1));
    return { pose: poseFixe(T, g), emotion: "vide", ry: a.ry + Math.sin(T * 0.3 + i) * 0.05 };
  }
  // ---------------- l'anneau de l'Appel
  if (/^[rs]\d+$/.test(id)) {
    const r = RING.find((x) => x.id === id);
    if (!r) return {};
    const d = (r.n % 7) * 0.13;
    if (T >= ev.cloche + d) {
      const k = k01(T, ev.cloche + d, ev.cloche + d + 0.7);
      const emo: Emotion = T > ev.clocheChante + 1 ? (r.n % 3 === 0 ? "larmes" : "apaise") : "surpris";
      return { ry: lerpAng(r.ry, capVersTour(r.p), k), pose: melPose(poseFixe(T, g), poseRegardeHaut(T, g, -0.78), k), emotion: emo };
    }
    if (T >= ev.diapasonAffole + (r.n % 5) * 0.08) {
      return r.n % 2 === 0 ? { pose: poseOreilles(T, g), emotion: "effraye" } : { pose: poseStupeur(T, g), emotion: "surpris" };
    }
    if (T >= ev.chanteNote + 0.35) return { pose: poseStupeur(T, g), emotion: "surpris" };
    if (T >= ev.disPresent + 0.5 && r.n % 5 === 2) return { pose: poseRicane(T, g), emotion: "sourire" };
    if (T >= ev.disPresent + 0.5 && r.n % 5 === 0) return { pose: poseDetourne(T, 0.3, r.n % 2 ? 1 : -1), emotion: "inquiet" };
    return { pose: poseFixe(T, g) };
  }
  return {};
}
function retouche(id: string, a: Acteur, T: number, ev: Record<string, number>, bouge = false): Retouche {
  return retoucheBase(id, a, T, ev, bouge);
}
/** Acteur tel qu'il est dessiné (cap et pose retouchés) : les caméras doivent viser celui-là. */
export function acteurAff(data: DonneesConte, id: string, T: number): Acteur | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const b = data.acteur(id, T + 0.05);
  const bouge = !!b && Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) > 0.015;
  const r = retouche(id, a, T, data.ev, bouge);
  return { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose };
}
/** Point du repère d'un acteur dessiné (cap retouché, amincissement compris) : +z devant lui. */
export function locA(data: DonneesConte, id: string, T: number, v: V3): V3 {
  const a = acteurAff(data, id, T);
  if (!a) return v;
  const w = id === "fal" ? W_FAL : id === "pere" || id === "pereOr" ? W_PERE : 1;
  const e = a.echelle;
  const x = v[0] * w * e;
  const z = v[2] * w * e;
  return [a.p[0] + x * Math.cos(a.ry) + z * Math.sin(a.ry), a.p[1] + v[1] * e, a.p[2] - x * Math.sin(a.ry) + z * Math.cos(a.ry)];
}

/** Accessoires propres à chaque personnage. */
const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete"; bouche?: number; a: Acteur }> = ({ id, t, zone, bouche = 0, a }) => {
  const fam = famille(id);
  if (zone === "corps") {
    if (fam === "fal") {
      return (
        <>
          <Bloc p={[0, 0.74, 0.236]} s={[0.24, 0.62, 0.03]} c="#F4EFE6" t={t} />
          <Bloc p={[-0.3, 0.6, 0.24]} s={[0.2, 0.8, 0.03]} c="#3F1A3C" t={t} r={[0, 0, 0.18]} />
          <Bloc p={[0.3, 0.6, 0.24]} s={[0.2, 0.8, 0.03]} c="#3F1A3C" t={t} r={[0, 0, -0.18]} />
          {[0.52, 0.32, 0.12].map((y) => (
            <Bloc key={y} p={[0.0, y, 0.25]} s={[0.07, 0.07, 0.03]} c="#E3B957" t={t} />
          ))}
          <Bloc p={[0.2, 0.62, 0.25]} s={[0.12, 0.16, 0.03]} c="#C98FBF" t={t} />
          <Bloc p={[0, 0.95, 0.25]} s={[0.46, 0.12, 0.06]} c="#E3B957" t={t} />
          <Bloc p={[0, 0.95, 0.27]} s={[0.1, 0.1, 0.06]} c="#B8893A" t={t} />
        </>
      );
    }
    if (fam === "nar") {
      return (
        <>
          <Bloc p={[0, 0.96, 0.02]} s={[0.98, 0.1, 0.5]} c="#8FA6BD" t={t} />
          <Bloc p={[0, 0.04, 0]} s={[0.98, 0.1, 0.5]} c="#58708A" t={t} />
        </>
      );
    }
    if (fam === "pere") {
      return (
        <>
          <Bloc p={[0, 0.97, 0.02]} s={[1.0, 0.12, 0.52]} c="#6F4528" t={t} />
          <Bloc p={[0, 0.5, 0.236]} s={[0.5, 0.5, 0.03]} c="#9B6A44" t={t} />
        </>
      );
    }
    if (fam === "eleve") {
      return (
        <>
          <Bloc p={[-0.26, 0.74, 0.24]} s={[0.17, 0.2, 0.03]} c="#E3B957" t={t} />
          <Bloc p={[0, 0.94, 0.24]} s={[0.46, 0.1, 0.03]} c="#F6F2E4" t={t} />
        </>
      );
    }
    return null;
  }
  const ouv = Math.max(0, Math.min(1, bouche));
  const peau = a.tenue.peau;
  const bouchePatch =
    ouv > 0.05 ? (
      <>
        <mesh position={[0, 0.22, 0.405]} renderOrder={3}>
          <planeGeometry args={[0.3, 0.2]} />
          <meshBasicMaterial color={teinteHex(peau, t)} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.215 - 0.02 * ouv, 0.408]} renderOrder={4}>
          <planeGeometry args={[0.15 + 0.07 * ouv, 0.05 + 0.15 * ouv]} />
          <meshBasicMaterial color="#2A0F10" depthWrite={false} toneMapped={false} />
        </mesh>
        {ouv > 0.35 && (
          <mesh position={[0, 0.245 - 0.02 * ouv, 0.4085]} renderOrder={5}>
            <planeGeometry args={[0.12, 0.03]} />
            <meshBasicMaterial color="#F4EFE6" depthWrite={false} toneMapped={false} />
          </mesh>
        )}
      </>
    ) : null;
  if (fam === "fal") {
    return (
      <>
        {bouchePatch}
        <Bloc p={[0, 0.272, 0.446]} s={[0.5, 0.05, 0.07]} c="#2A1F1C" t={t} />
        <Bloc p={[-0.27, 0.235, 0.44]} s={[0.07, 0.1, 0.07]} c="#2A1F1C" t={t} />
        <Bloc p={[0.27, 0.235, 0.44]} s={[0.07, 0.1, 0.07]} c="#2A1F1C" t={t} />
        <Bloc p={[0, 0.98, -0.05]} s={[0.84, 0.16, 0.9]} c="#2A1F1C" t={t} />
        <Bloc p={[0, 0.9, 0.38]} s={[0.84, 0.1, 0.1]} c="#2A1F1C" t={t} />
        <Bloc p={[0, 0.0, 0.1]} s={[0.46, 0.16, 0.5]} c="#F4EFE6" t={t} />
        <Bloc p={[0, -0.04, 0.34]} s={[0.4, 0.14, 0.12]} c="#E3B957" t={t} />
      </>
    );
  }
  if (fam === "nar") {
    return (
      <>
        {bouchePatch}
        {[[-0.28, 1.0, 0.1, 0.4], [0.05, 1.02, 0.18, -0.3], [0.3, 0.98, -0.05, 0.5], [-0.05, 1.04, -0.2, 0.2]].map(([x, y, z, r], i) => (
          <Bloc key={i} p={[x, y, z]} s={[0.26, 0.22, 0.26]} c="#8A5A36" t={t} r={[0.2 * i, r, 0.3 * (i % 2 ? 1 : -1)]} />
        ))}
        <Bloc p={[0.12, 0.76, 0.43]} s={[0.3, 0.1, 0.06]} c="#8A5A36" t={t} r={[0, 0, -0.25]} />
      </>
    );
  }
  if (fam === "pere") {
    return (
      <>
        {bouchePatch}
        <Bloc p={[0, 0.14, 0.42]} s={[0.64, 0.3, 0.08]} c="#2A1E16" t={t} />
        <Bloc p={[0, 0.3, 0.45]} s={[0.46, 0.07, 0.06]} c="#2A1E16" t={t} />
        <Bloc p={[0, 0.98, 0.0]} s={[0.84, 0.12, 0.86]} c="#2A1E16" t={t} />
      </>
    );
  }
  return bouchePatch;
};
const teinteHex = (hex: string, t: Teinte) => {
  const c = new THREE.Color(hex);
  const g = Math.min(1.2, (t[0] + t[1] + t[2]) / 3);
  return new THREE.Color(Math.min(1, c.r * t[0] * 0.98), Math.min(1, c.g * t[1] * 0.98), Math.min(1, c.b * t[2] * 0.98)).multiplyScalar(g > 1 ? 1 : 1);
};

type Lite = { id: string; a: Acteur; objet?: string; bouche?: number; opa?: number; teinte?: Teinte };
const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number; ev: Record<string, number>; lieu: Lieu }> = ({ l, frame, t, T, ev, lieu }) => {
  const { a, id } = l;
  const fam = famille(id);
  const w = fam === "fal" ? W_FAL : fam === "pere" ? W_PERE : 1;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const tt2 = l.teinte ?? t;
  const mainD =
    l.objet === "micro" ? <Micro t={tt2} /> :
    l.objet === "lanterne" ? OBJETS.lanterne(T) :
    l.objet === "eponge" ? (
      <group>
        <Bloc p={[0, -0.1, 0.04]} s={[0.3, 0.14, 0.24]} c="#E6C85A" t={tt2} />
        <Bloc p={[0, -0.04, 0.04]} s={[0.32, 0.05, 0.26]} c="#9C8230" t={tt2} />
      </group>
    ) : undefined;
  const mainG = fam === "fal" ? <Canne t={tt2} /> : undefined;
  void lieu;
  void ev;
  const av = (
    <Avatar p={w === 1 ? a.p : [0, 0, 0]} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={tt2} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx} opacite={l.opa ?? 1} mainD={mainD} mainG={mainG}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={tt2} zone="corps" a={a} />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={tt2} zone="tete" bouche={l.bouche} a={a} />
        </group>
      </group>
    </Avatar>
  );
  return w === 1 ? av : <group position={a.p} scale={[w, 1, w]}>{av}</group>;
};

function acteursDe(data: DonneesConte, T: number, cam: V3, lieu: Lieu, portee: number) {
  const ev = data.ev;
  return visibles(data, T, cam, portee)
    .filter((v) => lieuDe(v.a.p) === lieu)
    .map(({ id, a, d }) => {
      const b = data.acteur(id, T + 0.05);
      const bouge = !!b && Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) > 0.015;
      const r = retouche(id, a, T, ev, bouge);
      const aa: Acteur = { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion };
      return { id, a: aa, d, objet: r.objet !== undefined ? r.objet : a.objet, bouche: r.bouche, opa: r.opa, teinte: r.teinte, cache: r.cache };
    })
    .filter((x) => !x.cache);
}
const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; ev: Record<string, number>; t: Teinte; lieu: Lieu; nbDetail?: number; yOmbre?: number; oOmbre?: number }> = ({ liste, frame, T, ev, t, lieu, nbDetail = 26, yOmbre = 0.08, oOmbre = 0.42 }) => (
  <>
    {liste.map(({ id, a, d, objet, bouche, opa, teinte }, i) =>
      i < nbDetail ? (
        <group key={id}>
          <Perso l={{ id, a, objet, bouche, opa, teinte }} frame={frame} T={T} ev={ev} t={t} lieu={lieu} />
          {d < 60 && a.rx === 0 && (opa ?? 1) > 0.3 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + yOmbre} r={0.82 * a.echelle} o={oOmbre} etire={1.25} />}
          {teinte && (opa ?? 0) > 0.02 && <Lueur p={[a.p[0], a.p[1] + 2.2 * a.echelle, a.p[2]]} s={9} c="#FFC84A" o={0.55 * (opa ?? 0)} />}
        </group>
      ) : (
        <Silhouette key={id} a={a} t={t} />
      ),
    )}
  </>
);

// ------------------------------------------------------------------ COUR
const COUR_LIM = 140;
const Cour: React.FC<{ zones: ZonesEcole; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const [tb, tl] = teintes("cour", T, ev);
  const liste = acteursDe(data, T, cam, "cour", COUR_LIM);
  const st = etatDiapason(T, ev);
  const tr = tremble(T, ev);
  const bell = cloche(T, ev);
  const dore = k01(T, ev.clocheChante - 0.4, ev.clocheChante + 1.6);
  const affole = T >= ev.diapasonAffole && T < ev.cloche;
  const mort = T >= ev.finDiapason;
  const lampes = zones.donneesCour.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 90);
  const appel = T >= ev.appel0 - 0.3;
  // niveau lumineux des bandeaux d'étage
  const niveauEtage = (i: number): number => {
    if (mort) return 0.12;
    if (affole) return ((i + Math.floor(T * 16)) % 10) < 5 ? 1 : 0.12;
    if (T >= ev.cloche) return 0.55 + 0.4 * dore;
    return st.niveau > 0 && i <= st.niveau ? 1 : st.texte === "· · ·" ? 0.4 : 0.3;
  };
  // vitres qui vibrent
  const vib = Math.max(k01(T, ev.vitres, ev.vitres + 0.25) * (1 - 0.55 * k01(T, ev.cloche + 1.5, ev.cloche + 4)), 0.35 * k01(T, ev.diapasonAffole, ev.diapasonAffole + 0.3), 0.5 * k01(T, ev.cloche, ev.cloche + 1.5)) * (mort ? 1 - k01(T, ev.finDiapason, ev.finDiapason + 0.8) : 1);
  // passages : étiquettes de chiffre et rais de lumière
  const tags = passages(ev).filter((p) => {
    const aff = p.id === "nar" ? ev.zero : p.t + 0.38;
    return T >= aff && T < aff + (p.id === "nar" || p.id.startsWith("n") ? 2.1 : 1.6) && T < ev.chanteNote;
  });
  // nuage de poussière qui tombe de la marquise, éclats de plâtre
  const tp = ev.poussiere - 0.05;
  const chips = Array.from({ length: 12 }, (_, i) => {
    const t0 = tp + alea(i * 3) * 1.2;
    const s = T - t0;
    if (s < 0) return null;
    const x = -4 + alea(i * 5 + 1) * 13;
    const z = -15.5 + alea(i * 7 + 2) * 8;
    const y = Math.max(0.12, 5.1 - 7 * s * s * 0.5);
    return { p: [x, y, z] as V3, s: y > 0.13 ? s : 0, i };
  }).filter(Boolean) as Array<{ p: V3; s: number; i: number }>;
  const verresT = tremble(T, ev);
  const vx = [-1.6, -0.9, -0.2, 0.5, 1.2, 1.9];
  // pigeons
  const pigeons = useMemo(() => PERCHOIRS.map((p, i) => ({ p, i })), []);
  // centre de l'Appel : anneaux du chant du narrateur
  const bouche: V3 = (() => {
    const a = data.acteur("nar", T);
    return a ? [a.p[0], a.p[1] + 2.55 * a.echelle, a.p[2] + 0.4] : [1, 3, 3];
  })();
  const bellP: V3 = [CLOCHE[0], CLOCHE[1] - 2.8, CLOCHE[2] + 2.8];
  const pereOr = T >= ev.pereOr0 - 0.1 && T < ev.pereOr1 + 0.1;
  const floor = (i: number) => (i - 1) * FH;
  return (
    <>
      <Zone g={zones.cour} t={tb} />
      <Zone g={zones.courLum} t={tl} />
      {appel && <Zone g={zones.estrade} t={tb} />}
      <Nuages cam={cam} o={0.55 + 0.1 * dore} couleur={dore > 0.3 ? "#FFE9C0" : "#F2F6FA"} />
      <sprite position={[cam[0] - 140, cam[1] + 150, cam[2] - 290]} scale={[220, 220, 1]} renderOrder={-9}>
        <spriteMaterial map={halo()} color={dore > 0.3 ? "#FFD27A" : "#FFF3D0"} transparent opacity={0.85} depthWrite={false} fog={false} />
      </sprite>
      {/* bandeaux d'étage : un par étage, éclairés selon la voix (1 = bas, 9 = haut) ; plaques de numéro */}
      {Array.from({ length: 9 }, (_, k) => {
        const i = k + 1;
        const n = niveauEtage(i);
        const col = new THREE.Color("#1A2430").lerp(new THREE.Color(COUL_ETAGE[k]), 0.15 + 0.85 * n);
        return (
          <group key={i}>
            <Bloc p={[0, floor(i) + 0.16, FZ + 0.62]} s={[57.5, 0.2, 0.78]} c={`#${col.getHexString()}`} brut />
            {n > 0.6 && <Lueur p={[0, floor(i) + 0.5, FZ + 2.4]} s={46} c={COUL_ETAGE[k]} o={0.3 * n} />}
            <Img p={[-28.6, floor(i) + 1.9, FZ + 0.34]} s={[1.5, 1.5]} map={texEtage(i)} />
          </group>
        );
      })}
      {/* vitres qui vibrent : lueur en bandes qui scintille */}
      {vib > 0.02 &&
        Array.from({ length: 9 }, (_, k) => (
          <Img key={k} p={[0, floor(k + 1) + 2.2, FZ + 0.5]} s={[58, 1.9]} map={halo()} add o={Math.min(0.9, vib * (0.3 + 0.55 * Math.max(0, Math.sin(T * 43 + k * 2.3))))} c={dore > 0.4 ? "#FFE6A0" : "#D4F2FF"} ordre={6} />
        ))}
      <Img p={[0, 7.3, FZ + 10.8]} s={[10, 2.5]} map={texEnseigne()} />
      <Img p={[27.4, H_TOIT + 8.5, -25.2]} s={[3.2, 2.0]} map={texDrapeau()} r={[0, 0.25 * Math.sin(T * 1.7), 0]} ordre={2} />
      {appel && <Img p={[0, 22.0, FZ + 1.3]} s={[26, 4.2]} map={texBanniere()} />}
      {/* la table aux verres (sous la marquise) : verres qui tremblent à chaque « Présent » */}
      <group position={TABLE_VERRES}>
        <Bloc p={[0, 1.4, 0]} s={[4.6, 0.16, 1.7]} c="#8A6B45" t={tb} />
        {[-2, 2].map((x) => (
          <Bloc key={x} p={[x, 0.7, 0]} s={[0.16, 1.4, 1.3]} c="#4A3A28" t={tb} />
        ))}
        <Bloc p={[0, 1.52, 0]} s={[4.7, 0.04, 1.8]} c="#EAF0F2" t={tb} />
        {vx.map((x, i) => (
          <Verre key={i} p={[x, 1.48, -0.25 + (i % 2) * 0.55]} T={T} amp={verresT} seed={i * 1.7} haut={0.55} />
        ))}
        <Bloc p={[-2.05, 1.8, 0.1]} s={[0.4, 0.62, 0.4]} c="#BFE6F6" opacite={0.55} />
      </group>
      <Tache p={[TABLE_VERRES[0], 0.09, TABLE_VERRES[2] + 0.2]} s={[9, 5]} c="#DFF2FF" o={0.25} />
      {/* LE DIAPASON */}
      <Diapason p={DIAP} T={T} e={st} t={tb} />
      <Lueur p={[DIAP[0], 2.8, DIAP[2] + 2.0]} s={st.lueur > 0.5 ? 9 : 6} c={st.couleur} o={0.15 + 0.35 * st.lueur} />
      <Lueur p={[DIAP[0], 5.8, DIAP[2] + 3.6]} s={7 + 6 * st.lueur} c={st.lueur > 0.5 ? "#FFE090" : "#FFE9B0"} o={0.12 + 0.4 * st.lueur} />
      <Tache p={[DIAP[0], 0.1, DIAP[2] + 3.4]} s={[10, 7]} c={st.couleur} o={0.1 + 0.2 * st.lueur} />
      {/* rais de lumière sur les voix aiguës et étiquettes de chiffre */}
      {tags.map((p) => {
        const idA = /^n\d$/.test(p.id) ? "nar" : p.id;
        const a = acteurAff(data, idA, T);
        if (!a) return null;
        const aff = p.id === "nar" ? ev.zero : p.t + 0.38;
        const u = T - aff;
        const o = Math.min(1, u * 6) * (1 - lisse(entre(u, 1.2, 1.7)));
        return (
          <group key={p.id}>
            <Etiquette p={[a.p[0], a.p[1] + 3.0 * a.echelle + 0.6, a.p[2]]} v={p.v} o={o} />
            {p.v >= 500 && <Faisceau p={[a.p[0], a.p[1] + 26, a.p[2]]} dir={[0, -1, 0]} long={26} rayon={1.5} c={couleurChiffre(p.v)} o={0.13 * o} />}
            {p.v === 0 && <Lueur p={[a.p[0], a.p[1] + 1.8 * a.echelle, a.p[2] + 0.2]} s={4} c="#FF4A3A" o={0.18 * o} />}
          </group>
        );
      })}
      {/* poussière et plâtre qui tombent de la marquise */}
      {T >= tp && (
        <Nuage
          n={150}
          T={T}
          taille={0.14}
          couleur="#F2EAD8"
          opacite={0.6 * (1 - k01(T, tp + 3.5, tp + 6)) + 0.05}
          additif={false}
          fn={(i, t, o) => {
            const d = alea(i * 3) * 1.6;
            const s = Math.max(0, t - tp - d);
            o[0] = -5 + alea(i * 5 + 1) * 16 + Math.sin(t * 0.8 + i) * 0.2;
            o[1] = Math.max(0.1, 5.2 - 2.1 * s - 0.5 * s * s * 0.3);
            o[2] = -16.5 + alea(i * 7 + 2) * 9;
            return s >= 0;
          }}
        />
      )}
      {chips.map((c) => (
        <Eclat key={c.i} p={c.p} T={c.s} seed={c.i * 1.3} s={0.22} />
      ))}
      <Poussiere T={T} centre={[0, 5, -6]} demi={[18, 5, 18]} n={90} opacite={0.35} couleur="#FFF4DC" taille={0.07} />
      {/* le beffroi : fond sombre derrière la cloche, la cloche, lueur dorée */}
      <Bloc p={[TOUR[0], 46.0, TOUR[2] - 5.7]} s={[13.6, 6.4, 0.3]} c="#2B241C" t={tb} />
      <Cloche p={CLOCHE} angle={bell.angle} glow={bell.glow} T={T} t={tb} />
      {bell.glow > 0.02 && <Lueur p={[CLOCHE[0], CLOCHE[1] - 2.4, CLOCHE[2] + 3.5]} s={30} c="#FFC84A" o={0.5 * bell.glow} />}
      {bell.glow > 0.02 && <Faisceau p={[CLOCHE[0], CLOCHE[1] - 4.8, CLOCHE[2] + 4]} dir={[0, -0.45, 1]} long={60} rayon={9} c="#FFD27A" o={0.07 * bell.glow} />}
      {/* ondes dorées : le chant du narrateur (58,5 s →), puis la berceuse de la cloche */}
      <Anneaux T={T} p={bouche} t0={ev.chanteNote} t1={ev.chanteFin} pas={0.5} vit={7} vie={1.6} taille0={0.8} o={0.8} />
      <Anneaux T={T} p={bellP} t0={ev.clocheChante - 0.1} t1={ev.finDiapason + 0.2} pas={0.62} vit={15} vie={2.6} taille0={3} o={0.75} />
      <Anneaux T={T} p={bellP} t0={ev.cloche + 0.2} t1={ev.clocheChante - 0.3} pas={0.9} vit={9} vie={1.8} taille0={2} couleur="#E8C070" o={0.35} />
      <Notes T={T} p={[CLOCHE[0] + 2, CLOCHE[1] - 3, CLOCHE[2] + 4]} t0={ev.berceuse - 0.4} t1={ev.finDiapason} n={10} vie={3.4} taille={1.6} ecart={5} hauteur={-6} />
      <Notes T={T} p={bouche} t0={ev.chanteNote + 0.2} t1={ev.chanteFin} n={5} vie={1.9} taille={0.55} ecart={1.4} hauteur={2.4} />
      {/* étincelles du Diapason qui s'affole, puis l'explosion finale */}
      {Array.from({ length: 9 }, (_, k) => (
        <Etincelles key={k} T={T} t0={ev.diapasonAffole + 0.1 + k * 0.33} p={[(k % 2 ? 1 : -1) * 0.9, 9.6, DIAP[2] - 0.6]} n={20} r={1.8} dur={0.9} couleur={k % 2 ? "#FFD060" : "#FF8A4A"} taille={0.2} />
      ))}
      <Etincelles T={T} t0={ev.finDiapason} p={[0, 6, DIAP[2] + 0.5]} n={80} r={3.2} dur={2.0} couleur="#FFC060" taille={0.34} g={-3} />
      <Etincelles T={T} t0={ev.finDiapason + 0.05} p={[0, 9.4, DIAP[2] - 0.6]} n={50} r={2.4} dur={1.6} couleur="#FFF1C0" taille={0.26} g={-2} />
      {/* pigeons du beffroi : perchés, envolés au « Présent » (indices), partis à la cloche */}
      {pigeons.map(({ p, i }) => {
        const pg = pigeonEtat(i, p, T, ev);
        if (!pg) return null;
        return <Pigeon key={i} p={pg.p} ry={pg.ry} vol={pg.vol} T={T} seed={i} t={tb} e={1.25} />;
      })}
      {/* le père, en surimpression dorée, très bref : lueur et silhouette dans le beffroi */}
      {pereOr && (
        <>
          <Lueur p={[CLOCHE[0] + 5.8, 44.8, CLOCHE[2] + 1.5]} s={26} c="#FFC84A" o={0.7 * Math.sin(Math.PI * entre(T, ev.pereOr0, ev.pereOr1))} />
          <Img p={[CLOCHE[0] + 5.8, 45.5, CLOCHE[2] + 3.2]} s={[10, 12]} map={texPhotoPere()} add o={0.55 * Math.sin(Math.PI * entre(T, ev.pereOr0, ev.pereOr1))} c="#FFD27A" ordre={8} />
        </>
      )}
      {lampes.map((l, i) => (
        <group key={i}>
          <Lueur p={l} s={9} c="#EAF2FF" o={l[1] > 3 ? 0.4 : 0.55} />
          {l[1] < 1 && <Tache p={[l[0], 0.1, l[2] - 1.6]} s={[7, 5]} c="#E9E08A" o={0.35} />}
        </group>
      ))}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tb} lieu="cour" nbDetail={26} />
      <Etincelles T={T} t0={ev.lacheMic} p={(() => { const a = acteurAff(data, "fal", T); return a ? [a.p[0] + 0.3, a.p[1] + 0.2, a.p[2] + 1.2] as V3 : [0, 1, 2]; })()} n={8} r={0.4} dur={0.5} couleur="#FFFFFF" taille={0.12} />
      <MicTombe data={data} T={T} />
    </>
  );
};

/** Micro qui tombe de la main de Falsetto à `lacheMic`, rebondit une fois sur l'estrade. */
const MicTombe: React.FC<{ data: DonneesConte; T: number }> = ({ data, T }) => {
  const ev = data.ev;
  if (T < ev.lacheMic) return null;
  const a0 = acteurAff(data, "fal", ev.lacheMic - 0.01);
  if (!a0) return null;
  const e = a0.echelle;
  const start: V3 = [a0.p[0] + Math.sin(a0.ry) * 0.9 * W_FAL * e, a0.p[1] + 1.7 * e, a0.p[2] + Math.cos(a0.ry) * 0.9 * W_FAL * e];
  const s = T - ev.lacheMic;
  const sol = a0.p[1] + 0.12;
  const t1 = Math.sqrt((2 * (start[1] - sol)) / 18);
  let y = sol;
  if (s < t1) y = start[1] - 9 * s * s;
  else {
    const r = s - t1;
    y = sol + Math.max(0, 2.2 * r - 9 * r * r) * 0.5;
  }
  return (
    <group position={[start[0] + 0.15 * Math.min(s, 0.8), y, start[2] + 0.2 * Math.min(s, 0.8)]} rotation={[Math.min(s * 5, 1.5), 0.4, Math.min(s * 3, 0.8)]}>
      <Micro />
    </group>
  );
};

// ------------------------------------------------------------------ Pigeons : perchés, envolés (indices), partis (cloche)
function pigeonEtat(i: number, pc: V3, T: number, ev: Record<string, number>): { p: V3; ry: number; vol: number } | null {
  const th = alea(i * 7 + 1) * Math.PI * 2;
  const dir: V3 = [Math.sin(th), 0, Math.cos(th)];
  const tB = ev.cloche + (i % 7) * 0.05;
  const vole = (s: number): { p: V3; ry: number; vol: number } => {
    const d = 4.5 * s + 3.4 * s * s;
    return { p: [pc[0] + dir[0] * d, pc[1] + 5 * s + 1.6 * s * s, pc[2] + dir[2] * d], ry: th, vol: 1 };
  };
  if (T >= tB) {
    const s = T - tB;
    return s > 5 ? null : vole(s);
  }
  const A = i < 14;
  if (A) {
    const tA = ev.pigeons + (i % 7) * 0.06;
    const back = ev.pigeons + 10.3 + (i % 5) * 0.2;
    if (T >= tA && T < back - 2.8) {
      const s = T - tA;
      return s > 4.5 ? null : vole(s);
    }
    if (T >= back - 2.8 && T < back) {
      const u = lisse(entre(T, back - 2.8, back));
      const far: V3 = [pc[0] + dir[0] * 46, pc[1] + 16, pc[2] + dir[2] * 46];
      return { p: [mel(far[0], pc[0], u), mel(far[1], pc[1], u) + Math.sin(u * 8) * 0.6 * (1 - u), mel(far[2], pc[2], u)], ry: th + Math.PI, vol: u < 0.92 ? 1 : 0 };
    }
  }
  return { p: pc, ry: ((i * 2.399) % (2 * Math.PI)) as number, vol: 0 };
}

// ------------------------------------------------------------------ HALL ET CLASSE HAUTE
const Hall: React.FC<{ zones: ZonesEcole; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const [tb, tl] = teintes("hall", T, ev);
  const liste = acteursDe(data, T, cam, "hall", 120);
  const haut = cam[0] > 650;
  return (
    <>
      <Zone g={zones.hall} t={tb} />
      <Zone g={zones.hallLum} t={tl} />
      {!haut && (
        <>
          <Img p={hl([23.78, 6.8, -6.5])} s={[9.4, 6.3]} map={texTableauEtages()} r={[0, -Math.PI / 2, 0]} />
          <Img p={hl([-23.84, 5.0, PORTE_SS[2]])} s={[5.4, 1.2]} map={texSousSol()} r={[0, Math.PI / 2, 0]} />
          <Lueur p={hl([0, 12.0, -14.8])} s={34} c="#FFE9A0" o={0.75} />
          {[-6, 0, 6].map((x, i) => (
            <Faisceau key={i} p={hl([x, 14, -15.6])} dir={[x * 0.03, -0.62, 1]} long={30} rayon={4.4 + i} c="#FFE08A" o={0.075} />
          ))}
          <Tache p={hl([0, H_PALIER + 0.1, -13])} s={[16, 6]} c="#FFE9A0" o={0.45} />
          <Tache p={hl([0, 0.1, -6])} s={[14, 12]} c="#FFF1C0" o={0.2} />
          <Lueur p={hl([-24, 1.8, PORTE_SS[2]])} s={5} c="#16222A" o={0.5} />
          {zones.donneesHall.tubes.slice(0, 9).map((p, i) => (
            <Lueur key={i} p={p} s={6} c="#EAF6FF" o={0.3} />
          ))}
          <Poussiere T={T} centre={hl([0, 8, -4])} demi={[16, 7, 12]} n={110} opacite={0.5} couleur="#FFF1C0" taille={0.1} />
        </>
      )}
      {haut && (
        <>
          <Lueur p={ht([0, 4.0, -11.4])} s={40} c="#FFF3C0" o={0.8} />
          {[-12, -4, 4, 12].map((x, i) => (
            <Faisceau key={i} p={ht([x, 6.2, -11.8])} dir={[0.25 - i * 0.1, -0.6, 1]} long={24} rayon={3.2} c="#FFE9A0" o={0.085} />
          ))}
          <Tache p={ht([0, 0.08, -2])} s={[36, 16]} c="#FFE9A0" o={0.4} />
          <Poussiere T={T} centre={ht([0, 3.5, -3])} demi={[18, 3.5, 8]} n={140} opacite={0.65} couleur="#FFF4C8" taille={0.1} chute={0.04} />
        </>
      )}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tb} lieu="hall" nbDetail={30} />
    </>
  );
};

// ------------------------------------------------------------------ SOUS-SOL
const Sous: React.FC<{ zones: ZonesEcole; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const [tb, tl] = teintes("sous", T, ev);
  const liste = acteursDe(data, T, cam, "sous", 140);
  const nuit = T >= ev.corridor0 - 0.2;
  // porte condamnée : planches qui tombent, porte qui s'ouvre
  const ku = k01(T, ev.planches, ev.planches + 0.9);
  const ouv = k01(T, ev.porteOuvre, ev.porteOuvre + 0.9);
  const nettoie = k01(T, ev.classe0, ev.bureau0);
  const planches: Array<[number, number, number]> = [[0.9, 0.05, 0.0], [2.0, -0.07, 0.08], [3.0, 0.06, -0.06]];
  const lum = k01(T, ev.initiales - 0.3, ev.initiales + 0.6);
  return (
    <>
      <Zone g={zones.sous} t={tb} />
      <Zone g={zones.sousLum} t={tl} />
      {/* classe des Grondements : tableaux sales (l'un se nettoie), enseigne, plateaux par terre */}
      {[0, 1, 2, 3].map((k) => (
        <Img key={k} p={ss([-16.7 + k * 5.4, 2.58, -9.6])} s={[4.6, 2.85]} map={texTableau(k, false)} />
      ))}
      <Img p={ss([-16.7 - 2.3 + (4.6 * nettoie) / 2, 2.58, -9.57])} s={[Math.max(0.01, 4.6 * nettoie), 2.7]} map={texTableau(0, true)} ordre={3} />
      <Img p={ss([11.86, 4.8, 0])} s={[5.4, 1.4]} map={texGrondements()} r={[0, -Math.PI / 2, 0]} />
      {liste.filter((x) => /^z[1-6]$/.test(x.id)).map(({ id, a }) => {
        const f: V3 = [a.p[0] + Math.sin(a.ry) * 1.05, a.p[1] + 0.06, a.p[2] + Math.cos(a.ry) * 1.05];
        return (
          <group key={id} position={f} rotation={[0, a.ry, 0]}>
            <Bloc p={[0, 0.06, 0]} s={[1.1, 0.12, 0.8]} c="#9A9A94" t={tb} />
            <Bloc p={[-0.28, 0.16, 0]} s={[0.4, 0.1, 0.4]} c="#C8A870" t={tb} />
            <Bloc p={[0.2, 0.16, 0.05]} s={[0.36, 0.12, 0.36]} c="#7FA060" t={tb} />
            <Bloc p={[0.44, 0.15, -0.2]} s={[0.12, 0.1, 0.12]} c="#C0392B" t={tb} />
          </group>
        );
      })}
      {zones.donneesSous.neons.slice(0, 6).map((p, i) => (
        <group key={i}>
          <Lueur p={[p[0], p[1] - 0.1, p[2]]} s={8} c="#E9F2B0" o={0.34} />
          <Tache p={[p[0], 0.1, p[2]]} s={[11, 9]} c="#E9F2B0" o={0.14} />
        </group>
      ))}
      {zones.donneesSous.ampoules.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={4.2} c="#FFD98A" o={nuit ? 0.65 : 0.45} />
          <Tache p={[p[0], 0.1, p[2]]} s={[7, 6]} c="#FFD98A" o={nuit ? 0.3 : 0.2} />
        </group>
      ))}
      <Faisceau p={ss([4, 4.5, 10])} dir={[0.15, -0.6, -1]} long={14} rayon={2.4} c="#E9F2B0" o={0.06} />
      <Poussiere T={T} centre={ss([-6, 2.5, 0])} demi={[16, 2.5, 8]} n={70} opacite={0.35} couleur="#F2F4D8" taille={0.07} />
      <Poussiere T={T} centre={ss([50, 2, 0])} demi={[38, 2, 2]} n={80} opacite={0.45} couleur="#F2E8C0" taille={0.07} />
      {/* chaufferie : fente orange */}
      <Lueur p={ss([30, 1.5, -2.6])} s={8} c="#FF8A3A" o={0.6} />
      <Tache p={ss([30, 0.1, -1.5])} s={[6, 4]} c="#FF8A3A" o={0.35} />
      {/* PORTE CONDAMNÉE : battant, planches clouées, plaque « SONNERIE » */}
      <group position={ss([89.9, 0, 1.7])} rotation={[0, -1.35 * ouv, 0]}>
        <Bloc p={[0.1, 1.75, -1.7]} s={[0.22, 3.5, 3.4]} c="#4A3B2E" t={tb} />
        <Bloc p={[-0.04, 1.75, -1.7]} s={[0.06, 3.3, 0.14]} c="#2E241C" t={tb} />
        <Bloc p={[-0.04, 1.2, -1.7]} s={[0.06, 0.12, 3.2]} c="#2E241C" t={tb} />
        {ouv < 0.02 && <Img p={[-0.07, 2.65, -1.7]} s={[2.8, 0.95]} map={texSonnerie()} r={[0, -Math.PI / 2, 0]} ordre={4} />}
      </group>
      {planches.map(([y, rz, dz], i) => {
        const u = ku;
        const pos: V3 = [89.62 - 0.55 * u * (1 + i * 0.4), mel(y, 0.13, u * u), dz * 1.4 + (i - 1) * 0.5 * u];
        return (
          <group key={i} position={ss(pos)} rotation={[mel(0, 1.2, u) * (i % 2 ? 1 : -1), 0.25 * u, rz + 1.15 * u * (i % 2 ? -1 : 1)]}>
            <Bloc s={[0.14, 0.38, 4.0]} c={i % 2 ? "#6A5238" : "#7A6040"} t={tb} />
            <Bloc p={[0.1, 0, 1.35]} s={[0.08, 0.1, 0.1]} c="#9A9AA2" t={tb} />
            <Bloc p={[0.1, 0, -1.35]} s={[0.08, 0.1, 0.1]} c="#9A9AA2" t={tb} />
          </group>
        );
      })}
      {T >= ev.planches && <Poussiere T={T} centre={ss([90.4, 1.8, 0])} demi={[1.2, 1.8, 1.8]} n={60} opacite={0.7} couleur="#EADDB8" taille={0.1} />}
      {/* LE PUITS : rayon de jour, corde coupée net, initiales gravées, planches au sol */}
      <Faisceau p={ss([98, 27, 0])} dir={[0.12, -1, 0.04]} long={28} rayon={3.6} c="#FFF2C0" o={0.09} />
      <Lueur p={ss([99, 26, 0])} s={16} c="#FFF2C0" o={0.6} />
      <Tache p={ss([100, 0.1, 0])} s={[10, 8]} c="#FFF2C0" o={0.3} />
      <Poussiere T={T} centre={ss([99, 13, 0])} demi={[5, 13, 3]} n={150} opacite={0.7} couleur="#FFF2C8" taille={0.12} chute={0.05} />
      <Corde p={ss([CORDE_X, POULIE_Y - 0.4, 0])} T={T} long={POULIE_Y - 0.4 - CORDE_BAS} sway={0.018} t={tb} />
      <Img p={ss([106.88, 3.7, 1.2])} s={[4.6, 2.3]} map={texInitiales()} r={[0, -Math.PI / 2, 0]} c="#E8E2D0" />
      {lum > 0.01 && <Lueur p={ss([106.2, 3.7, 1.2])} s={9} c="#FFD27A" o={0.5 * lum} />}
      <Lueur p={ss([CORDE_X, CORDE_BAS - 0.1, 0])} s={3.4} c="#FFE9A0" o={T >= ev.corde ? 0.5 : 0.25} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tb} lieu="sous" nbDetail={30} yOmbre={0.06} oOmbre={0.38} />
      <Anneaux T={T} p={ss([105, 3.7, 1.2])} t0={ev.pere - 0.2} t1={ev.pere + 0.4} pas={0.6} vit={4} vie={1.4} taille0={0.7} o={0.4} />
    </>
  );
};

// ------------------------------------------------------------------ BUREAU DE M. FALSETTO
const Bureau: React.FC<{ zones: ZonesEcole; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const [tb, tl] = teintes("bureau", T, ev);
  const liste = acteursDe(data, T, cam, "bureau", 80);
  return (
    <>
      <Zone g={zones.bureau} t={tb} />
      <Zone g={zones.bureauLum} t={tl} />
      <Img p={bu([12.4, 5.5, -11.66])} s={[5.0, 3.2]} map={texDevise()} />
      <Img p={bu([15.84, 5.3, -0.3])} s={[7.4, 4.9]} map={texTableauEtages()} r={[0, -Math.PI / 2, 0]} />
      {/* contre-jour de la grande fenêtre : lueur, rais, poussière */}
      <Lueur p={bu([0, 4.4, -10.6])} s={26} c="#E6F6FA" o={0.7} />
      {[-6, -2, 2, 6].map((x, i) => (
        <Faisceau key={i} p={bu([x, 6.6, -11.4])} dir={[0.12 * (i - 1.5), -0.45, 1]} long={22} rayon={2.4} c="#E6F6FA" o={0.07} />
      ))}
      <Tache p={bu([0, 0.07, -3])} s={[16, 10]} c="#E6F6FA" o={0.25} />
      <Lueur p={bu([-4.4, 4.4, -7.0])} s={6} c="#FFD27A" o={0.6} />
      <Lueur p={bu([0, 5.8, -1.0])} s={10} c="#FFE9B0" o={0.35} />
      <Tache p={bu([-4.4, 2.6, -7.0])} s={[4, 3]} c="#FFD27A" o={0.3} />
      <Poussiere T={T} centre={bu([0, 3.5, -6])} demi={[9, 3.5, 5]} n={100} opacite={0.55} couleur="#F2F6F0" taille={0.08} chute={0.03} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tb} lieu="bureau" nbDetail={8} yOmbre={0.07} oOmbre={0.4} />
    </>
  );
};

// ------------------------------------------------------------------ CHAMBRE D'ENFANT (souvenir)
const Chambre: React.FC<{ zones: ZonesEcole; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const [tb, tl] = teintes("chambre", T, ev);
  const liste = acteursDe(data, T, cam, "chambre", 60);
  const veille = 1 - 0.55 * k01(T, ev.mort, ev.mort + 1.2);
  const fa = data.acteur("pere", T);
  const bouchePere: V3 = fa ? [fa.p[0] + 0.35, fa.p[1] + 2.9 * fa.echelle * 0.8, fa.p[2] + 0.5] : ch([-4.4, 3, -3]);
  const chante = T >= ev.chantePere0 && T < ev.mort + 0.2;
  return (
    <>
      <Zone g={zones.chambre} t={tb} />
      <Zone g={zones.chambreLum} t={tl} />
      <Img p={ch([-8.68, 3.45, -1.0])} s={[5.2, 3.9]} map={texCielEtoile()} r={[0, Math.PI / 2, 0]} c="#FFFFFF" />
      <Img p={ch([0, 6.05, -0.5])} s={[17, 14]} map={texCielEtoile()} r={[Math.PI / 2, 0, 0]} o={0.35} />
      <Img p={ch([3.04, 2.4, -6.65])} s={[0.62, 0.66]} map={texPhotoPere()} r={[0, -Math.PI / 2, 0]} />
      <Lueur p={ch([2.6, 3.4, -6.7])} s={16} c="#FFB040" o={0.85 * veille} />
      <Lueur p={ch([2.6, 3.4, -6.7])} s={34} c="#FF9A30" o={0.28 * veille} />
      <Tache p={ch([-2.5, 1.7, -6.0])} s={[10, 5]} c="#FFB040" o={0.3 * veille} />
      <Tache p={ch([0, 0.06, 0])} s={[18, 14]} c="#FFB040" o={0.22 * veille} />
      <Lueur p={ch([-8.4, 3.4, -1.0])} s={10} c="#9FB8FF" o={0.4} />
      <Poussiere T={T} centre={ch([0, 3, -2])} demi={[8, 3, 6]} n={90} opacite={0.5} couleur="#FFD9A0" taille={0.08} chute={0.03} />
      {chante && <Anneaux T={T} p={bouchePere} t0={ev.chantePere0} t1={ev.mort + 0.1} pas={0.75} vit={2.6} vie={2.2} taille0={0.6} o={0.7} />}
      {chante && <Notes T={T} p={bouchePere} t0={ev.chantePere0} t1={ev.mort} n={6} vie={2.4} taille={0.5} ecart={1.0} hauteur={2.2} />}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tb} lieu="chambre" nbDetail={6} yOmbre={0.05} oOmbre={0.4} />
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeEcole: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireEcole(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  return (
    <>
      {lieu === "cour" && <Cour zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "hall" && <Hall zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "sous" && <Sous zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "bureau" && <Bureau zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "chambre" && <Chambre zones={zones} T={T} frame={frame} e={e} data={data} />}
    </>
  );
};

void [COUL, ch, poseAssise, poseDebout, E_PERE, anneau, evenements, mb, CERCLE, PODIUM, TOUR, hl, ht, bu];
