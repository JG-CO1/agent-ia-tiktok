/** LE DERNIER PRÉNOM — ce qui se dessine PAR-DESSUS la 3D : la page de manga « BOUM », le nom d'un coup, le carton d'un personnage. PUR : `k` = secondes depuis l'apparition. */
import React from "react";

export type CalqueVu = { page?: { k: number }; titre?: { txt: string; k: number; D: number; c: string }; carton?: { nom: string; sous?: string; k: number; D: number } };
const POLICE = "Inter Display, Inter, sans-serif", ENCRE = "#0B0B10", PAPIER = "#F2EDE0", FEU = "#FF6A14";
const alea = (i: number): number => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const poly = (p: Array<[number, number]>): string => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
/** Page de manga : 1920 × 1080, le doigt ganté contre le front, la tête part en arrière. */
const Page: React.FC<{ k: number }> = ({ k }) => {
  const f = Math.floor(k * 30), z = f < 1 ? 1.3 : f < 2 ? 1.14 : f < 3 ? 1.05 : 1 + 0.012 * (f - 3), s = Math.max(0, 1 - f / 10) * 26, dx = s * (2 * alea(f * 3) - 1), dy = s * (2 * alea(f * 5 + 1) - 1), C: [number, number] = [1010, 470];
  const traits = Array.from({ length: 92 }, (_, i) => { const a = ((i + 0.8 * alea(i * 3)) / 92) * 2 * Math.PI, r0 = 270 + 250 * alea(i * 7) + (f < 3 ? 60 : 0), r1 = 1500, e = 0.006 + 0.022 * alea(i * 11); return poly([[C[0] + r0 * Math.cos(a), C[1] + r0 * Math.sin(a) * 0.82], [C[0] + r1 * Math.cos(a - e), C[1] + r1 * Math.sin(a - e)], [C[0] + r1 * Math.cos(a + e), C[1] + r1 * Math.sin(a + e)]]); });
  const etoile = (n: number, R: number, r: number, g: number): string => poly(Array.from({ length: n * 2 }, (_, i): [number, number] => { const a = (i / (n * 2)) * 2 * Math.PI + g, q = i % 2 ? r * (0.85 + 0.3 * alea(i + g * 10)) : R * (0.7 + 0.6 * alea(i * 3 + g * 10)); return [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)]; }));
  const trame = (x0: number, y0: number, sx: number, sy: number) => Array.from({ length: 170 }, (_, i) => { const a = i % 17, b = Math.floor(i / 17), r = 13 - 0.62 * (a + b * 1.5); return r > 1 ? <circle key={i} cx={x0 + sx * (a * 34 + (b % 2) * 17)} cy={y0 + sy * b * 32} r={r} fill={ENCRE} /> : null; });
  const fissure = (a: number, g: number): string => { let x = C[0] + 150 * Math.cos(a), y = C[1] + 150 * Math.sin(a), d = `M${x} ${y}`; for (let i = 0; i < 5; i++) { const b = a + 1.1 * (alea(g + i) - 0.5), l = 60 + 70 * alea(g + i * 3); x += l * Math.cos(b); y += l * Math.sin(b); d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; } return d; };
  const T = { stroke: ENCRE, strokeWidth: 16, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: PAPIER }}>
      <g transform={`translate(${960 + dx} ${540 + dy}) scale(${z}) translate(-960 -540)`}>
        <rect x={-300} y={-300} width={2520} height={1680} fill={PAPIER} />
        {trame(-20, -10, 1, 1)}{trame(1950, 1090, -1, -1)}
        {traits.map((t, i) => <polygon key={i} points={t} fill={ENCRE} />)}
        {/* la tête de Maël, de profil, qui part en arrière */}
        <g transform="translate(640 560) rotate(-24)">
          <polygon points={poly([[-210, 330], [130, 300], [190, 560], [-330, 600]])} fill={FEU} {...T} />
          <polygon points={poly([[-40, 300], [60, 296], [70, 560], [-60, 580]])} fill={ENCRE} />
          <rect x={-170} y={-190} width={370} height={420} rx={26} fill="#FFFFFF" {...T} />
          <polygon points={poly([[-186, 60], [-190, -200], [210, -206], [214, -120], [120, -128], [96, -60], [40, -120], [-10, -40], [-60, -110], [-90, 60]])} fill={ENCRE} {...T} />
          {[[-190, -180, -400, -250], [-150, -200, -330, -420], [-70, -206, -160, -470], [30, -206, 10, -440], [120, -206, 170, -380]].map(([a, b, c, d], i) => <polygon key={i} points={poly([[a - 50, b + 30], [c, d], [a + 74, b + 14]])} fill={i === 2 ? FEU : ENCRE} {...T} strokeWidth={12} />)}
          <ellipse cx={104} cy={-8} rx={44} ry={52} fill="#FFFFFF" stroke={ENCRE} strokeWidth={14} /><circle cx={112} cy={-4} r={9} fill={ENCRE} />
          <path d="M52 -92 L150 -70" stroke={ENCRE} strokeWidth={22} strokeLinecap="round" /><ellipse cx={120} cy={138} rx={42} ry={54} fill={ENCRE} /><ellipse cx={122} cy={158} rx={22} ry={22} fill={FEU} />
          <rect x={-60} y={90} width={92} height={26} rx={6} fill="#FFFFFF" stroke={ENCRE} strokeWidth={9} transform="rotate(-24 -10 100)" />
        </g>
        {/* le gant de Minuit, l'index tendu */}
        <g transform="translate(1300 520) rotate(6)">
          <polygon points={poly([[330, -230], [900, -330], [900, 330], [330, 210]])} fill={ENCRE} /><polygon points={poly([[300, -240], [390, -254], [390, 236], [300, 220]])} fill="#6A3AE8" {...T} />
          <rect x={20} y={-190} width={300} height={360} rx={40} fill="#FFFFFF" {...T} /><rect x={-215} y={-126} width={290} height={88} rx={40} fill="#FFFFFF" {...T} />
          {[-10, 62, 134].map((y, i) => <rect key={i} x={-46 + 10 * i} y={y - 6} width={150} height={66} rx={30} fill="#FFFFFF" {...T} />)}
          <path d="M150 -120 V96 M210 -120 V96" stroke={ENCRE} strokeWidth={10} strokeLinecap="round" />
        </g>
        <polygon points={etoile(13, 250, 92, 0.2)} fill="#FFFFFF" stroke={ENCRE} strokeWidth={12} strokeLinejoin="round" /><polygon points={etoile(11, 128, 50, 0.5)} fill={FEU} />
        {[0.7, 1.5, 2.3, 3.6, 4.4, 5.2].map((a, i) => <path key={i} d={fissure(a, i * 17)} fill="none" stroke={ENCRE} strokeWidth={11} strokeLinejoin="bevel" />)}
        <g transform={`translate(1010 960) rotate(-7) scale(${f < 1 ? 1.3 : f < 2 ? 1.15 : 1})`}>
          <text textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={350} letterSpacing={-8} fill={ENCRE} stroke={ENCRE} strokeWidth={76} strokeLinejoin="round" transform="translate(14 18)">BOUM</text>
          <text textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={350} letterSpacing={-8} fill={PAPIER} stroke={ENCRE} strokeWidth={44} strokeLinejoin="round" paintOrder="stroke">BOUM</text>
        </g>
      </g>
    </svg>
  );
};
/** Le nom du coup, en travers de l'image figée. */
const Titre: React.FC<{ t: NonNullable<CalqueVu["titre"]>; h: number }> = ({ t, h }) => {
  const e = 1 + 0.6 * Math.exp(-t.k * 22), o = Math.min(1, t.k * 20) * Math.min(1, Math.max(0, (t.D - t.k) * 14)), taille = h * (t.txt.length > 12 ? 0.155 : 0.19);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: h * 0.1, opacity: o, transform: `rotate(-5deg) scale(${e}) translateX(${(1 - Math.min(1, t.k * 9)) * -h * 0.2}px)`, textAlign: "center" }}>
      <div style={{ position: "absolute", left: "-10%", right: "-10%", top: "16%", height: "72%", background: "rgba(7,10,34,0.86)", clipPath: "polygon(0 22%, 100% 0, 100% 78%, 0 100%)", borderTop: `${h * 0.006}px solid ${t.c}` }} />
      <div style={{ position: "relative", fontFamily: POLICE, fontWeight: 900, fontStyle: "italic", fontSize: taille, lineHeight: 1.15, letterSpacing: -taille * 0.03, color: "#FFFFFF", WebkitTextStroke: `${taille * 0.13}px ${ENCRE}`, paintOrder: "stroke fill", textShadow: `0 0 ${taille * 0.25}px ${t.c}` } as React.CSSProperties}>{t.txt}</div>
    </div>
  );
};
/** Le carton d'un personnage, à sa première apparition. */
const Carton: React.FC<{ c: NonNullable<CalqueVu["carton"]>; h: number }> = ({ c, h }) => {
  const x = 1 - (1 - Math.min(1, c.k * 5)) ** 4, o = Math.min(1, Math.max(0, (c.D - c.k) * 10));
  return (
    <div style={{ position: "absolute", left: h * 0.07, bottom: h * 0.1, opacity: o, transform: `translateX(${(x - 1) * h * 0.9}px) rotate(-3deg)` }}>
      <div style={{ background: "#0B0B14", borderLeft: `${h * 0.014}px solid #8E55FF`, padding: `${h * 0.012}px ${h * 0.05}px ${h * 0.016}px ${h * 0.03}px`, clipPath: "polygon(0 0, 100% 0, 95% 100%, 0 100%)" }}>
        <div style={{ fontFamily: POLICE, fontWeight: 900, fontSize: h * 0.092, lineHeight: 1.05, color: "#FFFFFF", letterSpacing: -h * 0.002 }}>{c.nom}</div>
        {c.sous ? <div style={{ fontFamily: POLICE, fontWeight: 700, fontSize: h * 0.036, color: "#C9A8FF" }}>{c.sous}</div> : null}
      </div>
    </div>
  );
};
export const Calque: React.FC<{ c: CalqueVu; hauteur: number }> = ({ c, hauteur }) => (<>{c.page ? <Page k={c.page.k} /> : null}{c.titre ? <Titre t={c.titre} h={hauteur} /> : null}{c.carton ? <Carton c={c.carton} h={hauteur} /> : null}</>);
