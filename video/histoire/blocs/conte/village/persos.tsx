/**
 * « Dans ce village… » — personnages dessinés : poses retouchées instant par instant (narrateur, mère, boulanger, Odile, maire, villageois, bambin, souvenirs),
 * accessoires en aplats (parka moutarde, tresse, toque, châle, écharpe tricolore, moustache…), yeux fermés (« dort ») pendant le gel, larmes.
 * LE GEL : chaque villageois a son horloge (voir temps.ts). `Tp` pilote sa position (il garde sa place mi-foulée et reprend sa route au dégel), `Te` pilote
 * ses poses (la respiration et le geste s'arrêtent d'eux-mêmes). `acteurAff` donne l'acteur tel qu'il est dessiné : les caméras doivent viser celui-là.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import type { Emotion } from "../../textures";
import { Ombre, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { Carafe, Cuillere, Panier, Papier, Pelote } from "./objets";
import { ryVers, FEN_M, E_GAR, STALL } from "./histoire";
import { etatGel, fenetres, type EtatGel, type Fenetre } from "./temps";
import {
  poseAutour, poseBancAssis, poseBebe, poseCoeur, poseCuillere, poseEtreint, poseEvier, poseExamine, poseFenetre, poseGenou, poseGenoux, poseJoue, poseMarchePorte, poseOuvre,
  poseRaide, poseRegardeHaut, poseRepos, poseSalueHaut, poseSanglote, poseTable, poseTricote, poseVerse, poseCeremonie,
} from "./poses";

export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; complet?: boolean };
export type ActeurAff = Acteur & { gel: EtatGel; yeuxFermes: boolean; larmes: number };

const dans = (T: number, a: number, b: number) => T >= a && T < b;
const FEN = new WeakMap<object, Fenetre[]>();
function fenDe(data: DonneesConte): Fenetre[] {
  let f = FEN.get(data.ev);
  if (!f) {
    f = fenetres(data.ev);
    FEN.set(data.ev, f);
  }
  return f;
}
export const fenetresDe = fenDe;

function enMarche(data: DonneesConte, id: string, Tp: number): boolean {
  const a = data.acteur(id, Tp - 0.05);
  const b = data.acteur(id, Tp + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.03 && d < 2.6;
}
const assis = (a: Acteur) => a.pose.jambeG.x < -1.0 || (a.pose.y ?? 0) < -0.3;
/** Garde les jambes (assis / debout / en marche) et prend torse, tête et bras du rôle. */
const brasDe = (a: Acteur, r: Pose, tete = true): Pose => ({ ...a.pose, torse: r.torse ?? a.pose.torse, tete: tete ? r.tete : a.pose.tete, brasG: r.brasG, brasD: r.brasD });

// ------------------------------------------------------------------ Rôles
type Ctx = { a: Acteur; T: number; Te: number; ev: Record<string, number>; mv: boolean; gel: EtatGel; g: number };

function roleGar(c: Ctx): Retouche {
  const { a, T, Te, ev, mv, g } = c;
  const r: Retouche = {};
  if (mv) {
    r.emotion = T >= ev.s8 && T < ev.rouvert + 1 ? "larmes" : T >= ev.rouvert + 1 ? "apaise" : "curieux";
    return r;
  }
  if (dans(T, ev.carafe - 0.1, ev.voisine - 0.15)) {
    r.pose = { ...poseRepos(Te, g), tete: [0.5 * Math.sin(Math.min(1, (T - ev.carafe) * 2)), -0.2] };
  } else if (dans(T, ev.sanglote - 0.3, ev.s5)) {
    r.pose = { ...poseRegardeHaut(Te, g), tete: [Math.sin(T * 1.4) * 0.8, -0.25] };
    r.emotion = "inquiet";
  } else if (dans(T, ev.s5 - 0.1, ev.depuis - 0.1)) {
    r.pose = poseRaide(Te, g);
    r.emotion = "neutre";
  } else if (dans(T, ev.depuis - 0.1, ev.matin - 0.1)) {
    r.pose = { ...poseTable(Te, g, 0.22), y: a.pose.y };
    r.emotion = "triste";
  } else if (dans(T, ev.s6 - 0.1, ev.maire - 0.12)) r.pose = poseAutour(Te, g);
  else if (dans(T, ev.maire - 0.12, ev.odile - 0.12)) {
    r.pose = poseExamine(Te, g);
    r.emotion = "curieux";
  } else if (dans(T, ev.odile - 0.12, ev.personne - 0.4)) {
    r.pose = poseExamine(Te, g);
    r.emotion = "curieux";
  } else if (dans(T, ev.personne - 0.4, ev.s7)) {
    r.pose = { ...poseRepos(Te, g), tete: [0, 0.35] };
    r.emotion = "triste";
  } else if (dans(T, ev.s7, ev.s8)) {
    const k = k01(T, ev.touche - 0.35, ev.touche + 0.25);
    if (T < ev.chaud - 0.1) r.pose = { ...poseRepos(Te, g), tete: [0, -0.02] };
    else r.pose = poseJoue(Te, k, g);
    r.emotion = T >= ev.trempee ? "larmes" : T >= ev.chaud ? "surpris" : T >= ev.yeux7 ? "inquiet" : "triste";
  } else if (dans(T, ev.s8, ev.tombe - 0.1)) {
    r.pose = T < ev.celui ? poseJoue(Te, 1, g) : { ...poseRepos(Te, g), tete: [0, 0.3] };
    r.emotion = "larmes";
  } else if (dans(T, ev.tombe - 0.1, ev.rouvert + 1.0)) {
    const k = k01(T, ev.tombe, ev.genoux + 0.3) * (1 - k01(T, ev.rouvert + 0.3, ev.rouvert + 0.95));
    const sang = k01(T, ev.pleure9 - 0.3, ev.pleure9 + 0.2) * (1 - k01(T, ev.bout + 0.2, ev.bout + 1.0));
    const kneel = melPose(poseGenoux(Te, k, g), poseSanglote(Te, k, g), sang);
    r.pose = k > 0.02 ? kneel : poseRepos(Te, g);
    r.emotion = T >= ev.tue ? "apaise" : "larmes";
  } else if (T >= ev.rouvert + 1.0) {
    const k = k01(T, ev.bras + 0.15, ev.bras + 0.6);
    r.pose = k > 0.01 ? poseEtreint(Te, k, 2.5) : poseRepos(Te, g);
    r.emotion = T >= ev.bras ? "larmes" : "apaise";
  }
  return r;
}

function roleMere(c: Ctx): Retouche {
  const { a, T, Te, ev, mv, g } = c;
  const r: Retouche = {};
  if (T < ev.s10 - 0.1) {
    r.pose = melPose(poseEvier(Te, g), poseFenetre(Te, g), k01(Te, ev.fige3 + 0.2, ev.fige3 + 1.2));
    r.emotion = T >= ev.s7 - 0.2 ? "triste" : "neutre";
    return r;
  }
  if (mv) {
    r.emotion = "larmes";
    return r;
  }
  const k = k01(T, ev.bras - 0.45, ev.bras + 0.2);
  const k2 = k01(T, ev.bras + 0.15, ev.bras + 0.6);
  r.pose = k2 > 0.01 ? poseEtreint(Te, k2, 0.5) : poseOuvre(Te, k, g);
  r.emotion = "larmes";
  void a;
  return r;
}

function roleVillage(id: string, c: Ctx): Retouche {
  const { a, T, Te, ev, mv, g } = c;
  const r: Retouche = {};
  const sit = assis(a);
  const enCercle = T >= ev.cercle;
  if (id === "bou") {
    r.pose = poseVerse(Te, g);
    r.objet = "carafe";
  } else if (id === "odi") {
    if (T >= ev.odile - 0.6 || enCercle) {
      r.pose = sit ? brasDe(a, poseCoeur(Te, g)) : poseCoeur(Te, g);
      r.objet = "";
      r.emotion = "triste";
    } else {
      r.pose = sit ? brasDe(a, poseTricote(Te, g), true) : poseRepos(Te, g);
      r.objet = "pelote";
    }
  } else if (id === "mai") {
    if (mv) {
      r.pose = { ...a.pose, brasG: { x: -1.15, z: 0.3, pli: -1.3 }, brasD: { x: -1.15, z: -0.3, pli: -1.3 }, tete: [0, 0.4] };
      r.objet = "papier";
    } else {
      r.pose = enCercle ? { ...poseRepos(Te, g), ...{ brasD: poseCuillere(Te, g).brasD, brasG: poseCuillere(Te, g).brasG } } : poseRepos(Te, g);
      r.objet = enCercle ? "cuillere" : "papier";
    }
  } else if (id === "mair") {
    r.pose = brasDe(a, poseCuillere(Te, g));
    r.objet = "cuillere";
  } else if (id === "voi") {
    r.pose = poseSalueHaut(Te, g);
  } else if (id === "v1") {
    r.objet = "panier";
    if (mv) r.pose = { ...a.pose, brasG: poseMarchePorte(0.5).brasG, brasD: poseMarchePorte(0.5).brasD };
    else r.pose = enCercle ? brasDe(a, poseMarchePorte(0.3), false) : poseRepos(Te, g);
  } else if (id === "v3") r.pose = poseSalueHaut(Te, g + 1);
  else if (id === "v4") r.pose = poseRegardeHaut(Te, g);
  else if (id === "v6") r.pose = poseCoeur(Te, g);
  else if (id === "enf") {
    if (!enCercle) {
      r.pose = poseGenou(Te, g);
      r.complet = true;
    } else r.pose = poseRepos(Te, g);
    r.emotion = "triste";
  } else if (id === "xbam") {
    r.pose = poseBebe(Te, g);
    r.emotion = "larmes";
  } else if (id === "xm") {
    r.pose = { ...poseRaide(Te, g), tete: [-0.55, 0.25] };
  } else if (id === "xk") {
    r.pose = poseEvier(Te, g);
  } else if (id.startsWith("x")) {
    r.pose = { ...poseRaide(Te, g), tete: [0, 0.22 + Math.sin(g) * 0.05] };
  } else if (!mv) r.pose = poseRepos(Te, g);
  if (mv && !r.pose) r.pose = a.pose;
  void ev;
  void poseBancAssis;
  void poseCeremonie;
  return r;
}

export function retouche(id: string, a: Acteur, T: number, Te: number, mv: boolean, gel: EtatGel, data: DonneesConte): Retouche {
  const ev = data.ev;
  const c: Ctx = { a, T, Te, ev, mv, gel, g: a.graine * 10 };
  if (id === "gar") return roleGar(c);
  if (id === "mere") return roleMere(c);
  return roleVillage(id, c);
}

/** Acteur tel qu'il est dessiné (position à l'horloge du villageois, pose retouchée, yeux fermés pendant le gel). */
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const fen = fenDe(data);
  const gel = etatGel(id, (tv) => data.acteur(id, tv)?.p ?? [0, 0, -420], T, fen);
  const a = data.acteur(id, gel.Tp);
  if (!a) return null;
  const mv = enMarche(data, id, gel.Tp);
  const r = retouche(id, a, T, gel.Te, mv, gel, data);
  let emotion: Emotion = r.emotion ?? a.emotion ?? "neutre";
  const yeuxFermes = gel.yeux;
  if (yeuxFermes) emotion = "dort";
  const larmes = id === "gar" || id === "xbam" || id === "mere" || id === "enf" ? 0 : 0;
  return {
    ...a,
    ry: r.ry ?? a.ry,
    pose: r.pose ?? a.pose,
    emotion,
    objet: r.objet !== undefined ? r.objet : a.objet,
    gel,
    yeuxFermes,
    larmes,
    sansClin: yeuxFermes ? true : a.sansClin,
  };
}

// ------------------------------------------------------------------ Accessoires
type Famille = "gar" | "mere" | "bou" | "odi" | "mai" | "voi" | "enf" | "bam" | "deuil" | "xm" | "autre";
const famille = (id: string): Famille => {
  if (id === "gar") return "gar";
  if (id === "mere" || id === "xk") return "mere";
  if (id === "xm") return "xm";
  if (id === "bou") return "bou";
  if (id === "odi") return "odi";
  if (id === "mai" || id === "mair") return "mai";
  if (id === "voi") return "voi";
  if (id === "enf") return "enf";
  if (id === "xbam") return "bam";
  if (/^x\d/.test(id)) return "deuil";
  return "autre";
};

const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" | "hanche"; T: number }> = ({ id, t, zone, T }) => {
  const fam = famille(id);
  if (zone === "hanche") {
    if (fam === "enf" && T < 59) return <Bloc p={[0.23, 0.02, 0.5]} s={[0.2, 0.2, 0.1]} c="#C0392B" t={t} />;
    return null;
  }
  if (zone === "corps") {
    if (fam === "gar") return (
      <>
        <Bloc p={[0, 0.02, 0]} s={[0.97, 0.12, 0.5]} c="#CC8A0E" t={t} />
        <Bloc p={[0, 0.98, -0.12]} s={[0.84, 0.28, 0.4]} c="#D79714" t={t} />
        <Bloc p={[0, 0.5, 0.245]} s={[0.07, 0.95, 0.03]} c="#7A5A1E" t={t} />
        {[-1, 1].map((s) => (
          <Bloc key={s} p={[s * 0.27, 0.16, 0.25]} s={[0.3, 0.22, 0.03]} c="#CC8A0E" t={t} />
        ))}
        <Bloc p={[0, 0.88, 0.245]} s={[0.46, 0.14, 0.03]} c="#F0B83A" t={t} />
      </>
    );
    if (fam === "mere") return (
      <>
        <Bloc p={[0, 0.5, 0.0]} s={[0.96, 1.0, 0.5]} c="#2F6B4A" t={t} />
        <Bloc p={[0, 0.5, 0.26]} s={[0.07, 1.0, 0.03]} c="#1F4A32" t={t} />
        {[0.78, 0.5, 0.22].map((y) => (
          <Bloc key={y} p={[0.12, y, 0.275]} s={[0.07, 0.07, 0.03]} c="#E8D8A8" t={t} />
        ))}
        <Bloc p={[0, 0.98, 0.0]} s={[0.62, 0.1, 0.5]} c="#3A8A5E" t={t} />
      </>
    );
    if (fam === "xm") return <Bloc p={[0, 0.98, 0.0]} s={[0.66, 0.1, 0.5]} c="#33333C" t={t} />;
    if (fam === "bou") return (
      <>
        <Bloc p={[0, 0.3, 0.12]} s={[1.02, 0.95, 0.62]} c="#F2EFE6" t={t} />
        <Bloc p={[0, 0.5, 0.0]} s={[0.96, 1.0, 0.5]} c="#F2EFE6" t={t} />
        <Bloc p={[0, 0.3, 0.45]} s={[0.76, 0.9, 0.04]} c="#FFFFFF" t={t} />
        <Bloc p={[0.2, 0.55, 0.47]} s={[0.2, 0.14, 0.02]} c="#E4D4B2" t={t} />
        <Bloc p={[0, 0.9, 0.25]} s={[0.12, 0.2, 0.05]} c="#C0392B" t={t} />
      </>
    );
    if (fam === "odi") return (
      <>
        <Bloc p={[0, 0.82, 0.0]} s={[1.08, 0.36, 0.58]} c="#7C4D8A" t={t} />
        <Bloc p={[0, 0.4, -0.27]} s={[0.98, 0.96, 0.1]} c="#7C4D8A" t={t} />
        <Bloc p={[0, 0.55, 0.28]} s={[0.4, 0.5, 0.05]} c="#7C4D8A" t={t} r={[0, 0, 0.5]} />
        <Bloc p={[0, 0.2, 0.3]} s={[0.56, 0.1, 0.03]} c="#A87CB8" t={t} />
      </>
    );
    if (fam === "mai") return (
      <>
        <Bloc p={[0, 0.3, 0.12]} s={[1.16, 0.96, 0.7]} c="#2F3B5E" t={t} />
        {[["#2F4FA0", -0.17], ["#F5F1E6", 0], ["#C93A32", 0.17]].map(([c, o]) => (
          <Bloc key={c as string} p={[o as number, 0.52, 0.47]} s={[0.17, 1.55, 0.04]} c={c as string} t={t} r={[0, 0, 0.62]} />
        ))}
        {[0.74, 0.5, 0.26].map((y) => (
          <Bloc key={y} p={[0.0, y - 0.1, 0.48]} s={[0.07, 0.07, 0.03]} c="#C9A24A" t={t} />
        ))}
      </>
    );
    if (fam === "voi") return <Bloc p={[0, 0.98, 0.0]} s={[0.66, 0.1, 0.5]} c="#E8D8A8" t={t} />;
    if (fam === "enf") return <Bloc p={[0, 0.3, 0.25]} s={[0.5, 0.3, 0.03]} c="#F2C94C" t={t} />;
    return null;
  }
  // tête : l'origine est le pivot de la tête, le visage est à z ≈ 0,4
  if (fam === "gar") return (
    <>
      {[[-0.26, 0.98, 0.1, 0.2], [0, 1.06, -0.06, -0.1], [0.24, 0.99, 0.12, -0.25], [0.1, 1.04, 0.2, 0.3]].map(([x, y, z, r], i) => (
        <Bloc key={i} p={[x, y - 0.1, z]} s={[0.18, 0.26, 0.18]} c="#33241A" t={t} r={[r * 0.5, 0, r]} />
      ))}
      <Bloc p={[0, 0.84, 0.36]} s={[0.78, 0.12, 0.1]} c="#33241A" t={t} />
    </>
  );
  if (fam === "mere") return (
    <>
      <Bloc p={[0, 0.5, -0.45]} s={[0.88, 0.62, 0.12]} c="#6B4226" t={t} />
      {/* la tresse brune qui descend dans le dos */}
      <Bloc p={[0, 0.0, -0.5]} s={[0.26, 0.5, 0.2]} c="#6B4226" t={t} />
      <Bloc p={[0, -0.5, -0.5]} s={[0.22, 0.5, 0.18]} c="#7A4A2A" t={t} />
      <Bloc p={[0, -0.9, -0.5]} s={[0.2, 0.3, 0.16]} c="#6B4226" t={t} />
      <Bloc p={[0, -1.1, -0.5]} s={[0.26, 0.1, 0.2]} c="#E85A6B" t={t} />
      <Bloc p={[0, 0.84, 0.38]} s={[0.84, 0.1, 0.1]} c="#6B4226" t={t} />
    </>
  );
  if (fam === "xm") return (
    <>
      <Bloc p={[0, 0.5, -0.45]} s={[0.88, 0.62, 0.12]} c="#6B4226" t={t} />
      <Bloc p={[0, 0.0, -0.5]} s={[0.26, 0.5, 0.2]} c="#6B4226" t={t} />
      <Bloc p={[0, 0.9, 0.0]} s={[1.0, 0.1, 1.0]} c="#1A1A20" t={t} />
    </>
  );
  if (fam === "bou") return (
    <>
      <Bloc p={[0, 0.9, 0]} s={[0.84, 0.16, 0.84]} c="#F5F1E6" t={t} />
      <Bloc p={[0, 1.12, 0]} s={[0.88, 0.34, 0.88]} c="#F5F1E6" t={t} />
      <Bloc p={[0.1, 1.34, 0.05]} s={[0.6, 0.18, 0.6]} c="#FFFFFF" t={t} />
      <Bloc p={[0, 0.22, 0.42]} s={[0.6, 0.1, 0.06]} c="#4A3A2E" t={t} />
      <Bloc p={[-0.28, 0.48, 0.42]} s={[0.16, 0.05, 0.04]} c="#FFFFFF" t={t} brut />
    </>
  );
  if (fam === "mai") return (
    <>
      <Bloc p={[0, 0.2, 0.43]} s={[0.64, 0.12, 0.06]} c="#2E2620" t={t} />
      <Bloc p={[-0.32, 0.17, 0.43]} s={[0.16, 0.1, 0.05]} c="#2E2620" t={t} />
      <Bloc p={[0.32, 0.17, 0.43]} s={[0.16, 0.1, 0.05]} c="#2E2620" t={t} />
      <Bloc p={[0, 0.9, 0]} s={[0.84, 0.14, 0.84]} c="#4A3A2E" t={t} />
    </>
  );
  if (fam === "voi") return (
    <>
      <Bloc p={[0, 0.86, -0.02]} s={[0.92, 0.24, 0.92]} c="#E8D8A8" t={t} />
      <Bloc p={[0, 0.5, -0.45]} s={[0.92, 0.62, 0.14]} c="#E8D8A8" t={t} />
    </>
  );
  if (fam === "odi") return (
    <>
      <Bloc p={[0, 1.18, -0.26]} s={[0.32, 0.12, 0.32]} c="#B5B5B5" t={t} />
    </>
  );
  if (fam === "deuil") return <Bloc p={[0, 0.9, 0.0]} s={[0.9, 0.12, 0.9]} c="#18181C" t={t} />;
  if (fam === "bam") return (
    <>
      <Bloc p={[0, 0.88, 0.0]} s={[0.84, 0.14, 0.84]} c="#B07A3E" t={t} />
      <Bloc p={[0, 1.0, 0.1]} s={[0.12, 0.18, 0.12]} c="#B07A3E" t={t} />
    </>
  );
  return null;
};

export type Lite = { id: string; a: ActeurAff };
export const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number }> = ({ l, frame, t, T }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const objet = a.objet ?? "";
  const mainD =
    objet === "carafe" ? <Carafe t={t} /> :
    objet === "cuillere" ? <Cuillere t={t} /> :
    objet === "panier" ? <Panier t={t} /> :
    objet === "papier" ? <Papier t={t} /> :
    objet === "pelote" ? <Pelote t={t} /> :
    undefined;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={1} rx={a.rx} mainD={mainD}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]}>
        <Accessoires id={id} t={t} zone="hanche" T={T} />
      </group>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" T={T} />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" T={T} />
        </group>
      </group>
    </Avatar>
  );
};

/** Acteurs visibles depuis la caméra (tels que dessinés : position à l'horloge du villageois). */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number) {
  const out: Array<{ id: string; a: ActeurAff; d: number }> = [];
  for (const h of data.habitants) {
    const a = acteurAff(data, h.id, T);
    if (!a || (Math.abs(a.p[2] + 420) < 0.5 && Math.abs(a.p[0]) < 0.5)) continue; // LOIN = rangé hors champ
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}
export const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; teinte: (p: V3, a: ActeurAff) => Teinte; yOmbre?: number; ombres?: boolean }> = ({ liste, frame, T, teinte, yOmbre = 0.1, ombres = true }) => (
  <>
    {liste.map(({ id, a, d }) => (
      <group key={id}>
        <Perso l={{ id, a }} frame={frame} t={teinte(a.p, a)} T={T} />
        {ombres && d < 90 && a.rx === 0 && a.p[1] < 0.6 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + yOmbre} r={0.85 * a.echelle} o={0.4} etire={1.3} />}
      </group>
    ))}
  </>
);
void [ryVers, FEN_M, E_GAR, STALL];
