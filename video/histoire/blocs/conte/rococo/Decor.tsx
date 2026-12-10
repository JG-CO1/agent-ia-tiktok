/**
 * « Rococo » (humour) — le décor dynamique : une ville de blocs en plein jour façon jeu de ville RP (ciel bleu, nuages cubiques, soleil cubique), panneaux et enseignes génériques, circulation (voiture qui passe,
 * autobus, voiture bleue au passage piéton, voiture de police avec gyrophare), acteurs, colis et gobelet qui volent, éclats de pose, bulles de chat, onomatopées, et les textes à l'écran plaqués sur la caméra.
 * Aucun logo, aucune marque, aucun emblème réel : tout est inventé.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import type { Teinte } from "../../avatar";
import { Zone, type EtatConte } from "../lib";
import { entre, lisse } from "../../maths";
import { MAIRIE, construireMonde, type Panneau } from "./monde";
import { FEN, R, bulles, ecrans, type DonneesR, vehicules } from "./histoire";
import { OmbreActeur, PersoDessin, relA, tetePos, toutes, trouve, type Aff } from "./persos";
import { BulleChat, Colis, Coeurs, Drapeau, EcranTexte, Etoiles, Gobelet, Gouttes, Onoma, Pouf, Soleil, Sp, Vapeur, Voiture } from "./objets";
import { texCiel, texEnseigne, texEtincelle } from "./toile";

const TEINTE_J: Teinte = [1.05, 1.0, 0.95];
const TEINTE_L: Teinte = [1.25, 1.18, 1.0];
const TEINTE_P: Teinte = [1.06, 1.02, 0.97];
const PI = Math.PI;

// ------------------------------------------------------------------ Panneaux
function texPanneau(p: Panneau): THREE.Texture {
  const h = Math.round((1024 * p.h) / p.w);
  const E = (t: string, fond: string, encre: string, o: { bord?: string; sous?: string; taille?: number } = {}) => texEnseigne(t, fond, encre, { w: 1024, h, ...o });
  switch (p.tex) {
    case "ens-sup": return E("SUPÉRETTE", "#3DBE6C", "#FFFFFF", { bord: "#FFFFFF" });
    case "ens-bus": return E("BUS", "#2F6FB5", "#FFFFFF", { bord: "#FFD23F" });
    case "ens-mairie": return E("MAIRIE", "#2F4F8F", "#FFFFFF", { bord: "#F4C20D" });
    case "ens-police": return E("POLICE", "#FFFFFF", "#2F66B8", { bord: "#2F66B8" });
    default: return E("VILLE", "#2F6FB5", "#FFFFFF");
  }
}
const Panneaux: React.FC<{ liste: Panneau[] }> = ({ liste }) => (
  <>
    {liste.map((p, i) => (
      <mesh key={i} position={p.p} rotation={[0, p.ry ?? 0, 0]} renderOrder={2}>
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

// ------------------------------------------------------------------ Éclats de pose (étincelles qui partent d'un point)
const Eclats: React.FC<{ p: V3; u: number; dur?: number; n?: number; r?: number; s?: number }> = ({ p, u, dur = 0.8, n = 8, r = 2.2, s = 1.0 }) => {
  if (u < 0 || u > dur) return null;
  const k = u / dur;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * PI * 2 + 0.3;
        const rr = (0.6 + k * r) * (0.8 + 0.4 * ((i * 7) % 3) / 2);
        return <Sp key={i} p={[p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr * 0.8, p[2] + 0.4]} s={s * (1 - k) * (0.7 + 0.3 * (i % 2))} map={texEtincelle()} o={1 - k} ordre={46} add test={false} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ Effets génériques d'un acteur
const EffetsActeur: React.FC<{ a: Aff; T: number }> = ({ a, T }) => {
  const h = tetePos(a);
  return (
    <>
      {a.face.extras?.includes("sueur") ? <Gouttes p={[h[0], h[1] + 0.3, h[2]]} T={T} k={0.7} s={0.5 * Math.max(0.7, a.ech)} g={a.graine} /> : null}
      {a.fx.sueur ? <Gouttes p={[h[0], h[1] + 0.3, h[2]]} T={T} k={a.fx.sueur} s={0.5 * Math.max(0.7, a.ech)} g={a.graine} /> : null}
      {a.fx.vapeur && a.fx.vapeur > 0.05 ? <Vapeur p={[h[0], h[1] + 0.9, h[2]]} T={T} k={Math.min(1, a.fx.vapeur)} s={a.ech} /> : null}
      {a.fx.etoiles ? <Etoiles p={[h[0], h[1] + 1.2, h[2]]} T={T} r={1.0} /> : null}
      {a.pop < 0.5 ? <Pouf p={[a.p[0], a.p[1] + 0.8, a.p[2] + 0.3]} u={a.pop} dur={0.5} s={3.2} /> : null}
    </>
  );
};

// ------------------------------------------------------------------ Objets lancés
const colisChute = (u: number, y0: number): number => {
  const h0 = Math.max(0.1, y0 - 0.6);
  const tf = Math.sqrt((2 * h0) / 30);
  if (u < tf) return y0 - 15 * u * u;
  const k = u - tf;
  return 0.6 + 2.6 * Math.abs(Math.sin(k * 7)) * Math.exp(-k * 3.4);
};

type PropsDyn = { d: DonneesR; T: number; cam: { pos: V3; look: V3; fov: number } };

// ------------------------------------------------------------------ Le décor : une seule ville
const DECOR: React.FC<PropsDyn> = ({ d, T, cam }) => {
  const ev = d.ev;
  // ---- colis qui tombe des bras du livreur
  const aL = trouve(d, "livreur", ev.colisTombe);
  const colisP = (() => {
    if (!aL || T < ev.colisTombe) return null;
    const p0 = relA(aL, [0, 1.7, 0.95]);
    const u = T - ev.colisTombe;
    return { p: [p0[0], colisChute(u, p0[1]), p0[2] + 0.2 * Math.min(1, u * 2)] as V3, rot: Math.min(0.7, u * 2) };
  })();
  // ---- gobelet jeté par le policier en pause
  const aP = trouve(d, "polp", ev.tasse);
  const gobP = (() => {
    if (!aP || T < ev.tasse) return null;
    const p0 = relA(aP, [-0.9, 1.5, 0.7]);
    const u = T - ev.tasse;
    const y = p0[1] + 9 * u - 12 * u * u;
    const sol = 0.15;
    const uf = (9 + Math.sqrt(81 - 48 * (p0[1] - sol))) / 24;
    const k = Math.min(u, uf);
    return { p: [p0[0] - 2.4 * k, Math.max(sol, y), p0[2] - 3.0 * k] as V3, rot: Math.min(u, uf) * 9 };
  })();
  // repère de la caméra : décalage à droite / en haut, légèrement vers la caméra
  const fw: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]];
  const lf = Math.hypot(fw[0], fw[1], fw[2]) || 1;
  const rg: V3 = [-fw[2] / lf, 0, fw[0] / lf];
  const rl = Math.hypot(rg[0], rg[2]) || 1;
  const ra = (a: V3, dx: number, dy: number): V3 => [a[0] + (rg[0] / rl) * dx - (fw[0] / lf) * 1.0, a[1] + dy, a[2] + (rg[2] / rl) * dx - (fw[2] / lf) * 1.0];
  const OnomaC: React.FC<{ a: V3; dx: number; dy: number; texte: string; u: number; s: number; fond: string; rot: number }> = ({ a, dx, dy, texte, u, s, fond, rot }) => {
    if (u < 0 || u > 0.9) return null;
    const dist = Math.hypot(a[0] - cam.pos[0], a[1] - cam.pos[1], a[2] - cam.pos[2]);
    const f = Math.max(0.4, Math.min(1.2, dist / 11));
    return <Onoma p={ra(a, dx * f, dy * f)} texte={texte} u={u} dur={0.9} s={s * f * 0.8} fond={fond} rot={rot} />;
  };
  const hero = trouve(d, "heros", T);
  const cop = trouve(d, "policier", T);
  const hh = hero ? tetePos(hero) : ([-28, 3, 11] as V3);
  const ch = cop ? tetePos(cop) : ([-27, 3, 12] as V3);
  const aliv = trouve(d, "livreur", T);
  const hl = aliv ? tetePos(aliv) : ([-23, 3, 11] as V3);
  const tpos = (id: string, dh = 0): V3 => {
    const a = trouve(d, id, T);
    if (!a) return [0, -50, 0];
    const h = tetePos(a);
    return [h[0], h[1] + dh, h[2]];
  };
  return (
    <>
      <Drapeau p={[MAIRIE.x + 17.7, 13.6, -3]} T={T} w={5} h={3} />
      {vehicules(ev, T).map((v) => (
        <group key={v.id} position={[v.x, 0, v.z]} rotation={[0, v.ry, 0]}>
          <Voiture couleur={v.couleur} type={v.type} T={T} v={v.v} />
        </group>
      ))}
      {colisP && (
        <group position={colisP.p} rotation={[colisP.rot, 0.4, 0.2]}>
          <Colis />
        </group>
      )}
      {gobP && (
        <group position={gobP.p} rotation={[gobP.rot, 0.5, 1.2]}>
          <Gobelet />
        </group>
      )}
      {/* éclats de pose : superstar (fenêtre 1), pose collective (fenêtre 3), pose spectaculaire du policier (fenêtre 4) */}
      <Eclats p={[hh[0], hh[1] + 1.1, hh[2] + 0.6]} u={T - 13.5} dur={0.8} n={9} r={2.4} s={1.2} />
      <Eclats p={[hh[0] - 0.4, hh[1] + 1.4, hh[2] + 0.8]} u={T - FEN[2][0]} dur={0.9} n={10} r={3.2} s={1.3} />
      <Eclats p={[hl[0], hl[1] + 1.3, hl[2] + 0.8]} u={T - FEN[2][0] - 0.05} dur={0.8} n={7} r={2.4} s={1.0} />
      <Eclats p={[ch[0], ch[1] + 1.6, ch[2] + 0.9]} u={T - FEN[3][0]} dur={1.0} n={11} r={3.4} s={1.5} />
      {/* onomatopées : placées par rapport à la caméra (à droite / à gauche et au-dessus de la tête), jamais coupées par un bord */}
      <OnomaC a={hl} dx={-0.7} dy={2.0} texte="BONK !" u={T - ev.colisTombe} s={2.0} fond="#FFD23F" rot={-0.1} />
      <OnomaC a={hl} dx={0.7} dy={2.0} texte="BOING !" u={T - ev.colisSaute} s={1.8} fond="#7FD0FF" rot={0.1} />
      <OnomaC a={ch} dx={0.9} dy={0.9} texte="RRRIP !" u={T - ev.dechire - 0.1} s={1.9} fond="#FF5A9A" rot={0.1} />
      <Coeurs p={ra(ch, -1.4, 0.2)} u={T - ev.dechire - 0.55} dur={1.6} s={1.0} n={6} />
      <OnomaC a={tpos("polp", 0)} dx={0.2} dy={1.5} texte="SLURP" u={T - ev.cafe} s={1.5} fond="#FFFFFF" rot={0.05} />
      {/* bulles de chat de jeu RP (seulement en plan large : sinon elles sortiraient du cadre) */}
      {bulles(ev).map((b, i) => {
        const h = tpos(b.qui, 1.6);
        const dist = Math.hypot(h[0] - cam.pos[0], h[1] - cam.pos[1], h[2] - cam.pos[2]);
        if (dist < 11) return null;
        return <BulleChat key={i} p={h} texte={b.texte} u={T - b.t0} dur={b.t1 - b.t0} s={1.3} />;
      })}
      <Soleil cam={[cam.pos[0] + (0.18 - 0.34) * 330, cam.pos[1] + (0.93 - 0.5) * 330, cam.pos[2] + (-0.32 + 0.8) * 330]} T={T} o={1} />
    </>
  );
};

// ------------------------------------------------------------------ Textes à l'écran
const Ecrans: React.FC<{ d: DonneesR; T: number; cam: { pos: V3; look: V3; fov: number } }> = ({ d, T, cam }) => {
  const liste = ecrans(d.ev, d.mot);
  const sy = (n: number) => (n === 1 ? 0.2 : n === 2 ? 0.22 : n === 3 ? 0.25 : 0.245);
  return (
    <>
      {liste.map((x) => {
        if (T < x.t0 || T >= x.t1) return null;
        const n = x.reveler ? x.reveler.filter((r) => T >= r).length : x.lignes.length;
        if (n < 1) return null;
        return <EcranTexte key={x.cle} cam={cam} cle={x.cle} lignes={x.lignes} visibles={n} sy={sy(x.lignes.length)} pop={x.reveler ? 1 : 1} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeRococo: React.FC<{ e: EtatConte; frame: number; data: DonneesR | unknown }> = ({ e, frame, data }) => {
  const d = R({ data });
  const T = frame / 30;
  const fr = Math.round(frame);
  const cam = e.cam.pos;
  const M = construireMonde();
  const acteurs = toutes(d, T);
  const camP = { pos: e.cam.pos, look: e.cam.look, fov: e.cam.fov };
  return (
    <>
      <Ciel cam={cam} T={T} />
      <Zone g={M.scene.ext} t={TEINTE_J} />
      <Zone g={M.scene.lum} t={TEINTE_L} />
      <Panneaux liste={M.panneaux} />
      <DECOR d={d} T={T} cam={camP} />
      {acteurs.map((a) => (
        <React.Fragment key={a.id}>
          <PersoDessin a={a} frame={fr} T={T} t={TEINTE_P} />
          {a.rx === 0 && a.p[1] < 0.6 ? <OmbreActeur a={a} /> : null}
          <EffetsActeur a={a} T={T} />
        </React.Fragment>
      ))}
      <Ecrans d={d} T={T} cam={camP} />
    </>
  );
};

export const cielRococo = (e?: EtatConte) => e?.ciel ?? "#8EC9F5";
void [entre, lisse];
