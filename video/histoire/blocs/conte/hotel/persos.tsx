/**
 * « Chambre 31 » — personnages dessinés : poses retouchées par instant (Gabriel, monsieur Paul, figurants), accessoires en aplats (gilet bordeaux, nœud
 * papillon, revers du costume, chaîne de montre…), objets en main (clé à étiquette, fiche, lettre, mouchoir, plateau) et acteur « tel que dessiné »
 * que les caméras doivent viser. La mère n'apparaît jamais.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Membre, type Pose, type Teinte } from "../../avatar";
import type { Emotion } from "../../textures";
import { Ombre, visibles, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { E_GAB, E_PAUL, HAUT_ASSISE } from "./histoire";
import {
  poseAttente, poseBouche, poseComptoir, poseLettreAssis, poseMontreLigne, posePaul, posePaulAtteint, posePaulBouton, posePaulCle, posePaulDonne, posePaulEmu, posePaulFouille,
  posePaulFredonne, posePaulIndique, posePaulPleure, posePaulTend, posePlateau, poseRecoit, poseRegardeArriere, poseSanglot, poseSerrure, poseSurpris, poseTriste, poseLitFeuille,
} from "./poses";
import { Cle31, Fiche3D, Lettre3D, Mouchoir, Plateau } from "./objets";

export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
type PF = (T: number) => Pose;
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const PI = Math.PI;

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
/** Permute les bras (Gabriel reçoit et tourne la clé de la main gauche : la droite de Paul lui fait face). */
const miroir = (p: Pose): Pose => ({ ...p, brasG: p.brasD, brasD: p.brasG });

export type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; rx?: number };

/** Se déplace-t-il (marche) à cet instant ? */
function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.04 && d < 1.2;
}

// ------------------------------------------------------------------ Gabriel
function retoucheGabriel(a: Acteur, T: number, ev: Record<string, number>, mv: boolean, mot: (s: number, k: number) => number): Retouche {
  const g = 0.5;
  const r: Retouche = {};
  if (mv) {
    // marche : jambes du moteur, bras gardés
    r.pose = T >= ev.donne + 0.1 && T < ev.porte + 0.5 ? { ...a.pose, brasG: mb(-0.55, 0.1, -1.2) } : a.pose;
    return r;
  }
  if (T < ev.s2) {
    r.pose = poseAttente(T, g, [0, 0.0]);
    return r;
  }
  if (T < ev.s3 - 0.1) {
    r.pose = seq(T, [
      [-1, (t) => poseComptoir(t, g, 0, 0.28)],
      [mot(1, 5) - 0.2, (t) => poseComptoir(t, g, 0, 0.38)],
      [ev.ligne - 0.15, (t) => poseMontreLigne(t, g)],
      [ev.cleBrille - 0.55, (t) => poseRegardeArriere(t, g, k01(t, ev.cleBrille - 0.55, ev.cleBrille + 0.15))],
    ]);
    return r;
  }
  if (T < ev.s4) {
    r.pose = seq(T, [
      [-1, (t) => poseAttente(t, g, [0.0, 0.06])],
      [ev.renvoie - 0.2, (t) => poseTriste(t, g, k01(t, ev.renvoie - 0.2, ev.renvoie + 0.8))],
    ]);
    return r;
  }
  if (T < ev.reste - 0.12) {
    r.pose = poseAttente(T, g, [0.35, 0.02]);
    return r;
  }
  if (T < ev.pleure + 0.55) {
    r.pose = a.pose; // caché derrière la colonne
    return r;
  }
  if (T < ev.ascFerme + 0.6) {
    r.pose = seq(T, [[-1, (t) => poseAttente(t, g, [0.5, 0.1])]]);
    return r;
  }
  if (T < ev.cave - 0.1) {
    r.pose = seq(T, [
      [-1, (t) => poseAttente(t, g, [0.55, 0.06])],
      [ev.connaissais - 0.1, (t) => melPose(poseAttente(t, g, [0.45, 0.0]), poseSurpris(t, g), 0.55)],
      [ev.connaissais + 1.3, (t) => poseAttente(t, g, [0.5, 0.06])],
    ]);
    return r;
  }
  if (T < ev.s8 - 0.1) {
    // cave : reçoit la fiche, la lit, la serre ; bouche, sanglots
    r.pose = seq(T, [
      [-1, (t) => poseAttente(t, g, [-0.2, 0.05])],
      [ev.fiche - 0.3, (t) => poseRecoit(t, g, k01(t, ev.fiche - 0.3, ev.fiche + 0.3))],
      [ev.fiche + 0.9, (t) => poseLitFeuille(t, g, k01(t, ev.fiche + 0.9, ev.fiche + 1.5))],
      [ev.nom - 0.35, (t) => melPose(poseLitFeuille(t, g, 1), poseBouche(t, g), k01(t, ev.nom - 0.35, ev.nom + 0.25))],
      [ev.nom + 0.9, (t) => poseSanglot(t, g)],
    ]);
    r.objet = T >= ev.fiche + 0.2 ? "fiche" : "";
    return r;
  }
  if (T < ev.porte + 0.5) {
    r.pose = seq(T, [
      [-1, (t) => poseAttente(t, g, [0.0, 0.3])],
      [ev.donne - 0.3, (t) => miroir(poseRecoit(t, g, k01(t, ev.donne - 0.3, ev.donne + 0.15)))],
      [ev.donne + 0.45, (t) => miroir(poseSerrure(t, ev.porte - 0.7))],
    ]);
    return r;
  }
  // chambre : assis au bord du lit
  r.pose = seq(T, [
    [-1, (t) => poseLettreAssis(t, HAUT_ASSISE, g, 0)],
    [ev.l2 - 0.2, (t) => poseLettreAssis(t, HAUT_ASSISE, g, 0.0)],
    [ev.l3 + 0.3, (t) => poseLettreAssis(t, HAUT_ASSISE, g, k01(t, ev.l3 + 0.3, ev.l3 + 1.6))],
  ]);
  r.objet = T >= ev.l1 - 0.3 ? "lettre" : "";
  return r;
}

// ------------------------------------------------------------------ Monsieur Paul
function retouchePaul(a: Acteur, T: number, ev: Record<string, number>, mv: boolean, mot: (s: number, k: number) => number): Retouche {
  const g = 0.8;
  const r: Retouche = {};
  if (T < ev.s2) {
    r.pose = mv ? a.pose : posePaul(T, g, [0, -0.2]);
    return r;
  }
  if (T < ev.s4 - 0.2) {
    r.pose = seq(T, [
      [-1, (t) => posePaul(t, g, [0.0, 0.08])],
      [ev.renvoie - 0.3, (t) => posePaulIndique(t, g)],
    ]);
    if (mv) r.pose = a.pose;
    return r;
  }
  if (T < ev.pleure + 0.65) {
    if (mv && T < ev.cleOff - 0.4) {
      r.pose = a.pose;
      return r;
    }
    r.pose = seq(T, [
      [-1, (t) => posePaul(t, g, [0, 0.0])],
      [ev.cleOff - 0.7, (t) => posePaulAtteint(t, k01(t, ev.cleOff - 0.7, ev.cleOff - 0.02))],
      [ev.cleOff + 0.35, (t) => posePaulCle(t, g)],
      [ev.pleure - 0.35, (t) => posePaulPleure(t, g)],
    ], 0.35);
    r.objet = T >= ev.cleOff + 0.1 ? "cle" : "";
    return r;
  }
  if (T < ev.ascFerme + 0.5) {
    r.pose = posePaulPleure(T, g);
    r.objet = "cle";
    return r;
  }
  if (T < ev.cave - 0.1) {
    // cabine : il fredonne, puis effleure le « 3 » et appuie sur S
    const x3 = -(PI / 2 + 0.95);
    const xS = -(PI / 2 - 0.78);
    r.pose = seq(T, [
      [-1, (t) => posePaulFredonne(t, g)],
      [ev.bouton - 0.5, (t) => posePaulBouton(t, -0.55 + (x3 + 0.55) * k01(t, ev.bouton - 0.5, ev.bouton + 0.1))],
      [ev.bouton + 0.1, (t) => posePaulBouton(t, x3 + Math.sin(t * 6) * 0.04)],
      [ev.etage + 0.1, (t) => posePaulBouton(t, x3 + (xS - x3) * k01(t, ev.etage + 0.1, ev.etage + 0.7))],
      [ev.cave - 0.65, (t) => posePaulBouton(t, xS + Math.sin(t * 9) * 0.05)],
      [ev.cave - 0.3, (t) => posePaulEmu(t, g)],
    ], 0.25);
    r.objet = "cle";
    return r;
  }
  if (T < ev.s8 - 0.1) {
    // cave : fouille le tiroir, tend la fiche, puis la regarde faire
    if (mv) {
      r.pose = a.pose;
      return r;
    }
    r.pose = seq(T, [
      [-1, (t) => posePaul(t, g, [0, 0.1])],
      [ev.arrCave + 0.1, (t) => posePaulFouille(t, k01(t, ev.arrCave + 0.1, ev.arrCave + 0.45))],
      [ev.fiche - 0.7, (t) => posePaulTend(t, k01(t, ev.fiche - 0.7, ev.fiche - 0.1))],
      [ev.fiche + 0.45, (t) => posePaulEmu(t, g)],
      [ev.nom, (t) => posePaul(t, g, [0.1, 0.18])],
    ], 0.3);
    r.objet = T >= ev.arrCave + 0.5 && T < ev.fiche + 0.35 ? "fiche" : "";
    return r;
  }
  // couloir : il donne la clé, puis s'éloigne
  if (mv) {
    r.pose = a.pose;
    return r;
  }
  r.pose = seq(T, [
    [-1, (t) => posePaulCle(t, g)],
    [ev.s8 + 0.0, (t) => posePaulDonne(t, k01(t, ev.s8 + 0.0, ev.donne))],
    [ev.donne + 0.4, (t) => posePaul(t, g, [0, 0.02])],
  ], 0.3);
  return r;
}

export function retouche(id: string, a: Acteur, T: number, data: DonneesConte): Retouche {
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  if (id === "gabriel") return retoucheGabriel(a, T, ev, mv, data.mot);
  if (id === "paul") return retouchePaul(a, T, ev, mv, data.mot);
  if (id === "serveur") return { pose: mv ? { ...a.pose, brasG: posePlateau(T).brasG, brasD: posePlateau(T).brasD, torse: 0.04 } : posePlateau(T, 1.0), objet: "plateau" };
  return {};
}

/** Acteur tel qu'il est dessiné (cap, pose, objet retouchés) : les caméras doivent viser celui-là. */
export function acteurAff(data: DonneesConte, id: string, T: number): Acteur | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const r = retouche(id, a, T, data);
  return { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, rx: r.rx ?? a.rx, emotion: r.emotion ?? a.emotion, objet: r.objet !== undefined ? r.objet : a.objet };
}

// ------------------------------------------------------------------ Accessoires (repère de la hanche pour « corps », de la nuque pour « tête »)
const BORD = "#6B1A2B";
const BORD_F = "#3A0C18";
const OR = "#D1A244";
type Famille = "gabriel" | "paul" | "serveur" | "autre";
const famille = (id: string): Famille => (id === "gabriel" ? "gabriel" : id === "paul" ? "paul" : id === "serveur" ? "serveur" : "autre");

const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" }> = ({ id, t, zone }) => {
  const fam = famille(id);
  if (zone === "corps") {
    if (fam === "gabriel")
      return (
        <>
          {[-1, 1].map((s) => (
            <Bloc key={s} p={[s * 0.22, 0.42, 0.245]} s={[0.3, 0.8, 0.03]} c={BORD} t={t} />
          ))}
          <Bloc p={[0, 0.5, -0.245]} s={[0.9, 0.96, 0.03]} c={BORD_F} t={t} />
          <Bloc p={[0, 0.03, 0.0]} s={[0.94, 0.08, 0.48]} c={BORD_F} t={t} />
          {[0.64, 0.42, 0.2].map((y) => (
            <Bloc key={y} p={[0.0, y, 0.262]} s={[0.07, 0.07, 0.03]} c={OR} t={t} />
          ))}
          {[-1, 1].map((s) => (
            <Bloc key={s} p={[s * 0.11, 0.93, 0.26]} s={[0.17, 0.15, 0.05]} c="#3A0C18" t={t} r={[0, 0, s * 0.18]} />
          ))}
          <Bloc p={[0, 0.93, 0.275]} s={[0.07, 0.1, 0.05]} c="#6B1A2B" t={t} />
          <Bloc p={[-0.27, 0.72, 0.262]} s={[0.17, 0.06, 0.02]} c={OR} t={t} />
          <Bloc p={[0.2, 0.2, 0.262]} s={[0.22, 0.025, 0.02]} c={OR} t={t} />
        </>
      );
    if (fam === "paul")
      return (
        <>
          <Bloc p={[0, 0.74, 0.245]} s={[0.24, 0.46, 0.03]} c="#F2EEE4" t={t} />
          {[-1, 1].map((s) => (
            <Bloc key={s} p={[s * 0.21, 0.66, 0.255]} s={[0.17, 0.62, 0.03]} c="#8C919A" t={t} r={[0, 0, s * -0.2]} />
          ))}
          <Bloc p={[0, 0.58, 0.272]} s={[0.075, 0.62, 0.03]} c={BORD} t={t} />
          <Bloc p={[0, 0.9, 0.272]} s={[0.12, 0.09, 0.04]} c={BORD} t={t} />
          <Bloc p={[0.3, 0.64, 0.262]} s={[0.12, 0.09, 0.03]} c="#F4F0E6" t={t} />
          <Bloc p={[-0.26, 0.22, 0.262]} s={[0.24, 0.025, 0.02]} c={OR} t={t} />
          <Bloc p={[-0.36, 0.16, 0.262]} s={[0.1, 0.1, 0.03]} c={OR} t={t} />
          <Bloc p={[0, 0.03, 0.0]} s={[0.94, 0.08, 0.48]} c="#4A4E57" t={t} />
        </>
      );
    if (fam === "serveur")
      return (
        <>
          <Bloc p={[0, 0.42, 0.245]} s={[0.7, 0.8, 0.03]} c="#17171C" t={t} />
          <Bloc p={[0, 0.94, 0.26]} s={[0.26, 0.1, 0.04]} c="#17171C" t={t} />
          <Bloc p={[0, 0.0, 0.0]} s={[0.96, 0.2, 0.5]} c="#F4EFE4" t={t} />
        </>
      );
  }
  return null;
};

type Lite = { id: string; a: Acteur };

/** Fait suivre à un objet l'orientation du torse (compense l'angle du bras et du coude) : la clé pend, la fiche reste verticale. */
const Comp: React.FC<{ m: Membre; children: React.ReactNode }> = ({ m, children }) => <group rotation={[-((m.x ?? 0) + (m.pli ?? 0)), 0, 0]}>{children}</group>;

function mains(id: string, a: Acteur, T: number, ev: Record<string, number>, t: Teinte): { mainD: React.ReactNode; mainG: React.ReactNode } {
  const o = a.objet;
  let mainD: React.ReactNode;
  let mainG: React.ReactNode;
  const pose = a.pose;
  if (id === "paul") {
    if (o === "cle") mainD = <Comp m={pose.brasD}><Cle31 t={t} s={0.8} brille={0.5} T={T} /></Comp>;
    if (o === "fiche") mainD = <Comp m={pose.brasD}><group position={[0.5, 0.6, 0.05]}><Fiche3D s={0.62} /></group></Comp>;
    if (T >= ev.pleure - 0.35 && T < ev.cave - 0.3 && !(T >= ev.ascFerme + 0.5)) mainG = <Mouchoir t={t} />;
    else if (T >= ev.pleure - 0.35 && T < ev.ascFerme + 0.5) mainG = <Mouchoir t={t} />;
  } else if (id === "gabriel") {
    if (o === "cle") {
      // la clé suit l'avant-bras : posée dans la main gauche, pointe en avant
      mainG = <group rotation={[0, 0, 0]}><Cle31 t={t} s={0.75} brille={0.35} T={T} /></group>;
    }
    if (o === "fiche") {
      if (T < ev.nom - 0.1) mainD = <Comp m={pose.brasD}><group position={[0.45, 0.55, 0.1]}><Fiche3D s={0.6} /></group></Comp>;
      else mainG = <Comp m={pose.brasG}><group position={[0.0, 0.2, 0.1]}><Fiche3D s={0.45} /></group></Comp>;
    }
    if (o === "lettre") {
      const serre = T >= ev.l3 + 0.3;
      mainD = <Comp m={pose.brasD}><group position={serre ? [0.3, -0.12, 0.22] : [0.38, 0.45, 0.14]}><Lettre3D s={serre ? 0.3 : 0.36} rev={[0, 0, 0]} /></group></Comp>;
    }
  } else if (id === "serveur") {
    mainD = <Comp m={pose.brasD}><group position={[0.5, 0.15, 0.25]}><Plateau t={t} /></group></Comp>;
  }
  return { mainD, mainG };
}

export const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number; ev: Record<string, number> }> = ({ l, frame, t, T, ev }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const { mainD, mainG } = mains(id, a, T, ev, t);
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx} mainD={mainD} mainG={mainG}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" />
        </group>
      </group>
    </Avatar>
  );
};

/** Acteurs d'un lieu (tels que dessinés). */
export function acteursDe(data: DonneesConte, T: number, cam: V3, lieu: (p: V3) => boolean, portee: number) {
  return visibles(data, T, cam, portee)
    .filter((v) => lieu(v.a.p))
    .map(({ id, d }) => {
      const a = acteurAff(data, id, T) as Acteur;
      return { id, a, d };
    })
    .filter((x) => x.a.p[0] < 2000);
}
export const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; ev: Record<string, number>; t: Teinte; yOmbre?: number; oOmbre?: number }> = ({ liste, frame, T, ev, t, yOmbre = 0.06, oOmbre = 0.4 }) => (
  <>
    {liste.map(({ id, a, d }) => (
      <group key={id}>
        <Perso l={{ id, a }} frame={frame} T={T} t={t} ev={ev} />
        {d < 70 && a.rx === 0 && a.pose.y !== undefined && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + yOmbre} r={0.85 * a.echelle} o={oOmbre} etire={1.2} />}
      </group>
    ))}
  </>
);
void [E_GAB, E_PAUL];
