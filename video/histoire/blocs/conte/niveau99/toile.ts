/** Textures communes de « Niveau 99 » (canevas, aucune image externe, aucune marque) : la photo, le dedans des billes, l'étiquette de l'écharpe, le bandeau. Un lieu met les siennes dans son dossier. */
import type { CanvasTexture } from "three";
import { MAIN, POLICE, ecrire, rr, texture, type Ctx } from "../atelier/toile";

export { MAIN, POLICE, ecrire, rr, texHalo, texHaloChaud, texPanneau as texAffiche, texture, user, type Ctx } from "../atelier/toile";
const pas = (x: number, n = 8) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;
const hex = (a: string, b: string, k: number): string => { const p = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16); return `#${[1, 3, 5].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16).padStart(2, "0")).join("")}`; };

/** Un bonhomme en blocs, de face : (x, y) = milieu des pieds, `h` = hauteur ; `bras` lève le poing du côté donné (1 = droite de l'image). */
export function bonhomme(c: Ctx, x: number, y: number, h: number, o: { peau: string; poil: string; haut: string; bas: string; bras?: 0 | 1 | -1; ombre?: string; sourire?: boolean }): void {
  const u = h / 100, C = (q: string) => o.ombre ?? q, B = (a: number, b: number, w: number, l: number, q: string, e = 2) => { c.fillStyle = C(q); rr(c, x + a * u, y - b * u, w * u, l * u, e * u); c.fill(); };
  B(-15, 35, 13, 35, o.bas); B(2, 35, 13, 35, o.bas); B(-17, 70, 34, 38, o.haut);
  for (const s of [-1, 1]) if (o.bras === s) { c.save(); c.translate(x + s * 20 * u, y - 64 * u); c.rotate(-s * 1.35); c.fillStyle = C(o.haut); rr(c, -5.5 * u, 0, 11 * u, 26 * u, 2 * u); c.fill(); c.fillStyle = C(o.peau); rr(c, -6 * u, 24 * u, 12 * u, 11 * u, 3 * u); c.fill(); c.restore(); } else { B(s * 22.5 - 5.5, 69, 11, 27, o.haut); B(s * 22.5 - 5.5, 43, 11, 9, o.peau); }
  B(-15, 101, 30, 31, o.peau, 3); B(-17, 106, 34, 12, o.poil, 3); B(-17, 100, 6, 16, o.poil); B(11, 100, 6, 16, o.poil);
  for (let i = 0; i < 5; i++) { c.save(); c.translate(x + (-13 + i * 6.5) * u, y - 104 * u); c.rotate((i - 2) * 0.22); c.fillStyle = C(o.poil); rr(c, -3.4 * u, -8 * u, 6.8 * u, 12 * u, 1.5 * u); c.fill(); c.restore(); }
  if (o.ombre) return;
  c.fillStyle = "#2A1C18"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 6.5 * u, y - 85 * u, 2.1 * u, 0, 7); c.fill(); }
  if (o.sourire !== false) { c.strokeStyle = "#6A3A2A"; c.lineWidth = 2 * u; c.lineCap = "round"; c.beginPath(); c.arc(x, y - 80 * u, 6 * u, 0.25, Math.PI - 0.25); c.stroke(); }
}
export const RATIO_PHOTO = 0.86;
/** La photo d'Elio et Nino, poing contre poing. `noms` : 2 = « ELIO & MINUS », 1 = « ELIO & », 0 = plus rien (les valeurs entre deux s'effacent) ; `grand` : 1 = Elio, 0 = silhouette grise. */
export function texPhoto(noms = 2, grand = 1): CanvasTexture {
  const n = Math.round(Math.min(2, Math.max(0, noms)) * 8) / 8, g = pas(grand);
  return texture(`n99-photo|${n}|${g}`, 640, Math.round(640 * RATIO_PHOTO), (c) => {
    c.fillStyle = "#FBF8F0"; c.fillRect(0, 0, 640, 551);
    const F = c.createLinearGradient(0, 30, 0, 420); F.addColorStop(0, "#A9CBE8"); F.addColorStop(0.62, "#DCEBF2"); F.addColorStop(0.63, "#9CB98A"); F.addColorStop(1, "#7FA272");
    c.save(); rr(c, 28, 26, 584, 396, 10); c.clip(); c.fillStyle = F; c.fillRect(28, 26, 584, 396);
    c.fillStyle = "#C9BFA8"; c.fillRect(420, 130, 150, 160); c.fillStyle = "#6E88A8"; c.beginPath(); c.moveTo(402, 134); c.lineTo(495, 66); c.lineTo(588, 134); c.fill(); c.fillStyle = "#F4F0DA"; for (const x of [446, 512]) c.fillRect(x, 168, 34, 40);
    const gris = (q: string) => hex("#8E959E", q, g);
    bonhomme(c, 250, 412, 318, { peau: gris("#E6BC96"), poil: gris("#4A2C1A"), haut: gris("#2A3F7E"), bas: gris("#4E5A70"), bras: 1, ombre: g < 0.1 ? "#8E959E" : undefined });
    bonhomme(c, 432, 414, 222, { peau: "#EFC39C", poil: "#4A2C1A", haut: "#FFE11A", bas: "#4A78B8", bras: -1 });
    c.restore();
    const L1 = Math.min(1, n), L2 = Math.max(0, n - 1);
    c.save(); c.globalAlpha = L1; ecrire(c, "ELIO &", 208, 486, 260, 92, "#22356B", undefined, MAIN); c.restore();
    c.save(); c.globalAlpha = L2; ecrire(c, "MINUS", 452, 486, 260, 92, "#22356B", undefined, MAIN); c.restore();
    if (n < 2) { c.fillStyle = `rgba(150,160,175,${0.16 * (1 - L2)})`; c.beginPath(); c.ellipse(452, 488, 120, 30, -0.05, 0, 7); c.fill(); }
  });
}
/** Petites scènes au fond d'une bille : silhouettes en ombre. « vide » = rien ; « toi » = la petite silhouette jaune de la bille dorée. */
export type Dedans = "vide" | "ecole" | "velo" | "cuisine" | "maman" | "chien" | "berceau" | "poing" | "pain" | "ami" | "mer" | "toi";
export function texBille(dedans: Dedans = "vide", doree = false): CanvasTexture {
  return texture(`n99-bille|${dedans}|${doree}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const G = c.createRadialGradient(108, 96, 10, 128, 128, 124);
    for (const [k, q] of (doree ? [[0, "#FFF6C8"], [0.45, "#FFD65A"], [0.85, "#E89A10"], [1, "#B86E00"]] : [[0, "#FFFFFF"], [0.45, "#CFE6FF"], [0.85, "#7FB2F0"], [1, "#4C82CC"]]) as Array<[number, string]>) G.addColorStop(k, q);
    c.save(); c.beginPath(); c.arc(128, 128, 122, 0, 7); c.clip(); c.fillStyle = G; c.fillRect(0, 0, 256, 256);
    const O = doree ? "#8A4E00" : "#274A84", H = (x: number, y: number, h: number, bras: 0 | 1 | -1 = 0, q = O) => bonhomme(c, x, y, h, { peau: q, poil: q, haut: q, bas: q, bras, ombre: q });
    c.fillStyle = O; c.globalAlpha = doree ? 1 : 0.82;
    if (dedans === "toi") H(128, 204, 118, 1, "#FFF04A");
    if (dedans === "ecole") { c.fillRect(24, 74, 120, 10); c.fillRect(34, 84, 8, 122); H(84, 206, 78); H(176, 208, 120, -1); }
    if (dedans === "poing") { H(82, 208, 128, 1); H(180, 208, 88, -1); }
    if (dedans === "velo") { c.strokeStyle = O; c.lineWidth = 9; for (const x of [88, 172]) { c.beginPath(); c.arc(x, 176, 28, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(88, 176); c.lineTo(120, 130); c.lineTo(158, 130); c.lineTo(172, 176); c.moveTo(120, 130); c.lineTo(134, 176); c.stroke(); H(134, 162, 88); }
    if (dedans === "cuisine") { c.fillRect(40, 150, 100, 60); c.fillRect(62, 120, 56, 30); c.fillRect(52, 114, 76, 8); H(182, 210, 118, -1); }
    if (dedans === "maman") { c.fillRect(30, 176, 150, 34); c.fillRect(30, 146, 14, 64); c.beginPath(); c.arc(64, 164, 16, 0, 7); c.fill(); H(196, 212, 124, -1); }
    if (dedans === "chien") { rr(c, 116, 146, 74, 36, 12); c.fill(); c.fillRect(122, 176, 12, 32); c.fillRect(170, 176, 12, 32); rr(c, 178, 118, 34, 38, 8); c.fill(); c.fillRect(104, 130, 12, 30); H(70, 208, 96, 1); }
    if (dedans === "berceau") { c.fillRect(36, 150, 116, 46); c.fillRect(30, 118, 10, 92); c.fillRect(148, 128, 10, 82); c.beginPath(); c.arc(74, 146, 15, 0, 7); c.fill(); H(196, 210, 112, -1); }
    if (dedans === "pain") { for (const [x, a] of [[100, -0.4], [132, -0.1], [160, 0.25]]) { c.save(); c.translate(x, 150); c.rotate(a); rr(c, -13, -62, 26, 124, 13); c.fill(); c.restore(); } }
    if (dedans === "ami") { H(92, 208, 100, 1); H(166, 208, 100, -1); }
    if (dedans === "mer") { for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 170 + i * 26); for (let x = 0; x <= 256; x += 8) c.lineTo(x, 164 + i * 26 + 9 * Math.sin(x * 0.06 + i * 2)); c.lineTo(256, 256); c.lineTo(0, 256); c.fill(); } H(128, 176, 76); }
    c.globalAlpha = 1; c.restore();
    // reflet du verre et bord clair
    c.strokeStyle = doree ? "rgba(255,246,206,0.95)" : "rgba(240,248,255,0.95)"; c.lineWidth = 7; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.ellipse(84, 72, 26, 15, -0.7, 0, 7); c.fill(); c.beginPath(); c.arc(114, 52, 6, 0, 7); c.fill();
  });
}
/** Petite étiquette de tissu cousue (écharpe : « LOU » ; ciré : « MINUS » ; bille du Short : « SAUVEGARDE »). `k` 0..1 = encre encore visible. */
export function texEtiquette(texte: string, k = 1): CanvasTexture {
  const q = pas(k), w = 512, h = 192;
  return texture(`n99-etiq|${texte}|${q}`, w, h, (c) => {
    c.fillStyle = "#FBF6E8"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#8FA6C8"; c.lineWidth = 7; c.setLineDash([22, 14]); rr(c, 14, 14, w - 28, h - 28, 14); c.stroke(); c.setLineDash([]);
    if (texte && q > 0) { c.globalAlpha = q; ecrire(c, texte, w / 2, h / 2 + 6, w * 0.84, 138, "#22356B", undefined, texte === "SAUVEGARDE" ? POLICE : MAIN); }
  });
}
/** Bandeau du Short n°1 : « 61 CONTRE 99 », 61 et 99 en jaune, CONTRE en blanc, contour noir. Hauteur / largeur = 0,2. */
export const RATIO_BANDEAU = 0.2;
export function texBandeau(): CanvasTexture {
  return texture("n99-bandeau", 1024, 205, (c) => {
    c.clearRect(0, 0, 1024, 205); c.textBaseline = "middle"; c.textAlign = "left"; c.lineJoin = "round";
    const M: Array<[string, string]> = [["61", "#FFE81A"], ["CONTRE", "#FFFFFF"], ["99", "#FFE81A"]]; let t = 170, L = 0; const e = 0.26;
    do { c.font = `900 ${--t}px ${POLICE}`; L = M.reduce((s, [m]) => s + c.measureText(m).width, 0) + 2 * e * t; } while (L > 950);
    let x = 512 - L / 2;
    for (const [m, q] of M) { c.strokeStyle = "#0B0B10"; c.lineWidth = 32; c.strokeText(m, x, 108); c.fillStyle = q; c.fillText(m, x, 108); x += c.measureText(m).width + e * t; }
  });
}
/** Halo rond teinté (additif) : bleu clair des chiffres et des billes, doré de LA bille, ambre des lampes. */
export function texLueur(c0 = "#9CCBFF"): CanvasTexture {
  return texture(`n99-lueur|${c0}`, 128, 128, (c) => {
    c.fillStyle = "#000000"; c.fillRect(0, 0, 128, 128);
    const G = c.createRadialGradient(64, 64, 2, 64, 64, 63), p = (i: number) => parseInt(c0.slice(i, i + 2), 16);
    for (const [k, a] of [[0, 0.85], [0.18, 0.5], [0.42, 0.2], [0.7, 0.06], [1, 0]]) G.addColorStop(k, `rgba(${p(1)},${p(3)},${p(5)},${a})`);
    c.fillStyle = G; c.fillRect(0, 0, 128, 128);
  });
}
/** Anneau d'air (onde de choc) : blanc bleuté, fond transparent. */
export function texAnneau(): CanvasTexture {
  return texture("n99-anneau", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) { c.strokeStyle = `rgba(226,240,255,${0.07 + 0.6 * Math.exp(-(((i - 11) / 2.6) ** 2))})`; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 62 + i * 4, 0, 7); c.stroke(); }
  });
}
