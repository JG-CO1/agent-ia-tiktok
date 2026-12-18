/**
 * Habillage 2D « ville à règle » (recette : histoires/style-montage-inspiration.md), activé par le bloc `habillage` du récit.
 * Tout est dessiné en CSS (aucune image, aucun logo) et calé sur les mots RÉELS de la voix :
 *  (a) bandeau d'accroche rouge/blanc « DANS CETTE VILLE… [règle] », mot-clé en rouge, visible dès l'image 0 ;
 *  (c) pastille de lieu en haut à gauche, tout le long ;
 *  (d) autocollant calendrier « JOUR N » en haut à droite, qui saute à chaque nouveau jour ;
 *  (e) sous-titres énormes par groupes de 1 à 3 mots, jaunes à contour noir épais, apparition mot par mot ;
 *  (g) pluie de billets / de confettis.
 * Le zoom « punch » (f) est une vraie caméra : voir `instantsChute` et Blocs.tsx.
 */
import React from "react";
import { useVideoConfig } from "remotion";
import type { Mot, Minutage, RecitBlocs } from "./blocs/decoupage";
import { tempsMot } from "./blocs/decoupage";

const DISPLAY = "Inter Display, Inter, sans-serif";
const JAUNE = "#FFE11A";
const ROUGE = "#FF2E2E";
const BLANC = "#FFFFFF";

type Repere = { scene: number; mot: number };
export type HabillageSpec = {
  accroche?: { haut: string; regle: string; rouge?: string[]; jusqua?: Repere };
  lieu?: { nom: string; sous_titre?: string };
  jours?: Array<{ label: string } & Repere>;
  /** « groupes » : 1 à 3 mots jaunes ; « mot » (défaut du moteur) : un seul mot blanc */
  sous_titres?: "groupes" | "mot";
  punch?: boolean;
  effets?: Array<{ type: "billets" | "confettis" | "poires"; duree?: number } & Repere>;
  /** mots affichés environ 1,3 fois plus gros (mots-clés du gag : « POIRE », « ALARME »…) */
  mots_geants?: string[];
};

const ETROIT = "IÎÏ'’.,!:;?";
const LARGE = "MWŒÆ";
/** largeur approximative (em) des capitales d'Inter Display Black */
export function largeurEm(texte: string) {
  let w = 0;
  for (const ch of texte) w += ch === " " ? 0.28 : ETROIT.includes(ch) ? 0.36 : LARGE.includes(ch) ? 1.02 : ch === "-" || ch === "…" ? 0.5 : 0.75;
  return w;
}
const nrm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const k01 = (x: number) => Math.min(1, Math.max(0, x));

// ------------------------------------------------------------------ (e) Sous-titres par groupes
export type MotG = { texte: string; debut: number; fin: number; chute: boolean };
export type Groupe = { mots: MotG[]; debut: number; fin: number };

/**
 * Coupe la narration en groupes de 1 à 3 mots : coupure après une fin de phrase, une virgule, un deux-points,
 * un blanc de plus de 0,45 s ou un changement de scène. La ponctuation isolée (« baguette ? ») est rattachée au mot précédent.
 */
export function groupesSousTitres(mots: Mot[]): Groupe[] {
  type M = MotG & { coupe: boolean; scene: number };
  const ms: M[] = [];
  for (const m of mots) {
    const brut = m.texte.replace(/[«»"“”]/g, "").trim();
    if (!brut) continue;
    if (/^[?!:;.,…]+$/.test(brut)) {
      const p = ms[ms.length - 1];
      if (!p) continue;
      const fort = brut.replace(/[^?!]/g, "");
      if (fort && !/[?!]$/.test(p.texte)) p.texte += ` ${fort}`;
      if (/[.?!…]/.test(brut)) p.chute = true;
      p.coupe = true;
      p.fin = Math.max(p.fin, m.fin);
      continue;
    }
    const nu = brut.replace(/[.,;:…]+$/g, "").replace(/([?!])$/, " $1").replace(/\s+/g, " ");
    ms.push({ texte: nu.toLocaleUpperCase("fr-FR"), debut: m.debut, fin: m.fin, chute: /[.?!…]$/.test(brut), coupe: /[,;:.?!…]$/.test(brut), scene: m.scene });
  }
  const out: Groupe[] = [];
  let cur: M[] = [];
  const fermer = () => {
    if (cur.length) out.push({ mots: cur.map(({ texte, debut, fin, chute }) => ({ texte, debut, fin, chute })), debut: cur[0].debut, fin: cur[cur.length - 1].fin });
    cur = [];
  };
  ms.forEach((m, i) => {
    cur.push(m);
    const n = ms[i + 1];
    if (m.coupe || cur.length >= 3 || !n || n.scene !== m.scene || n.debut - m.fin > 0.45) fermer();
  });
  fermer();
  return out;
}

/** Instants des chutes de phrase (début du dernier mot de chaque phrase) pour le zoom « punch » ; deux punchs à moins de 0,5 s fusionnent. */
export function instantsChute(groupes: Groupe[]): number[] {
  const out: number[] = [];
  for (const g of groupes) for (const m of g.mots) if (m.chute && (!out.length || m.debut - out[out.length - 1] > 0.5)) out.push(m.debut);
  return out;
}

/** Zoom punch à l'instant t : 0 → ~7 % en 0,09 s, puis retour en ~0,4 s. */
export function forcePunch(chutes: number[], t: number) {
  let z = 0;
  for (const c of chutes) {
    const dt = t - c;
    if (dt < -0.03 || dt > 0.55) continue;
    const k = dt < 0.06 ? (dt + 0.03) / 0.09 : Math.exp(-(dt - 0.06) / 0.13);
    z = Math.max(z, k * 0.07);
  }
  return z;
}

const couleur = (spec: { mots_jaunes?: string[]; mots_rouges?: string[] }, texte: string) => {
  const n = nrm(texte);
  if (spec.mots_rouges?.some((m) => nrm(m) === n)) return ROUGE;
  if (spec.mots_jaunes?.some((m) => nrm(m) === n)) return BLANC;
  return JAUNE;
};

const GEANT = 1.32;
export const SousTitresGroupes: React.FC<{ groupes: Groupe[]; t: number; y: number; spec: { mots_jaunes?: string[]; mots_rouges?: string[] }; geants?: string[] }> = ({ groupes, t, y, spec, geants }) => {
  const estGeant = (texte: string) => !!geants?.some((m) => nrm(m) === nrm(texte));
  const { fps } = useVideoConfig();
  let i = -1;
  for (let k = 0; k < groupes.length; k++) if (t >= groupes[k].debut - 0.02) i = k;
  if (i < 0) return null;
  const g = groupes[i];
  const finVisible = Math.min(groupes[i + 1]?.debut ?? Infinity, g.fin + 0.5);
  if (t > finVisible) return null;
  // taille fixée sur le groupe entier (la mise en page ne bouge pas quand les mots apparaissent)
  const em = g.mots.reduce((a, m, k) => a + largeurEm(m.texte) * (estGeant(m.texte) ? GEANT : 1) + (k ? 0.28 : 0), 0);
  const taille = Math.round(Math.max(80, Math.min(138, 960 / Math.max(1, em))));
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, height: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: taille * 0.26, rowGap: 0, maxWidth: 980 }}>
        {g.mots.map((m, k) => {
          const age = (t - m.debut) * fps;
          const vu = t >= m.debut - 0.02;
          const c = couleur(spec, m.texte);
          const pop = age < 0 ? 1 : age < 4 ? 0.78 + 0.3 * k01(age / 3) - 0.08 * k01((age - 3) / 1) : 1;
          return (
            <span
              key={k}
              style={{
                fontFamily: DISPLAY,
                fontWeight: 900,
                fontSize: taille * (estGeant(m.texte) ? GEANT : c !== JAUNE ? 1.06 : 1),
                lineHeight: 1.02,
                letterSpacing: -1,
                color: c,
                WebkitTextStroke: `${Math.round(taille * 0.17)}px #000`,
                paintOrder: "stroke fill",
                filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.45))",
                whiteSpace: "nowrap",
                opacity: vu ? 1 : 0,
                scale: String(pop),
                display: "inline-block",
              }}
            >
              {m.texte}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ (a) Bandeau d'accroche
const Accroche: React.FC<{ a: NonNullable<HabillageSpec["accroche"]>; t: number; tFin: number }> = ({ a, t, tFin }) => {
  if (t > tFin + 0.35) return null;
  const entree = 0.86 + 0.14 * k01(t / 0.12) + 0.05 * Math.sin(k01(t / 0.3) * Math.PI);
  const sortie = k01((t - tFin) / 0.3);
  const t1 = Math.min(84, Math.floor(860 / largeurEm(a.haut)));
  const t2 = Math.min(74, Math.floor(900 / largeurEm(a.regle)));
  const rouges = (a.rouge ?? []).map(nrm);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - sortie, translate: `0 ${-60 * sortie}px`, scale: String(entree) }}>
      <div style={{ background: "#E3141B", padding: "10px 30px 14px", borderRadius: 14, rotate: "-2deg", boxShadow: "0 10px 0 rgba(0,0,0,0.35)", border: "5px solid #fff" }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: t1, color: "#fff", letterSpacing: -1, lineHeight: 1 }}>{a.haut}</span>
      </div>
      <div style={{ background: "#FFFFFF", padding: "10px 26px 14px", borderRadius: 14, rotate: "1.2deg", marginTop: -4, boxShadow: "0 10px 0 rgba(0,0,0,0.35)", border: "5px solid #E3141B" }}>
        {a.regle.split(" ").map((w, i) => (
          <span key={i} style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: t2, letterSpacing: -1, lineHeight: 1, color: rouges.includes(nrm(w)) ? "#E3141B" : "#111" }}>
            {(i ? " " : "") + w}
          </span>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ (c) Pastille de lieu
const Pastille: React.FC<{ l: NonNullable<HabillageSpec["lieu"]>; t: number }> = ({ l, t }) => {
  const k = k01(t / 0.35);
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <div style={{ position: "absolute", left: 36, top: 148, display: "flex", alignItems: "center", gap: 16, background: "rgba(255,255,255,0.95)", borderRadius: 999, padding: "12px 30px 12px 14px", boxShadow: "0 8px 22px rgba(0,0,0,0.3)", translate: `${-420 * (1 - e)}px 0`, opacity: e }}>
      {/* épingle de carte dessinée en CSS */}
      <div style={{ width: 56, height: 56, borderRadius: "50% 50% 50% 0", rotate: "-45deg", background: "#E3141B", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 -4px 0 rgba(0,0,0,0.2)" }}>
        <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#fff" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 40, color: "#111", letterSpacing: -0.5, lineHeight: 1.02 }}>{l.nom}</span>
        {l.sous_titre ? <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 25, color: "#5b5b5b", lineHeight: 1.1 }}>{l.sous_titre}</span> : null}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ (d) Autocollant calendrier
const Calendrier: React.FC<{ label: string; age: number }> = ({ label, age }) => {
  // « HAUT|bas » sépare explicitement l'en-tête rouge du chiffre (sinon : premier mot = en-tête)
  const [haut, ...reste] = label.includes("|") ? label.split("|") : label.split(" ");
  const num = reste.join(label.includes("|") ? "|" : " ");
  // saut à chaque nouveau jour : arrive gros et penché, rebondit, se pose
  const s = age < 0.5 ? 1 + 0.45 * Math.exp(-age / 0.12) * Math.cos(age * 22) : 1;
  const r = 5 + 14 * Math.exp(-age / 0.15);
  return (
    <div style={{ position: "absolute", right: 40, top: 150, width: 196, rotate: `${r}deg`, scale: String(s), borderRadius: 26, background: "#fff", border: "8px solid #fff", boxShadow: "0 12px 26px rgba(0,0,0,0.38)", overflow: "hidden" }}>
      <div style={{ background: "#E3141B", height: 66, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "18px 18px 0 0", position: "relative" }}>
        <div style={{ position: "absolute", top: 8, left: 40, width: 14, height: 14, borderRadius: 7, background: "#7a0a0e" }} />
        <div style={{ position: "absolute", top: 8, right: 40, width: 14, height: 14, borderRadius: 7, background: "#7a0a0e" }} />
        <span style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: haut.length > 5 ? Math.min(30, Math.floor(240 / haut.length)) : 42, color: "#fff", letterSpacing: haut.length > 8 ? 0 : 1, marginTop: 8, whiteSpace: "nowrap" }}>{haut}</span>
      </div>
      <div style={{ height: 136, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(#fff, #f1f1f1)" }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: num.length > 2 ? Math.min(70, Math.floor(300 / num.length)) : 118, color: "#111", lineHeight: 1, whiteSpace: "nowrap" }}>{num}</span>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ (g) Pluie de billets / de confettis
function hasard(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const COULEURS = ["#FF3B30", "#FFD60A", "#34C759", "#0A84FF", "#FF9F0A", "#BF5AF2", "#FF6FB5"];
const Pluie: React.FC<{ type: "billets" | "confettis" | "poires"; age: number; duree: number; seed: number }> = ({ type, age, duree, seed }) => {
  if (age < 0 || age > duree + 1.6) return null;
  const rnd = hasard(seed);
  const n = type === "billets" ? 30 : type === "poires" ? 26 : 120;
  const fondu = 1 - k01((age - duree) / 0.5);
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = rnd() * 1180 - 50, retard = rnd() * Math.min(1.2, duree * 0.5), v = (type === "billets" ? 520 : 680) + rnd() * 420;
    const amp = (type === "billets" ? 70 : 30) + rnd() * 50, fq = 2 + rnd() * 3, ph = rnd() * 6.28, rot0 = rnd() * 360, vr = (rnd() - 0.5) * 520;
    const a = age - retard;
    if (a < 0) continue;
    const y = -140 + v * a;
    if (y > 2000) continue;
    const x = x0 + amp * Math.sin(a * fq + ph);
    const flip = Math.cos(a * (fq * 2.2) + ph);
    if (type === "billets") {
      items.push(
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 132, height: 66, borderRadius: 8, background: "#86CF7F", border: "4px solid #2E7D32", boxShadow: "0 4px 8px rgba(0,0,0,0.25)", rotate: `${rot0 + vr * a}deg`, scale: `1 ${Math.max(0.15, Math.abs(flip))}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: fondu }}>
          <div style={{ width: 36, height: 36, borderRadius: 18, border: "4px solid #2E7D32", background: "#B7E6B1" }} />
          <span style={{ position: "absolute", left: 8, top: 2, fontFamily: DISPLAY, fontWeight: 900, fontSize: 18, color: "#1F5E22" }}>100</span>
          <span style={{ position: "absolute", right: 8, bottom: 2, fontFamily: DISPLAY, fontWeight: 900, fontSize: 18, color: "#1F5E22" }}>100</span>
        </div>,
      );
    } else if (type === "poires") {
      // poire dessinée (deux disques + queue + feuille), originale, sans marque
      const k = 0.8 + rnd() * 0.5;
      items.push(
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 90 * k, height: 120 * k, rotate: `${(rot0 % 60) - 30 + vr * 0.15 * a}deg`, opacity: fondu }}>
          <div style={{ position: "absolute", left: "8%", top: "34%", width: "84%", height: "64%", borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #E8F07A, #A9C43A 70%, #7E9A22)", border: "4px solid #4E6315" }} />
          <div style={{ position: "absolute", left: "24%", top: "12%", width: "52%", height: "46%", borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #EEF48C, #B2CC40 75%)", border: "4px solid #4E6315", borderBottom: "none" }} />
          <div style={{ position: "absolute", left: "47%", top: "0%", width: "7%", height: "18%", background: "#6B4423", borderRadius: 4 }} />
          <div style={{ position: "absolute", left: "54%", top: "4%", width: "26%", height: "12%", background: "#3FA34D", borderRadius: "0 80% 0 80%" }} />
        </div>,
      );
    } else {
      const w = 14 + rnd() * 10, h = 22 + rnd() * 14;
      items.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 3, background: COULEURS[i % COULEURS.length], rotate: `${rot0 + vr * a}deg`, scale: `1 ${Math.max(0.12, Math.abs(flip))}`, opacity: fondu }} />);
    }
  }
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>{items}</div>;
};

// ------------------------------------------------------------------ Assemblage des calques
export const Habillage: React.FC<{ h: HabillageSpec; spec: RecitBlocs; minutage: Minutage; t: number }> = ({ h, spec, minutage, t }) => {
  const T = (r: Repere) => tempsMot(spec, minutage, r.scene, r.mot);
  const tFinAccroche = h.accroche?.jusqua ? T(h.accroche.jusqua) - 0.2 : 4;
  let jour: { label: string; t0: number } | null = null;
  for (const j of h.jours ?? []) {
    const t0 = T(j) - 0.12;
    if (t >= t0) jour = { label: j.label, t0 };
  }
  return (
    <>
      {(h.effets ?? []).map((e, i) => (
        <Pluie key={i} type={e.type} age={t - T(e) + 0.05} duree={e.duree ?? 2.5} seed={1013 * (i + 1)} />
      ))}
      {h.lieu && <Pastille l={h.lieu} t={t} />}
      {jour && <Calendrier label={jour.label} age={t - jour.t0} />}
      {h.accroche && <Accroche a={h.accroche} t={t} tFin={tFinAccroche} />}
    </>
  );
};

/** Couleur de la question finale quand l'habillage est actif (même jaune que les sous-titres). */
export const COULEUR_CLOTURE_HABILLAGE = JAUNE;
