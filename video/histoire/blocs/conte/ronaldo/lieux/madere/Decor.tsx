/**
 * Lieu « madere » (vidéo Ronaldo) — décor dynamique. Un seul des quatre décors est dessiné : celui où se trouve la caméra (voir histoire.ts).
 * Lumière (aube, petit matin froid, plein jour, heure dorée, coucher de soleil, averse puis or), personnages (jeu.ts), ballon, ferry,
 * volets de la fenêtre, télévision neigeuse, pièces, assiette, seau, mouettes, écume, reflets, cartons : tout est fonction du temps et des
 * instants clés, jamais du plan. Aucun logo, aucun numéro, aucune inscription (seuls les cartons prévus par la régie).
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, poseAssise, poseDebout, poseMarche, type Membre, type Pose, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { poseCourse, poseJoie } from "../../../../ville/anim";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import { FEN, FERRY, MAI, MAISON, SYM, TERRE, VES, Z_MER, decorDe } from "./histoire";
import { ballonR, ferryPos, persos, phaseJongle, type EtatPerso, type Objet } from "./jeu";
import { CUISINIERE, TABLE_M, TV, ferry, ile, maisonFam, survol, vestiaire } from "./monde";
import { Bloc, Carton, CielDeg, PointsFn, Pluie, texCielDeg, texTexte, texture } from "./outils";
import { PI, alea, apparait, k01, mel } from "./pure";

type Ev = Record<string, number>;
type P = { e: EtatConte; T: number; frame: number; data: DonneesConte };
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
const mix = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

// ------------------------------------------------------------------ Ambiance de l'île
export type Amb = { t: Teinte; ciel: [string, string, string, string]; cle: string; soleil: V3 | null; cs: string; pluie: number; or: number; mer: Teinte };
export function ambiance(T: number, ev: Ev): Amb {
  if (T < 27) return { t: [1.02, 0.86, 0.88], ciel: ["#34467A", "#8E82B0", "#F0A48C", "#FFD49C"], cle: "aube", soleil: [0.9, 0.07, 0.45], cs: "#FFB070", pluie: 0, or: 0, mer: [0.9, 0.82, 0.95] };
  if (T < 41) return { t: [0.8, 0.88, 1.03], ciel: ["#4E6E9E", "#90A8C8", "#D2DCE6", "#E8ECEE"], cle: "matin", soleil: null, cs: "#FFFFFF", pluie: 0, or: 0, mer: [0.78, 0.86, 1.0] };
  if (T < ev.md1_2001 - 0.3) return { t: [1.06, 1.03, 0.98], ciel: ["#2A72C4", "#64A6DE", "#B8DCF0", "#E2F2F6"], cle: "jour", soleil: null, cs: "#FFFFFF", pluie: 0, or: 0, mer: [1.05, 1.05, 1.05] };
  if (T < 300) return { t: [1.12, 0.95, 0.8], ciel: ["#36629E", "#8AA6C6", "#F2C68C", "#FAD69C"], cle: "dore", soleil: [-0.62, 0.13, 0.78], cs: "#FFC070", pluie: 0, or: 0, mer: [1.12, 1.0, 0.86] };
  const p0 = ev.md6_blessures - 0.25;
  const p1 = ev.md6_departs - 0.1;
  const gris = T >= p0 - 0.1 && T < p1 + 0.6 ? Math.min(k01(T, p0, p0 + 0.45), 1 - k01(T, p1, p1 + 0.55)) : 0;
  const or = T > ev.md6_finales ? k01(T, p1, p1 + 0.9) : 0;
  const couch: Teinte = [1.14, 0.8, 0.64];
  return {
    t: mix(mix(couch, [1.22, 0.92, 0.6], or * 0.6), [0.62, 0.64, 0.72], gris),
    ciel: gris > 0.5 ? ["#3A3E4C", "#5A5E6C", "#7A7C86", "#8A8A92"] : ["#2A2254", "#6E4A80", "#E8805A", "#FAB860"],
    cle: gris > 0.5 ? "gris" : "couchant",
    soleil: [-0.55, 0.09, 1.0],
    cs: "#FF9A50",
    pluie: gris,
    or,
    mer: mix([1.2, 0.86, 0.74], [0.7, 0.72, 0.8], gris),
  };
}

// ------------------------------------------------------------------ Poses
function marcheOuCourse(s: EtatPerso): Pose {
  const ph = (s.dist / Math.max(0.4, s.e)) * 2.86;
  return s.v > 2.3 * s.e ? poseCourse(ph * 0.78) : poseMarche(ph);
}
function poseDe(s: EtatPerso, T: number): Pose {
  switch (s.act) {
    case "auto":
      return marcheOuCourse(s);
    case "frappe": {
      const k = s.k;
      const sw = k < 0.55 ? mel(0, 0.75, k / 0.55) : mel(0.75, -1.35, Math.min(1, (k - 0.55) / 0.35));
      const pli = k < 0.55 ? mel(0.2, 1.5, k / 0.55) : mel(1.5, 0.1, Math.min(1, (k - 0.55) / 0.3));
      return { y: -0.06, torse: 0.08, tete: [0, 0.25], jambeG: mb(-0.12, 0.06, 0.3), jambeD: mb(sw, -0.02, pli), brasG: mb(-0.5, 0.75, -0.4), brasD: mb(0.45, -0.6, -0.3) };
    }
    case "plonge": {
      const k = Math.sin(PI * Math.min(1, s.k));
      return { y: -0.3 * k, torse: 0.5 * k, tete: [0, -0.1], jambeG: mb(-0.9 * k, 0.12, 0.5 * k), jambeD: mb(0.6 * k, 0.05, 0.9 * k), brasG: mb(-0.6, 0.9 * k, -0.3), brasD: mb(-0.3, -0.9 * k, -0.3) };
    }
    case "applaudit": {
      const c = Math.abs(Math.sin(T * 13));
      return { ...poseDebout(T, s.g), brasG: mb(-1.25, 0.2 + 0.25 * c, -0.7), brasD: mb(-1.25, -0.2 - 0.25 * c, -0.7), tete: [0, -0.05] };
    }
    case "pointe":
      return { ...poseDebout(T, s.g), brasD: mb(-1.85 + 0.06 * Math.sin(T * 3), -0.2, -0.05), tete: [0.1, -0.05] };
    case "assis":
      return poseAssise(T, s.h);
    case "assis_pointe":
      return { ...poseAssise(T, s.h), brasD: mb(-1.75 + 0.08 * Math.sin(T * 4), -0.15, -0.05), tete: [-0.35, 0] };
    case "tete_basse":
      return { ...poseDebout(T, s.g), torse: 0.08, tete: [0, 0.45] };
    case "regarde_haut":
      return { ...poseDebout(T, s.g), tete: [0, -0.55] };
    case "bras_croises":
      return { ...poseDebout(T, s.g), brasG: mb(-0.85, 0.55, -1.75), brasD: mb(-0.85, -0.55, -1.75) };
    case "joie":
      return poseJoie(T, Math.min(1, s.k * 4));
    case "jongle": {
      const f = phaseJongle(T, s.g);
      const lev = Math.max(0, 1 - Math.min(f, 1 - f) / 0.17);
      const h = 4 * f * (1 - f);
      return { ...poseDebout(T, s.g), y: -0.02, jambeD: mb(-0.95 * lev, 0.02, 0.55 * lev), jambeG: mb(0.05, 0.04, 0.1), brasG: mb(-0.35, 0.5, -0.2), brasD: mb(-0.3, -0.5, -0.2), tete: [0, 0.4 - 0.75 * h] };
    }
    case "cuisine":
      return { ...poseDebout(T, s.g), torse: 0.08, tete: [0, 0.32], brasG: mb(-1.2, 0.2, -0.6), brasD: mb(-1.3 + 0.18 * Math.sin(T * 6), -0.15 + 0.1 * Math.cos(T * 6), -0.7) };
    case "serpillere": {
      const b = Math.sin(T * 4.2);
      return { ...marcheOuCourse({ ...s, v: Math.max(s.v, 0) }), torse: 0.28, tete: [0, 0.35], brasD: mb(-0.75 + 0.3 * b, -0.25, -0.3), brasG: mb(-0.85 + 0.3 * b, 0.25, -0.45) };
    }
    case "salut": {
      const base = s.v > 0.35 ? marcheOuCourse(s) : poseDebout(T, s.g);
      return { ...base, brasD: mb(-2.75, -0.35 + 0.38 * Math.sin(T * 8 + s.g), -0.25), tete: [0, -0.12] };
    }
    case "etend":
      return { ...poseDebout(T, s.g), brasG: mb(-2.55, 0.2, -0.25), brasD: mb(-2.55 + 0.22 * Math.sin(T * 3), -0.2, -0.25), tete: [0, -0.35] };
    case "tenu": {
      const base = s.v > 0.35 ? marcheOuCourse(s) : poseDebout(T, s.g);
      return { ...base, brasG: mb(-1.15, 0.3, -0.95), brasD: mb(-1.15, -0.3, -0.95), tete: [0, 0.15] };
    }
    case "porte":
      return { ...poseDebout(T, s.g), torse: 0.35, tete: [0, 0.3], brasG: mb(-0.9, 0.2, -0.2), brasD: mb(-0.9, -0.2, -0.2) };
    default:
      return poseDebout(T, s.g);
  }
}
const ObjetMain: React.FC<{ o: Objet }> = ({ o }) => {
  if (o === "valise")
    return (
      <group position={[0, -0.05, 0]}>
        <Bloc p={[0, -0.55, 0]} s={[0.3, 0.85, 1.05]} c="#6A3A2A" brut />
        <Bloc p={[0, -0.55, 0]} s={[0.32, 0.08, 1.07]} c="#3A2418" brut />
        <Bloc p={[0, -0.08, 0]} s={[0.1, 0.12, 0.36]} c="#2A1A12" brut />
      </group>
    );
  if (o === "serpillere")
    return (
      <group rotation={[0.5, 0, 0]}>
        <Bloc p={[0, -1.0, 0]} s={[0.08, 2.6, 0.08]} c="#C8A46A" brut />
        <Bloc p={[0, -2.35, 0]} s={[0.7, 0.18, 0.4]} c="#E8E4D8" brut />
      </group>
    );
  // filet de ballons porté à la main : ballons (texture de ballon) + cordelette
  return (
    <group position={[0, -0.8, 0]}>
      {([[-0.2, 0.05, 0], [0.2, 0.05, 0.02], [0, -0.3, 0.12], [0, -0.3, -0.14], [-0.02, 0.38, 0.05]] as V3[]).map((p, i) => (
        <Ballon key={i} p={p} r={0.2} ry={i * 1.3} />
      ))}
      <Bloc p={[0, 0.62, 0]} s={[0.035, 0.35, 0.035]} c="#6A6A70" brut />
    </group>
  );
};
const Gens: React.FC<{ T: number; ev: Ev; frame: number; cam: V3; teinte: (p: V3) => Teinte; ombre?: { o: number; etire: number; angle: number } }> = ({ T, ev, frame, cam, teinte, ombre }) => {
  const d = decorDe(cam[0]);
  return (
    <>
      {persos(T, ev).map((s) => {
        if (decorDe(s.p[0]) !== d) return null;
        if (Math.hypot(s.p[0] - cam[0], s.p[2] - cam[2]) > 260) return null;
        const op = s.op;
        if (op < 0.01) return null;
        const em = s.act === "joie" || s.act === "jongle" || s.act === "salut" ? "sourire" : s.act === "tete_basse" ? "triste" : s.act === "frappe" || s.act === "auto" ? "resolu" : s.act === "regarde_haut" || s.act === "tenu" ? "curieux" : "neutre";
        return (
          <group key={s.id}>
            <Avatar p={s.p} ry={s.ry} pose={poseDe(s, T)} tenue={s.tenue} emotion={em} frame={frame} graine={s.g} teinte={teinte(s.p)} echelle={s.e} opacite={op} mainD={s.objet ? <ObjetMain o={s.objet} /> : undefined} />
            {op > 0.5 && <Ombre x={s.p[0]} z={s.p[2]} y={s.p[1] + 0.07} r={0.85 * s.e} o={ombre?.o ?? 0.4} etire={ombre?.etire ?? 1.2} angle={ombre?.angle ?? 0} />}
          </group>
        );
      })}
    </>
  );
};
const BallonR: React.FC<{ T: number; ev: Ev; cam: V3; lueur?: number }> = ({ T, ev, cam, lueur = 0 }) => {
  const b = ballonR(T, ev);
  if (!b || decorDe(b.p[0]) !== decorDe(cam[0])) return null;
  return <Ballon p={b.p} T={T} roule={b.roule} lueur={Math.max(lueur, b.lueur ?? 0)} />;
};
/** Soleil (disque + halo) dans une direction, insensible au brouillard. */
const Soleil: React.FC<{ cam: V3; dir: V3; c: string; s: number; o?: number }> = ({ cam, dir, c, s, o = 1 }) => {
  const n = Math.hypot(dir[0], dir[1], dir[2]);
  const p: V3 = [cam[0] + (dir[0] / n) * 380, cam[1] + (dir[1] / n) * 380 + 10, cam[2] + (dir[2] / n) * 380];
  return (
    <>
      <sprite position={p} scale={[s * 7, s * 7, 1]} renderOrder={-25}>
        <spriteMaterial map={halo()} color={c} transparent opacity={0.55 * o} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={p} scale={[s * 2.2, s * 2.2, 1]} renderOrder={-24}>
        <spriteMaterial map={halo()} color="#FFF2C8" transparent opacity={0.95 * o} depthWrite={false} fog={false} />
      </sprite>
    </>
  );
};
const Nuages: React.FC<{ cam: V3; c: string; o: number }> = ({ cam, c, o }) => (
  <>
    {Array.from({ length: 12 }, (_, i) => {
      const a = i * 0.55 + alea(i) * 0.3;
      const r = 360;
      return (
        <sprite key={i} position={[cam[0] + Math.cos(a) * r, cam[1] + 30 + alea(i + 4) * 70, cam[2] + Math.sin(a) * r]} scale={[110 + alea(i + 2) * 90, 14 + alea(i + 7) * 12, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={c} transparent opacity={o * (0.5 + 0.3 * alea(i + 9))} depthWrite={false} fog={false} />
        </sprite>
      );
    })}
  </>
);
/** Mouettes en blocs qui tournent au-dessus de la baie (ailes qui battent). */
const Mouettes: React.FC<{ T: number; c: V3; t: Teinte; n?: number; r?: number }> = ({ T, c, t, n = 7, r = 26 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = T * (0.32 + alea(i) * 0.12) + i * 0.9;
      const rr = r * (0.6 + alea(i + 3) * 0.6);
      const p: V3 = [c[0] + Math.cos(a) * rr, c[1] + 3 * Math.sin(T * 0.7 + i) + alea(i) * 6, c[2] + Math.sin(a) * rr];
      const bat = 0.55 * Math.sin(T * 9 + i * 2);
      return (
        <group key={i} position={p} rotation={[0, -a, 0]} scale={1.1}>
          <Bloc s={[0.32, 0.26, 0.9]} c="#F4F4F2" t={t} />
          <group position={[0.15, 0.05, 0]} rotation={[0, 0, bat]}>
            <Bloc p={[0.6, 0, 0]} s={[1.2, 0.06, 0.4]} c="#E8EAEE" t={t} />
          </group>
          <group position={[-0.15, 0.05, 0]} rotation={[0, 0, -bat]}>
            <Bloc p={[-0.6, 0, 0]} s={[1.2, 0.06, 0.4]} c="#E8EAEE" t={t} />
          </group>
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ Textures
const texNeige = (n: number) =>
  texture(`rmd-neige-${n}`, 96, 72, (c) => {
    for (let y = 0; y < 72; y += 2)
      for (let x = 0; x < 96; x += 2) {
        const v = Math.floor(alea(x * 13 + y * 7 + n * 101) * 255);
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.fillRect(x, y, 2, 2);
      }
  });
const texWestern = () =>
  texture("rmd-western", 256, 192, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, "#F2A060");
    g.addColorStop(0.6, "#F8D090");
    g.addColorStop(0.61, "#B8784A");
    g.addColorStop(1, "#8A5434");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 192);
    c.fillStyle = "#FFE8B0";
    c.beginPath();
    c.arc(200, 92, 18, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#3A2418";
    // cactus et silhouette générique d'un cavalier (aucun visage)
    c.fillRect(30, 70, 10, 50);
    c.fillRect(20, 84, 10, 6);
    c.fillRect(20, 74, 6, 14);
    c.fillRect(40, 80, 10, 6);
    c.fillRect(46, 66, 6, 18);
    c.fillRect(108, 104, 56, 18);
    c.fillRect(110, 122, 6, 24);
    c.fillRect(156, 122, 6, 24);
    c.fillRect(160, 92, 14, 16);
    c.fillRect(126, 72, 14, 34);
    c.fillRect(124, 66, 18, 8);
    c.fillRect(118, 62, 30, 5);
    c.fillStyle = "rgba(255,255,255,0.08)";
    for (let y = 0; y < 192; y += 4) c.fillRect(0, y, 256, 1);
  });

// =============================================================================== B : l'île et Funchal
const DecorB: React.FC<P> = ({ e, T, frame, data }) => {
  const z = ile();
  const fz = ferry();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const a = ambiance(T, ev);
  const t = a.t;
  const ciel = texCielDeg(a.cle, a.ciel);
  const fp = ferryPos(T, ev);
  const tFen = ev.md1_fenetre - 0.45;
  const ouvre = T > 400 ? 1 : T < ev.md1_ou - 0.5 || T > ev.md1_dix + 1 ? 0.35 : k01(T, tFen, tFen + 0.35);
  const angVolet = ouvre * PI * 0.62;
  const ombre = a.soleil ? { o: 0.45, etire: 2.2, angle: Math.atan2(-a.soleil[0], -a.soleil[2]) } : { o: 0.4, etire: 1.2, angle: 0 };
  const interieur = (p: V3) => p[0] > MAISON.x0 && p[0] < MAISON.x1 && p[2] > MAISON.z0 && p[2] < MAISON.z1;
  const tInt: Teinte = mul(mix(t, [1.0, 0.9, 0.78], 0.5), 0.86);
  const bouge = T > 100 && T < 200 && T > ev.md1_traverser + 0.6;
  const nuit = a.cle === "matin" ? 1 : 0;
  return (
    <>
      <CielDeg cam={cam} tex={ciel} />
      {a.soleil && a.pluie < 0.5 && <Soleil cam={cam} dir={a.soleil} c={a.cs} s={a.cle === "aube" ? 18 : 16} />}
      <Nuages cam={cam} c={a.cle === "jour" ? "#FFFFFF" : a.cle === "matin" ? "#C8D0DC" : a.pluie > 0.5 ? "#8A8C96" : "#FFB88A"} o={a.cle === "jour" ? 0.5 : 0.7} />
      <Zone g={z.mer} t={a.mer} />
      <Zone g={z.rive} t={a.mer} />
      <Zone g={z.terre} t={t} />
      <Zone g={z.maisons} t={t} />
      <Zone g={z.toits} t={t} />
      <Zone g={z.details} t={t} />
      <Zone g={z.veg} t={mul(t, 0.96)} />
      <Zone g={z.promenade} t={t} />
      <Zone g={z.terrains} t={t} />
      <Zone g={z.filet} t={t} />
      <Zone g={z.port} t={t} />
      <Zone g={z.fam} t={t} />
      <Zone g={z.famInt} t={tInt} />
      {/* volets de la chambre (s'ouvrent pour l'évasion) */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[FEN.x + sx * FEN.l, (FEN.y0 + FEN.y1) / 2, MAISON.z1 + 0.06]} rotation={[0, sx < 0 ? -angVolet : angVolet, 0]}>
          <Bloc p={[-sx * FEN.l * 0.5, 0, 0]} s={[FEN.l, FEN.y1 - FEN.y0, 0.08]} c="#2E7A5A" t={t} />
          {[-0.5, 0, 0.5].map((y) => <Bloc key={y} p={[-sx * FEN.l * 0.5, y, 0.05]} s={[FEN.l * 0.9, 0.06, 0.04]} c="#246048" t={t} />)}
        </group>
      ))}
      {/* lumière de la chambre */}
      {Math.hypot(cam[0] - FEN.x, cam[2] - (MAISON.z0 + MAISON.z1) / 2) < 30 && <Lueur p={[FEN.x, FEN.y1 - 0.4, MAISON.z1 - 0.8]} s={3.5} c={T > 400 ? "#FFB070" : "#FFF0D0"} o={0.25} />}
      {/* ferry */}
      <group position={fp.p} rotation={[0, fp.ry, 0]}>
        <Zone g={fz.coque} t={mul(t, 1.02)} />
        <Zone g={fz.superstructure} t={mul(t, 1.04)} />
        {nuit > 0 && [-1, 1].map((sx) => <Lueur key={sx} p={[sx * (FERRY.l + 0.2), 5.2, 0]} s={2} c={sx < 0 ? "#FF5A4A" : "#5AFF8A"} o={0.8} />)}
        <Lueur p={[0, 14.2, (FERRY.z1 - FERRY.z0) / 2 - 17.5]} s={1.6} c="#FFF4D0" o={0.7} />
      </group>
      {bouge && (
        <PointsFn n={140} T={T} taille={1.0} couleur="#F4FAFF" opacite={0.7} additif={false} fn={(i, tt, o) => {
          const age = ((alea(i) * 3 + tt * 0.9) % 3) / 3;
          const f = ferryPos(tt - age * 3, ev).p;
          o[0] = f[0] + (alea(i * 7) - 0.5) * (6 + age * 14);
          o[1] = 0.15;
          o[2] = f[2] - 28 + (alea(i * 3) - 0.5) * 4;
          return true;
        }} />
      )}
      {/* scintillement de la mer et écume au pied du mur */}
      <PointsFn n={200} T={T} taille={a.cle === "jour" ? 0.7 : 1.0} couleur={a.cle === "couchant" || a.cle === "dore" || a.cle === "aube" ? "#FFD8A0" : "#FFFFFF"} opacite={a.pluie > 0.5 ? 0.2 : 0.75} fn={(i, tt, o) => {
        const ph = (tt * (0.8 + alea(i) * 0.9) + alea(i * 3)) % 1;
        if (ph > 0.38) return false;
        o[0] = cam[0] + (alea(i * 7) - 0.5) * 260;
        o[1] = 0.12;
        o[2] = Math.max(Z_MER + 3, cam[2] + 10 + alea(i * 11) * 220);
        return true;
      }} />
      {Math.abs(cam[2] - Z_MER) < 80 && (
        <PointsFn n={160} T={T} taille={0.8} couleur="#FFFFFF" opacite={0.65} additif={false} fn={(i, tt, o) => {
          const x = cam[0] + (alea(i * 5) - 0.5) * 160;
          if (x > 64 && x < 80) return false;
          o[0] = x;
          const v = 0.5 + 0.5 * Math.sin(tt * 1.3 + x * 0.15 + alea(i) * 3);
          o[1] = 0.12 + 0.3 * v;
          o[2] = Z_MER + 0.6 + alea(i * 9) * 1.6 * v;
          return true;
        }} />
      )}
      <Mouettes T={T} c={[cam[0] * 0.6 + 10, 20, Math.max(Z_MER + 10, cam[2] + 30)]} t={t} />
      {/* averse brève, puis rayons et poussière dorés (conclusion) */}
      <Pluie T={T} cam={cam} o={a.pluie} couleur="#C8D0DC" />
      {a.or > 0.02 && (
        <>
          {[0, 1, 2].map((i) => (
            <Faisceau key={i} p={[TERRE.c[0] - 50 + i * 9, 55, TERRE.c[2] + 40 + i * 5]} dir={[50 - i * 9, -55, -40 - i * 5]} long={85} rayon={8 + i * 2} c="#FFC870" o={0.08 * a.or * (1 - 0.2 * i)} />
          ))}
          <PointsFn n={110} T={T} taille={0.35} couleur="#FFD27A" opacite={0.8 * a.or} fn={(i, tt, o) => {
            o[0] = TERRE.c[0] + (alea(i) - 0.5) * 36;
            o[2] = TERRE.c[2] + (alea(i + 5) - 0.5) * 24;
            o[1] = 1.2 + ((((alea(i + 9) * 9 + tt * (0.4 + alea(i + 3) * 0.5)) % 9) + 9) % 9);
            return true;
          }} />
        </>
      )}
      {T > 400 && (
        <PointsFn n={80} T={T} taille={0.22} couleur="#FFD8A0" opacite={0.6} fn={(i, tt, o) => {
          o[0] = cam[0] + (alea(i * 3) - 0.5) * 24 + Math.sin(tt * 0.3 + i) * 0.6;
          o[2] = cam[2] + (alea(i * 7) - 0.5) * 24;
          o[1] = cam[1] - 3 + ((alea(i * 5) * 7 + tt * 0.15) % 7);
          // pas de grain trop près de l'objectif (il deviendrait une grosse tache floue)
          return Math.hypot(o[0] - cam[0], o[1] - cam[1], o[2] - cam[2]) > 5;
        }} />
      )}
      <Gens T={T} ev={ev} frame={frame} cam={cam} teinte={(p) => (interieur(p) ? tInt : mul(t, 1.02))} ombre={ombre} />
      <BallonR T={T} ev={ev} cam={cam} lueur={T > ev.md6_enfant - 0.2 ? 0.45 + 0.35 * Math.sin(T * 2) : T > 400 && T < ev.md6_celui ? 0.35 : 0} />
      {T > 400 && T < ev.md6_celui && <Lueur p={[0, 2.6 + 0.4, 8.4]} s={3} c="#FFC870" o={0.35} />}
    </>
  );
};

// =============================================================================== M : intérieur de la maison familiale
const DecorM: React.FC<P> = ({ e, T, frame, data }) => {
  const z = maisonFam();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const t: Teinte = [1.04, 0.98, 0.9];
  const western = T > ev.md1_prenom + 0.7 && T < ev.md1_famille + 1;
  const flick = 0.85 + 0.15 * Math.sin(T * 23) * Math.sin(T * 7.3);
  const ecran = western ? texWestern() : texNeige(frame % 3);
  const pieces = T >= ev.md1_argent - 0.5 && T < ev.md1_pere;
  const nP = pieces ? Math.max(1, 3 - Math.floor(k01(T, ev.md1_argent + 0.3, ev.md1_argent + 1.3) * 2)) : 0;
  const seau = T >= ev.md1_menage - 0.2 && T < ev.md1_pere;
  const assiette = T >= ev.md1_parrain - 0.5 && T < ev.md1_ou + 0.5;
  const { x, z: zt, h } = TABLE_M;
  return (
    <>
      <group position={MAI}>
        <Zone g={z.sol} t={t} />
        <Zone g={z.murs} t={t} />
        <Zone g={z.mobilier} t={t} />
        {/* porte ouverte sur le dehors lumineux et fenêtre */}
        <mesh position={[4.7, 2.0, -8.42]}>
          <planeGeometry args={[1.8, 4.0]} />
          <meshBasicMaterial color="#FFF2D8" toneMapped={false} />
        </mesh>
        <mesh position={[-3.0, 3.88, -8.42]}>
          <planeGeometry args={[3.2, 2.4]} />
          <meshBasicMaterial color="#BFE2F6" toneMapped={false} />
        </mesh>
        <Faisceau p={[4.7, 3.6, -8.2]} dir={[0, -0.55, 1]} long={9} rayon={2.4} c="#FFF0D0" o={0.07} />
        <Faisceau p={[-3.0, 4.6, -8.2]} dir={[0.15, -0.7, 1]} long={9} rayon={2.6} c="#FFF6E0" o={0.06} />
        <Tache p={[4.7, 0.04, -5.6]} s={[2.6, 5]} c="#FFF0C8" o={0.3} />
        {/* écran du téléviseur (neige, puis un western générique) */}
        <mesh position={[TV.x + 0.63, TV.y, TV.z]} rotation={[0, PI / 2, 0]}>
          <planeGeometry args={[1.66, 1.24]} />
          <meshBasicMaterial map={ecran} color={new THREE.Color(flick, flick, flick)} toneMapped={false} />
        </mesh>
        <Lueur p={[TV.x + 1.4, TV.y, TV.z]} s={4.5} c={western ? "#FFB070" : "#B8C8FF"} o={0.3 * flick} />
        {/* pièces sur la table (aucun montant) */}
        {Array.from({ length: nP }, (_, i) => (
          <mesh key={i} position={[x + 0.6 + i * 0.42, h + 0.04, zt + 0.2 + (i % 2) * 0.25]}>
            <cylinderGeometry args={[0.16, 0.16, 0.05, 12]} />
            <meshBasicMaterial color={i % 2 ? "#D9A63A" : "#B8B8B4"} />
          </mesh>
        ))}
        {pieces && <Bloc p={[x - 0.4, h + 0.12, zt + 0.4]} s={[0.6, 0.22, 0.4]} c="#6A3A2A" t={t} />}
        {/* seau */}
        {seau && (
          <group position={[4.9, 0, -3.4]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.45, 0.36, 0.9, 10]} />
              <meshBasicMaterial color="#3A7AC0" />
            </mesh>
            <mesh position={[0, 0.86, 0]} rotation={[-PI / 2, 0, 0]}>
              <circleGeometry args={[0.4, 10]} />
              <meshBasicMaterial color="#B8D8E8" />
            </mesh>
            <Tache p={[-0.9, 0.03, 0.9]} s={[2.4, 1.6]} c="#9AC8E0" o={0.35} />
          </group>
        )}
        {/* l'assiette laissée */}
        {assiette && (
          <group position={[x - 1.2, h + 0.02, zt - 0.9]}>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.45, 0.36, 0.06, 14]} />
              <meshBasicMaterial color="#F4F4F0" />
            </mesh>
            <mesh position={[0.08, 0.1, 0]} scale={[0.28, 0.1, 0.22]}>
              <icosahedronGeometry args={[1, 0]} />
              <meshBasicMaterial color="#E8B84A" />
            </mesh>
            <mesh position={[-0.14, 0.1, 0.08]} scale={[0.16, 0.08, 0.14]}>
              <icosahedronGeometry args={[1, 0]} />
              <meshBasicMaterial color="#6A9A3A" />
            </mesh>
            <Bloc p={[0.62, 0.02, 0]} s={[0.06, 0.03, 0.6]} c="#B8B8BC" brut />
          </group>
        )}
        {/* vapeur de la casserole */}
        {T < ev.md1_pere && T > ev.md1_argent - 0.5 && (
          <PointsFn n={30} T={T} taille={0.5} couleur="#FFFFFF" opacite={0.35} additif={false} fn={(i, tt, o) => {
            const k = (alea(i) + tt * 0.5) % 1;
            o[0] = MAI[0] + CUISINIERE.x + 0.7 + (alea(i * 3) - 0.5) * 0.5 + Math.sin(tt + i) * 0.1;
            o[1] = 2.4 + k * 2.2;
            o[2] = CUISINIERE.z + (alea(i * 5) - 0.5) * 0.5;
            return true;
          }} />
        )}
      </group>
      <Gens T={T} ev={ev} frame={frame} cam={cam} teinte={() => [1.02, 0.97, 0.9]} />
      <BallonR T={T} ev={ev} cam={cam} />
    </>
  );
};

// =============================================================================== V : local du matériel
const DecorV: React.FC<P> = ({ e, T, frame, data }) => {
  const z = vestiaire();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const t: Teinte = [1.02, 1.0, 0.95];
  const pose = T > ev.md1_pere + 2.6;
  return (
    <>
      <group position={VES}>
        <Zone g={z.sol} t={t} />
        <Zone g={z.murs} t={t} />
        <Zone g={z.mobilier} t={t} />
        <mesh position={[9.42, 2.2, -0.2]} rotation={[0, -PI / 2, 0]}>
          <planeGeometry args={[3.6, 4.4]} />
          <meshBasicMaterial color="#FFF4DC" toneMapped={false} />
        </mesh>
        <Faisceau p={[9.2, 3.8, -0.2]} dir={[-1, -0.45, -0.1]} long={12} rayon={2.4} c="#FFF0D0" o={0.08} />
        <Tache p={[6.0, 0.03, -0.2]} s={[6, 3.2]} c="#FFF0C8" o={0.35} />
        <Lueur p={[-4, 5.2, -6.8]} s={4} c="#DDEEFF" o={0.3} />
        {pose && (
          <group position={[-2.6, 1.18, -5.6]}>
            {[[-0.3, 0.25, 0], [0.3, 0.25, 0], [0, 0.25, 0.4], [-0.15, 0.7, 0.2], [0.2, 0.7, 0.1]].map((p, i) => (
              <mesh key={i} position={p as V3}>
                <icosahedronGeometry args={[0.26, 1]} />
                <meshBasicMaterial color="#F2F2F2" />
              </mesh>
            ))}
          </group>
        )}
        <PointsFn n={60} T={T} taille={0.12} couleur="#FFF4D8" opacite={0.6} fn={(i, tt, o) => {
          o[0] = 3 + alea(i) * 6 - Math.sin(tt * 0.2 + i) * 0.3;
          o[1] = 0.5 + ((alea(i * 3) * 4 + tt * 0.08) % 4);
          o[2] = -1.8 + alea(i * 7) * 3.2;
          return true;
        }} />
      </group>
      <Gens T={T} ev={ev} frame={frame} cam={cam} teinte={() => [1.0, 0.98, 0.94]} />
      <BallonR T={T} ev={ev} cam={cam} />
    </>
  );
};

// =============================================================================== S : survol symbolique au couchant
const DecorS: React.FC<P> = ({ e, T, data }) => {
  const z = survol();
  const cam = e.cam.pos;
  const t: Teinte = [1.14, 0.82, 0.66];
  void data;
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("couchant", ["#2A2254", "#6E4A80", "#E8805A", "#FAB860"])} />
      <Soleil cam={cam} dir={[1, 0.08, 0.25]} c="#FF9A50" s={18} />
      <Nuages cam={cam} c="#FFB88A" o={0.7} />
      <group position={SYM}>
        <Zone g={z.mer} t={[1.2, 0.86, 0.74]} />
        <Zone g={z.terre} t={t} />
        <Zone g={z.stades} t={t} />
        <Zone g={z.feux} t={[1.4, 1.3, 1.1]} />
        {[[200, -40], [262, 46], [318, -70], [520, -10]].map(([x, zz], i) => (
          <Lueur key={i} p={[x, 18, zz]} s={30} c="#FFE8B0" o={0.35} />
        ))}
      </group>
      <PointsFn n={200} T={T} taille={1.2} couleur="#FFD8A0" opacite={0.7} fn={(i, tt, o) => {
        const ph = (tt * (0.8 + alea(i) * 0.9) + alea(i * 3)) % 1;
        if (ph > 0.4) return false;
        o[0] = cam[0] + 20 + alea(i * 7) * 240;
        if (o[0] > SYM[0] + 160) return false;
        o[1] = 0.15;
        o[2] = cam[2] + (alea(i * 11) - 0.5) * 200;
        return true;
      }} />
      <Mouettes T={T} c={[cam[0] + 40, cam[1] - 6, cam[2] + 10]} t={t} n={5} r={14} />
    </>
  );
};

// ------------------------------------------------------------------ Cartons typographiques (prévus par la régie)
const ligne = (t: string, taille: number, couleur = "#FFFFFF") => [{ t, taille, couleur, y: 90, espace: 6, contour: "rgba(10,30,50,0.75)", ombre: "rgba(0,0,0,0.55)" }];
const Cartons: React.FC<{ e: EtatConte; T: number; ev: Ev; data: DonneesConte }> = ({ e, T, ev, data }) => {
  const fin = data.fin;
  const a1 = ev.md1_debut + 0.45;
  const o1 = apparait(T, a1, ev.md1_funchal - 0.15, 0.45);
  const o2 = apparait(T, ev.md1_date - 0.15, ev.md1_funchal - 0.15, 0.4);
  const o3 = apparait(T, ev.md1_2001 + 0.1, ev.md1_reve - 0.12, 0.35);
  const o4 = apparait(T, ev.md1_lisbonne - 0.2, ev.md1_reve - 0.12, 0.35);
  const f0 = ev.md6_queue + 0.5;
  const lignes = ["UNE ÎLE.", "UN BALLON.", "UNE LÉGENDE."];
  return (
    <>
      <Carton cam={e.cam} tex={texTexte("funchal", ligne("FUNCHAL — MADÈRE", 116), 2200, 180)} aspect={2200 / 180} h={0.085} y={0.36} o={o1} s={1 + 0.04 * (1 - k01(T, a1, a1 + 1))} />
      <Carton cam={e.cam} tex={texTexte("date", ligne("5 FÉVRIER 1985", 96, "#FFE08A"), 1600, 180)} aspect={1600 / 180} h={0.075} y={0.47} o={o2} />
      <Carton cam={e.cam} tex={texTexte("2001", ligne("2001", 150, "#FFE08A"), 900, 200)} aspect={900 / 200} h={0.12} y={0.32} o={o3} s={1 + 0.05 * (1 - k01(T, ev.md1_2001, ev.md1_2001 + 1))} />
      <Carton cam={e.cam} tex={texTexte("lisbonne", ligne("LISBONNE", 110), 1600, 180)} aspect={1600 / 180} h={0.085} y={0.46} o={o4} />
      {lignes.map((l, i) => (
        <Carton key={l} cam={e.cam} tex={texTexte(`fin-${i}`, ligne(l, 120, i === 2 ? "#FFD45E" : "#FFFFFF"), 1800, 180)} aspect={1800 / 180} h={0.105} y={0.25 + i * 0.135} o={apparait(T, f0 + i * 0.9, fin + 1, 0.6)} s={1 + 0.05 * (1 - k01(T, f0 + i * 0.9, f0 + i * 0.9 + 1.2))} />
      ))}
    </>
  );
};

export const MondeMadere: React.FC<P> = (props) => {
  const d = decorDe(props.e.cam.pos[0]);
  return (
    <>
      {d === "B" ? <DecorB {...props} /> : d === "M" ? <DecorM {...props} /> : d === "V" ? <DecorV {...props} /> : <DecorS {...props} />}
      <Cartons e={props.e} T={props.T} ev={props.data.ev as Ev} data={props.data} />
    </>
  );
};
export const cielMadere = (e: EtatConte): string => {
  const d = decorDe(e.cam.pos[0]);
  if (d === "M") return "#F2F0E8";
  if (d === "V") return "#B8D0B8";
  if (d === "S") return "#E8805A";
  return e.ambiance === "couchant" ? "#E8805A" : e.ambiance === "aube" ? "#F0A48C" : e.ambiance === "matin" ? "#D2DCE6" : e.ambiance === "dore" ? "#F2C68C" : "#B8DCF0";
};
