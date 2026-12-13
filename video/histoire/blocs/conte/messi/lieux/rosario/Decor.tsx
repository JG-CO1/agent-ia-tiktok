/**
 * Lieu « rosario » — décor dynamique. Un seul des quatre décors est dessiné : celui où se trouve la caméra (voir histoire.ts).
 * Lumière (après-midi, fin de journée sur le fleuve, coucher de soleil, grisaille), personnages (jeu.ts), ballon, cartons et objets
 * symboliques (plots, toise, radiographie générique, calendrier sans chiffres, seringue stylisée, pièces, tirelire, avion, pluie)
 * sont fonction du temps et des instants clés, jamais du plan.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, poseAssise, poseDebout, poseMarche, type Membre, type Pose, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { poseCourse, poseInvite, poseJoie } from "../../../../ville/anim";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon, R_BALLON } from "../../commun/ballon";
import { CLUB, MAI, MED, NW, POT, RAMBARDE_X, decorDe } from "./histoire";
import { ballonR, persos, type EtatPerso } from "./jeu";
import { TABLE, club, maisonFam, med, quartier } from "./monde";
import { Bloc, Carton, CielDeg, PointsFn, Pluie, texCielDeg, texTexte, texture, rr } from "./outils";
import { PI, alea, apparait, k01, mel } from "./pure";

type Ev = Record<string, number>;
type P = { e: EtatConte; T: number; frame: number; data: DonneesConte };
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
const mix = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

// ------------------------------------------------------------------ Ambiance extérieure du quartier
export type Amb = { t: Teinte; ciel: [string, string, string, string]; cle: string; soleil: V3 | null; ombre: number; pluie: number; or: number };
export function ambiance(T: number, ev: Ev): Amb {
  if (T < ev.r1_continuer - 1) return { t: [1.06, 0.98, 0.86], ciel: ["#3E7CC4", "#78AEDD", "#E6D8B0", "#F2DCA8"], cle: "jour", soleil: null, ombre: 0, pluie: 0, or: 0 };
  if (T < 300) return { t: [1.12, 0.92, 0.7], ciel: ["#3A62A0", "#8AA4C4", "#F0C27E", "#F8D290"], cle: "berge", soleil: null, ombre: 0, pluie: 0, or: 0 };
  const gris = T >= ev.r6_finales - 0.2 && T < ev.r6_gagnee + 0.6 ? Math.min(k01(T, ev.r6_finales - 0.2, ev.r6_finales + 0.4), 1 - k01(T, ev.r6_gagnee, ev.r6_gagnee + 0.6)) : 0;
  const or = k01(T, ev.r6_gagnee, ev.r6_gagnee + 0.8);
  const couch: Teinte = [1.14, 0.8, 0.62];
  return { t: mix(mix(couch, [1.22, 0.9, 0.58], or * 0.6), [0.6, 0.62, 0.7], gris), ciel: gris > 0.5 ? ["#3A3E4C", "#5A5E6C", "#7A7C86", "#8A8A92"] : ["#241E4A", "#6A4478", "#E67C58", "#FAB45E"], cle: gris > 0.5 ? "gris" : "couchant", soleil: [-1, 0.17, 0.1], ombre: 1, pluie: gris, or };
}

// ------------------------------------------------------------------ Poses
function poseDe(s: EtatPerso, T: number): Pose {
  const ph = (s.dist / Math.max(0.4, s.e)) * 2.86;
  switch (s.act) {
    case "auto":
      return s.v > 2.3 * s.e ? poseCourse(ph * 0.78) : poseMarche(ph);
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
    case "parle":
      return { ...poseInvite(T), tete: [0, 0.05] };
    case "applaudit": {
      const c = Math.abs(Math.sin(T * 13));
      return { ...poseDebout(T, s.g), brasG: mb(-1.25, 0.2 + 0.25 * c, -0.7), brasD: mb(-1.25, -0.2 - 0.25 * c, -0.7), tete: [0, -0.05] };
    }
    case "pointe":
      return { ...poseDebout(T, s.g), brasD: mb(-1.85 + 0.06 * Math.sin(T * 3), -0.2, -0.05), tete: [0.1, -0.05] };
    case "assis":
      return poseAssise(T, s.h);
    case "soucieux":
      return { ...poseAssise(T, s.h), torse: 0.25, tete: [0, 0.45], brasG: mb(-2.2, 0.3, -2.3), brasD: mb(-2.2, -0.3, -2.3) };
    case "tete_basse":
      return { ...poseDebout(T, s.g), torse: 0.06, tete: [0, 0.42] };
    case "regarde_haut":
      return { ...poseDebout(T, s.g), tete: [0, -0.55] };
    case "injection":
      return { ...poseDebout(T, s.g), torse: 0.42, tete: [0, 0.35], brasD: mb(-1.05, -0.1, -0.5), brasG: mb(-0.9, 0.25, -0.7) };
    case "bras_croises":
      return { ...poseDebout(T, s.g), brasG: mb(-0.85, 0.55, -1.75), brasD: mb(-0.85, -0.55, -1.75) };
    case "joie":
      return poseJoie(T, Math.min(1, s.k * 4));
    default:
      return poseDebout(T, s.g);
  }
}
const Seringue: React.FC = () => (
  <group rotation={[0, 0, PI / 2]} position={[0, -0.1, 0.15]}>
    <Bloc s={[0.12, 0.55, 0.12]} c="#F4F8FA" brut />
    <Bloc p={[0, 0.34, 0]} s={[0.2, 0.06, 0.2]} c="#B8C4CC" brut />
    <Bloc p={[0, -0.36, 0]} s={[0.03, 0.18, 0.03]} c="#9AA4AC" brut />
  </group>
);
const Gens: React.FC<{ T: number; ev: Ev; frame: number; cam: V3; teinte: (p: V3) => Teinte; ombre?: { o: number; etire: number; angle: number } }> = ({ T, ev, frame, cam, teinte, ombre }) => {
  const d = decorDe(cam[0]);
  return (
    <>
      {persos(T, ev).map((s) => {
        if (decorDe(s.p[0]) !== d) return null;
        if (Math.hypot(s.p[0] - cam[0], s.p[2] - cam[2]) > 230) return null;
        const mainD = s.act === "injection" ? <Seringue /> : undefined;
        const op = s.op;
        if (op < 0.01) return null;
        return (
          <group key={s.id}>
            <Avatar p={s.p} ry={s.ry} pose={poseDe(s, T)} tenue={s.tenue} emotion={s.act === "joie" ? "sourire" : s.act === "soucieux" || s.act === "tete_basse" ? "triste" : s.act === "frappe" || s.act === "auto" ? "resolu" : "neutre"} frame={frame} graine={s.g} teinte={teinte(s.p)} echelle={s.e} opacite={op} />
            {op > 0.5 && <Ombre x={s.p[0]} z={s.p[2]} y={0.08} r={0.85 * s.e} o={ombre?.o ?? 0.4} etire={ombre?.etire ?? 1.2} angle={ombre?.angle ?? 0} />}
          </group>
        );
      })}
    </>
  );
};
const BallonR: React.FC<{ T: number; ev: Ev; cam: V3; lueur?: number }> = ({ T, ev, cam, lueur = 0 }) => {
  const b = ballonR(T, ev);
  if (!b || decorDe(b.p[0]) !== decorDe(cam[0])) return null;
  return (
    <>
      <Ballon p={b.p} T={T} roule={b.roule} lueur={lueur} />
      <Tache p={[b.p[0], 0.09, b.p[2]]} s={[1.3, 1.3]} c="#000000" o={0.5 * Math.max(0, 1 - (b.p[1] - R_BALLON) / 3)} />
    </>
  );
};
/** Soleil (disque + halo) dans une direction, insensible au brouillard. */
const Soleil: React.FC<{ cam: V3; dir: V3; c: string; s: number; o?: number }> = ({ cam, dir, c, s, o = 1 }) => {
  const p: V3 = [cam[0] + dir[0] * 380, cam[1] + dir[1] * 380 + 14, cam[2] + dir[2] * 380];
  return (
    <>
      <sprite position={p} scale={[s * 6, s * 6, 1]} renderOrder={-25}>
        <spriteMaterial map={halo()} color={c} transparent opacity={0.55 * o} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={p} scale={[s * 2.2, s * 2.2, 1]} renderOrder={-24}>
        <spriteMaterial map={halo()} color="#FFF2C8" transparent opacity={0.95 * o} depthWrite={false} fog={false} />
      </sprite>
    </>
  );
};
/** Nuages plats allongés au-dessus de l'horizon (sprites). */
const Nuages: React.FC<{ cam: V3; c: string; o: number }> = ({ cam, c, o }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => {
      const a = -1.2 + i * 0.55 + alea(i) * 0.3;
      const r = 360;
      return (
        <sprite key={i} position={[cam[0] + Math.cos(a + PI) * r, cam[1] + 40 + alea(i + 4) * 60, cam[2] + Math.sin(a + PI) * r]} scale={[110 + alea(i + 2) * 90, 14 + alea(i + 7) * 10, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={c} transparent opacity={o * (0.5 + 0.3 * alea(i + 9))} depthWrite={false} fog={false} />
        </sprite>
      );
    })}
  </>
);

// ------------------------------------------------------------------ Textures
const texRadio = () =>
  texture("mro-radio", 512, 384, (c) => {
    const g = c.createRadialGradient(256, 200, 20, 256, 200, 300);
    g.addColorStop(0, "#2A4A7A");
    g.addColorStop(1, "#0A1830");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 384);
    c.fillStyle = "rgba(220,235,255,0.85)";
    c.shadowColor = "rgba(160,200,255,0.9)";
    c.shadowBlur = 12;
    // main stylisée générique : paume, cinq doigts en segments arrondis, poignet
    rr(c, 196, 210, 120, 110, 24);
    c.fill();
    rr(c, 226, 318, 60, 60, 12);
    c.fill();
    const doigts: Array<[number, number, number]> = [[186, 210, -0.55], [214, 200, -0.12], [246, 196, 0], [278, 200, 0.12], [306, 214, 0.35]];
    doigts.forEach(([x, y, a], i) => {
      c.save();
      c.translate(x + 10, y);
      c.rotate(a);
      const L = i === 0 ? 52 : i === 2 ? 74 : 64;
      for (let s = 0; s < 3; s++) {
        rr(c, -10, -(s + 1) * (L / 3) - 2, 20, L / 3 - 6, 8);
        c.fill();
      }
      c.restore();
    });
  });
const texCalendrier = (n: number) =>
  texture(`mro-cal-${n}`, 256, 300, (c) => {
    c.fillStyle = "#F6F0E2";
    c.fillRect(0, 0, 256, 300);
    c.fillStyle = "#B5332E";
    c.fillRect(0, 0, 256, 60);
    c.fillStyle = "#D8D0C0";
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 7; i++) {
        c.fillStyle = (i + j * 7 + n) % 11 === 0 ? "#E8B4A8" : "#E4DCCB";
        c.fillRect(14 + i * 33, 80 + j * 42, 28, 36);
      }
  });
const texOmbre = () =>
  texture("mro-ombre", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 8, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.7, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
/** Rectangle sombre semi-transparent (ombre portée stylisée) dans un plan donné. */
const Plaque: React.FC<{ p: V3; s: [number, number]; r?: V3; c?: string; o: number }> = ({ p, s, r = [0, 0, 0], c = "#2A1408", o }) => (
  <mesh position={p} rotation={r} renderOrder={2}>
    <planeGeometry args={s} />
    <meshBasicMaterial map={texOmbre()} color={c} transparent opacity={o} depthWrite={false} />
  </mesh>
);

/** Avion de ligne en blocs (feux clignotants). */
const Avion: React.FC<{ p: V3; ry: number; T: number; t: Teinte }> = ({ p, ry, T, t }) => {
  const clig = Math.sin(T * 9) > 0.4 ? 1 : 0.15;
  return (
    <group position={p} rotation={[0, ry, 0.06]} scale={2.0}>
      <Bloc s={[1.2, 1.2, 9]} c="#DCE2EE" t={t} />
      <Bloc p={[0, 0.1, -5]} s={[0.9, 0.9, 1.6]} c="#C9D0DC" t={t} />
      <Bloc p={[0, -0.1, 0.5]} s={[11, 0.22, 2.2]} c="#C4CAD6" t={t} />
      <Bloc p={[0, 1.4, 4.0]} s={[0.22, 2.2, 1.4]} c="#C4CAD6" t={t} />
      <Bloc p={[0, 0.4, 4.2]} s={[3.8, 0.18, 1.0]} c="#C4CAD6" t={t} />
      {[-2.6, 2.6].map((x) => <Bloc key={x} p={[x, -0.7, 0.2]} s={[0.7, 0.7, 1.6]} c="#9AA2B4" t={t} />)}
      <Lueur p={[-5.5, -0.1, 0.5]} s={2.5} c="#FF5A4A" o={0.9 * clig} />
      <Lueur p={[5.5, -0.1, 0.5]} s={2.5} c="#5AFF8A" o={0.9 * clig} />
    </group>
  );
};

// =============================================================================== B : le quartier
const DecorB: React.FC<P> = ({ e, T, frame, data }) => {
  const z = quartier();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const a = ambiance(T, ev);
  const t = a.t;
  const ciel = texCielDeg(a.cle, a.ciel);
  const enS = T >= ev.r0_hormone - 0.1 && T < ev.r0_nom;
  const plots = T >= ev.r1_selon - 0.4 && T < ev.r1_jour;
  const ombre = a.ombre ? { o: 0.5, etire: 2.6, angle: -PI / 2 } : { o: 0.4, etire: 1.2, angle: 0 };
  const persT = (_p: V3): Teinte => mul(t, 1.02);
  // avion et ombre d'avion (scène 6)
  const kAv = (T - (ev.r6_ocean - 0.3)) / (ev.r6_finales + 0.4 - (ev.r6_ocean - 0.3));
  return (
    <>
      <CielDeg cam={cam} tex={ciel} />
      {a.soleil && a.pluie < 0.5 && <Soleil cam={cam} dir={a.soleil} c="#FF9A50" s={16} />}
      {a.cle === "berge" && <Soleil cam={cam} dir={[0.2, 0.2, -1]} c="#FFC070" s={10} o={0.6} />}
      <Nuages cam={cam} c={a.cle === "jour" ? "#FFFFFF" : a.pluie > 0.5 ? "#8A8C96" : "#FFB88A"} o={a.cle === "jour" ? 0.55 : 0.7} />
      <Zone g={z.sol} t={t} />
      <Zone g={z.maisons} t={t} />
      <Zone g={z.details} t={t} />
      <Zone g={z.veg} t={mul(t, 0.95)} />
      <Zone g={z.bois} t={t} />
      <Zone g={z.fils} t={t} />
      <Zone g={z.club} t={t} />
      <Zone g={z.filet} t={t} />
      <Zone g={z.eau} t={mix(t, [1.3, 1.05, 0.8], 0.3)} />
      <Zone g={z.loin} t={mul(t, 0.92)} />
      {/* reflets sur le fleuve */}
      {cam[0] > 100 && (
        <PointsFn n={160} T={T} taille={0.9} couleur="#FFE2A0" opacite={0.8} fn={(i, tt, o) => {
          const ph = (tt * (0.8 + alea(i) * 0.9) + alea(i * 3)) % 1;
          if (ph > 0.35) return false;
          o[0] = RAMBARDE_X + 6 + alea(i * 7) * 160;
          o[1] = -1.1;
          o[2] = (alea(i * 11) - 0.5) * (30 + (o[0] - RAMBARDE_X) * 0.9);
          return true;
        }} />
      )}
      {/* plots du club (slalom) */}
      {plots &&
        Array.from({ length: 7 }, (_, i) => (
          <group key={i} position={[-112 + i * 4, 0, 4]}>
            <Bloc p={[0, 0.06, 0]} s={[0.8, 0.12, 0.8]} c="#E8782E" t={t} />
            <Bloc p={[0, 0.45, 0]} s={[0.36, 0.7, 0.36]} c="#F08A3A" t={t} />
            <Bloc p={[0, 0.5, 0]} s={[0.4, 0.14, 0.4]} c="#F4F4F0" t={t} />
          </group>
        ))}
      {/* l'ombre plus courte : ombres des enfants projetées sur le mur du terrain vague */}
      {enS &&
        persos(T, ev).map((s) => {
          const H = 2.75 * s.e * 1.12;
          const zm = POT.mur - 0.03;
          const dz = zm - s.p[2];
          const o = 0.38 * k01(T, ev.r0_hormone - 0.1, ev.r0_hormone + 0.5);
          return (
            <group key={s.id}>
              <Plaque p={[s.p[0] + 0.1, 0.07, s.p[2] + dz / 2]} s={[1.0 * s.e * 1.4, dz + 0.4]} r={[-PI / 2, 0, 0]} o={o} />
              <Plaque p={[s.p[0] + 0.15, (H * 0.68) / 2, zm]} s={[1.25 * s.e * 1.2, H * 0.68]} r={[0, PI, 0]} o={o} />
              <Plaque p={[s.p[0] + 0.15, H * 0.68 + 0.42 * s.e * 1.2, zm]} s={[0.95 * s.e * 1.2, 0.85 * s.e * 1.2]} r={[0, PI, 0]} o={o} />
            </group>
          );
        })}
      {enS && <Tache p={[POT.c[0], 0.06, POT.mur - 4]} s={[26, 12]} c="#FFD9A0" o={0.25} />}
      {/* scène 6 : l'avion passe, son ombre glisse sur le terrain vague */}
      {kAv > -0.05 && kAv < 1.05 && (
        <>
          <Avion p={[mel(POT.c[0] + 170, POT.c[0] - 150, kAv), 30, mel(POT.c[2] - 115, POT.c[2] - 105, kAv)]} ry={Math.atan2(-320, 10) + PI} T={T} t={mul(t, 1.05)} />
          {/* traînée de condensation */}
          <PointsFn n={70} T={T} taille={1.6} couleur="#FFE0C8" opacite={0.55} fn={(i, _tt, o) => {
            const kk = kAv - (i / 70) * 0.35;
            if (kk < 0) return false;
            o[0] = mel(POT.c[0] + 170, POT.c[0] - 150, kk) + 9;
            o[1] = 30.5;
            o[2] = mel(POT.c[2] - 115, POT.c[2] - 105, kk);
            return true;
          }} />
          <group position={[mel(POT.c[0] + 30, POT.c[0] - 30, kAv), 0.1, mel(POT.c[2] + 4, POT.c[2] - 2, kAv)]} rotation={[0, Math.atan2(-60, -6), 0]}>
            <Plaque p={[0, 0, 0]} s={[4.4, 22]} r={[-PI / 2, 0, 0]} o={0.32} c="#1A0A10" />
            <Plaque p={[0, 0.01, -1.2]} s={[24, 4.6]} r={[-PI / 2, 0, 0]} o={0.32} c="#1A0A10" />
          </group>
        </>
      )}
      {/* averse brève, puis rayons dorés */}
      <Pluie T={T} cam={cam} o={a.pluie} couleur="#C8D0DC" />
      {a.or > 0.02 && T > 400 && (
        <>
          {[0, 1, 2].map((i) => (
            <Faisceau key={i} p={[POT.c[0] - 60 + i * 8, 60, POT.c[2] - 10 + i * 6]} dir={[60 - i * 8, -60, 10 - i * 6]} long={90} rayon={9 + i * 2} c="#FFC870" o={0.07 * a.or * (1 - 0.2 * i)} />
          ))}
          <PointsFn n={120} T={T} taille={0.35} couleur="#FFD27A" opacite={0.8 * a.or} fn={(i, tt, o) => {
            o[0] = POT.c[0] + (alea(i) - 0.5) * 34;
            o[2] = POT.c[2] + (alea(i + 5) - 0.5) * 26;
            o[1] = (((alea(i + 9) * 9 + tt * (0.4 + alea(i + 3) * 0.5)) % 9) + 9) % 9;
            return true;
          }} />
        </>
      )}
      {/* poussière dorée dans la lumière du terrain vague (fin) */}
      {T > 400 && (
        <PointsFn n={90} T={T} taille={0.22} couleur="#FFD8A0" opacite={0.7} fn={(i, tt, o) => {
          o[0] = POT.c[0] + (alea(i * 3) - 0.5) * 30 + Math.sin(tt * 0.3 + i) * 0.6;
          o[2] = POT.c[2] + (alea(i * 7) - 0.5) * 24;
          o[1] = 0.3 + ((alea(i * 5) * 5 + tt * 0.15) % 5);
          return true;
        }} />
      )}
      <Gens T={T} ev={ev} frame={frame} cam={cam} teinte={persT} ombre={ombre} />
      <BallonR T={T} ev={ev} cam={cam} lueur={T > ev.r6_garcon - 0.2 ? 0.5 + 0.4 * Math.sin(T * 2) : 0} />
    </>
  );
};

// =============================================================================== N : terrain de club (rouge et noir)
const DecorN: React.FC<P> = ({ e, T, frame, data }) => {
  const z = club();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const t: Teinte = [1.06, 0.98, 0.86];
  const toise = T >= ev.r1_chose - 0.4 && T < ev.r1_medecins;
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("jour", ["#3E7CC4", "#78AEDD", "#E6D8B0", "#F2DCA8"])} />
      <Nuages cam={cam} c="#FFFFFF" o={0.55} />
      <group position={NW}>
        <Zone g={z.sol} t={t} />
        <Zone g={z.tribune} t={t} />
        <Zone g={z.struct} t={t} />
        <Zone g={z.filet} t={t} />
        <Zone g={z.veg} t={mul(t, 0.95)} />
        <Zone g={z.loin} t={mul(t, 0.92)} />
        {toise && (
          <group position={[10.6, 0, 0]}>
            <Bloc p={[0, 1.7, 0]} s={[0.7, 3.4, 0.16]} c="#F4EEDC" t={t} />
            <Bloc p={[0, 0.06, 0.3]} s={[1.2, 0.12, 1.0]} c="#8A6A48" t={t} />
            {Array.from({ length: 13 }, (_, i) => <Bloc key={i} p={[-0.1 + (i % 4 === 0 ? 0 : -0.12), 0.3 + i * 0.25, 0.09]} s={[i % 4 === 0 ? 0.5 : 0.26, 0.04, 0.02]} c="#2A2A30" t={t} />)}
          </group>
        )}
      </group>
      <Gens T={T} ev={ev} frame={frame} cam={cam} teinte={() => t} />
      <BallonR T={T} ev={ev} cam={cam} />
    </>
  );
};

// =============================================================================== M : cabinet médical
const DecorM: React.FC<P> = ({ e, T, frame, data }) => {
  const z = med();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const t: Teinte = [1.02, 1.02, 1.0];
  const allume = k01(T, ev.r1_cause - 0.6, ev.r1_cause);
  return (
    <>
      <group position={MED}>
        <Zone g={z.sol} t={t} />
        <Zone g={z.murs} t={t} />
        <Zone g={z.mobilier} t={t} />
        <mesh position={[-3, 4.9, -9.28]}>
          <planeGeometry args={[5.2, 3.2]} />
          <meshBasicMaterial map={texRadio()} color={new THREE.Color(1, 1, 1).multiplyScalar(0.55 + 0.55 * allume)} toneMapped={false} />
        </mesh>
        <Lueur p={[-3, 4.9, -8.6]} s={9} c="#A8C8FF" o={0.15 + 0.35 * allume} />
        <mesh position={[-11.88, 4.2, -3.9]} rotation={[0, PI / 2, 0]}>
          <planeGeometry args={[4.8, 3.4]} />
          <meshBasicMaterial color="#EAF4FF" toneMapped={false} />
        </mesh>
        <Faisceau p={[-11.8, 4.6, -3.9]} dir={[1, -0.55, 0.15]} long={14} rayon={3.4} c="#EAF4FF" o={0.06} />
        <Tache p={[-5, 0.05, -3]} s={[10, 7]} c="#FFFFFF" o={0.2} />
      </group>
      <Gens T={T} ev={ev} frame={frame} cam={cam} teinte={() => [1.0, 1.0, 1.0]} />
    </>
  );
};

// =============================================================================== H : cuisine, le soir
const DecorH: React.FC<P> = ({ e, T, frame, data }) => {
  const z = maisonFam();
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const t: Teinte = [0.98, 0.84, 0.66];
  // calendrier : une page tourne toutes les 0,42 s à partir de « chaque soir »
  const tc = Math.max(0, T - ev.r1_soir);
  const page = T >= ev.r1_soir && T < ev.r1_cout ? Math.floor(tc / 0.42) : 0;
  const kp = T >= ev.r1_soir && T < ev.r1_cout ? (tc / 0.42) % 1 : 0;
  // pièces : elles disparaissent une à une jusqu'à « ne peut plus payer »
  const piles = [9, 7, 8, 6, 7];
  const total = piles.reduce((s, x) => s + x, 0);
  const reste = T < ev.r1_cout ? total : Math.round(total * (1 - k01(T, ev.r1_cout + 0.6, ev.r1_payer + 1.4)));
  const tirelire = k01(T, ev.r1_payer + 0.2, ev.r1_payer + 0.9);
  let compte = reste;
  return (
    <>
      <group position={MAI}>
        <Zone g={z.sol} t={t} />
        <Zone g={z.murs} t={t} />
        <Zone g={z.mobilier} t={t} />
        {/* fenêtre de nuit */}
        <mesh position={[-6, 4.3, -9.48]}>
          <planeGeometry args={[5.0, 3.6]} />
          <meshBasicMaterial color="#1C2A4A" />
        </mesh>
        <Lueur p={[-4.6, 5.4, -9.4]} s={1.2} c="#F4F6FF" o={0.9} />
        {/* lampe suspendue */}
        <Bloc p={[0, 6.6, -2]} s={[0.06, 1.6, 0.06]} c="#2A2A2E" brut />
        <Bloc p={[0, 5.6, -2]} s={[1.6, 0.5, 1.6]} c="#E8B04A" brut />
        <Lueur p={[0, 5.2, -2]} s={7} c="#FFC870" o={0.55} />
        <Faisceau p={[0, 5.3, -2]} dir={[0, -1, 0]} long={5.2} rayon={3.6} c="#FFD9A0" o={0.08} />
        <Tache p={[0, TABLE.h + 0.02, -2]} s={[7, 5]} c="#FFD9A0" o={0.45} />
        {/* calendrier mural (aucun chiffre) */}
        <mesh position={[4.6, 4.6, -9.45]}>
          <planeGeometry args={[1.8, 2.1]} />
          <meshBasicMaterial map={texCalendrier(page + 1)} color={new THREE.Color(t[0], t[1], t[2])} />
        </mesh>
        {kp > 0 && (
          <group position={[4.6, 5.65, -9.4]} rotation={[-kp * PI * 0.9, 0, 0]}>
            <mesh position={[0, -1.05, 0]}>
              <planeGeometry args={[1.8, 2.1]} />
              <meshBasicMaterial map={texCalendrier(page)} color={new THREE.Color(t[0], t[1], t[2])} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )}
        {/* pièces et tirelire (scène du coût) */}
        {T >= ev.r1_cout - 0.4 &&
          piles.map((n, i) => {
            const k = Math.max(0, Math.min(n, compte - piles.slice(i + 1).reduce((s, x) => s + x, 0)));
            void k;
            return null;
          })}
        {T >= ev.r1_cout - 0.4 &&
          piles.map((n, i) => {
            const garde = Math.min(n, Math.max(0, compte));
            compte -= n;
            return (
              <group key={i} position={[-1.7 + i * 0.8, TABLE.h, -1.0 + (i % 2) * 0.35]}>
                {Array.from({ length: garde }, (_, j) => (
                  <mesh key={j} position={[0, 0.06 + j * 0.1, 0]} rotation={[0, j * 0.3, 0]}>
                    <cylinderGeometry args={[0.26, 0.26, 0.09, 10]} />
                    <meshBasicMaterial color={j % 2 ? "#E8B84A" : "#D9A63A"} />
                  </mesh>
                ))}
              </group>
            );
          })}
        {T >= ev.r1_cout - 0.4 && (
          <group position={[2.4, TABLE.h, -1.6]} rotation={[0, -0.5, tirelire * 1.45]}>
            <Bloc p={[0, 0.5, 0]} s={[1.2, 0.85, 0.8]} c="#E89AAE" t={t} />
            <Bloc p={[0.68, 0.55, 0]} s={[0.26, 0.36, 0.42]} c="#D98AA0" t={t} />
            {[[-0.4, -0.25], [-0.4, 0.25], [0.4, -0.25], [0.4, 0.25]].map(([x, zz], i) => <Bloc key={i} p={[x, 0.05, zz]} s={[0.2, 0.18, 0.2]} c="#D98AA0" t={t} />)}
            {[-0.18, 0.18].map((zz) => <Bloc key={zz} p={[0.35, 1.0, zz]} s={[0.18, 0.22, 0.12]} c="#D98AA0" t={t} />)}
            <Bloc p={[0, 0.93, 0]} s={[0.5, 0.04, 0.08]} c="#3A2A2A" t={t} />
          </group>
        )}
      </group>
      <Gens T={T} ev={ev} frame={frame} cam={cam} teinte={() => [1.0, 0.9, 0.78]} />
    </>
  );
};

// ------------------------------------------------------------------ Cartons typographiques
const ligne = (t: string, taille: number, couleur = "#FFFFFF") => [{ t, taille, couleur, y: 90, espace: 6, contour: "rgba(30,15,0,0.75)", ombre: "rgba(0,0,0,0.55)" }];
const Cartons: React.FC<{ e: EtatConte; T: number; ev: Ev; data: DonneesConte }> = ({ e, T, ev, data }) => {
  const fin = data.fin;
  const o1 = apparait(T, ev.r1_debut + 0.5, ev.r1_freres - 0.15, 0.45);
  const o2 = apparait(T, ev.r1_24 - 0.1, ev.r1_freres - 0.15, 0.4);
  const f0 = ev.r6_football + 1.3;
  const lignes = ["UNE HISTOIRE.", "UN BALLON.", "UNE LÉGENDE."];
  return (
    <>
      <Carton cam={e.cam} tex={texTexte("rosario-arg2", ligne("ROSARIO — ARGENTINE", 116), 2200, 180)} aspect={2200 / 180} h={0.085} y={0.36} o={o1} s={1 + 0.04 * (1 - k01(T, ev.r1_debut + 0.5, ev.r1_debut + 1.5))} />
      <Carton cam={e.cam} tex={texTexte("rosario-date2", ligne("24 JUIN 1987", 96, "#FFE08A"), 1600, 180)} aspect={1600 / 180} h={0.075} y={0.47} o={o2} />
      {lignes.map((l, i) => (
        <Carton key={l} cam={e.cam} tex={texTexte(`fin2-${i}`, ligne(l, 120, i === 2 ? "#FFD45E" : "#FFFFFF"), 1800, 180)} aspect={1800 / 180} h={0.105} y={0.27 + i * 0.135} o={apparait(T, f0 + i * 0.9, fin + 1, 0.6)} s={1 + 0.05 * (1 - k01(T, f0 + i * 0.9, f0 + i * 0.9 + 1.2))} />
      ))}
    </>
  );
};

export const MondeRosario: React.FC<P> = (props) => {
  const d = decorDe(props.e.cam.pos[0]);
  void CLUB;
  return (
    <>
      {d === "B" ? <DecorB {...props} /> : d === "N" ? <DecorN {...props} /> : d === "M" ? <DecorM {...props} /> : <DecorH {...props} />}
      <Cartons e={props.e} T={props.T} ev={props.data.ev as Ev} data={props.data} />
    </>
  );
};
export const cielRosario = (e: EtatConte): string => {
  const d = decorDe(e.cam.pos[0]);
  return d === "M" ? "#BFD8D0" : d === "H" ? "#2A2018" : e.ambiance === "couchant" ? "#E67C58" : "#E6D8B0";
};
