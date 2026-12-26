/** NIVEAU 99 (version 2) — le carton d'entrée : le nom claque en très grand, l'image reste figée une seconde. Blanc et blanc bleuté ; jamais sur un moment d'émotion, jamais sur un sous-titre. */
import React from "react";

export type CartonVu = { nom: string; niveau: string; sous?: string; /** secondes depuis le claquement */ k: number; cote: "g" | "d"; /** sans coup ni traînée : le vrai nom, retrouvé (secondes jusqu'à la fin) */ doux?: number };
const POLICE = "Inter Display, Inter, sans-serif", sec = (x: number): number => 1 - (1 - Math.min(1, Math.max(0, x))) ** 4;
/** Le petit carton de la fin : il vient et il s'en va comme un souffle. */
const Doux: React.FC<{ c: CartonVu; largeur: number; hauteur: number }> = ({ c, largeur, hauteur }) => {
  const v = hauteur > largeur, u = (x: number) => { const y = Math.min(1, Math.max(0, x)); return y * y * (3 - 2 * y); }, o = u(c.k / 0.7) * u((c.doux ?? 0) / 0.5), t = v ? 92 : 104;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: POLICE }}>
      <div style={{ position: "absolute", [c.cote === "d" ? "right" : "left"]: v ? "8%" : "7%", top: v ? "20%" : "40%", opacity: o, transform: `translateY(${(1 - u(c.k / 0.9)) * 14}px)`, textAlign: c.cote === "d" ? "right" : "left", color: "#FFFFFF", textShadow: "0 2px 18px rgba(11,22,56,0.75), 0 0 3px rgba(11,22,56,0.9)" }}>
        <div style={{ fontSize: t, fontWeight: 700, letterSpacing: t * 0.06, lineHeight: 1 }}>{c.nom}</div>
        <div style={{ marginTop: t * 0.2, fontSize: t * 0.36, fontWeight: 600, letterSpacing: t * 0.05, color: "#E4EEFF" }}>{c.niveau}</div>
      </div>
    </div>
  );
};
export const Carton: React.FC<{ c: CartonVu; largeur: number; hauteur: number }> = ({ c, largeur, hauteur }) => {
  if (c.doux !== undefined) return <Doux c={c} largeur={largeur} hauteur={hauteur} />;
  const v = hauteur > largeur, s = c.cote === "g" ? -1 : 1, mots = c.nom.split(" "), long = Math.max(...mots.map((m) => m.length)), t = Math.min(v ? 210 : 250, ((v ? 0.9 : 0.5) * largeur) / (0.66 * long)), a = sec(c.k / 0.12), b = sec((c.k - 0.07) / 0.12), n = sec((c.k - 0.2) / 0.16), bande = sec(c.k / 0.09), g = 1 + 0.02 * c.k;
  const ligne = (m: string, i: number, u: number) => (
    <div key={i} style={{ position: "relative", whiteSpace: "nowrap", opacity: u > 0 ? 1 : 0, transform: `translateX(${s * (1 - u) * 900}px) scale(${1 + 0.35 * (1 - u)})` }}>
      {[3, 2, 1].map((j) => <span key={j} style={{ position: "absolute", left: 0, top: 0, color: j % 2 ? "#9CCBFF" : "#3E6FD0", opacity: 0.34, transform: `translateX(${s * j * (14 + 120 * (1 - u))}px)` }}>{m}</span>)}
      <span style={{ position: "relative", color: "#FFFFFF", WebkitTextStroke: `${Math.round(t * 0.075)}px #0B1638`, paintOrder: "stroke fill" }}>{m}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: POLICE, fontWeight: 900, fontStyle: "italic" }}>
      <div style={{ position: "absolute", left: "-10%", right: "-10%", top: v ? "17%" : "19%", height: mots.length * t * 0.98 + t * 1.3, background: `linear-gradient(${s > 0 ? 90 : 270}deg, rgba(11,22,56,0) 30%, rgba(11,22,56,0.9) 60%, rgba(20,44,110,0.96) 100%)`, transform: `skewY(-5deg) translateX(${s * (1 - bande) * 120}%)` }} />
      <div style={{ position: "absolute", [s > 0 ? "right" : "left"]: v ? "5%" : "4.5%", top: v ? "18.5%" : "21%", textAlign: s > 0 ? "right" : "left", fontSize: t, lineHeight: 0.98, letterSpacing: -t * 0.03, transform: `rotate(-5deg) scale(${g})`, transformOrigin: s > 0 ? "100% 50%" : "0% 50%" }}>
        {mots.map((m, i) => ligne(m, i, i ? b : a))}
        <div style={{ marginTop: t * 0.1, fontSize: t * 0.36, letterSpacing: t * 0.03, color: "#CFE4FF", WebkitTextStroke: `${Math.round(t * 0.04)}px #0B1638`, paintOrder: "stroke fill", opacity: n, transform: `translateX(${s * (1 - n) * 160}px)` }}>{c.niveau}{c.sous ? <span style={{ opacity: 0.75 }}> · {c.sous}</span> : null}</div>
      </div>
    </div>
  );
};
