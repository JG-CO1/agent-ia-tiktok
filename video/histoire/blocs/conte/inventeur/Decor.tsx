/**
 * « Dans cette ville, TOUT existait déjà » (humour) — le décor dynamique : une ville de blocs en plein jour (ciel bleu, nuages cubiques, soleil cubique), un ciel d'orage pour la pluie.
 * Une seule scène est dessinée à la fois, celle où se trouve la caméra (400 unités de décalage en x par lieu). Dessiné ici : panneaux et enseignes, acteurs, gros bouton rouge et canapé qui jaillit,
 * porte automatique, pluie torrentielle et foudre, sandwich en couches et sa bouchée, cœurs, soleil cubique, banc lancé, panneau du twist, rires, onomatopées, étoiles, sueur, vapeur, étincelles.
 * Le roulis de caméra (`e.roulis`) est simulé en faisant tourner le monde autour de l'axe de visée. Aucun logo, aucune marque : tout est inventé.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import type { Teinte } from "../../avatar";
import { Zone, type EtatConte } from "../lib";
import { entre, lisse, mel3 } from "../../maths";
import { BOUTON, CANAPE, DX, PARC, PANNEAU, PI, PORTE, construireMonde, type Panneau } from "./monde";
import { I, flashEclair, tEff, type DonneesI } from "./histoire";
import { OmbreActeur, PersoDessin, tetePos, toutes, trouve, type Aff } from "./persos";
import {
  BancObjet, BoutonRouge, Canape, Coeurs, Eclair, Etincelles, Etoiles, Fumee, Gouttes, NuagesOrage, Onoma, PanneauTwist, PorteBattante, Pouf, Pluie, Rafale, Sandwich, Soleil, Sp, Traits, Vapeur,
} from "./objets";
import { texAuto, texCiel, texCielOrage, texEnseigne } from "./toile";

const TEINTE_J: Teinte = [1.05, 1.0, 0.95];
const TEINTE_L: Teinte = [1.25, 1.18, 1.0];
const TEINTE_P: Teinte = [1.06, 1.02, 0.97];
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k].map((x) => Math.round(x * 50) / 50) as Teinte;
/** Lieu (0-based) selon la position de la caméra en x. */
export const sceneDe = (x: number) => Math.max(0, Math.min(6, Math.round(x / DX)));
const sgn = (x: number) => (x < 0 ? -1 : 1);
/** Intensité de l'orage (0..1) : le ciel noircit au mot « pluie » et tout le lieu 2 en reste teinté. */
export const orage = (ev: Record<string, number>, T: number) => lisse(entre(T, ev.pluie - 0.2, ev.pluie + 0.55));
/** Apparition du panneau du twist (0 → 1). */
export const kPanneau = (ev: Record<string, number>, T: number) => entre(T, ev.panneau, ev.panneau + 0.55);

// ------------------------------------------------------------------ Panneaux
function texPanneau(p: Panneau): THREE.Texture {
  const h = Math.round((1024 * p.h) / p.w);
  const E = (t: string, fond: string, encre: string, o: { bord?: string; sous?: string; taille?: number } = {}) => texEnseigne(t, fond, encre, { w: 1024, h, ...o });
  switch (p.tex) {
    case "ens-boutique": return E("BOUTIQUE", "#2F6FB5", "#FFFFFF", { bord: "#FFD23F" });
    case "ens-mairie": return E("MAIRIE", "#1ABC9C", "#FFFFFF", { bord: "#F4C20D" });
    case "porte-auto": return texAuto();
    default: return E("VILLE", "#2F6FB5", "#FFFFFF");
  }
}
const Panneaux: React.FC<{ sc: number; liste: Panneau[] }> = ({ sc, liste }) => (
  <>
    {liste.map((p, i) => (
      <mesh key={i} position={[sc * DX + p.p[0], p.p[1], p.p[2]]} rotation={[0, p.ry ?? 0, 0]} renderOrder={2}>
        <planeGeometry args={[p.w, p.h]} />
        <meshBasicMaterial map={texPanneau(p)} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    ))}
  </>
);

// ------------------------------------------------------------------ Ciel et nuages
const Ciel: React.FC<{ cam: V3; T: number; ks: number }> = ({ cam, T, ks }) => (
  <group position={[cam[0], 0, cam[2]]}>
    <mesh position={[0, 500, 0]} renderOrder={-30}>
      <cylinderGeometry args={[420, 420, 1200, 32, 1, true]} />
      <meshBasicMaterial map={texCiel()} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
    {ks > 0.01 && (
      <mesh position={[0, 500, 0]} renderOrder={-29}>
        <cylinderGeometry args={[416, 416, 1200, 32, 1, true]} />
        <meshBasicMaterial map={texCielOrage()} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} transparent opacity={ks} />
      </mesh>
    )}
    {ks < 0.97 &&
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const a = (i / 10) * PI * 2 + 0.4;
        const r = 260 + (i % 3) * 30;
        const x = Math.sin(a) * r + Math.sin(T * 0.05 + i) * 5;
        const z = Math.cos(a) * r;
        const y = 80 + (i % 4) * 14;
        const s = 1 - ks;
        return (
          <group key={i} position={[x, y, z]} rotation={[0, a, 0]} scale={s}>
            <mesh>
              <boxGeometry args={[46, 8, 14]} />
              <meshBasicMaterial color="#FFFFFF" fog={false} toneMapped={false} />
            </mesh>
            <mesh position={[-9, 6, 0]}>
              <boxGeometry args={[24, 8, 12]} />
              <meshBasicMaterial color="#FFFFFF" fog={false} toneMapped={false} />
            </mesh>
            <mesh position={[11, 5, 1]}>
              <boxGeometry args={[18, 7, 11]} />
              <meshBasicMaterial color="#F4FAFF" fog={false} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
  </group>
);

// ------------------------------------------------------------------ Effets génériques d'un acteur
const EffetsActeur: React.FC<{ a: Aff; T: number }> = ({ a, T }) => {
  const h = tetePos(a);
  const top: V3 = [h[0], h[1] + 1.6 * a.ech, h[2]];
  const rapide = a.v > 4.5 && (a.al === "panic" || a.al === "sprint" || a.al === "run");
  const horiz = Math.abs(Math.sin(a.ry)) > 0.55;
  return (
    <>
      {a.fx.sueur ? <Gouttes p={[h[0], h[1] + 0.3, h[2]]} T={T} k={a.fx.sueur} s={0.5 * Math.max(0.7, a.ech)} g={a.graine} /> : null}
      {a.fx.vapeur && a.fx.vapeur > 0.05 ? <Vapeur p={[h[0], h[1] + 0.9, h[2]]} T={T} k={Math.min(1, a.fx.vapeur)} s={a.ech} /> : null}
      {a.fx.etoiles ? <Etoiles p={[h[0], h[1] + 1.2, h[2]]} T={T} r={1.0} /> : null}
      {a.fx.exclam ? <Onoma p={[top[0], top[1] + 0.7, top[2]]} texte="!" u={0.4} dur={5} s={2.2} fond="#FFD23F" rot={0.05} /> : null}
      {a.fx.eclairs ? <Etincelles p={[a.p[0], a.p[1] + 1.8, a.p[2]]} T={T} k={a.fx.eclairs} r={1.6} n={8} s={1.1} /> : null}
      {a.fx.fumee ? <Fumee p={[h[0], h[1] + 0.9, h[2]]} T={T} k={a.fx.fumee} s={1.2} /> : null}
      {rapide && horiz ? <Traits p={[a.p[0], a.p[1] + 0.6, a.p[2]]} T={T} dir={sgn(Math.sin(a.ry))} k={Math.min(1, a.v / 7)} /> : null}
    </>
  );
};

// ------------------------------------------------------------------ Décor dynamique par lieu
type PropsDyn = { d: DonneesI; T: number; frame: number; cam: { pos: V3; look: V3; fov: number } };
const ressort = (u: number) => (u <= 0 ? 0 : u < 0.2 ? (u / 0.2) * 1.3 : u < 0.36 ? 1.3 - ((u - 0.2) / 0.16) * 0.4 : u < 0.52 ? 0.9 + ((u - 0.36) / 0.16) * 0.1 : 1);
const hanche = (d: DonneesI, id: string, T: number): V3 => {
  const a = trouve(d, id, T);
  return a ? tetePos(a) : [0, 3, 0];
};

const DECOR_S: Array<React.FC<PropsDyn>> = [
  // ---------------------------------------------------------------- 0 : la place, le bouton, le canapé
  ({ d, T }) => {
    const ev = d.ev;
    const X = 0;
    const kp = lisse(entre(T, ev.presse - 0.08, ev.presse + 0.03)) * (1 - lisse(entre(T, ev.presse + 0.25, ev.presse + 0.6)));
    const up = T - ev.presse;
    const chaud = up >= 0 ? Math.max(0, 1 - up * 2.2) : 0;
    const lueur = T < ev.presse ? 0.75 + 0.25 * Math.sin(T * 8) : 0.8 + 0.7 * chaud;
    const uc = T - ev.canape;
    const s = ressort(uc / 0.9);
    return (
      <>
        <group position={[X + BOUTON.x, 1.45, BOUTON.z]}>
          <BoutonRouge k={kp} lueur={lueur} chaud={chaud} T={T} />
        </group>
        {uc >= 0 && (
          <group position={[X + CANAPE.x, 0, CANAPE.z]} scale={[s * (1 + 0.12 * Math.max(0, 1 - uc * 3)), s, s * (1 + 0.12 * Math.max(0, 1 - uc * 3))]}>
            <Canape t={TEINTE_P} />
          </group>
        )}
        <Rafale p={[X + CANAPE.x, 2.4, CANAPE.z]} u={uc} dur={1.7} n={110} seed={3} vit={13} grav={22} taille={0.62} />
        <Rafale p={[X + BOUTON.x, 3.0, BOUTON.z]} u={up} dur={0.9} n={46} seed={9} vit={10} grav={14} taille={0.4} couleurs={["#FFE27A", "#FFFFFF", "#FF5A4A"]} />
        <Pouf p={[X + CANAPE.x, 2.4, CANAPE.z + 1.0]} u={uc} dur={1.0} s={9} />
        <Onoma p={[X + CANAPE.x - 1.5, 9.8, CANAPE.z + 3.0]} texte="POUF !" u={uc} dur={1.5} s={4.6} fond="#FFD23F" rot={-0.1} />
        <Onoma p={[X + BOUTON.x - 1.8, 6.2, BOUTON.z + 3.2]} texte="CLIC !" u={up} dur={1.0} s={3.2} fond="#FF5A4A" rot={0.1} />
        <Pouf p={[X + BOUTON.x, 2.4, BOUTON.z + 0.4]} u={up} dur={0.7} s={5.0} />
      </>
    );
  },
  // ---------------------------------------------------------------- 1 : la porte automatique
  ({ d, T }) => {
    const ev = d.ev;
    const X = DX;
    const open = lisse(entre(T, ev.ouvreP, ev.ouvreP + 0.4));
    const ferme = lisse(entre(T, ev.five2 + 0.5, ev.five2 + 1.4));
    const ang = 1.7 * open * (1 - ferme) + 0.06 * Math.sin(Math.max(0, T - ev.ouvreP - 0.4) * 9) * Math.exp(-Math.max(0, T - ev.ouvreP - 0.4) * 2) * open;
    const ub = T - ev.bump;
    const h2 = trouve(d, "hab2", T);
    const hp = h2 ? tetePos(h2) : ([X + 3.4, 3, -3] as V3);
    return (
      <>
        <group position={[X + PORTE.x - PORTE.w / 2, 0.0, PORTE.zMur + 0.18]}>
          <PorteBattante w={PORTE.w} h={PORTE.h} ang={ang} />
        </group>
        <Onoma p={[X + PORTE.x, PORTE.h + 2.4, 0.5]} texte="CHUUUT !" u={T - ev.ouvreP} dur={0.9} s={3.0} fond="#7FD0FF" rot={0.06} />
        <Pouf p={[X + 3.6, 3.2, -6.6]} u={ub} dur={0.9} s={6.0} />
        <Onoma p={[X + 6.4, 8.4, 0.5]} texte="BOUM !" u={ub} dur={1.3} s={4.8} fond="#FFD23F" rot={-0.1} />
        {T > ev.bump + 0.8 && T < ev.ha2 + 0.9 && <Etoiles p={[hp[0], hp[1] + 1.2, hp[2]]} T={T} r={0.9} n={3} s={0.6} />}
      </>
    );
  },
  // ---------------------------------------------------------------- 2 : la pluie torrentielle, la foudre
  ({ d, T, cam }) => {
    const ev = d.ev;
    const X = 2 * DX;
    const ks = orage(ev, T);
    const kr = lisse(entre(T, ev.plui, ev.plui + 0.7));
    const u = T - ev.eclair;
    const h = hanche(d, "heros", T);
    // l'éclair : zigzag blanc qui tombe sur la tête du héros, clignote
    const eo = u < 0 || u > 0.4 ? 0 : u < 0.06 ? 1 : u < 0.1 ? 0.0 : u < 0.2 ? 1 : 0.45 * (1 - (u - 0.2) / 0.2);
    const parap = [ev.parap1, ev.parap2, ev.parap3];
    return (
      <>
        <NuagesOrage x={X} z={-20} k={ks} T={T} />
        <Pluie T={T} cam={{ pos: cam.pos, look: cam.look }} k={kr} />
        {eo > 0 && <Eclair p={[h[0], h[1] + 0.6, h[2]]} h={46} o={eo} />}
        {parap.map((t0, i) => {
          const hb = hanche(d, `hab${i + 1}`, T);
          return <Pouf key={i} p={[hb[0], hb[1] + 2.2, hb[2]]} u={T - t0} dur={0.5} s={2.8} />;
        })}
        <Onoma p={[h[0] + 2.2, h[1] + 6.2, h[2] + 1.2]} texte="CRAAAC !" u={u} dur={0.55} s={5.0} fond="#FFFFFF" rot={-0.12} />
        <Onoma p={[h[0] - 3.2, 9.4, h[2]]} texte="SPLASH !" u={T - ev.plui - 0.5} dur={0.9} s={3.0} fond="#7FD0FF" rot={0.1} />
      </>
    );
  },
  // ---------------------------------------------------------------- 3 : le sandwich
  ({ d, T }) => {
    const ev = d.ev;
    const X = 3 * DX;
    const c: [number, number, number, number] = [
      lisse(entre(T, ev.pain - 0.05, ev.pain + 0.22)),
      lisse(entre(T, ev.fromage - 0.05, ev.fromage + 0.22)),
      lisse(entre(T, ev.jambon - 0.05, ev.jambon + 0.22)),
      lisse(entre(T, ev.jambon + 0.4, ev.jambon + 0.62)),
    ];
    const um = T - ev.mord;
    const mord = lisse(entre(T, ev.mord, ev.mord + 0.12));
    const px = 3.5;
    return (
      <>
        <group position={[X + px, 3.1, -1.0]} scale={0.95}>
          <Sandwich couches={c} mord={mord} t={TEINTE_P} />
        </group>
        {[ev.pain, ev.fromage, ev.jambon].map((t0, i) => (
          <Pouf key={i} p={[X + px - 1 + i, 3.9 + i * 0.3, -0.4]} u={T - t0 - 0.2} dur={0.5} s={2.8} />
        ))}
        <Pouf p={[X + px, 4.0, -0.4]} u={T - ev.jambon - 0.5} dur={0.5} s={3.2} />
        <Rafale p={[X + px + 1.8, 4.0, -0.4]} u={um} dur={1.2} n={36} seed={5} vit={6} grav={20} taille={0.28} couleurs={["#E8AE55", "#F3C47A", "#F2788A", "#FFD23F"]} vers={[1, 1, 1]} />
        <Onoma p={[X + px + 2.4, 8.6, 1.4]} texte="CROC !" u={um} dur={1.2} s={4.2} fond="#FFD23F" rot={0.1} />
        <Onoma p={[X + px - 3.6, 8.0, 1.0]} texte="TADA !" u={T - ev.sandwich} dur={1.0} s={3.2} fond="#FF8A2B" rot={-0.1} />
      </>
    );
  },
  // ---------------------------------------------------------------- 4 : la mère, le bisou
  ({ d, T }) => {
    const ev = d.ev;
    const X = 4 * DX;
    const ub = T - ev.bisou;
    const h = hanche(d, "heros", T);
    const m = hanche(d, "mere", T);
    return (
      <>
        <Coeurs p={[(h[0] + m[0]) / 2, h[1] + 1.0, h[2] + 0.6]} u={ub} dur={2.0} s={1.5} n={9} />
        <Pouf p={[(h[0] + m[0]) / 2, h[1] + 0.4, h[2] + 0.8]} u={ub} dur={0.7} s={4.4} c="#FFC0D8" />
        <Onoma p={[(h[0] + m[0]) / 2 + 0.4, h[1] + 4.6, h[2] + 1.0]} texte="MWAH !" u={ub} dur={1.3} s={3.6} fond="#FF8AB5" rot={-0.1} />
        <Pouf p={[m[0], 0.8, m[2]]} u={T - ev.mereCourt - 0.0} dur={0.5} s={3.0} />
      </>
    );
  },
  // ---------------------------------------------------------------- 5 : le parc, le soleil cubique, le banc
  ({ d, T, cam }) => {
    const ev = d.ev;
    const X = 5 * DX;
    const hero = trouve(d, "heros", T);
    const sol: V3 = [X + PARC.banc.x, 0, PARC.banc.z];
    let pos: V3 = sol;
    let rot: V3 = [0, 0, 0];
    if (hero) {
      const tenu: V3 = [hero.p[0], hero.p[1] + 4.3, hero.p[2] + 0.3];
      const kL = lisse(entre(T, ev.grab, ev.allez + 0.25));
      const trem = T > ev.grab ? Math.sin(T * 43) * 0.07 * kL : 0;
      pos = mel3(sol, tenu, kL);
      pos = [pos[0] + trem, pos[1] + Math.abs(trem), pos[2]];
      rot = [-0.12 * kL * Math.sin(T * 35), 0, 0.05 * kL * Math.sin(T * 29)];
      const ul = T - ev.lance;
      if (ul > 0) {
        const v: V3 = [-6, 9, 25];
        pos = [tenu[0] + v[0] * ul, tenu[1] + v[1] * ul - 0.5 * 26 * ul * ul, tenu[2] + v[2] * ul];
        rot = [ul * 5, ul * 1.5, ul * 3];
      }
    }
    return (
      <>
        <Soleil cam={cam.pos} T={T} o={1} />
        <group position={pos} rotation={rot}>
          <BancObjet t={TEINTE_P} />
        </group>
        <Pouf p={[sol[0], 0.9, sol[2] + 0.4]} u={T - ev.grab} dur={0.8} s={5} />
        <Onoma p={[sol[0] - 3.4, 7.6, sol[2] + 1.6]} texte="GRRR !" u={T - ev.grab - 0.2} dur={1.2} s={4.0} fond="#FF5A4A" rot={-0.1} />
        <Onoma p={[sol[0] + 2.4, 8.6, sol[2] + 1.6]} texte="WHOOOSH !" u={T - ev.lance} dur={1.0} s={4.2} fond="#FFD23F" rot={0.1} />
      </>
    );
  },
  // ---------------------------------------------------------------- 6 : le panneau, les rires
  ({ d, T }) => {
    const ev = d.ev;
    const X = 6 * DX;
    const kp = kPanneau(ev, T);
    const rires: React.ReactNode[] = [];
    const ids = ["maire", "hab1", "hab2", "hab3", "joueur"];
    const txt = ["HA HA !", "HI HI !", "HO HO HO !", "HA HA HA !"];
    if (T >= ev.rit && T < ev.rienRit) {
      ids.forEach((id, j) => {
        const h = hanche(d, id, T);
        for (let m = 0; m < 3; m++) {
          const t0 = ev.rit + 0.1 * j + 0.62 * m + (j % 2) * 0.2;
          const u = ((T - t0) % 1.9 + 1.9) % 1.9;
          const n = Math.floor((T - t0) / 1.9);
          if (T < t0) continue;
          rires.push(<Onoma key={`${id}${m}`} p={[h[0] + (j - 2) * 0.35, h[1] + 2.4 + m * 0.2, h[2] + 0.4]} texte={txt[(j + m + n) % txt.length]} u={u} dur={0.7} s={1.9} fond={j % 2 ? "#FFD23F" : "#FF8A2B"} rot={(j - 2) * 0.06} />);
        }
      });
    }
    return (
      <>
        <group position={[X + PANNEAU.x, 0, PANNEAU.z]}>
          <PanneauTwist w={PANNEAU.w} h={PANNEAU.h} k={kp} T={T} />
        </group>
        <Pouf p={[X + PANNEAU.x - 4, 0.8, PANNEAU.z + 0.6]} u={T - ev.panneau - 0.35} dur={0.8} s={7} />
        <Pouf p={[X + PANNEAU.x + 4, 0.8, PANNEAU.z + 0.6]} u={T - ev.panneau - 0.35} dur={0.8} s={7} />
        {rires}
      </>
    );
  },
];

// ------------------------------------------------------------------ Le monde
export type EtatI = EtatConte & { roulis?: number };
export const MondeInventeur: React.FC<{ e: EtatConte; frame: number; data: DonneesI | unknown }> = ({ e, frame, data }) => {
  const d = I({ data });
  const Treel = frame / 30;
  const T = tEff(d.ev, Treel);
  const fr = Math.round(T * 30);
  const cam = e.cam.pos;
  const sc = sceneDe(cam[0]);
  const M = construireMonde();
  const g = M.scenes[sc];
  const acteurs = toutes(d, T).filter((a) => a.sc === sc);
  const Dyn = DECOR_S[sc];
  const camP = { pos: e.cam.pos, look: e.cam.look, fov: e.cam.fov };
  const ks = sc === 2 ? orage(d.ev, T) : 0;
  const tj = mixT(TEINTE_J, [0.62, 0.7, 0.86], ks);
  const tl = mixT(TEINTE_L, [0.95, 0.98, 1.05], ks);
  const tp = mixT(TEINTE_P, [0.78, 0.82, 0.92], ks);
  const roulis = (e as EtatI).roulis ?? 0;
  const contenu = (
    <>
      <Ciel cam={cam} T={T} ks={ks} />
      <group position={[sc * DX, 0, 0]}>
        <Zone g={g.ext} t={tj} />
        <Zone g={g.lum} t={tl} />
      </group>
      <Panneaux sc={sc} liste={M.panneaux[sc]} />
      <Dyn d={d} T={T} frame={fr} cam={camP} />
      {acteurs.map((a) => (
        <React.Fragment key={a.id}>
          <PersoDessin a={a} frame={fr} T={T} t={tp} />
          {a.rx === 0 && a.p[1] < 0.6 ? <OmbreActeur a={a} /> : null}
          <EffetsActeur a={a} T={T} />
        </React.Fragment>
      ))}
    </>
  );
  if (!roulis) return contenu;
  // roulis : on fait tourner le monde autour de l'axe de visée, passant par la caméra
  const f = new THREE.Vector3(e.cam.look[0] - e.cam.pos[0], e.cam.look[1] - e.cam.pos[1], e.cam.look[2] - e.cam.pos[2]).normalize();
  const q = new THREE.Quaternion().setFromAxisAngle(f, roulis);
  return (
    <group position={e.cam.pos} quaternion={q}>
      <group position={[-e.cam.pos[0], -e.cam.pos[1], -e.cam.pos[2]]}>{contenu}</group>
    </group>
  );
};

export const cielInventeur = (e?: EtatConte) => e?.ciel ?? "#8EC9F5";
void [flashEclair, Sp, Vapeur];
