/**
 * « Règle n°3 » — personnages dessinés : poses retouchées instant par instant (garçon, mère du souvenir, conseillers, voisins), accessoires aplats (écharpe lavande,
 * bonnet, chignon, canne, panier), bouche qui parle (patch de peau + bouche sombre) et opacité de souvenir. `acteurAff` donne l'acteur tel qu'il est dessiné :
 * les caméras et la statue (cibles des mains) visent celui-là.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, teinter, type Pose, type Teinte } from "../../avatar";
import type { Emotion } from "../../textures";
import { Ombre, visibles, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { E_GAR, H_BANC, H_CHAISE, H_MARCHE, NORD } from "./histoire";
import { ouverture, type Parole } from "./etat";
import {
  melPose, poseAssisCalme, poseBancGar, poseBouche, poseChut, poseJette, poseLacet, poseMarche, poseRepos, poseSaisi, poseSerre, poseSousMain, poseTient, poseToux, poseVote,
} from "./poses";

export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; opacite?: number };
export type DonneesStatueConte = DonneesConte & { paroles: Parole[]; parolesGar: Parole[]; parolesMere: Parole[]; parolesVoisins: Parole[] };

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.04 && d < 2.6;
}
const dans = (T: number, a: number, b: number) => T >= a && T < b;
/** Lacet (pose.tete[0]) pour regarder vers (x, z) depuis l'acteur. */
function regardeVers(a: Acteur, x: number, z: number, max = 0.9): number {
  const capv = Math.atan2(x - a.p[0], z - a.p[2]);
  let d = capv - a.ry;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return Math.max(-max, Math.min(max, d));
}

// ------------------------------------------------------------------ Retouches
function retoucheGar(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine * 10;
  const r: Retouche = {};
  const e = a.echelle;
  // émotions : rire puis larmes dans les bras
  if (T >= ev.ouvreA && T < ev.embA + 0.5) r.emotion = "sourire";
  else if (T >= ev.embA + 0.5 && T < ev.s10) r.emotion = "larmes";
  else if (dans(T, ev.toutDit, ev.mots9 + 1.4)) r.emotion = "sourire";
  else if (dans(T, ev.mots9 + 1.4, ev.ouvreA)) r.emotion = "larmes";
  else if (dans(T, ev.g2A, ev.g2B + 1)) r.emotion = "larmes";
  else if (dans(T, ev.g1A - 0.2, ev.s7)) r.emotion = "surpris";
  else if (dans(T, ev.s7, ev.s7 + 1.4)) r.emotion = "larmes";
  if (mv && T < ev.elleDit - 0.2) return r;
  if (dans(T, ev.s3, ev.elleDit - 0.1)) {
    // assis sur le banc : le regard monte vers la statue ; il se tourne vers les voisins qui le sermonnent
    const seated = a.pose.y !== undefined && a.pose.y < -0.3;
    if (!seated) return r;
    let haut = -0.32;
    if (T >= ev.doigtA - 0.3) haut = -0.5;
    let lacet = 0;
    if (dans(T, ev.taistoi - 0.1, ev.taistoi + 0.55)) lacet = 0.85 * k01(T, ev.taistoi - 0.1, ev.taistoi + 0.1);
    else if (dans(T, ev.taistoi + 0.55, ev.levres - 0.1)) lacet = -0.85 * k01(T, ev.taistoi + 0.55, ev.taistoi + 0.75);
    if (dans(T, ev.taistoi - 0.1, ev.levres - 0.1)) haut = 0.05;
    if (dans(T, ev.chaque - 0.1, ev.s4 - 0.1)) haut = -0.28 + 0.1 * Math.sin(T * 0.8);
    r.pose = poseBancGar(T, H_BANC / e, g, haut, lacet);
    return r;
  }
  if (dans(T, ev.elleDit - 0.1, ev.s8 - 0.5)) {
    r.pose = poseSaisi(T, g, -0.5);
    return r;
  }
  if (dans(T, ev.s8 - 0.5, ev.mainA - 0.3)) {
    r.pose = poseSaisi(T, g, -0.55);
    return r;
  }
  if (dans(T, ev.mainA - 0.3, ev.embA - 0.1)) {
    r.pose = poseSousMain(T, g);
    return r;
  }
  if (dans(T, ev.embA - 0.1, ev.embA + 0.45)) {
    r.pose = poseJette(T, k01(T, ev.embA - 0.1, ev.embA + 0.15), g);
    return r;
  }
  if (dans(T, ev.embA + 0.45, ev.s10 - 0.12)) {
    r.pose = poseSerre(T, g);
    return r;
  }
  if (T >= ev.s10 - 0.12) {
    r.pose = poseMarche(T, H_MARCHE / e, g);
    if (!r.emotion) r.emotion = "apaise";
    return r;
  }
  return r;
}

function retoucheMere(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine * 10;
  const r: Retouche = { opacite: 0.78 };
  // elle tient le parchemin dans la salle du conseil
  if (dans(T, ev.regle7 - 0.05, ev.annee - 0.3)) {
    r.pose = { ...poseTient(T, g, 0.25), tete: [0, 0.02] };
    r.emotion = T >= ev.voter ? "sourire" : "resolu";
    return r;
  }
  if (T >= ev.annee - 0.05) {
    // pâle, voûtée, elle tousse, puis s'éloigne en serrant son écharpe
    const k = k01(T, ev.annee, ev.annee + 0.4) * (1 - k01(T, ev.malade + 0.15, ev.malade + 0.6));
    if (!mv) r.pose = poseToux(T, g, k);
    else r.pose = { ...a.pose, torse: 0.15, tete: [0, 0.25], brasD: { x: -1.3, z: -0.25, pli: -2.1 } };
    r.emotion = "triste";
    return r;
  }
  if (mv) return { ...r, pose: { ...a.pose, tete: [0, -0.15] } };
  // devant la statue : elle lève les yeux, puis s'accroupit « pour son lacet »
  if (T < ev.lacet - 0.75) r.pose = { ...poseRepos(T, g), tete: [0, -0.25] };
  else {
    r.pose = poseLacet(T, k01(T, ev.lacet - 0.75, ev.lacet - 0.2), g);
    r.emotion = "apaise";
  }
  return r;
}

function retoucheConseil(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const i = Number(id.slice(2));
  const g = a.graine * 10;
  const h = H_CHAISE / a.echelle;
  const dec = ev.voter + 0.1 + ((i * 3) % 5) * 0.11;
  const k = k01(T, dec, dec + 0.4) * (T < ev.annee - 0.5 ? 1 : 0.0);
  return { pose: k > 0 ? poseVote(T, h, k, g) : poseAssisCalme(T, h, g), opacite: 0.62 };
}

function retoucheVoisin(id: string, a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine * 10;
  if (id === "voisV" || id === "voisD") {
    if (!mv && T >= ev.s5) return { pose: poseChut(T, g, k01(T, ev.taistoi - 0.45, ev.taistoi - 0.1) * (1 - k01(T, ev.levres + 0.2, ev.levres + 0.6))), emotion: T >= ev.taistoi - 0.1 && T < ev.levres ? "colere" : "inquiet" };
    if (mv) return { pose: poseBouche(a.pose, T, g), emotion: "inquiet" };
    return {};
  }
  if (mv) return { pose: poseBouche(a.pose, T, g) };
  return {};
}

export function retouche(id: string, a: Acteur, T: number, data: DonneesConte): Retouche {
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  if (id === "gar") return retoucheGar(a, T, ev, mv);
  if (id === "mere") return retoucheMere(a, T, ev, mv);
  if (id.startsWith("cs")) return retoucheConseil(id, a, T, ev);
  return retoucheVoisin(id, a, T, ev, mv);
}

/** Acteur tel qu'il est dessiné (cap, pose, objet, regard retouchés). */
export type ActeurAff = Acteur & { opacite: number };
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const r = retouche(id, a, T, data);
  return {
    ...a,
    ry: r.ry ?? a.ry,
    pose: r.pose ?? a.pose,
    emotion: r.emotion ?? a.emotion,
    objet: r.objet !== undefined ? r.objet : a.objet,
    opacite: r.opacite ?? (a.fantome ? 0.5 : 1),
  };
}

// ------------------------------------------------------------------ Accessoires
const LAV = "#B79DE8";
const LAV_F = "#9C82CE";
type Famille = "gar" | "mere" | "vieux" | "dame" | "presse" | "autre";
const famille = (id: string): Famille => (id === "gar" ? "gar" : id === "mere" ? "mere" : id === "vieux" || id === "voisV" ? "vieux" : id === "dame" || id === "voisD" ? "dame" : id === "presse" ? "presse" : "autre");

const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" }> = ({ id, t, zone }) => {
  const fam = famille(id);
  if (zone === "corps") {
    if (fam === "gar") return (
      <>
        {/* manteau marine : boutons, ourlet, poches */}
        <Bloc p={[0, 0.02, 0]} s={[0.98, 0.14, 0.52]} c="#243260" t={t} />
        {[0.78, 0.55, 0.32].map((y) => (
          <Bloc key={y} p={[0.12, y, 0.245]} s={[0.07, 0.07, 0.03]} c="#E6C06A" t={t} />
        ))}
        <Bloc p={[0.0, 0.46, 0.24]} s={[0.05, 0.92, 0.03]} c="#1E2A52" t={t} />
        {/* grande écharpe lavande de sa mère : tour de cou épais et deux pans qui pendent */}
        <Bloc p={[0, 1.02, 0.0]} s={[1.08, 0.3, 0.7]} c={LAV} t={t} />
        <Bloc p={[0, 0.9, 0.2]} s={[0.96, 0.1, 0.3]} c={LAV_F} t={t} />
        <Bloc p={[0.22, 0.52, 0.275]} s={[0.3, 0.92, 0.06]} c={LAV} t={t} />
        <Bloc p={[0.22, 0.1, 0.28]} s={[0.3, 0.1, 0.07]} c={LAV_F} t={t} />
        <Bloc p={[-0.24, 0.5, -0.27]} s={[0.3, 0.9, 0.05]} c={LAV} t={t} />
      </>
    );
    if (fam === "mere") return (
      <>
        <Bloc p={[0, -0.3, 0]} s={[1.06, 0.9, 0.62]} c="#6E2F5E" t={t} />
        <Bloc p={[0, -0.72, 0]} s={[1.14, 0.12, 0.68]} c="#5A234C" t={t} />
        {[0.78, 0.55, 0.32].map((y) => (
          <Bloc key={y} p={[0.1, y, 0.245]} s={[0.07, 0.07, 0.03]} c="#E6C06A" t={t} />
        ))}
        {/* écharpe lavande : elle la passera à son fils */}
        <Bloc p={[0, 1.02, 0.0]} s={[1.0, 0.26, 0.66]} c={LAV} t={t} />
        <Bloc p={[0.2, 0.56, 0.275]} s={[0.26, 0.82, 0.06]} c={LAV} t={t} />
        <Bloc p={[0.2, 0.15, 0.28]} s={[0.26, 0.08, 0.07]} c={LAV_F} t={t} />
      </>
    );
    if (fam === "vieux") return <Bloc p={[0, 0.5, 0.245]} s={[0.1, 0.94, 0.03]} c="#6A5E4E" t={t} />;
    if (fam === "dame") return (
      <>
        <Bloc p={[0, -0.34, 0]} s={[1.06, 0.8, 0.62]} c="#B8754A" t={t} />
        <Bloc p={[0, 0.9, 0.0]} s={[1.06, 0.2, 0.62]} c="#E7D3A8" t={t} />
        <Bloc p={[0, 0.7, 0.26]} s={[0.4, 0.5, 0.03]} c="#E7D3A8" t={t} r={[0, 0, 0.5]} />
      </>
    );
    if (fam === "presse") return <Bloc p={[0, 0.82, 0.245]} s={[0.12, 0.4, 0.03]} c="#B33A3A" t={t} />;
    return null;
  }
  // tête : l'origine est le pivot de la tête, le visage est à z ≈ 0,4
  if (fam === "gar") return (
    <>
      {/* bonnet moutarde à pompon */}
      <Bloc p={[0, 0.96, -0.01]} s={[0.98, 0.36, 0.96]} c="#E0A83A" t={t} />
      <Bloc p={[0, 0.8, -0.01]} s={[1.0, 0.16, 0.98]} c="#C48A22" t={t} />
      <Bloc p={[0, 1.22, -0.02]} s={[0.26, 0.2, 0.26]} c="#F4D27A" t={t} />
      <Bloc p={[0, 0.5, -0.44]} s={[0.9, 0.62, 0.12]} c="#6B4A33" t={t} />
    </>
  );
  if (fam === "mere") return (
    <>
      <Bloc p={[0, 1.0, -0.26]} s={[0.46, 0.34, 0.42]} c="#5A3E30" t={t} />
      <Bloc p={[0, 1.2, -0.26]} s={[0.26, 0.1, 0.24]} c="#5A3E30" t={t} />
      <Bloc p={[0, 0.5, -0.44]} s={[0.9, 0.62, 0.12]} c="#5A3E30" t={t} />
    </>
  );
  if (fam === "vieux") return (
    <>
      <Bloc p={[0, 0.96, 0]} s={[0.7, 0.16, 0.7]} c="#6A5A48" t={t} />
      <Bloc p={[0, 0.88, 0]} s={[1.14, 0.06, 1.14]} c="#6A5A48" t={t} />
      <Bloc p={[0, 0.14, 0.4]} s={[0.54, 0.28, 0.08]} c="#E6E2D8" t={t} />
    </>
  );
  if (fam === "dame") return (
    <>
      <Bloc p={[0, 1.02, -0.26]} s={[0.46, 0.34, 0.42]} c="#8C8C94" t={t} />
      <Bloc p={[0, 0.5, -0.44]} s={[0.9, 0.62, 0.12]} c="#8C8C94" t={t} />
    </>
  );
  return null;
};

/** Bouche qui parle : patch de peau qui masque la bouche du décalque, et bouche sombre plus ou moins ouverte. */
const BoucheParle: React.FC<{ o: number; peau: string; t: Teinte }> = ({ o, peau, t }) => {
  if (o < 0.18) return null;
  const c = teinter(peau, t);
  const w = 0.12 + 0.045 * o;
  const h = 0.025 + 0.05 * o;
  return (
    <>
      <mesh position={[0, 0.2, 0.409]} renderOrder={8}>
        <planeGeometry args={[0.4, 0.2]} />
        <meshBasicMaterial color={c} />
      </mesh>
      <mesh position={[0, 0.2, 0.412]} renderOrder={9}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={new THREE.Color(0.17 * t[0], 0.08 * t[1], 0.1 * t[2])} />
      </mesh>
    </>
  );
};

const Canne: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.45, 0.1]} s={[0.09, 1.3, 0.09]} c="#7A5230" t={t} />
    <Bloc p={[0, 0.2, 0.1]} s={[0.1, 0.12, 0.3]} c="#7A5230" t={t} />
  </>
);
const Panier: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.28, 0.05]} s={[0.78, 0.46, 0.5]} c="#C79A5E" t={t} />
    <Bloc p={[0, -0.02, 0.05]} s={[0.84, 0.06, 0.56]} c="#A97C42" t={t} />
    <Bloc p={[0, 0.22, 0.05]} s={[0.1, 0.5, 0.1]} c="#A97C42" t={t} />
    <Bloc p={[0, -0.12, 0.05]} s={[0.5, 0.2, 0.36]} c="#9BB86A" t={t} />
  </>
);

export type Lite = { id: string; a: ActeurAff; bouche: number };
export const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number }> = ({ l, frame, t, T }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const fam = famille(id);
  const mainG = fam === "vieux" ? <Canne t={t} /> : fam === "dame" ? <Panier t={t} /> : undefined;
  void T;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={a.opacite} rx={a.rx} mainG={mainG}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" />
          <BoucheParle o={l.bouche} peau={a.tenue.peau} t={t} />
        </group>
      </group>
    </Avatar>
  );
};

/** Ouverture de bouche d'un personnage à l'instant T. */
export function boucheDe(id: string, T: number, data: DonneesStatueConte): number {
  if (id === "gar") return ouverture(T, data.parolesGar);
  if (id === "mere") return ouverture(T, data.parolesMere);
  if (id === "voisV" || id === "voisD") return ouverture(T, data.parolesVoisins);
  return 0;
}

/** Acteurs visibles depuis la caméra (tels que dessinés). */
export function acteursDe(data: DonneesStatueConte, T: number, cam: V3, portee: number) {
  return visibles(data, T, cam, portee)
    .map(({ id, d }) => {
      const a = acteurAff(data, id, T) as ActeurAff;
      return { id, a, d, bouche: boucheDe(id, T, data) };
    })
    .filter((x) => x.a.p[2] > -300);
}
export const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; teinte: (p: V3) => Teinte; yOmbre?: number }> = ({ liste, frame, T, teinte, yOmbre = 0.04 }) => (
  <>
    {liste.map(({ id, a, d, bouche }) => (
      <group key={id}>
        <Perso l={{ id, a, bouche }} frame={frame} T={T} t={teinte(a.p)} />
        {d < 80 && a.rx === 0 && a.opacite > 0.3 && <Ombre x={a.p[0]} z={a.p[2]} y={(a.pose.y ?? 0) < -0.3 ? 0.14 : a.p[1] + yOmbre} r={0.8 * a.echelle} o={0.36 * Math.min(1, a.opacite)} etire={1.25} />}
      </group>
    ))}
  </>
);
void [NORD, E_GAR, melPose, regardeVers];
