import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ensureFonts } from "../fonts";

ensureFonts();

/**
 * Animation d'appel à l'abonnement, 100 % dessinée par programmation (CSS + SVG) : aucun logo, aucune icône officielle de plateforme.
 * Chronologie (s, relative au début de la fenêtre) :
 *   0,00  le bouton rouge arrondi « S'ABONNER » entre par la gauche et fait un léger rebond
 *   0,75  un curseur arrive sur le bouton
 *   1,35  clic : le bouton passe en gris « ✓ ABONNÉ » (anneau + petits blocs)
 *   1,50  la cloche apparaît et se balance
 *   2,00  le pouce levé « J'AIME » apparaît et pulse
 *   fin   fondu discret (les 0,35 dernières secondes)
 * Zone sûre (canevas 1080×1920) : largeur utile 70…930 (les 12 % de droite restent libres), bande verticale juste AU-DESSUS des sous-titres,
 * jamais dans les 20 % du bas.
 * Option du récit : "appel_abonne": true ; la fenêtre se cale sur la phrase « Abonne-toi … demain » (fenetreAppel).
 */
export type FenetreAppel = { debut: number; duree: number };

type MotTemps = { texte: string; debut: number; fin: number };
const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");

/** Fenêtre de 3 à 4 s qui commence au mot « Abonne-toi » et couvre la phrase jusqu'à « demain ». `null` si la phrase n'est pas dans la narration. */
export function fenetreAppel(mots: MotTemps[], duree: number): FenetreAppel | null {
  let i = mots.findIndex((m) => norm(m.texte) === "abonnetoi");
  // « Pas abonné ? La ville t'efface. Règle n°9, demain. » : la fenêtre démarre sur « Pas ».
  if (i < 0) i = mots.findIndex((m, j) => j > 0 && norm(m.texte) === "abonne" && norm(mots[j - 1].texte) === "pas") - 1;
  if (i < 0) return null;
  let fin = mots[i].fin;
  for (let j = i; j < Math.min(mots.length, i + 14); j++) if (norm(mots[j].texte) === "demain") { fin = mots[j].fin; break; }
  // « Deviens habitant de la ville : abonne-toi » : la fenêtre démarre au premier mot de l'appel (au plus 6 mots avant).
  let i0 = i;
  for (let j = Math.max(0, i - 6); j < i; j++) if (norm(mots[j].texte) === "deviens") { i0 = j; break; }
  const debut = Math.max(0, mots[i0].debut - 0.05);
  const d = Math.min(i0 < i ? 4.2 : 4, Math.max(3, fin - debut + 0.25));
  return { debut, duree: Math.min(d, Math.max(3, duree - debut)) };
}

const DISPLAY = "Inter Display, Inter, sans-serif";
const CONTOUR = "#1A0A12";
const ROUGE = "#E5202E";
const ROUGE_FONCE = "#9E1220";
const GRIS = "#6B7280";
const GRIS_FONCE = "#3F4552";
const OR = "#FFC21A";

const k = (f: number, x: number[], y: number[]) => interpolate(f, x, y, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Cloche: React.FC = () => (
  <svg width={104} height={104} viewBox="0 0 64 64" style={{ overflow: "visible" }}>
    <path d="M32 5c-2.2 0-3.8 1.6-3.8 3.6C19.6 10.8 14.6 17.8 14.6 26.6v10.2l-5 8.2v3.4h44.8V45l-5-8.2V26.6c0-8.8-5-15.8-13.6-18C35.8 6.6 34.2 5 32 5z" fill={OR} stroke={CONTOUR} strokeWidth={3.6} strokeLinejoin="round" />
    <path d="M21 24c1.4-5 5-8.4 9-9.4" fill="none" stroke="#FFF3B0" strokeWidth={3.4} strokeLinecap="round" />
    <path d="M25.5 51.6a6.6 6.6 0 0 0 13 0z" fill="#FF8A1A" stroke={CONTOUR} strokeWidth={3.4} strokeLinejoin="round" />
  </svg>
);

const Pouce: React.FC = () => (
  <svg width={74} height={74} viewBox="0 0 64 64" style={{ overflow: "visible" }}>
    <rect x={5} y={28} width={13} height={30} rx={3} fill="#5B3AE0" stroke={CONTOUR} strokeWidth={3.6} strokeLinejoin="round" />
    <path d="M22 30 L31 8.5c4.6-.6 8 3 7 8L35.6 27H52c4.2 0 6.8 3.4 5.8 7.4l-3.6 15.6c-.9 3.4-3.4 5.6-6.8 5.6H22z" fill={OR} stroke={CONTOUR} strokeWidth={3.6} strokeLinejoin="round" />
    <path d="M27 33l5-13" fill="none" stroke="#FFF3B0" strokeWidth={3.4} strokeLinecap="round" />
  </svg>
);

const Curseur: React.FC = () => (
  <svg width={70} height={92} viewBox="0 0 16 21" style={{ overflow: "visible" }}>
    <path d="M1 1 L1 17 L5 13 L8 20 L11 19 L8 12 L14 12 Z" fill="#FFFFFF" stroke={CONTOUR} strokeWidth={1.5} strokeLinejoin="round" />
  </svg>
);

const Coche: React.FC = () => (
  <svg width={52} height={52} viewBox="0 0 24 24" style={{ overflow: "visible" }}>
    <path d="M4.5 12.8l5 5L19.5 7" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BTN_W = 440;
const BTN_H = 122;

/**
 * `debut` en secondes dans la vidéo ; se place lui-même dans le temps (aucune <Sequence> requise) et ne rend rien hors fenêtre.
 * `top` : haut de la bande (px) ; elle mesure ~250 px de haut et doit finir au-dessus des sous-titres.
 */
export const AppelAbonne: React.FC<{ debut: number; duree: number; left?: number; top?: number }> = ({ debut, duree, left = 70, top = 1010 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - Math.round(debut * fps);
  const N = Math.round(duree * fps);
  if (f < 0 || f >= N) return null;
  const s = f / fps;
  const clic = 1.35;

  // sortie douce
  const fondu = k(s, [duree - 0.35, duree], [1, 0]);
  const descente = k(s, [duree - 0.35, duree], [0, 16]);

  // bouton : entrée par la gauche avec rebond
  const sp = spring({ frame: f, fps, config: { damping: 8, stiffness: 130, mass: 0.7 } });
  const bx = (1 - sp) * -(BTN_W + 120);
  const bOp = k(s, [0, 0.12], [0, 1]);
  const apresClic = s >= clic;
  const ecrase = k(s, [clic - 0.1, clic, clic + 0.14, clic + 0.32], [1, 0.88, 1.08, 1]);
  const respire = s > 0.7 && s < clic - 0.1 ? 1 + 0.025 * Math.sin(((s - 0.7) / 0.5) * Math.PI) : 1;

  // curseur
  const cx = k(s, [0.75, clic, clic + 0.55, clic + 0.8], [BTN_W * 0.9 + 70, BTN_W * 0.6, BTN_W * 0.6, BTN_W * 0.9 + 90]);
  const cy = k(s, [0.75, clic, clic + 0.55, clic + 0.8], [BTN_H + 30, BTN_H * 0.55, BTN_H * 0.55, BTN_H + 36]);
  const cOp = k(s, [0.75, 0.95, clic + 0.5, clic + 0.8], [0, 1, 1, 0]);
  const cEch = s >= clic - 0.04 && s <= clic + 0.12 ? 0.86 : 1;

  // éclat du clic
  const t = s - clic;
  const eclat = t >= 0 && t < 0.6;
  const anneau = k(t, [0, 0.55], [0.55, 1.9]);
  const anneauOp = k(t, [0, 0.08, 0.55], [0, 0.95, 0]);

  // cloche
  const tc = s - 1.5;
  const spC = spring({ frame: Math.max(0, f - Math.round(1.5 * fps)), fps, config: { damping: 9, stiffness: 150, mass: 0.6 } });
  const cloEch = tc < 0 ? 0 : spC;
  const cloAng = tc < 0 ? 0 : 28 * Math.sin(tc * 15) * Math.exp(-tc * 1.15);

  // pouce « J'AIME »
  const tj = s - 2.0;
  const spJ = spring({ frame: Math.max(0, f - Math.round(2.0 * fps)), fps, config: { damping: 8, stiffness: 140, mass: 0.7 } });
  const jEch = tj < 0 ? 0 : spJ * (tj > 0.45 ? 1 + 0.13 * Math.abs(Math.sin(((tj - 0.45) / 0.6) * Math.PI)) : 1);
  const jInc = tj < 0 ? 0 : k(tj, [0, 0.12, 0.28, 0.45], [-18, 8, -3, 0]);

  const gauche = BTN_W + 24; // x de la cloche
  const gaucheJ = gauche + 104 + 20; // x du « J'AIME »
  return (
    <div style={{ position: "absolute", left, top, width: 860, height: 250, opacity: fondu, transform: `translateY(${descente}px)`, pointerEvents: "none" }}>
      {/* bouton S'ABONNER → ABONNÉ */}
      <div style={{ position: "absolute", left: 0, top: 36, width: BTN_W, height: BTN_H, transform: `translateX(${bx}px) scale(${ecrase * respire})`, transformOrigin: "50% 50%", opacity: bOp }}>
        {eclat && (
          <>
            <div style={{ position: "absolute", left: BTN_W * 0.5 - 150, top: BTN_H * 0.5 - 150, width: 300, height: 300, borderRadius: "50%", border: `10px solid #FFFFFF`, opacity: anneauOp, transform: `scale(${anneau})` }} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + 0.3;
              const r = k(t, [0, 0.55], [60, 190 + (i % 2) * 40]);
              const sz = 18 - (i % 3) * 3;
              return <div key={i} style={{ position: "absolute", left: BTN_W * 0.5 + Math.cos(a) * r - sz / 2, top: BTN_H * 0.5 + Math.sin(a) * r * 0.7 - sz / 2, width: sz, height: sz, background: i % 2 ? OR : "#FFFFFF", border: `3px solid ${CONTOUR}`, opacity: k(t, [0, 0.1, 0.55], [0, 1, 0]), transform: `rotate(${t * 400 + i * 20}deg)` }} />;
            })}
          </>
        )}
        <div style={{ position: "absolute", inset: 0, borderRadius: BTN_H / 2, background: apresClic ? GRIS : ROUGE, border: `7px solid ${CONTOUR}`, boxShadow: `0 10px 0 ${apresClic ? GRIS_FONCE : ROUGE_FONCE}, 0 18px 26px rgba(0,0,0,0.45)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          {apresClic && <Coche />}
          <span style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: apresClic ? 58 : 60, lineHeight: 1, letterSpacing: 1, color: "#FFFFFF", WebkitTextStroke: "7px " + CONTOUR, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{apresClic ? "ABONNÉ" : "S'ABONNER"}</span>
        </div>
        <div style={{ position: "absolute", left: cx, top: cy, opacity: cOp, transform: `scale(${cEch})`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.35))" }}>
          <Curseur />
        </div>
      </div>

      {/* cloche */}
      <div style={{ position: "absolute", left: gauche, top: 28, width: 104, height: 104, transform: `scale(${cloEch}) rotate(${cloAng}deg)`, transformOrigin: "50% 8%", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.4))" }}>
        <Cloche />
      </div>

      {/* pouce levé « J'AIME » */}
      <div style={{ position: "absolute", left: gaucheJ, top: 36, width: 268, height: BTN_H, transform: `scale(${jEch}) rotate(${jInc}deg)`, transformOrigin: "50% 60%" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: BTN_H / 2, background: "#FFFFFF", border: `7px solid ${CONTOUR}`, boxShadow: `0 10px 0 #B9BED0, 0 18px 26px rgba(0,0,0,0.45)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Pouce />
          <span style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 42, lineHeight: 1, color: CONTOUR, whiteSpace: "nowrap" }}>J'AIME</span>
        </div>
      </div>
    </div>
  );
};
