/**
 * « Je reviens » (humour) — le décor dynamique : une petite ville de blocs en plein jour (ciel bleu, nuages cubiques, lumière chaude). Une seule scène est dessinée à la fois,
 * celle où se trouve la caméra (400 unités de décalage en x par scène). Dessiné ici : panneaux et enseignes, acteurs, chiffres du décompte, porte vitrée qui vibre,
 * baguette qui s'envole, chaise qui vole, globe, lampe d'interrogatoire, porte de la salle de réunion, tourbillon du policier, drapeaux, gyrophare et ALARME, cadenas « 5 s » et sa chaîne,
 * onomatopées, étoiles, gouttes de sueur, vapeur, traits de vitesse, bulle de pensée du suspect. Aucun logo, aucune marque : tout est inventé.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import type { Teinte } from "../../avatar";
import { Faisceau, Tache, Zone, type EtatConte } from "../lib";
import { entre, lisse } from "../../maths";
import { DX, MAIRIE, PI, SALLE, COMMISSARIAT, construireMonde, type Panneau } from "./monde";
import { J, type DonneesJ } from "./histoire";
import { PersoDessin, OmbreActeur, tetePos, toutes, trouve, type Aff } from "./persos";
import { Alarme, Baguette, Battant, Cadenas, Chaine, Chaise, Chiffre, Drapeau, Etoiles, Globe, Gouttes, Gyrophare, Onoma, Pensee, PorteVitree, Pouf, Sp, Traits, Vapeur } from "./objets";
import { texCadran, texCiel, texDrapeau, texEnseigne, texFenetre, texGraduations, texPortrait, texPouf, texRecherches, texReglement } from "./toile";

const TEINTE_J: Teinte = [1.05, 1.0, 0.95];
const TEINTE_L: Teinte = [1.25, 1.18, 1.0];
const TEINTE_P: Teinte = [1.06, 1.02, 0.97];
/** Scène (0-based) selon la position de la caméra en x. */
export const sceneDe = (x: number) => Math.max(0, Math.min(5, Math.round(x / DX)));

// ------------------------------------------------------------------ Panneaux
function texPanneau(p: Panneau): THREE.Texture {
  const h = Math.round((1024 * p.h) / p.w);
  const E = (t: string, fond: string, encre: string, o: { bord?: string; sous?: string; taille?: number } = {}) => texEnseigne(t, fond, encre, { w: 1024, h, ...o });
  switch (p.tex) {
    case "reglement": return texReglement();
    case "ens-mairie": return E("MAIRIE", "#1ABC9C", "#FFFFFF", { bord: "#F4C20D" });
    case "ens-boulangerie": return E("BOULANGERIE", "#B5483A", "#FFE9B8", { bord: "#FFFFFF" });
    case "ens-fleurs": return E("FLEURS", "#2FA39A", "#FFFFFF", { bord: "#FFFFFF" });
    case "ens-journaux": return E("JOURNAUX", "#3F6FB5", "#FFFFFF", { bord: "#FFFFFF" });
    case "ens-pain": return E("PAIN FRAIS", "#F7E3B5", "#B5483A", { bord: "#8A5A36" });
    case "ens-station": return E("STATION", "#16213E", "#FFC21E", { bord: "#FFFFFF" });
    case "ens-station-haut": return E("STATION", "#FFC21E", "#16213E", { bord: "#FFFFFF" });
    case "ens-atelier": return E("ATELIER", "#2B2B33", "#FFD23F", { bord: "#E9573F" });
    case "ens-commissariat": return E("COMMISSARIAT", "#16213E", "#FFFFFF", { bord: "#F4C20D" });
    case "graduations": return texGraduations();
    case "recherches": return texRecherches();
    case "fenetre": return texFenetre();
    case "cadran": return texCadran();
    case "portrait": return texPortrait();
    case "drapeau-mur": return texDrapeau();
    default: return texReglement();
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
const Ciel: React.FC<{ cam: V3; T: number }> = ({ cam, T }) => (
  <group position={[cam[0], 0, cam[2]]}>
    <mesh position={[0, 500, 0]} renderOrder={-30}>
      <cylinderGeometry args={[420, 420, 1200, 32, 1, true]} />
      <meshBasicMaterial map={texCiel()} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
      const a = (i / 10) * PI * 2 + 0.4;
      const r = 260 + (i % 3) * 30;
      const x = Math.sin(a) * r + Math.sin(T * 0.05 + i) * 5;
      const z = Math.cos(a) * r;
      const y = 80 + (i % 4) * 14;
      return (
        <group key={i} position={[x, y, z]} rotation={[0, a, 0]}>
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
const sgn = (x: number) => (x < 0 ? -1 : 1);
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
      {rapide && horiz ? <Traits p={[a.p[0], a.p[1] + 0.6, a.p[2]]} T={T} dir={sgn(Math.sin(a.ry))} k={Math.min(1, a.v / 7)} /> : null}
    </>
  );
};

// ------------------------------------------------------------------ Décor dynamique par scène
type PropsDyn = { d: DonneesJ; T: number; frame: number; cam: { pos: V3; look: V3; fov: number } };
const DECOR_S: Array<React.FC<PropsDyn>> = [
  // ---------------------------------------------------------------- 0 : la place
  ({ d, T }) => {
    const ev = d.ev;
    const hab = trouve(d, "hab", ev.rien + 0.1);
    const u = T - (ev.rien + 0.1);
    // la baguette s'envole puis retombe, et reste par terre
    let bag: React.ReactNode = null;
    if (hab && u >= 0) {
      const x0 = hab.p[0] + 0.6;
      const z0 = hab.p[2] + 0.8;
      const uu = Math.min(u, 1.15);
      const y = Math.max(0.35, 2.4 + 11 * uu - 11 * uu * uu);
      const fin = u > 1.1;
      bag = (
        <group position={[x0 + 2.2 * uu, y, z0 + 0.9 * uu]} rotation={[fin ? 0 : uu * 11, 0.8 + (fin ? 0 : uu * 2), fin ? 0 : uu * 4]}>
          <Baguette />
        </group>
      );
    }
    const pop = T - ev.pop;
    return (
      <>
        {bag}
        <Pouf p={[3.0, 2.6, -9.0]} u={pop} dur={0.9} s={5.5} />
        <Onoma p={[7.0, 7.0, -7.0]} texte="POP !" u={pop} dur={1.0} s={3.2} fond="#FFD23F" rot={-0.12} />
        <Onoma p={[4.0, 9.0, 3.0]} texte="ATTENTION !" u={T - ev.attention} dur={1.3} s={3.4} fond="#FF5A4A" rot={-0.08} />
        <Pouf p={[-0.9, 0.9, 4.6]} u={T - (ev.attention - 0.12)} dur={0.6} s={3.4} />
      </>
    );
  },
  // ---------------------------------------------------------------- 1 : la boulangerie
  ({ d, T }) => {
    const ev = d.ev;
    const pol = trouve(d, "pol", T);
    const ub = T - ev.revenu2;
    const wob = ub > 0 ? 0.16 * Math.exp(-ub * 2.2) * Math.sin(ub * 24) : 0;
    const chiffres: Array<[string, number, string | undefined]> = [["5", ev.cinq2, undefined], ["4", ev.quatre, undefined], ["3", ev.trois2, undefined], ["2", ev.deux, undefined], ["1", ev.un, "#FF5A4A"], ["0", ev.je2 - 0.35, "#FF3B30"]];
    let cur: [string, number, string | undefined] | null = null;
    for (const c of chiffres) if (T >= c[1] && T < ev.revenu2 - 0.05) cur = c;
    const hp = pol ? tetePos(pol) : ([DX + 3.8, 3, 6] as V3);
    return (
      <>
        <group position={[DX + 5, 3.3, 0.25]} rotation={[0, wob, 0]}>
          <PorteVitree ang={0} />
        </group>
        {cur && <Chiffre p={[hp[0] - 0.6, hp[1] + 3.3, hp[2] + 0.3]} n={cur[0]} u={T - cur[1]} s={3.6} c={cur[2]} />}
        <Pouf p={[DX + 5, 3.4, 1.2]} u={ub} dur={0.9} s={5} />
        <Onoma p={[DX + 5, 8.6, 2.8]} texte="BONK !" u={ub} dur={1.3} s={4.6} fond="#FFD23F" rot={-0.1} />
      </>
    );
  },
  // ---------------------------------------------------------------- 2 : la station-service
  ({ d, T }) => {
    const ev = d.ev;
    const pol = trouve(d, "pol", T);
    const hp = pol ? tetePos(pol) : ([2 * DX + 6, 3, 16] as V3);
    const arr = ev.court3 + 2.17;
    const chiffres: Array<[string, number]> = [["5", ev.cinq3], ["4", ev.cinq3 + 0.8]];
    let cur: [string, number] | null = null;
    for (const c of chiffres) if (T >= c[1] && T < ev.quoi3 - 0.1) cur = c;
    return (
      <>
        {cur && <Chiffre p={[hp[0] - 0.5, hp[1] + 3.0, hp[2] + 0.3]} n={cur[0]} u={T - cur[1]} s={3.4} />}
        <Pouf p={[2 * DX + 25.8, 2.2, -3.0]} u={T - arr} dur={0.9} s={6} />
        <Onoma p={[2 * DX + 25.8, 8.5, -1.0]} texte="CLANG !" u={T - arr} dur={1.1} s={4.4} fond="#FFD23F" rot={0.1} />
        <Pouf p={[hp[0], 0.8, hp[2]]} u={T - ev.quoi3} dur={0.6} s={3.4} />
      </>
    );
  },
  // ---------------------------------------------------------------- 3 : le commissariat
  ({ d, T }) => {
    const ev = d.ev;
    const sus = trouve(d, "sus", T);
    const [cx, , cz] = COMMISSARIAT.chairePolicier;
    const X = 3 * DX;
    // la chaise du policier : à sa place, puis elle vole au TROIS
    const u = T - ev.TROIS;
    let chaise: React.ReactNode;
    if (u < 0) {
      chaise = (
        <group position={[X + cx, 0, cz]} rotation={[0, -PI / 2, 0]} scale={0.95}>
          <Chaise t={TEINTE_P} />
        </group>
      );
    } else {
      const uu = Math.min(u, 0.74);
      const x = cx + 11 * uu;
      const y = Math.max(0, 15 * uu - 20 * uu * uu);
      const tombee = u >= 0.74;
      chaise = (
        <group position={[X + x, tombee ? 1.1 : y + 1.2, cz + 0.8 * uu]} rotation={tombee ? [0, -PI / 2 + 0.4, PI / 2 + 0.3] : [uu * 5, -PI / 2 + uu * 2, uu * 6]} scale={0.95}>
          <group position={[0, -1.2, 0]}>
            <Chaise t={TEINTE_P} />
          </group>
        </group>
      );
    }
    // le globe : sur la table, puis dans les mains du policier, puis reposé
    const surTable = T < ev.mais4 + 0.15 || T > ev.avec - 0.5;
    const ub = T - (ev.pourquoi + 0.1);
    const uc = T - (ev.TROIS - 0.05);
    const tb = ev.elle + 0.9;
    const kb = lisse(entre(T, tb, tb + 0.25));
    return (
      <>
        {chaise}
        {surTable && (
          <group position={[X + 1.8, 2.15, -3.0]} scale={1.3}>
            <Globe t={TEINTE_P} />
          </group>
        )}
        {/* lampe d'interrogatoire : faisceau et tache de lumière sur le sol */}
        <Faisceau p={[X + COMMISSARIAT.chaiseSuspect[0], 5.9, COMMISSARIAT.chaiseSuspect[2]]} dir={[0, -1, 0]} long={5.8} rayon={3.2} c="#FFF3B0" o={0.1} />
        <Tache p={[X + COMMISSARIAT.chaiseSuspect[0], 0.12, COMMISSARIAT.chaiseSuspect[2]]} s={[8, 8]} c="#FFF6C8" o={0.4} />
        <Pouf p={[X + 3.0, 2.2, -1.5]} u={ub} dur={0.7} s={4.2} />
        <Onoma p={[X + 1.0, 6.6, -1.0]} texte="BAM !" u={ub} dur={0.9} s={3.8} fond="#FF8A2B" rot={-0.12} />
        <Pouf p={[X + 11.9, 0.6, -1.0]} u={u - 0.74} dur={0.9} s={5} />
        <Onoma p={[X + 8.5, 6.2, -1.0]} texte="CRAC !" u={u - 0.74} dur={1.0} s={4.2} fond="#FFD23F" rot={0.1} />
        <Onoma p={[X + 3.0, 7.4, 1.0]} texte="BAM !" u={uc} dur={0.9} s={3.6} fond="#FF8A2B" rot={0.08} />
        {sus && kb > 0.01 && (
          <>
            <Sp p={[sus.p[0] + 0.9, 5.3, sus.p[2] + 0.8]} s={0.7 * kb} map={texPouf()} o={0.95} ordre={46} />
            <Sp p={[sus.p[0] + 1.5, 5.9, sus.p[2] + 0.9]} s={1.1 * kb} map={texPouf()} o={0.95} ordre={46} />
            <Pensee p={[sus.p[0] + 3.4, 8.6, sus.p[2] + 1.0]} k={kb} />
          </>
        )}
      </>
    );
  },
  // ---------------------------------------------------------------- 4 : la salle de réunion
  ({ d, T }) => {
    const ev = d.ev;
    const X = 4 * DX;
    const p = SALLE.porte;
    const tSortie = ev.reviens5 + 1.9;
    const tP = ev.cinq5 + 0.9;
    let ang = 0;
    const us = T - tSortie;
    if (us > 0 && us < 0.6) ang = 0.9 * Math.sin((us / 0.6) * PI);
    const up = T - tP;
    if (up >= 0) ang = up < 0.12 ? 1.75 * lisse(up / 0.12) : 0.75 + 1.0 * Math.exp(-(up - 0.12) * 3.2) * Math.cos((up - 0.12) * 13);
    const pol = trouve(d, "pol", T);
    const [cx, , cz] = SALLE.centre;
    const tourne = T > tP + 0.5 && T < ev.mais5;
    const aT = (T - tP) * 11;
    return (
      <>
        <group position={[X + p.x - (p.w - 0.4) / 2, 0.3, -15.35]}>
          <Battant w={p.w - 0.4} h={p.h - 0.4} ang={ang} />
        </group>
        <Pouf p={[X - 17, 1.4, -13.5]} u={T - tP} dur={0.9} s={5.5} />
        <Onoma p={[X - 14, 12.5, -10]} texte="BANG !" u={T - tP} dur={1.0} s={4.6} fond="#FF5A4A" rot={-0.1} />
        {tourne && (
          <>
            <mesh position={[X + cx - 4.5, 0.25, cz]} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
              <ringGeometry args={[1.5, 2.7, 40]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = aT - 0.6 - i * 0.55;
              return <Sp key={i} p={[X - 9.5 + Math.sin(a) * 2.1, 0.9 + i * 0.05, -5 + Math.cos(a) * 2.1]} s={1.5 - i * 0.14} map={texPouf()} o={0.75 - i * 0.1} ordre={30} />;
            })}
            {pol && <Traits p={[pol.p[0], pol.p[1] + 0.8, pol.p[2]]} T={T} dir={sgn(Math.cos(aT))} k={0.8} />}
          </>
        )}
        {T > tP + 0.6 && T < tP + 1.4 && <Onoma p={[X - 9.5, 7.6, -3]} texte="VRRRR !" u={T - (tP + 0.6)} dur={0.8} s={3.4} fond="#FFD23F" rot={0.05} />}
        {pol && <Pouf p={[pol.p[0], 0.7, pol.p[2]]} u={T - ev.mais5} dur={0.8} s={4.2} />}
        {T >= ev.mais5 && T < ev.mais5 + 1.2 && <Onoma p={[X - 7.4, 8.8, -4]} texte="DÉRAPE !" u={T - ev.mais5} dur={1.0} s={3.4} fond="#FFD23F" rot={-0.08} />}
      </>
    );
  },
  // ---------------------------------------------------------------- 5 : devant la mairie
  ({ d, T, cam }) => {
    const ev = d.ev;
    const X = 5 * DX;
    const tOn = ev.monsieur6 - 0.1;
    const tOff = ev.revenu6b + 0.2;
    const on = T >= tOn && T < tOff ? lisse(entre(T, tOn, tOn + 0.15)) : 0;
    const uL = T - ev.mairie6;
    const kL = uL < 0 ? 0 : uL < 0.22 ? 1.4 * (uL / 0.22) : uL < 0.4 ? 1.4 - ((uL - 0.22) / 0.18) * 0.4 : 1;
    const mai = trouve(d, "mai", T);
    return (
      <>
        {/* drapeaux de la ville (inventés : turquoise, or, violet) */}
        <Drapeau p={[X - 19.5, 15.4, MAIRIE.zF + 6]} T={T} w={5.4} h={3.6} g={0} />
        <group position={[X + 19.5, 0, 0]} scale={[-1, 1, 1]}>
          <Drapeau p={[0, 15.4, MAIRIE.zF + 6]} T={T} w={5.4} h={3.6} g={1.7} />
        </group>
        {/* gyrophare du toit et texte ALARME */}
        <group position={[X, 24, MAIRIE.zF + 2.4]}>
          <Gyrophare T={T} on={on} />
        </group>
        {on > 0.05 && <Alarme p={[X, 29.5, MAIRIE.zF + 6]} T={T} k={on} s={15} />}
        {/* bandeau ALARME accroché au champ de la caméra (lisible dans tous les plans de l'alarme, derrière les personnages proches) */}
        {on > 0.05 && (() => {
          const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]];
          const n = Math.hypot(f[0], f[1], f[2]) || 1;
          const dist = 15;
          const H = dist * Math.tan((cam.fov * PI) / 360);
          const W = H * 1.125;
          const droite: V3 = [-f[2] / (Math.hypot(f[0], f[2]) || 1), 0, f[0] / (Math.hypot(f[0], f[2]) || 1)];
          const haut: V3 = [0, 1, 0];
          const p: V3 = [cam.pos[0] + (f[0] / n) * dist + haut[0] * 0.66 * H + droite[0] * 0, cam.pos[1] + (f[1] / n) * dist + 0.66 * H, cam.pos[2] + (f[2] / n) * dist];
          return <Alarme p={p} T={T} k={on * 0.9} s={W * 0.8} test />;
        })()}
        {/* le cadenas « 5 s » et sa chaîne sur la balustrade du balcon */}
        {kL > 0.01 && (
          <>
            <Chaine a={[X - 6.2, 12.6, MAIRIE.zF + 4.35]} b={[X + 6.2, 12.6, MAIRIE.zF + 4.35]} n={14} />
            <group position={[X, 11.3, MAIRIE.zF + 4.6]} scale={0.62 * kL}>
              <Cadenas />
            </group>
            <Pouf p={[X, 11.6, MAIRIE.zF + 5.6]} u={uL} dur={0.8} s={4} />
            <Onoma p={[X + 5.5, 16.0, MAIRIE.zF + 6]} texte="CLIC !" u={uL} dur={1.0} s={3.2} fond="#FFD23F" rot={0.1} />
          </>
        )}
        {mai && T >= ev.revenu6b - 0.05 && <Pouf p={[mai.p[0], mai.p[1] + 0.7, mai.p[2]]} u={T - ev.revenu6b} dur={0.8} s={4.2} />}
      </>
    );
  },
];

// ------------------------------------------------------------------ Le monde
export const MondeJereviens: React.FC<{ e: EtatConte; frame: number; data: DonneesJ | unknown }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const d = J({ data });
  const cam = e.cam.pos;
  const sc = sceneDe(cam[0]);
  const M = construireMonde();
  const g = M.scenes[sc];
  const acteurs = toutes(d, T).filter((a) => a.sc === sc);
  const Dyn = DECOR_S[sc];
  const camP = { pos: e.cam.pos, look: e.cam.look, fov: e.cam.fov };
  return (
    <>
      <Ciel cam={cam} T={T} />
      <group position={[sc * DX, 0, 0]}>
        <Zone g={g.ext} t={TEINTE_J} />
        <Zone g={g.lum} t={TEINTE_L} />
      </group>
      <Panneaux sc={sc} liste={M.panneaux[sc]} />
      <Dyn d={d} T={T} frame={frame} cam={camP} />
      {acteurs.map((a) => (
        <React.Fragment key={a.id}>
          <PersoDessin a={a} frame={frame} T={T} t={TEINTE_P} />
          {a.rx === 0 && a.p[1] < 1.5 + (sc === 5 ? 3 : 0) && a.al !== "stop" ? <OmbreActeur a={a} /> : a.rx === 0 && <OmbreActeur a={a} />}
          <EffetsActeur a={a} T={T} />
        </React.Fragment>
      ))}
    </>
  );
};

export const cielJereviens = (e?: EtatConte) => e?.ciel ?? "#8EC9F5";
