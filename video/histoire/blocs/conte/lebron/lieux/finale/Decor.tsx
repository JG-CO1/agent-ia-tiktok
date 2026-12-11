/**
 * Lieu « finale » (vidéo LeBron, finale 2016) — décor dynamique : arène adverse elliptique bleu/or (lumière froide, puis explosion bordeaux/or),
 * tableau cubique (série, score, horloge, date), foule en trois états, ballon (dribble, lay-up, CONTRE au ralenti avec traînée), filets,
 * flashs d'appareils, confettis bordeaux/or, faisceaux qui balaient la salle après la sirène, faux flou de profondeur (`e.ambiance` : « bokeh », « flou »).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { PX, PY, TABLEAU, construireArene, construireFoule, type EtatFoule, type ZonesArene } from "./monde";
import { dessinerTableau, texDynamique, texture } from "./toile";
import { Incrust, PointsFn, Persos, alea, k01, type Retouche } from "./outils";
import { balle, choix, etatTableau, RB } from "./jeu";

type Ev = Record<string, number>;

let cArene: ZonesArene | null = null;
const arene = () => (cArene ??= construireArene());
const cFoule = new Map<EtatFoule, THREE.BufferGeometry[]>();
const foule = (etat: EtatFoule) => {
  let g = cFoule.get(etat);
  if (!g) {
    g = construireFoule(etat);
    cFoule.set(etat, g);
  }
  return g;
};
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

// ------------------------------------------------------------------ ballon, filet
const texBalle = () =>
  texture("balle-2016", 128, 64, (c) => {
    c.fillStyle = "#E9701C";
    c.fillRect(0, 0, 128, 64);
    c.strokeStyle = "#1A0E08";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 32);
    c.lineTo(128, 32);
    c.moveTo(32, 0);
    c.lineTo(32, 64);
    c.moveTo(96, 0);
    c.lineTo(96, 64);
    c.stroke();
    c.beginPath();
    c.arc(64, 32, 30, 0, Math.PI * 2);
    c.stroke();
  });
const Ballon: React.FC<{ p: V3; spin: number; o?: number }> = ({ p, spin, o = 1 }) => (
  <mesh position={p} rotation={[spin * 0.7, spin * 0.3, spin]}>
    <sphereGeometry args={[RB * 1.08, 14, 10]} />
    <meshBasicMaterial map={texBalle()} transparent={o < 1} opacity={o} depthWrite={o >= 1} />
  </mesh>
);
const Filet: React.FC<{ x: number; T: number; tf: number }> = ({ x, T, tf }) => {
  const tau = T - tf;
  const sw = tau > 0 && tau < 1.0 ? Math.sin(tau * 16) * Math.exp(-tau * 3.4) * 0.3 : 0;
  return (
    <group position={[x, PY - 0.55, 0]} scale={[1 + sw * 0.5, 1 + sw * 0.9, 1 + sw * 0.5]}>
      <mesh>
        <cylinderGeometry args={[0.52, 0.3, 1.1, 10, 3, true]} />
        <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ foule (quatre zones qui rebondissent)
const Foule: React.FC<{ etat: EtatFoule; T: number; t: Teinte }> = ({ etat, T, t }) => (
  <>
    {foule(etat).map((geo, i) => {
      const y = etat === "bras" ? 0.34 * Math.abs(Math.sin(T * (3.1 + 0.55 * i) + i * 1.7)) : etat === "debout" ? 0.06 * Math.sin(T * 2.4 + i * 1.7) : 0.02 * Math.sin(T * 1.3 + i);
      return (
        <group key={i} position={[0, y, 0]}>
          <Zone g={geo} t={t} />
        </group>
      );
    })}
  </>
);

const Tableau: React.FC<{ tex: THREE.Texture; k: number }> = ({ tex, k }) => (
  <group position={TABLEAU}>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
        <mesh position={[0, 0, 6.03]}>
          <planeGeometry args={[11.8, 5.9]} />
          <meshBasicMaterial map={tex} color={new THREE.Color(k, k, k)} toneMapped={false} fog={false} />
        </mesh>
      </group>
    ))}
  </group>
);

// ------------------------------------------------------------------ confettis bordeaux / or
const COUL_CONF = ["#F2C230", "#8E2538", "#FFE08A", "#5A1424", "#FFFFFF"];
const Confettis: React.FC<{ T: number; t0: number; n: number; coul: string; idx: number }> = ({ T, t0, n, coul, idx }) => (
  <PointsFn n={n} T={T} taille={0.8} couleur={coul} opacite={0.95} additif={false} fn={(i, t, o) => {
    const s = i + idx * 997;
    const dt = t - t0 - alea(s * 3.3) * 0.8;
    if (dt < 0) return false;
    const vit = 2.4 + alea(s * 1.9) * 2.6;
    const y = 16 + alea(s * 2.7) * 20 - dt * vit;
    if (y < -1) return false;
    o[0] = -24 + alea(s * 7.1) * 48 + Math.sin(dt * (1.2 + alea(s) * 1.5) + s) * 1.4;
    o[2] = -14 + alea(s * 5.3) * 28 + Math.cos(dt * 1.1 + s * 1.7) * 1.2;
    o[1] = Math.max(0.08, y);
    return true;
  }} />
);

// ------------------------------------------------------------------ faux flou de profondeur
const Flou: React.FC<{ e: EtatConte; T: number; bokeh: boolean; avant: boolean; chaud: boolean }> = ({ e, T, bokeh, avant, chaud }) => {
  const h = useMemo(() => halo(), []);
  const cols = chaud ? ["#FFE6A8", "#FFFFFF", "#C8384E", "#FFB070", "#F2C230"] : ["#BFD6FF", "#FFFFFF", "#6FA0FF", "#F2C230", "#9FC0FF"];
  return (
    <>
      {bokeh &&
        Array.from({ length: 11 }, (_, i) => (
          <Incrust key={i} e={e} tex={h} x={-0.46 + alea(i * 4.1) * 0.92 + 0.008 * Math.sin(T * 0.4 + i)} y={0.1 + alea(i * 2.3) * 0.34 + 0.006 * Math.sin(T * 0.5 + i * 2)} w={0.07 + alea(i * 9.7) * 0.07} h={(0.07 + alea(i * 9.7) * 0.07) * 1.78} o={0.18 + alea(i * 5.5) * 0.16} couleur={cols[i % cols.length]} additif />
        ))}
      {avant && (
        <>
          <Incrust e={e} tex={h} x={-0.44} y={-0.36} w={0.55} h={0.85} o={0.55} couleur="#03050C" />
          <Incrust e={e} tex={h} x={0.46} y={-0.42} w={0.45} h={0.75} o={0.5} couleur="#03050C" />
        </>
      )}
    </>
  );
};

// ------------------------------------------------------------------ le monde
export const MondeFinale: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const amb = e.ambiance ?? "";
  const z = arene();
  const fete = k01(T, ev.finale_buzzer, ev.finale_buzzer + 0.8);
  const froid: Teinte = [0.86, 0.94, 1.16];
  const chaud: Teinte = [1.14, 1.0, 0.86];
  const tz: Teinte = [froid[0] + (chaud[0] - froid[0]) * fete, froid[1] + (chaud[1] - froid[1]) * fete, froid[2] + (chaud[2] - froid[2]) * fete];
  // pendant le ralenti, la salle s'assombrit légèrement : le contre seul dans la lumière
  const ral = k01(T, ev.finale_att_saut - 0.3, ev.finale_att_saut) * (1 - k01(T, ev.finale_contact + 0.5, ev.finale_contact + 1.1));
  const clair = 1 - 0.32 * ral;
  const etatF: EtatFoule = T < ev.finale_bord ? "debout" : T < ev.finale_m7 ? "bras" : T < ev.finale_buzzer ? "debout" : "assis";
  const tab = texDynamique("tab2016", 1024, 512, etatTableau(T, ev), dessinerTableau);
  const b = balle(T, ev, data.acteur);
  const retouche = (id: string, a: import("../../../../ville/foule").Acteur, tt: number): Retouche => {
    const r: Retouche = {};
    const av = data.acteur(id, tt - 0.05);
    const mv = !!av && Math.hypot(av.p[0] - a.p[0], av.p[2] - a.p[2]) > 0.03;
    const c = choix(id, a, tt, ev, mv);
    if (c) {
      if (c.pose) r.pose = c.pose;
      if (c.emotion) r.emotion = c.emotion;
      if (c.dy) r.dy = c.dy;
    }
    if (!r.emotion && a.emotion === "effraye") r.emotion = "resolu";
    if (id === "finale.lbj" && T >= ev.finale_lbj_saut && T < ev.finale_contact + 0.6) r.halo = ["#FFE6B0", 6, 0.22];
    return r;
  };
  const spots: V3[] = [[-16, 38, -7], [0, 38, 8], [16, 38, -7], [-16, 38, 8], [16, 38, 8], [0, 38, -8]];
  const tc = ev.finale_contact;
  const trainee = T >= ev.finale_lache && T < tc + 0.7;
  return (
    <>
      <Zone g={z.parquet} t={mul([1.04 * tz[0], 1.0 * tz[1], 0.96 * tz[2]], clair)} />
      <Zone g={z.lignes} t={mul(tz, clair)} />
      <Zone g={z.tribunes} t={mul(tz, clair * 0.92)} />
      <Zone g={z.coque} t={mul(tz, clair)} />
      <Zone g={z.structure} t={mul(tz, clair)} />
      <Zone g={z.lumineux} t={mul([1.1, 1.1, 1.1], 1 - 0.2 * ral)} />
      <Foule etat={etatF} T={T} t={mul(tz, clair * 0.95)} />
      <Tableau tex={tab} k={1 - 0.3 * ral} />
      <Filet x={PX} T={T} tf={9999} />
      <Filet x={-PX} T={T} tf={9999} />
      {/* éclairage : flaques sur le parquet, faisceaux froids, puis balayage chaud après la sirène */}
      {[-14, 0, 14].flatMap((x) => [-6, 6].map((zz) => <Tache key={`${x}${zz}`} p={[x, 0.05, zz]} s={[19, 15]} c={fete > 0.5 ? "#FFE2B0" : "#D8E6FF"} o={0.1 * clair} />))}
      <Tache p={[PX - 4, 0.06, 0]} s={[14, 11]} c="#E8F0FF" o={0.12 + 0.18 * ral} />
      <Tache p={[0, 0.06, 0]} s={[13, 13]} c={fete > 0.5 ? "#F2C230" : "#3D7BE0"} o={0.12} />
      {spots.map((p, i) => {
        const bal = fete > 0.01 ? Math.sin(T * (0.9 + i * 0.13) + i * 1.7) * 0.35 * fete : 0;
        const dir: V3 = [(i % 3 - 1) * 0.06 + bal, -1, bal * 0.6];
        return (
          <group key={i}>
            <Lueur p={p} s={7} c={fete > 0.5 ? "#FFE8C0" : "#E8F0FF"} o={0.8 * clair} />
            <Faisceau p={p} dir={dir} long={38} rayon={6.5} c={fete > 0.5 ? (i % 2 ? "#FFD27A" : "#C8384E") : "#CFE0FF"} o={(0.035 + 0.03 * fete) * clair} />
          </group>
        );
      })}
      <Lueur p={TABLEAU} s={34} c={fete > 0.5 ? "#FFB84A" : "#6FA6FF"} o={0.2 * clair} />
      {/* faisceau sur le contre (ralenti) */}
      {ral > 0.01 && <Faisceau p={[17.5, 34, 0]} dir={[0, -1, 0]} long={34} rayon={7} c="#F4F8FF" o={0.09 * ral} />}
      {b.visible && (
        <>
          <Ballon p={b.p} spin={b.spin} />
          {b.p[1] < 12 && <Ombre x={b.p[0]} z={b.p[2]} r={0.4} o={0.4} y={0.08} />}
        </>
      )}
      {/* traînée du ballon pendant le ralenti */}
      {trainee &&
        [0.05, 0.1, 0.15, 0.2].map((d, i) => {
          const q = balle(T - d, ev, data.acteur);
          return q.visible ? <Ballon key={i} p={q.p} spin={q.spin} o={0.34 - i * 0.07} /> : null;
        })}
      {/* éclair blanc au contact */}
      {T >= tc - 0.02 && T < tc + 0.6 && b.visible && <Lueur p={b.p} s={2.5 + 9 * k01(T, tc, tc + 0.25)} c="#FFFFFF" o={0.85 * (1 - k01(T, tc + 0.05, tc + 0.6))} />}
      {/* flashs d'appareils dans les tribunes */}
      <PointsFn n={110} T={T} taille={1.5} couleur="#FFFFFF" opacite={0.95} fn={(i, t, o) => {
        const nombre = t >= ev.finale_buzzer ? 110 : t >= ev.finale_ca ? 60 : 24;
        if (i >= nombre) return false;
        const f = Math.sin(t * (5 + alea(i) * 7) + alea(i * 3.3) * 40);
        if (f < 0.93) return false;
        const u = alea(i * 1.7) * Math.PI * 2;
        const r = 4 + alea(i * 9.1) * 18;
        o[0] = Math.cos(u) * (31 + r);
        o[2] = Math.sin(u) * (19.5 + r);
        o[1] = 2 + r * 0.7;
        return true;
      }} />
      {T >= ev.finale_buzzer && COUL_CONF.map((c, k) => <Confettis key={k} T={T} t0={ev.finale_buzzer} n={260} coul={c} idx={k} />)}
      {fete > 0.01 && <Lueur p={[0, 18, 0]} s={70} c="#FFD27A" o={0.1 * fete} />}
      <Persos lieu="finale" data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => mul([1.0 + 0.06 * fete, 1.0, 1.04 - 0.08 * fete], 1 - 0.12 * ral)} retouche={retouche} />
      {(amb.includes("bokeh") || amb.includes("flou")) && <Flou e={e} T={T} bokeh={amb.includes("bokeh")} avant={amb.includes("flou")} chaud={fete > 0.5} />}
    </>
  );
};

export const cielFinale = (e?: EtatConte) => e?.ciel ?? "#050A18";
