/**
 * Lieu « lisbonne » (vidéo Ronaldo, scène 2) — décor dynamique. Le plan choisit son décor par `e.ambiance` = « <décor>:<options> » :
 *   « ville » (Lisbonne, le centre d'entraînement ; options « jour » / « or » = lumière dorée de fin d'après-midi),
 *   « chambre » (le dortoir la nuit, la lune sur l'estuaire), « stade » (le grand stade vert de nuit : débuts, porte de lumière, soirée face aux
 *   rouges), « couloir » (sous la tribune, la valise qui se ferme).
 * Seul le décor demandé est dessiné. Ballon partagé (`commun/ballon`). Textes à l'écran (et SEULEMENT ceux-là) : « 14 AOÛT 2002 », « 17 ANS »,
 * « LIGUE DES CHAMPIONS — 3E TOUR DE QUALIFICATION », « 0 – 0 » (écran géant). Aucun logo, aucun numéro, aucune inscription.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Ciel, Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { Ballon, R_BALLON } from "../../commun/ballon";
import { Carton, CielDeg, Etoiles, PI, Persos, PointsFn, alea, k01, pulse, texCielDeg, type Retouche } from "./outils";
import { BANC_H, BANC_X, BANC_Z, CO_H, CO_X, EBUT_P, EX, TRAM_L, construireChambre, construireCouloir, construireTram, construireVille, surTram, hauteur, type ZonesChambre, type ZonesCouloir, type ZonesVille } from "./monde";
import { ECRANS, ECRAN_H, ECRAN_W, HZ0, LAMPES, LAMPE_Y, LONG_X, PAL_VERT, construireStade, type ZonesStade } from "./briques";
import { texCarton, texDate, texEcran } from "./toile";
import { PORTE, scenario, type Action, type Scenario, type SegBallon, type Tps } from "./histoire";
import {
  poseApplaudit, poseBrasCroises, poseBrasOuverts, poseCelebre, poseConduite, poseDesigne, poseEchauffe, poseFenetre, poseFermeValise, poseFrappe, poseGarde, poseHanches, posePasse, posePlongeon, poseRegarde, poseSiffle,
} from "./poses";

const LIEU = "lisbonne";
const BLANC = [1.12, 1.12, 1.12] as unknown as THREE.ColorRepresentation;

// ------------------------------------------------------------------ géométries (construites une fois)
let cVille: ZonesVille | null = null;
let cTram: THREE.BufferGeometry | null = null;
let cChambre: ZonesChambre | null = null;
let cCouloir: ZonesCouloir | null = null;
let cStade: (ZonesStade & { porche: THREE.BufferGeometry }) | null = null;
const stade = () =>
  (cStade ??= (() => {
    const z = construireStade(PAL_VERT);
    // bouche du tunnel des joueurs (côté −z) : porche sombre, encadrement vert
    return { ...z, porche: porche() };
  })());
function porche(): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  const box = (p: V3, s: V3, c: string) => {
    const b = new THREE.BoxGeometry(s[0], s[1], s[2]).toNonIndexed();
    b.translate(p[0], p[1], p[2]);
    const col = new THREE.Color(c);
    const n = b.getAttribute("position").count;
    const cols = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) cols.set([col.r, col.g, col.b], i * 3);
    b.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    b.deleteAttribute("uv");
    b.deleteAttribute("normal");
    geos.push(b);
  };
  const z0 = PORTE[2];
  box([0, 3.0, z0 - 2.4], [10.4, 6.0, 4.6], "#1A221C");
  box([-4.6, 2.6, z0 + 0.05], [1.2, 5.2, 0.4], "#1F8A4C");
  box([4.6, 2.6, z0 + 0.05], [1.2, 5.2, 0.4], "#1F8A4C");
  box([0, 5.6, z0 + 0.05], [10.4, 0.9, 0.4], "#1F8A4C");
  box([0, 6.15, z0 - 1.2], [11, 0.3, 3.2], "#E4DEC6");
  const n = geos.reduce((s, g) => s + g.getAttribute("position").count, 0);
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  let o = 0;
  for (const g of geos) {
    pos.set(g.getAttribute("position").array as Float32Array, o * 3);
    col.set(g.getAttribute("color").array as Float32Array, o * 3);
    o += g.getAttribute("position").count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return out;
}

// ------------------------------------------------------------------ retouches communes (actions datées → poses)
const actionDe = (sc: Scenario, id: string, T: number): Action | undefined => sc.actions[id]?.find((x) => T >= x.t0 && T < x.t1);
function visible(sc: Scenario, id: string, T: number) {
  const w = sc.vis[id];
  return !w || w.some(([a, b]) => T >= a && T < b);
}
function retouche(sc: Scenario, id: string, a: Acteur, T: number, defaut: Retouche["emotion"] = "resolu"): Retouche {
  if (!visible(sc, id, T)) return { cache: true };
  const r: Retouche = { emotion: defaut };
  const ac = actionDe(sc, id, T);
  if (!ac) return r;
  const k = Math.min(1, Math.max(0, (T - ac.t0) / Math.max(0.01, ac.t1 - ac.t0)));
  const g = a.graine * 10;
  switch (ac.n) {
    case "frappe": r.pose = poseFrappe(k); r.emotion = "resolu"; break;
    case "passe": r.pose = posePasse(k); break;
    case "conduite": r.pose = poseConduite(T * 8.5); r.emotion = "resolu"; break;
    case "celebre": r.pose = poseCelebre(T, g); r.emotion = "sourire"; break;
    case "garde": r.pose = poseGarde(T); r.emotion = "resolu"; break;
    case "plonge": {
      const s = ac.a ?? 1;
      const u = Math.sin(PI * Math.min(1, k * 1.3));
      r.pose = posePlongeon();
      r.ry = s > 0 ? 0 : PI;
      r.rx = 1.25 * Math.min(1, k * 2.2);
      r.dy = 0.6 * u;
      r.dp = [0, 0, s * 2.6 * Math.min(1, k * 1.8)];
      r.emotion = "surpris";
      break;
    }
    case "hanches": r.pose = poseHanches(T); r.emotion = id.endsWith(".cr") ? "resolu" : "neutre"; break;
    case "applaudit": r.pose = poseApplaudit(T); r.emotion = "sourire"; break;
    case "croises": r.pose = poseBrasCroises(T, g); r.emotion = "neutre"; break;
    case "fenetre": r.pose = poseFenetre(T); r.emotion = "triste"; break;
    case "ouverts": r.pose = poseBrasOuverts(T, k01(T, ac.t0, ac.t0 + 0.6), g); r.emotion = "surpris"; break;
    case "designe": r.pose = poseDesigne(T, k01(T, ac.t0, ac.t0 + 0.5)); r.emotion = "resolu"; break;
    case "siffle": r.pose = poseSiffle(T); r.emotion = "neutre"; break;
    case "valise": r.pose = poseFermeValise(T, couvercle(T, sc.t)); r.emotion = "resolu"; break;
    case "echauffe": r.pose = poseEchauffe(T + g); r.emotion = "resolu"; break;
    case "regarde": r.pose = poseRegarde(T, g); r.emotion = "curieux"; break;
  }
  return r;
}

// ------------------------------------------------------------------ ballons
function pied(data: DonneesConte, id: string, T: number): V3 | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const e = a.echelle;
  const av = 0.95 * e + 0.12 * Math.abs(Math.sin(T * 6));
  return [a.p[0] + Math.sin(a.ry) * av - Math.cos(a.ry) * 0.15, R_BALLON, a.p[2] + Math.cos(a.ry) * av + Math.sin(a.ry) * 0.15];
}
function posBallon(data: DonneesConte, segs: SegBallon[], T: number): { p: V3; roule: number } | null {
  const s = segs.find((g) => T >= g.t0 && T < g.t1);
  if (!s) return null;
  const res = (r: V3 | { id: string; t: number }): V3 | null => (Array.isArray(r) ? (r as V3) : pied(data, r.id, r.t));
  if (s.k === "pied") {
    const p = pied(data, s.id, T);
    return p ? { p, roule: 2.2 } : null;
  }
  if (s.k === "pos") return { p: s.p, roule: 0 };
  const de = res(s.de);
  const vers = res(s.vers);
  if (!de || !vers) return null;
  const u = Math.min(1, Math.max(0, (T - s.t0) / (s.t1 - s.t0)));
  return { p: [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * u + s.arc * 4 * u * (1 - u), de[2] + (vers[2] - de[2]) * u], roule: 1.4 };
}
const Ballons: React.FC<{ data: DonneesConte; listes: SegBallon[][]; T: number; cam: V3; ombre?: boolean }> = ({ data, listes, T, cam, ombre = true }) => (
  <>
    {listes.map((segs, i) => {
      const b = posBallon(data, segs, T);
      if (!b || Math.hypot(b.p[0] - cam[0], b.p[1] - cam[1], b.p[2] - cam[2]) > 150) return null;
      return (
        <group key={i}>
          <Ballon p={b.p} T={T} roule={b.roule} />
          {ombre && <Ombre x={b.p[0]} z={b.p[2]} r={0.3} o={Math.max(0, 0.35 - b.p[1] * 0.05)} y={0.05} />}
        </group>
      );
    })}
  </>
);

// ====================================================================== VILLE + CENTRE D'ENTRAÎNEMENT
const CIEL_JOUR = () => texCielDeg("lis-jour", ["#5E9BD6", "#86B8E2", "#B9D6EC", "#E8EEE6"]);
const CIEL_OR = () => texCielDeg("lis-or", ["#4E6FA8", "#C98A6A", "#F2B26A", "#FFE0A0"]);
const DecorVille: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte; or: boolean }> = ({ e, T, frame, data, or }) => {
  const z = (cVille ??= construireVille());
  const tram = (cTram ??= construireTram());
  const sc = scenario(data.mot);
  const t = sc.t;
  const cam = e.cam.pos;
  const tz: Teinte = or ? [1.14, 0.98, 0.78] : [1.02, 1.02, 1.0];
  const tp: Teinte = or ? [1.12, 0.96, 0.76] : [1.0, 1.0, 1.0];
  // deux trams : l'un monte, l'autre descend
  const trams = [0, 1].map((k) => {
    const s = k === 0 ? 30 + (T - t.debut + 1) * 9 : TRAM_L - 60 - (T - t.debut) * 8;
    const [x, y, zz, cap] = surTram(s);
    const yf = hauteur(x + Math.sin(cap) * 6, zz + Math.cos(cap) * 6);
    const yb = hauteur(x - Math.sin(cap) * 6, zz - Math.cos(cap) * 6);
    const sx = Math.cos(cap) * (k === 0 ? 1.6 : -1.6);
    const sz = -Math.sin(cap) * (k === 0 ? 1.6 : -1.6);
    return { p: [x + sx, (yf + yb) / 2, zz + sz] as V3, ry: cap + (k === 0 ? 0 : PI), rx: (k === 0 ? -1 : 1) * Math.atan2(yf - yb, 12) };
  });
  const pulseFilet = sc.filets.filter(([d]) => d === "ent").reduce((m, [, , f]) => Math.max(m, T >= f ? Math.exp(-(T - f) / 0.18) * (T - f < 0.9 ? 1 : 0) : 0), 0);
  const b = 0.3 * pulseFilet;
  return (
    <>
      <CielDeg cam={cam} tex={or ? CIEL_OR() : CIEL_JOUR()} y={90} />
      {or && <Lueur p={[cam[0] + 330, cam[1] + 40, cam[2] - 110]} s={150} c="#FFD9A0" o={0.55} />}
      {or && <Lueur p={[cam[0] + 330, cam[1] + 40, cam[2] - 110]} s={36} c="#FFF2D0" o={0.9} />}
      <Zone g={z.eau} t={or ? [1.15, 1.0, 0.85] : [1, 1, 1]} />
      <Zone g={z.sol} t={tz} />
      <Zone g={z.maisons} t={tz} />
      <Zone g={z.toits} t={tz} />
      <Zone g={z.vege} t={tz} />
      <Zone g={z.rails} t={tz} />
      <Zone g={z.pont} t={tz} />
      <Zone g={z.centre} t={tz} />
      <Zone g={z.terrain} t={tp} />
      <Zone g={z.cages} t={[1.1, 1.1, 1.1]} />
      <Zone g={z.plots} t={tp} />
      <Zone g={z.filets[0]} t={[1.1, 1.1, 1.1]} />
      <group position={[EX + EBUT_P, 0, 0]} scale={[1 + b, 1, 1]}>
        <group position={[-(EX + EBUT_P), 0, 0]}>
          <Zone g={z.filets[1]} t={[1.1, 1.1, 1.1]} />
        </group>
      </group>
      {trams.map((tr, i) => (
        <group key={i} position={tr.p} rotation={[tr.rx, tr.ry, 0]}>
          <mesh geometry={tram}>
            <meshBasicMaterial vertexColors color={new THREE.Color(...(or ? [1.15, 1.0, 0.8] : [1.05, 1.05, 1.05]))} />
          </mesh>
        </group>
      ))}
      {/* ombres portées des pins et des joueurs : taches sombres ; reflets sur l'estuaire */}
      {or && <Tache p={[300, 0.1, -400]} s={[900, 120]} c="#FFD9A0" o={0.35} />}
      {!or && <Tache p={[-150, 0.1, -360]} s={[900, 140]} c="#FFFFFF" o={0.18} />}
      <Ballons data={data} listes={sc.ballons.ent} T={T} cam={cam} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.ent.`} data={data} T={T} frame={frame} cam={cam} teinte={() => (or ? [1.12, 0.98, 0.84] : [1.04, 1.04, 1.04])} retouche={(id, a, tt) => retouche(sc, id, a, tt)} portee={120} />
    </>
  );
};

// ====================================================================== CHAMBRE (nuit)
const LUNE: V3 = [-34, 30, -260];
const DecorChambre: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = (cChambre ??= construireChambre());
  const sc = scenario(data.mot);
  const nuit: Teinte = [0.2, 0.23, 0.4];
  return (
    <>
      <CielDeg cam={e.cam.pos} tex={texCielDeg("lis-nuit", ["#03050E", "#08112A", "#122046", "#1E2E58"])} />
      <Ciel lune={LUNE} rayonLune={8} couleurLune="#F4F2E6" etoiles={false} />
      <Etoiles cam={e.cam.pos} o={0.85} />
      <Lueur p={LUNE} s={60} c="#BFD0FF" o={0.45} />
      {/* reflet de la lune sur l'estuaire (traînée scintillante) */}
      <Tache p={[LUNE[0] * 0.45, -10.3, -230]} s={[16, 300]} c="#DDE6FF" o={0.4 + 0.08 * Math.sin(T * 3)} />
      <PointsFn n={60} T={T} taille={0.9} couleur="#F2F4FF" opacite={0.85} fog={false} fn={(i, tt, o) => {
        if (Math.sin(tt * (3 + alea(i) * 4) + alea(i * 7.1) * 30) < 0.4) return false;
        o[0] = LUNE[0] * 0.45 + (alea(i * 2.3) - 0.5) * 10;
        o[1] = -10.2;
        o[2] = -90 - alea(i * 5.1) * 320;
        return true;
      }} />
      <Zone g={z.dehors} t={[0.9, 0.95, 1.1]} />
      <Zone g={z.piece} t={nuit} />
      <Zone g={z.lum} t={[1.2, 1.15, 1.05]} />
      {/* nappe de lune qui entre par la fenêtre, lampe de chevet chaude */}
      <Tache p={[-0.4, 0.03, -3.2]} s={[4.2, 3.6]} c="#AFC4FF" o={0.38} />
      <Lueur p={[5.75, 1.7, -1.95]} s={3.2} c="#FFC97A" o={0.55} />
      <Tache p={[5.2, 0.03, -1.6]} s={[4, 4]} c="#FFC97A" o={0.22} />
      <Ballon p={[1.6, R_BALLON, 2.9]} T={T} />
      <Ombre x={1.6} z={2.9} r={0.3} o={0.35} y={0.03} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.ch.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => [0.55, 0.6, 0.85]} retouche={(id, a, tt) => retouche(sc, id, a, tt, "triste")} ombres={false} />
    </>
  );
};

// ====================================================================== STADE (nuit)
type Phase = "debuts" | "porte" | "rouges";
const phaseDe = (T: number, t: Tps): Phase => (T < t.jeune - 0.1 ? "debuts" : T < t.puis - 0.1 ? "porte" : "rouges");
/** Allumage des projecteurs, un par un, au début de la soirée face aux rouges. */
const allumage = (T: number, t: Tps, i: number) => k01(T, t.puis + 0.35 + i * 0.32, t.puis + 0.45 + i * 0.32);
const ORDRE_LAMPES = [0, 2, 4, 6, 1, 3, 5, 7];
const fen = (T: number, a: number, b: number, f = 0.25) => k01(T, a, a + f) * (1 - k01(T, b - f, b));

const Cartons: React.FC<{ e: EtatConte; T: number; t: Tps }> = ({ e, T, t }) => {
  const L: React.ReactNode[] = [];
  const date = (k: string, titre: string, a: number, b: number, x = 0, y = 0.33, h = 0.12, sous?: string) => {
    const o = fen(T, a, b);
    if (o > 0.005) {
      const tex = texDate(titre, sous);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={sous ? h * 1.46 : h} aspect={tex.image.width / tex.image.height} o={o} echelle={0.94 + 0.06 * k01(T, a, a + 0.4)} />);
    }
  };
  date("d02", "14 AOÛT 2002", t.aout + 0.15, t.ans17 - 0.05, 0, 0.32, 0.12);
  date("a17", "17 ANS", t.ans17, t.cr - 0.05, 0, 0.32, 0.14);
  {
    const o = fen(T, t.ligue - 0.05, t.inter + 1.4);
    if (o > 0.005) {
      const tex = texCarton([{ t: "LIGUE DES CHAMPIONS —", taille: 130 }, { t: "3E TOUR DE QUALIFICATION", taille: 118, couleur: "#FFD46A", halo: "rgba(255,170,40,0.85)" }], 1700, 330);
      L.push(<Carton key="lig" e={e} tex={tex} x={0} y={0.33} h={0.2} aspect={1700 / 330} o={o} echelle={0.95 + 0.05 * k01(T, t.ligue, t.ligue + 0.4)} />);
    }
  }
  return <>{L}</>;
};

const DecorStade: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = stade();
  const sc = scenario(data.mot);
  const t = sc.t;
  const ph = phaseDe(T, t);
  const cam = e.cam.pos;
  // éclairage : plein pendant les débuts, presque éteint pour la porte de lumière, rallumage projecteur par projecteur
  const lampe = (i: number) => (ph === "debuts" ? 1 : ph === "porte" ? 1 - 0.85 * k01(T, t.jeune, t.jeune + 1.2) : 0.15 + 0.85 * allumage(T, t, ORDRE_LAMPES.indexOf(i)));
  const Lmoy = LAMPES.reduce((s, _l, i) => s + lampe(i), 0) / LAMPES.length;
  const tr = 0.35 + 0.55 * Lmoy;
  const teinteT: Teinte = [tr * 0.9, tr * 0.96, tr * 1.04];
  const pel: Teinte = [0.35 + 0.62 * Lmoy, 0.38 + 0.62 * Lmoy, 0.38 + 0.58 * Lmoy];
  const debout = (ph === "debuts" && T > t.match - 0.3 && T < t.score) || (ph === "rouges" && T > t.eblouit);
  const ecran = ph === "debuts" && T > t.score - 0.2 ? "0 – 0" : "";
  const texE = texEcran(ecran);
  const porte = ph === "porte" ? k01(T, t.jeune - 0.1, t.jeune + 0.8) : 0.18;
  const pr = (T * 4.4) % 2 < 1;
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("lis-stade", ["#02040A", "#06101E", "#0C1C2E", "#16303A"])} />
      <Etoiles cam={cam} o={0.7} />
      <Zone g={z.ext} t={[0.5, 0.58, 0.6]} />
      <Zone g={z.extL} t={[1.2, 1.12, 0.8]} />
      <Zone g={z.pelouse} t={pel} />
      <Zone g={z.gradins} t={teinteT} />
      <Zone g={z.rebord} t={[tr * 0.9, tr * 0.95, tr]} />
      <Zone g={z.cages} t={[1.1 * (0.4 + 0.6 * Lmoy), 1.1 * (0.4 + 0.6 * Lmoy), 1.1 * (0.4 + 0.6 * Lmoy)]} />
      <Zone g={z.filets[0]} t={[1.05, 1.05, 1.08]} />
      <Zone g={z.filets[1]} t={[1.05, 1.05, 1.08]} />
      <Zone g={debout && pr ? z.foule2 : z.foule} t={[tr * 0.95, tr * 0.95, tr]} />
      <Zone g={z.porche} t={[0.9 * tr + 0.2, 0.9 * tr + 0.2, 0.9 * tr + 0.2]} />
      <Zone g={z.lampes} t={[0.3 + Lmoy, 0.3 + Lmoy * 0.95, 0.3 + Lmoy * 0.8]} />
      {/* projecteurs */}
      {LAMPES.map(([x, zz], i) => {
        const L = lampe(i);
        if (L < 0.03) return null;
        return (
          <group key={i}>
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={14 * (0.6 + 0.4 * L)} c="#F4FFF0" o={0.75 * L} />
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={44 * L} c="#E0FFE8" o={0.15 * L} />
            <Faisceau p={[x, LAMPE_Y, zz]} dir={[-x * 0.4, -(LAMPE_Y - 2), -zz * 0.75]} long={Math.hypot(x * 0.4, LAMPE_Y - 2, zz * 0.75)} rayon={16} c="#EFFFF2" o={0.03 * L} />
            <Tache p={[x * 0.45, 0.06, zz * 0.32]} s={[60, 44]} c="#F4FFF0" o={0.12 * L} />
            {ph === "rouges" && T < t.match2 + 0.5 && pulse(T, t.puis + 0.35 + ORDRE_LAMPES.indexOf(i) * 0.32, 0.25) > 0.02 && (
              <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={60} c="#FFFFFF" o={0.6 * pulse(T, t.puis + 0.35 + ORDRE_LAMPES.indexOf(i) * 0.32, 0.25)} />
            )}
          </group>
        );
      })}
      {/* écrans géants (« 0 – 0 » au coup de sifflet final) */}
      {ECRANS.map((s, i) => (
        <group key={i} position={s.p} rotation={[0, s.ry, 0]}>
          <mesh>
            <planeGeometry args={[ECRAN_W, ECRAN_H]} />
            <meshBasicMaterial map={texE} color={ecran ? BLANC : ([0.5, 0.55, 0.55] as unknown as THREE.ColorRepresentation)} toneMapped={false} />
          </mesh>
          {ecran && <Lueur p={[0, 0, 3]} s={40} c="#FFE6A8" o={0.14} />}
        </group>
      ))}
      {/* la porte de lumière : bouche du tunnel */}
      <mesh position={[0, 2.5, PORTE[2] + 0.28]}>
        <planeGeometry args={[8.0, 5.0]} />
        <meshBasicMaterial color={new THREE.Color(0.55 + 0.75 * porte, 0.52 + 0.72 * porte, 0.42 + 0.6 * porte)} toneMapped={false} />
      </mesh>
      <Lueur p={[0, 2.6, PORTE[2] + 1.2]} s={9 + 16 * porte} c="#FFF2D2" o={0.25 + 0.6 * porte} />
      {porte > 0.25 && (
        <>
          <Faisceau p={[0, 3.2, PORTE[2] + 0.5]} dir={[0, -0.18, 1]} long={34} rayon={7} c="#FFF0CC" o={0.08 * porte} />
          <Tache p={[0, 0.07, PORTE[2] + 12]} s={[12, 26]} c="#FFF0CC" o={0.5 * porte} />
          <PointsFn n={50} T={T} taille={0.22} couleur="#FFF4D8" opacite={0.8 * porte} fn={(i, tt, o) => {
            o[0] = (alea(i * 1.3) - 0.5) * 9;
            o[1] = 0.3 + ((alea(i * 2.9) * 5 + tt * 0.4 * (0.5 + alea(i))) % 5.5);
            o[2] = PORTE[2] + 0.8 + alea(i * 4.1) * 14;
            return true;
          }} />
        </>
      )}
      {/* flashs d'appareils dans les tribunes */}
      {Lmoy > 0.6 && (
        <PointsFn n={70} T={T} taille={1.8} couleur="#FFFFFF" opacite={0.9} fn={(i, tt, o) => {
          if (Math.sin(tt * (5 + alea(i) * 7) + alea(i * 3.3) * 40) < 0.95) return false;
          const u = alea(i * 1.7) * PI * 2;
          const d = 4 + alea(i * 9.1) * 40;
          o[0] = Math.cos(u) * (60 + d);
          o[2] = Math.sin(u) * (43 + d);
          o[1] = 3 + d * 0.6;
          return true;
        }} />
      )}
      <Ballons data={data} listes={sc.ballons.st} T={T} cam={cam} />
      <Persos
        lieu={LIEU}
        prefixe={`${LIEU}.st.`}
        data={data}
        T={T}
        frame={frame}
        cam={cam}
        teinte={() => [0.55 + 0.5 * Lmoy, 0.58 + 0.5 * Lmoy, 0.62 + 0.46 * Lmoy]}
        retouche={(id, a, tt) => {
          const r = retouche(sc, id, a, tt);
          if (id === `${LIEU}.st.cr` && ph === "porte") {
            r.opacite = 1 - k01(tt, t.puis - 1.2, t.puis - 0.35);
            r.halo = ["#FFF2D2", 3.4, 0.35 * k01(tt, t.porte, t.puis - 0.8)];
            r.emotion = "apaise";
          }
          return r;
        }}
        portee={130}
        nbDetail={16}
      />
      <Cartons e={e} T={T} t={t} />
    </>
  );
};

// ====================================================================== COULOIR (après le match)
/** Ouverture du couvercle (0 = ouvert, 1 = fermé). */
const couvercle = (T: number, t: Tps) => k01(T, t.club - 0.1, t.club + 0.35);
const Valise: React.FC<{ T: number; t: Tps }> = ({ T, t }) => {
  const k = couvercle(T, t);
  const a = -1.95 * (1 - k);
  return (
    <group position={[BANC_X, BANC_H, BANC_Z]}>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[2.0, 0.6, 1.3]} />
        <meshBasicMaterial color="#2C3E5A" />
      </mesh>
      {/* vêtements pliés : un maillot vert uni, un blanc */}
      {k < 0.9 && (
        <>
          <mesh position={[-0.45, 0.62, 0.05]}>
            <boxGeometry args={[0.8, 0.08, 1.0]} />
            <meshBasicMaterial color="#1F8A4C" />
          </mesh>
          <mesh position={[0.45, 0.62, 0.05]}>
            <boxGeometry args={[0.8, 0.08, 1.0]} />
            <meshBasicMaterial color="#EEEEEA" />
          </mesh>
        </>
      )}
      <group position={[0, 0.6, -0.65]} rotation={[a, 0, 0]}>
        <mesh position={[0, 0.06, 0.65]}>
          <boxGeometry args={[2.04, 0.12, 1.32]} />
          <meshBasicMaterial color="#334A6A" />
        </mesh>
      </group>
      <mesh position={[0, 0.66 + 0.06, 0.68]}>
        <boxGeometry args={[0.5, 0.08, 0.06]} />
        <meshBasicMaterial color="#1E1E24" />
      </mesh>
      {k > 0.98 && T < t.club + 0.6 && <Lueur p={[0, 0.7, 0.2]} s={2.2} c="#FFFFFF" o={0.5 * (1 - (T - t.club - 0.35) / 0.25)} />}
    </group>
  );
};
const DecorCouloir: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = (cCouloir ??= construireCouloir());
  const sc = scenario(data.mot);
  const tz: Teinte = [0.92, 0.96, 1.0];
  return (
    <>
      <mesh position={[0, CO_H / 2, 0]}>
        <boxGeometry args={[CO_X * 4, CO_H * 3, 40]} />
        <meshBasicMaterial color="#0E1014" side={THREE.BackSide} />
      </mesh>
      <Zone g={z.murs} t={tz} />
      <Zone g={z.mobilier} t={tz} />
      <Zone g={z.lum} t={[1.3, 1.3, 1.25]} />
      {[-30, -22, -14, -6, 2, 10, 18, 26].map((x) => (
        <group key={x}>
          <Lueur p={[x, CO_H - 0.4, 0]} s={4.5} c="#EAF4FF" o={0.4 + 0.04 * Math.sin(T * 47 + x)} />
          <Tache p={[x, 0.03, 0]} s={[7, 9]} c="#EAF4FF" o={0.16} />
        </group>
      ))}
      <Lueur p={[-CO_X + 0.5, 2.6, 0]} s={14} c="#FFF2D2" o={0.55} />
      <Tache p={[-CO_X + 6, 0.03, 0]} s={[12, 7]} c="#FFF2D2" o={0.3} />
      <Valise T={T} t={sc.t} />
      <Ballon p={[BANC_X + 2.4, R_BALLON, BANC_Z + 0.9]} T={T} />
      <Ombre x={BANC_X + 2.4} z={BANC_Z + 0.9} r={0.3} o={0.35} y={0.03} />
      <Persos lieu={LIEU} prefixe={`${LIEU}.co.`} data={data} T={T} frame={frame} cam={e.cam.pos} teinte={() => tz} retouche={(id, a, tt) => retouche(sc, id, a, tt, "neutre")} />
    </>
  );
};

// ====================================================================== monde
export const MondeLisbonne: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const [decor, ...opts] = (e.ambiance ?? "ville").split(":");
  if (decor === "chambre") return <DecorChambre e={e} T={T} frame={frame} data={data} />;
  if (decor === "stade") return <DecorStade e={e} T={T} frame={frame} data={data} />;
  if (decor === "couloir") return <DecorCouloir e={e} T={T} frame={frame} data={data} />;
  return <DecorVille e={e} T={T} frame={frame} data={data} or={opts.includes("or")} />;
};
export const cielLisbonne = (e?: EtatConte) => e?.ciel ?? "#0A1022";
void HZ0;
void LONG_X;
void useMemo;
