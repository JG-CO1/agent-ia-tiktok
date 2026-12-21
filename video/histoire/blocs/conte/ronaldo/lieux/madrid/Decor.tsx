/**
 * Lieu « madrid » (vidéo Ronaldo, scène 4) — décor dynamique : l'immense stade BLANC générique (façade à ailettes, toit en anneau, liseré doré,
 * AUCUN lettrage), Madrid low-poly autour (avenues, arbres, immeubles clairs, fontaine du rond-point), de jour puis de nuit ; l'estrade de la
 * présentation, les buts au ralenti, les 61 ballons, les 17 buts, les sphères dorées, les coupes ; confettis, flashs, feux d'artifice.
 * Toute l'ambiance est une fonction du temps (phases du récit), jamais du plan.
 * Textes à l'écran (et SEULEMENT ceux-là) : « 6 JUILLET 2009 », « 451 BUTS · 438 MATCHS » (compteur), « MEILLEUR BUTEUR DE L'HISTOIRE DU CLUB »,
 * « 61 BUTS EN UNE SAISON », « 17 BUTS EN UNE ÉDITION DE LIGUE DES CHAMPIONS », « 2013 · 2014 · 2016 · 2017 », « 5 », « 2 », « 4 », « 5 ».
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import type { Acteur } from "../../../../ville/foule";
import { Ballon, R_BALLON } from "../../commun/ballon";
import { Carton, CielDeg, Etoiles, PI, Persos, PointsFn, alea, k01, pop, pulse, texCielDeg, type Retouche } from "./outils";
import { ECRANS, ECRAN_H, ECRAN_W, FONTAINE, HX_EXT, HZ_EXT, LAMPES, LAMPE_Y, LONG_X, PAL_BLANC, REBORD_Y, construireStade, type ZonesStade } from "./briques";
import { texCarton, texChiffre, texDate, texEcran, texNombre, texPlaque, OR, HALO_OR } from "./toile";
import { Trophee, TropheeMain } from "./objets";
import { ANS_SPHERES, COUPES2, COUPES4, COUPES5, ESTRADE_H, GRILLE61, OMBRE5, PORTE, SPHERE5, SPHERES4, scenario, type Action, type Scenario, type SegBallon, type Tps } from "./histoire";
import { brasEcartes, poseApplaudit, poseCelebre, poseFrappe, poseGarde, poseHanches, poseOvation, posePlongeon, poseRegarde, poseSalut, poseTropheeHaut } from "./poses";

const LIEU = "madrid";
const BLANC = [1.12, 1.12, 1.12] as unknown as THREE.ColorRepresentation;

// ------------------------------------------------------------------ géométries
let cStade: (ZonesStade & { porche: THREE.BufferGeometry; estrade: THREE.BufferGeometry }) | null = null;
function fusion(boites: Array<[V3, V3, string]>, cyl: Array<[V3, number, number, string]> = []): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  const ajoute = (b0: THREE.BufferGeometry, c: string) => {
    const b = b0.toNonIndexed();
    const col = new THREE.Color(c);
    const n = b.getAttribute("position").count;
    const cols = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) cols.set([col.r, col.g, col.b], i * 3);
    b.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    geos.push(b);
  };
  for (const [p, s, c] of boites) {
    const b = new THREE.BoxGeometry(s[0], s[1], s[2]);
    b.translate(p[0], p[1], p[2]);
    ajoute(b, c);
  }
  for (const [p, r, h, c] of cyl) {
    const b = new THREE.CylinderGeometry(r, r, h, 28);
    b.translate(p[0], p[1] + h / 2, p[2]);
    ajoute(b, c);
  }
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
const stade = () =>
  (cStade ??= (() => {
    const z = construireStade(PAL_BLANC);
    const z0 = PORTE[2];
    const porche = fusion([
      [[0, 3.0, z0 - 2.4], [10.4, 6.0, 4.6], "#1C2030"],
      [[-4.6, 2.6, z0 + 0.05], [1.2, 5.2, 0.4], "#F2F2EE"],
      [[4.6, 2.6, z0 + 0.05], [1.2, 5.2, 0.4], "#F2F2EE"],
      [[0, 5.6, z0 + 0.05], [10.4, 0.9, 0.4], "#D9B44A"],
    ]);
    const estrade = fusion(
      [[[0, ESTRADE_H + 0.02, 7.2], [3.2, 0.05, 6.6], "#F4F4F0"]],
      [
        [[0, 0, 0], 5.6, ESTRADE_H - 0.12, "#F2F2EE"],
        [[0, ESTRADE_H - 0.12, 0], 5.7, 0.12, "#D9B44A"],
        [[0, 0, 0], 6.2, 0.1, "#1E2A4A"],
      ],
    );
    return { ...z, porche, estrade };
  })());

// ------------------------------------------------------------------ phases
type Phase = "jour" | "nuit" | "gala" | "coupes";
export const phaseDe = (T: number, t: Tps): Phase => (T < t.real - 0.1 ? "jour" : T < t.bo - 0.06 ? "nuit" : T < t.avec - 0.06 ? "gala" : "coupes");

// ------------------------------------------------------------------ retouches
const actionDe = (sc: Scenario, id: string, T: number): Action | undefined => sc.actions[id]?.find((x) => T >= x.t0 && T < x.t1);
function visible(sc: Scenario, id: string, T: number) {
  const w = sc.vis[id];
  return !w || w.some(([a, b]) => T >= a && T < b);
}
function retouche(sc: Scenario, id: string, a: Acteur, T: number): Retouche {
  if (!visible(sc, id, T)) return { cache: true };
  const r: Retouche = { emotion: "resolu" };
  const ac = actionDe(sc, id, T);
  if (!ac) return r;
  const k = Math.min(1, Math.max(0, (T - ac.t0) / Math.max(0.01, ac.t1 - ac.t0)));
  const g = a.graine * 10;
  switch (ac.n) {
    case "frappe": r.pose = poseFrappe(k); break;
    case "celebre": r.pose = poseCelebre(T, g); r.emotion = "sourire"; break;
    case "ecartes": r.pose = { ...a.pose, ...brasEcartes(T) }; r.emotion = "sourire"; break;
    case "salut": r.pose = poseSalut(T, k01(T, ac.t0, ac.t0 + 0.6)); r.emotion = "sourire"; break;
    case "applaudit": r.pose = poseApplaudit(T); r.emotion = "sourire"; break;
    case "garde": r.pose = poseGarde(T); break;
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
    case "trophee": r.pose = poseTropheeHaut(T); r.emotion = "sourire"; r.mainD = <TropheeMain forme="anses" echelle={0.5} />; break;
    case "ovation": r.pose = poseOvation(T, k01(T, ac.t0, ac.t0 + 1.4)); r.emotion = "sourire"; break;
    case "regarde": r.pose = poseRegarde(T, g); r.emotion = "apaise"; break;
    case "hanches": r.pose = poseHanches(T); r.emotion = id.endsWith(".g") ? "triste" : "resolu"; break;
  }
  return r;
}

// ------------------------------------------------------------------ ballons
function posBallon(segs: SegBallon[], T: number): { p: V3; roule: number } | null {
  const s = segs.find((g) => T >= g.t0 && T < g.t1);
  if (!s) return null;
  if (s.k === "pos") return { p: s.p, roule: 0 };
  if (s.k === "pied") return null;
  const de = s.de as V3;
  const vers = s.vers as V3;
  const u = Math.min(1, Math.max(0, (T - s.t0) / (s.t1 - s.t0)));
  return { p: [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * u + s.arc * 4 * u * (1 - u), de[2] + (vers[2] - de[2]) * u], roule: 1.4 };
}

// ------------------------------------------------------------------ effets
const Confettis: React.FC<{ T: number; t0: number; t1: number; couleurs: string[]; c: V3; R: number; H?: number }> = ({ T, t0, t1, couleurs, c, R, H = 16 }) => {
  if (T < t0 - 0.1 || T > t1 + 4) return null;
  return (
    <>
      {couleurs.map((col, j) => (
        <PointsFn key={j} n={70} T={T} taille={0.42} couleur={col} opacite={0.95} additif={false} fn={(i, tt, o) => {
          const dt = tt - t0 - alea(i * 3.3 + j) * 2.2;
          if (dt < 0 || tt > t1 + 3) return false;
          const y = H - dt * (3.2 + alea(i + j * 7) * 2);
          if (y < 0.15) return false;
          o[0] = c[0] + (alea(i * 1.7 + j) * 2 - 1) * R + Math.sin(dt * 2.3 + i) * 0.8;
          o[1] = y;
          o[2] = c[2] + (alea(i * 2.9 + j) * 2 - 1) * R + Math.cos(dt * 1.9 + i) * 0.8;
          return true;
        }} />
      ))}
    </>
  );
};
const Feux: React.FC<{ T: number; t0: number; t1: number }> = ({ T, t0, t1 }) => {
  if (T < t0 || T > t1 + 2) return null;
  const cols = ["#FFD46A", "#FFFFFF", "#9FB8FF", "#FFD46A", "#FFFFFF", "#FFE9A8"];
  const bouquets = Array.from({ length: 12 }, (_, b) => {
    const tb = t0 + b * 0.42 + alea(b * 9.1) * 0.3;
    const a = alea(b * 4.7) * 2 * PI;
    const c: V3 = [Math.cos(a) * (HX_EXT * 0.75), REBORD_Y + 30 + alea(b * 2.2) * 18, Math.sin(a) * (HZ_EXT * 0.75)];
    return { tb, c, col: cols[b % cols.length] };
  });
  return (
    <>
      {bouquets.map((bq, b) => {
        const dt = T - bq.tb;
        if (dt < 0 || dt > 2.4) return null;
        const o = Math.max(0, 1 - dt / 2.4);
        return (
          <group key={b}>
            <PointsFn n={48} T={T} taille={2.0} couleur={bq.col} opacite={o} fn={(i, _tt, out) => {
              const th = alea(i * 1.3 + b) * 2 * PI;
              const ph = Math.acos(alea(i * 2.7 + b) * 2 - 1);
              const v = 15 * (1 - Math.exp(-dt * 2.2));
              out[0] = bq.c[0] + Math.sin(ph) * Math.cos(th) * v;
              out[1] = bq.c[1] + Math.cos(ph) * v - 2.5 * dt * dt;
              out[2] = bq.c[2] + Math.sin(ph) * Math.sin(th) * v;
              return true;
            }} />
            {dt < 0.5 && <Lueur p={bq.c} s={34} c={bq.col} o={0.5 * (1 - dt / 0.5)} />}
          </group>
        );
      })}
    </>
  );
};
const Flashs: React.FC<{ T: number; n: number }> = ({ T, n }) => (
  <PointsFn n={n} T={T} taille={1.8} couleur="#FFFFFF" opacite={0.9} fn={(i, tt, o) => {
    if (Math.sin(tt * (5 + alea(i) * 7) + alea(i * 3.3) * 40) < 0.94) return false;
    const u = alea(i * 1.7) * PI * 2;
    const d = 4 + alea(i * 9.1) * 40;
    o[0] = Math.cos(u) * (60 + d);
    o[2] = Math.sin(u) * (43 + d);
    o[1] = 3 + d * 0.6;
    return true;
  }} />
);
/** Jets de la fontaine (gouttes blanches). */
const Jets: React.FC<{ T: number }> = ({ T }) => (
  <PointsFn n={160} T={T} taille={0.7} couleur="#EAF4FF" opacite={0.85} additif={false} fog fn={(i, tt, o) => {
    const ph = ((tt * 0.8 + alea(i * 3.1)) % 1 + 1) % 1;
    const a = alea(i * 1.7) * 2 * PI;
    const r = 1.2 + ph * (5 + alea(i) * 4);
    o[0] = FONTAINE[0] + Math.cos(a) * r;
    o[2] = FONTAINE[2] + Math.sin(a) * r;
    o[1] = 6.2 + ph * 10 - ph * ph * 15;
    return o[1] > -0.4;
  }} />
);

// ------------------------------------------------------------------ cartons et compteurs (collés à l'écran)
const Chiffres: React.FC<{ e: EtatConte; texte: string; x: number; y: number; h: number; o: number }> = ({ e, texte, x, y, h, o }) => {
  const cw = h * (256 / 384) * (9 / 16) * 0.86;
  const n = texte.length;
  return (
    <>
      {texte.split("").map((ch, i) =>
        ch === " " ? null : <Carton key={i} e={e} tex={texChiffre(ch, OR, HALO_OR)} x={x + (i - (n - 1) / 2) * cw} y={y} h={h} aspect={256 / 384} o={o} />,
      )}
    </>
  );
};
const compte = (T: number, t0: number, t1: number, N: number) => Math.round(N * (1 - (1 - Math.min(1, Math.max(0, (T - t0) / (t1 - t0)))) ** 2));
const fen = (T: number, a: number, b: number, f = 0.25) => k01(T, a, a + f) * (1 - k01(T, b - f, b));

const Cartons: React.FC<{ e: EtatConte; T: number; t: Tps; sc: Scenario }> = ({ e, T, t, sc }) => {
  const L: React.ReactNode[] = [];
  const date = (k: string, titre: string, a: number, b: number, x = 0, y = 0.33, h = 0.12, sous?: string) => {
    const o = fen(T, a, b);
    if (o > 0.005) {
      const tex = texDate(titre, sous);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={sous ? h * 1.46 : h} aspect={tex.image.width / tex.image.height} o={o} echelle={0.94 + 0.06 * k01(T, a, a + 0.4)} />);
    }
  };
  const nombre = (k: string, n: string, a: number, b: number, x = 0, y = 0.28, h = 0.24) => {
    const o = fen(T, a, b, 0.15);
    if (o > 0.005) {
      const tex = texNombre(n);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={h} aspect={tex.image.width / tex.image.height} o={o} echelle={1 + 0.25 * pulse(T, a, 0.25)} />);
    }
  };
  const libelle = (k: string, s: string, a: number, b: number, x: number, y: number, h = 0.075) => {
    const o = fen(T, a, b);
    if (o > 0.005) {
      const tex = texCarton([{ t: s, taille: 120 }], 1400, 170);
      L.push(<Carton key={k} e={e} tex={tex} x={x} y={y} h={h} aspect={1400 / 170} o={o} />);
    }
  };
  // 6 juillet 2009 (à droite : la plaque de chapitre occupe le coin haut gauche)
  date("d09", "6 JUILLET 2009", t.date - 0.05, t.jour - 0.1, 0.2, 0.27, 0.11);
  // 451 buts · 438 matchs : le compteur monte, puis la ligne complète
  {
    const a = t.q451 - 0.1;
    const b = t.q438 - 0.05;
    const o = fen(T, a, b, 0.15);
    if (o > 0.005) {
      L.push(<Chiffres key="c451" e={e} texte={String(compte(T, t.q451, t.buts + 0.1, 451))} x={0} y={0.3} h={0.2} o={o} />);
      libelle("l451", "BUTS", a, b, 0, 0.17, 0.07);
    }
    date("l438", "451 BUTS · 438 MATCHS", t.q438 - 0.05, t.personne - 0.1, 0, 0.32, 0.11);
  }
  date("mb", "MEILLEUR BUTEUR", t.personne, t.inscrit - 0.1, 0, 0.31, 0.11, "DE L'HISTOIRE DU CLUB");
  // 61 buts en une saison : le compteur suit l'allumage des ballons
  {
    const a = t.inscrit + 0.2;
    const o = fen(T, a, t.b61 + 0.75, 0.15);
    if (o > 0.005) L.push(<Chiffres key="c61" e={e} texte={String(compte(T, a, t.b61 + 0.6, 61))} x={0} y={0.29} h={0.22} o={o} />);
    date("s61", "61 BUTS", t.b61 + 0.6, t.ed - 0.1, 0, 0.31, 0.12, "EN UNE SAISON");
  }
  // 17 buts : le compteur au ballon près
  {
    const n = sc.buts17.filter((f) => T >= f).length;
    const o = fen(T, sc.buts17[0] - 0.05, t.dixsept + 0.05, 0.1);
    if (n > 0 && o > 0.01) L.push(<Chiffres key="c17" e={e} texte={String(n)} x={0} y={0.29} h={0.22 * (1 + 0.2 * pulse(T, sc.buts17[n - 1], 0.18))} o={o} />);
    date("s17", "17 BUTS", t.dixsept, t.bo - 0.1, 0, 0.31, 0.12, "EN UNE ÉDITION DE LIGUE DES CHAMPIONS");
  }
  // 2013 · 2014 · 2016 · 2017 (la ligne se complète année après année)
  {
    const tA = [t.a2013, t.a2014, t.a2016, t.a2017];
    const n = tA.filter((x) => T >= x - 0.05).length;
    if (n > 0) date(`ans${n}`, ANS_SPHERES.slice(0, n).join(" · "), t.a2013 - 0.05, t.cinquieme - 0.05, 0, 0.33, 0.1);
  }
  nombre("n5a", "5", t.cinquieme + 0.15, t.avec - 0.1);
  nombre("n2", "2", t.deuxc, t.souleve - 0.1);
  nombre("n4", "4", t.quatre, t.premier - 0.1);
  nombre("n5b", "5", t.cinqf, t.fin + 1);
  return <>{L}</>;
};

// ------------------------------------------------------------------ objets par phase
const Socle: React.FC<{ p: V3; c: string; o?: number }> = ({ p, c, o = 1 }) => (
  <mesh position={[p[0], 0.18, p[2]]}>
    <boxGeometry args={[2.9, 0.36, 2.9]} />
    <meshBasicMaterial color={c} transparent={o < 1} opacity={o} />
  </mesh>
);
const Objets: React.FC<{ T: number; t: Tps }> = ({ T, t }) => {
  const ph = phaseDe(T, t);
  if (ph === "gala") {
    const tOn = [t.a2013, t.a2014, t.a2016, t.a2017];
    return (
      <>
        {SPHERES4.map((p, i) => {
          const k = pop(T, tOn[i] - 0.1, 0.4);
          if (k <= 0.001) return null;
          return (
            <group key={i}>
              <Trophee p={p} forme="sphere" k={k} allume={1} eclat={pulse(T, tOn[i], 0.5) + 0.4 * pulse(T, t.cinquieme, 0.6)} echelle={1.3} />
              <mesh position={[p[0], 0.62, p[2] + 1.32]}>
                <planeGeometry args={[2.0, 0.75]} />
                <meshBasicMaterial map={texPlaque(ANS_SPHERES[i])} color={BLANC} transparent opacity={Math.min(1, k)} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
        {T > t.cinquieme - 0.1 && <Trophee p={SPHERE5} forme="sphere" k={pop(T, t.cinquieme, 0.4)} allume={1} eclat={pulse(T, t.cinquieme + 0.1, 0.6)} echelle={1.3} />}
        {/* la seconde rangée de cinq sphères, dans l'ombre (record égalé ; aucun personnage) */}
        {T > t.egaler - 0.6 &&
          OMBRE5.map((p, i) => <Trophee key={i} p={p} forme="sphere" k={pop(T, t.egaler - 0.5 + i * 0.08, 0.4)} allume={0} lum={0.45} echelle={1.3} />)}
      </>
    );
  }
  if (ph === "coupes") {
    const L: React.ReactNode[] = [];
    if (T < t.souleve - 0.3)
      COUPES2.forEach((p, i) => L.push(<Trophee key={`c2${i}`} p={p} forme="coupe" k={pop(T, t.avec + 0.1 + i * 0.25, 0.45)} allume={1} eclat={pulse(T, t.deuxc, 0.5)} echelle={1.25} />));
    else if (T < t.premier - 0.06) {
      const on = [t.quatre - 0.1, t.trois, t.trois + 0.35, t.trois + 0.7];
      COUPES4.forEach((p, i) => L.push(<Trophee key={`c4${i}`} p={p} forme="anses" k={pop(T, t.souleve - 0.2 + i * 0.12, 0.45)} allume={0.15 + 0.85 * k01(T, on[i], on[i] + 0.2)} eclat={pulse(T, on[i], 0.5)} echelle={1.3} />));
    } else {
      COUPES5.forEach((p, i) => {
        const tA = t.premier + 0.1 + i * 0.3;
        L.push(
          <group key={`c5${i}`}>
            <Socle p={p} c={i === 0 ? "#C8202B" : "#F4F4F2"} o={Math.min(1, pop(T, tA, 0.4))} />
            <Trophee p={[p[0], 0.36, p[2]]} forme="anses" k={pop(T, tA, 0.45)} allume={1} eclat={pulse(T, tA + 0.1, 0.5) + 0.5 * pulse(T, t.cinqf, 0.6)} echelle={1.3} />
          </group>,
        );
      });
    }
    return <>{L}</>;
  }
  return null;
};

// ------------------------------------------------------------------ monde
export const MondeMadrid: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = stade();
  const sc = scenario(data.mot);
  const t = sc.t;
  const ph = phaseDe(T, t);
  const cam = e.cam.pos;
  const fin = ph === "coupes" ? k01(T, t.premier + 0.6, t.premier + 2.0) : 0;
  const L = ph === "jour" ? 0 : ph === "nuit" ? 1 : ph === "gala" ? 0.18 : 0.3 + 0.7 * fin;
  const jour = ph === "jour";
  const tr = jour ? 1.0 : 0.38 + 0.56 * L;
  const teinteT: Teinte = jour ? [1.0, 1.0, 1.0] : [tr * 0.92, tr * 0.95, tr * 1.08];
  const pel: Teinte = jour ? [1.04, 1.06, 1.0] : [0.32 + 0.66 * L, 0.34 + 0.66 * L, 0.36 + 0.6 * L];
  const butRecent = sc.filets.some(([, f]) => T > f && T < f + 1.4);
  const debout = (jour && T > t.date) || (ph === "nuit" && butRecent) || (ph === "coupes" && (T > t.souleve || T > t.premier));
  const pr = (T * 4.4) % 2 < 1;
  const pulseFilet = sc.filets.reduce((m, [, f]) => Math.max(m, T >= f ? Math.exp(-(T - f) / 0.18) * (T - f < 0.9 ? 1 : 0) : 0), 0);
  const b = 0.3 * pulseFilet;
  const nuitExt: Teinte = [0.3, 0.32, 0.46];
  const n61 = ph === "nuit" ? compte(T, t.inscrit + 0.2, t.b61 + 0.6, 61) : 0;
  const montre61 = ph === "nuit" && T > t.inscrit - 0.1 && T < t.ed - 0.08;
  const teintePerso: Teinte = jour ? [1.05, 1.05, 1.05] : ph === "gala" ? [0.95, 0.9, 0.85] : [0.6 + 0.48 * L, 0.62 + 0.46 * L, 0.68 + 0.42 * L];
  const prefixe = ph === "jour" ? "madrid.pres." : ph === "nuit" ? "madrid.n." : ph === "gala" ? "madrid.gala." : "madrid.c.";
  return (
    <>
      <CielDeg cam={cam} tex={jour ? texCielDeg("mad-jour", ["#3E7FD0", "#6FA6E2", "#A9CDEE", "#E6EEF2"]) : texCielDeg("mad-nuit", ["#02040C", "#060E24", "#0E1C40", "#1A2C58"])} />
      {!jour && <Etoiles cam={cam} o={0.7} />}
      {jour && <Lueur p={[cam[0] - 260, cam[1] + 220, cam[2] - 260]} s={120} c="#FFF2C8" o={0.6} />}
      <Zone g={z.ext} t={jour ? [1.02, 1.0, 0.96] : nuitExt} />
      {!jour && <Zone g={z.extL} t={[1.25, 1.12, 0.85]} />}
      <Zone g={z.pelouse} t={pel} />
      <Zone g={z.gradins} t={teinteT} />
      <Zone g={z.rebord} t={jour ? [1.04, 1.04, 1.04] : [tr * 0.95, tr * 0.97, tr * 1.05]} />
      <Zone g={z.cages} t={[1.1, 1.1, 1.1]} />
      <Zone g={z.filets[0]} t={[1.05, 1.05, 1.08]} />
      <group position={[LONG_X + 3, 0, 0]} scale={[1 + b, 1, 1]}>
        <group position={[-(LONG_X + 3), 0, 0]}>
          <Zone g={z.filets[1]} t={[1.05, 1.05, 1.08]} />
        </group>
      </group>
      <Zone g={debout && pr ? z.foule2 : z.foule} t={jour ? [1, 1, 1] : [tr * 0.95, tr * 0.95, tr]} />
      <Zone g={z.porche} t={jour ? [1, 1, 1] : [tr, tr, tr]} />
      <Zone g={z.lampes} t={[0.3 + L, 0.3 + L * 0.95, 0.3 + L * 0.8]} />
      {jour && <Jets T={T} />}
      {/* projecteurs */}
      {L > 0.03 &&
        LAMPES.map(([x, zz], i) => (
          <group key={i}>
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={14 * (0.6 + 0.4 * L)} c="#FFF4DA" o={0.75 * L} />
            <Lueur p={[x, LAMPE_Y + 0.9, zz]} s={44 * L} c="#FFE6B0" o={0.15 * L} />
            <Faisceau p={[x, LAMPE_Y, zz]} dir={[-x * 0.4, -(LAMPE_Y - 2), -zz * 0.75]} long={Math.hypot(x * 0.4, LAMPE_Y - 2, zz * 0.75)} rayon={16} c="#FFEBC8" o={0.028 * L} />
            <Tache p={[x * 0.45, 0.06, zz * 0.32]} s={[60, 44]} c="#FFF0D0" o={0.12 * L} />
          </group>
        ))}
      {/* écrans géants (sans texte) */}
      {ECRANS.map((s, i) => (
        <group key={i} position={s.p} rotation={[0, s.ry, 0]}>
          <mesh>
            <planeGeometry args={[ECRAN_W, ECRAN_H]} />
            <meshBasicMaterial map={texEcran("")} color={[0.55, 0.55, 0.6] as unknown as THREE.ColorRepresentation} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* porte du tunnel */}
      <mesh position={[0, 2.5, PORTE[2] + 0.28]}>
        <planeGeometry args={[8.0, 5.0]} />
        <meshBasicMaterial color={new THREE.Color(1.1, 1.05, 0.92)} toneMapped={false} />
      </mesh>
      {!jour && <Lueur p={[0, 2.6, PORTE[2] + 1.2]} s={12} c="#FFF2D2" o={0.45} />}
      {/* présentation de jour : estrade, faisceau, flashs */}
      {jour && (
        <>
          <mesh geometry={z.estrade}>
            <meshBasicMaterial vertexColors color={new THREE.Color(1.02, 1.02, 1.02)} />
          </mesh>
          <Ombre x={0} z={0} r={6.4} o={0.25} y={0.04} />
          <Confettis T={T} t0={t.date + 0.2} t1={t.real} couleurs={["#FFFFFF", "#FFD46A", "#E8E8F0"]} c={[0, 0, 0]} R={12} H={20} />
        </>
      )}
      {/* gala et coupes : faisceaux de cérémonie */}
      {(ph === "gala" || (ph === "coupes" && fin < 0.95)) && (
        <>
          <Faisceau p={[0, 40, 6]} dir={[0, -1, -0.15]} long={40} rayon={ph === "gala" ? 26 : 18} c="#FFE2A8" o={0.06 * (1 - fin)} />
          <Tache p={[ph === "gala" ? 4 : 0, 0.08, -1]} s={ph === "gala" ? [56, 22] : [40, 26]} c="#FFD890" o={0.45 * (1 - fin)} />
        </>
      )}
      {ph === "gala" && T > t.egaler - 0.6 && <Tache p={[31, 0.08, 0]} s={[30, 10]} c="#5A6A9A" o={0.18} />}
      <Objets T={T} t={t} />
      {/* les 61 ballons */}
      {montre61 &&
        GRILLE61.map((p, i) => <Ballon key={`b61${i}`} p={p} T={T} lueur={i < n61 ? 1 : 0} opacite={i < n61 ? 1 : 0.55} />)}
      {/* ballons en vol */}
      {ph === "nuit" &&
        sc.ballons.map((segs, i) => {
          const bb = posBallon(segs, T);
          if (!bb || Math.hypot(bb.p[0] - cam[0], bb.p[1] - cam[1], bb.p[2] - cam[2]) > 160) return null;
          return (
            <group key={i}>
              <Ballon p={bb.p} T={T} roule={bb.roule} />
              <Ombre x={bb.p[0]} z={bb.p[2]} r={0.3} o={Math.max(0, 0.32 - bb.p[1] * 0.05)} y={0.05} />
            </group>
          );
        })}
      {/* effets */}
      {ph === "coupes" && T > t.souleve - 0.3 && <Confettis T={T} t0={t.souleve} t1={t.premier} couleurs={["#FFFFFF", "#FFD46A", "#F2F2F6"]} c={[0, 0, 2]} R={10} />}
      {ph === "coupes" && T > t.premier && <Confettis T={T} t0={t.premier + 0.3} t1={t.fin + 1} couleurs={["#FFFFFF", "#FFD46A", "#1E2A4A"]} c={[0, 0, 0]} R={16} H={22} />}
      {ph === "coupes" && T > t.homme && <Feux T={T} t0={t.homme} t1={t.fin + 1} />}
      {(jour || (ph === "nuit" && butRecent) || fin > 0.5) && <Flashs T={T} n={90} />}
      <Persos lieu={LIEU} prefixe={prefixe} data={data} T={T} frame={frame} cam={cam} teinte={() => teintePerso} retouche={(id, a, tt) => retouche(sc, id, a, tt)} portee={140} nbDetail={14} />
      <Cartons e={e} T={T} t={t} sc={sc} />
    </>
  );
};
void R_BALLON;
void useMemo;
export const cielMadrid = (e?: EtatConte) => e?.ciel ?? "#0A1330";
