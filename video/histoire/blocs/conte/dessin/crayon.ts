/**
 * « Règle n°30 » (dessin) — LA MAIN DE ZOÉ : un dessin d'enfant au crayon de couleur, calculé trait par trait. PUR (aucun DOM) : une liste de traits et d'aplats,
 * que `Papiers.tsx` peint sur une toile (navigateur) et que `papiers.ts` réduit en mosaïque pour les croquis (Node).
 * Repère d'un dessin : unités de crayon, y vers le HAUT, le sol à y = 4. `b` = version du trait (0, 1, 2) : la forme reste, le trait « bout ».
 */
export type Op = { /** 1 = aplat, 0 = trait, 2 = papier seul (une languette blanche qui relie deux morceaux) */ f: 0 | 1 | 2; p: number[]; c: string; w: number; a: number };
export type Toile = { w: number; h: number; ops: Op[]; /** décalage appliqué par `ajuste` */ dx: number; dy: number };
type P = [number, number];
export const PI = Math.PI;
export const CR = { brun: "#7E4C26", rouge: "#E1362B", bleu: "#2F74DA", vert: "#2F9F50", jaune: "#FBC40F", or: "#F2A60C", orange: "#F5832A", violet: "#8748C6", rose: "#F0709F", noir: "#34343E", gris: "#828CA0", peau: "#F7B98E", ciel: "#6FB6EE", herbe: "#6CBB4C", creme: "#F2D9A6", marine: "#2C4688" } as const;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mel = (a: number, b: number, k: number) => a + (b - a) * k;

export class Main {
  ops: Op[] = [];
  private i = 0;
  /** `g` graine du dessin, `b` version, `tr` tremblement (1 = Zoé, 1,7 = Noah). */
  constructor(public g: number, public b = 0, public tr = 1) {}
  /** hasard propre au dessin (le même dans les trois versions) */
  s(): number { return al(this.g * 57.3 + ++this.i * 1.37); }
  /** hasard du trait qui bout (change d'une version à l'autre) */
  sb(): number { return al(this.g * 31.7 + ++this.i * 2.11 + this.b * 911.3); }
  private bruit(l: number, base: number): (s: number) => P {
    const q = [this.s(), this.s(), this.s(), this.s()], r = [this.sb(), this.sb(), this.sb(), this.sb()], A = base * this.tr, B = 0.42 * this.tr;
    void l;
    return (s) => [A * (Math.sin(s * 0.11 + q[0] * 6.3) + 0.5 * Math.sin(s * 0.31 + q[1] * 6.3)) * 0.6 + B * Math.sin(s * 0.42 + r[0] * 6.3) + 0.5 * B * Math.sin(s * 0.9 + r[1] * 6.3), A * (Math.sin(s * 0.12 + q[2] * 6.3) + 0.5 * Math.sin(s * 0.29 + q[3] * 6.3)) * 0.6 + B * Math.sin(s * 0.46 + r[2] * 6.3) + 0.5 * B * Math.sin(s * 0.83 + r[3] * 6.3)];
  }
  /** Trait de crayon : deux passages, jamais tout à fait au même endroit. `rond` : points reliés par une courbe. */
  trait(pts: P[], c: string = CR.noir, w = 1.7, o: { rond?: boolean; passes?: number; a?: number; base?: number } = {}): void {
    if (pts.length < 2) return;
    const q: P[] = [];
    if (o.rond && pts.length > 2) { for (let i = 0; i + 1 < pts.length; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2)); for (let k = 0; k < n; k++) { const t = k / n, f = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); q.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } } q.push(pts[pts.length - 1]); }
    else for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5)); for (let k = 0; k < n; k++) q.push([mel(a[0], b[0], k / n), mel(a[1], b[1], k / n)]); if (i + 2 === pts.length) q.push(b); }
    const passes = o.passes ?? 2;
    for (let n = 0; n < passes; n++) {
      const f = this.bruit(q.length, (o.base ?? 0.75) * (n ? 1.15 : 0.8)), p: number[] = []; let s = 0;
      q.forEach((v, i) => { if (i) s += Math.hypot(v[0] - q[i - 1][0], v[1] - q[i - 1][1]); const d = f(s); p.push(v[0] + d[0], v[1] + d[1]); });
      this.ops.push({ f: 0, p, c, w: w * (n ? 0.62 : 1) * (0.92 + 0.16 * this.sb()), a: (o.a ?? 0.95) * (n ? 0.62 : 1) });
    }
  }
  /** Rond d'enfant : il ne se referme jamais au bon endroit. */
  rond(x: number, y: number, rx: number, ry: number, c: string = CR.noir, w = 1.7, tour = 1.09): void {
    const a0 = this.s() * 6.3, e1 = 0.05 * this.tr, k = this.s() * 6.3, q: P[] = [], n = Math.max(10, Math.ceil((rx + ry) * 1.6));
    for (let i = 0; i <= n; i++) { const u = (i / n) * tour, a = a0 + u * 2 * PI, r = 1 + e1 * Math.sin(2 * a + k) + 0.06 * (u - 0.5) * this.tr; q.push([x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)]); }
    this.trait(q, c, w);
  }
  /** Languette de papier blanc : relie un morceau isolé au reste de la feuille découpée. */
  pont(a: P, b: P, w = 5): void { this.ops.push({ f: 2, p: [a[0], a[1], b[0], b[1]], c: "#FFFDF6", w, a: 1 }); }
  /** Aplat plein, léger (le fond du coloriage). */
  aplat(poly: P[], c: string, a = 0.3): void { const p: number[] = []; for (const v of poly) p.push(v[0], v[1]); this.ops.push({ f: 1, p, c, w: 0, a }); }
  /** Coloriage : des allers-retours serrés qui dépassent, laissent des trous et changent de force. */
  colorie(poly: P[], c: string, o: { ang?: number; pas?: number; w?: number; a?: number; dep?: number; fond?: number } = {}): void {
    const ang = o.ang ?? 0.9 + 0.5 * (this.s() - 0.5), ca = Math.cos(ang), sa = Math.sin(ang), pas = o.pas ?? 2.0, dep = (o.dep ?? 1.9) * this.tr;
    const R = poly.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca] as P); let lo = Infinity, hi = -Infinity; for (const [, y] of R) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    this.aplat(poly, c, o.fond ?? 0.3);
    let sens = 1; const z: number[] = []; const fin = () => { if (z.length > 3) this.ops.push({ f: 0, p: z.slice(), c, w: (o.w ?? 2.3) * (0.85 + 0.3 * this.s()), a: (o.a ?? 0.78) * (0.8 + 0.3 * this.s()) }); z.length = 0; };
    for (let y = lo + 0.5 * pas; y < hi; y += pas * (0.85 + 0.3 * this.s())) {
      const X: number[] = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; if (a[1] <= y !== b[1] <= y) X.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } X.sort((a, b) => a - b);
      if (X.length !== 2) fin(); // une forme creuse se colorie morceau par morceau
      for (let i = 0; i + 1 < X.length; i += 2) {
        const e = () => dep * (1.5 * this.s() - 0.42) + 0.5 * (this.sb() - 0.5), x0 = X[i] - e(), x1 = X[i + 1] + e(), y0 = y + 0.6 * (this.sb() - 0.5), y1 = y + 0.6 * (this.sb() - 0.5) + pas * 0.3;
        if (this.s() < 0.045) { fin(); continue; }
        const A: P = sens > 0 ? [x0, y0] : [x1, y1], B: P = sens > 0 ? [x1, y1] : [x0, y0];
        for (const v of [A, B]) z.push(v[0] * ca - v[1] * sa, v[0] * sa + v[1] * ca);
        if (X.length !== 2) fin(); if (this.s() < 0.12) fin(); sens = -sens;
      }
    }
    fin();
  }
  /** Gribouillis (cheveux, laine, fumée) : une boucle qui avance le long d'une ligne. */
  boucles(a: P, b: P, r: number, n: number, c: string, w = 1.9): void { const q: P[] = [], m = n * 9; for (let i = 0; i <= m; i++) { const u = i / m, t = u * n * 2 * PI; q.push([mel(a[0], b[0], u) + r * Math.cos(t) * (0.8 + 0.4 * al(this.g + Math.floor(u * n))), mel(a[1], b[1], u) + r * 0.85 * Math.sin(t)]); } this.trait(q, c, w, { passes: 1, base: 0.4 }); }
  forme(poly: P[], c: string, enc: string = CR.noir, w = 1.7, o: Parameters<Main["colorie"]>[2] = {}): void { this.colorie(poly, c, o); this.trait([...poly, poly[0]], enc, w); }
  disque(x: number, y: number, rx: number, ry: number, c: string, enc: string | null = CR.noir, w = 1.7, o: Parameters<Main["colorie"]>[2] = {}): void { this.colorie(ovale(x, y, rx, ry), c, o); if (enc) this.rond(x, y, rx, ry, enc, w); }
  /** Lettres bâton d'enfant ; les N et les S partent souvent à l'envers. */
  mot(t: string, x: number, y: number, h: number, c: string, w = 2, env: number[] = []): number {
    const L: Record<string, P[][]> = { N: [[[0, 0], [0, 1], [0.7, 0], [0.7, 1]]], O: [[[0.35, 1], [0.02, 0.6], [0.1, 0.12], [0.45, 0], [0.72, 0.42], [0.6, 0.9], [0.32, 1]]], A: [[[0, 0], [0.36, 1], [0.72, 0]], [[0.14, 0.4], [0.6, 0.4]]], H: [[[0, 0], [0, 1]], [[0.65, 0], [0.65, 1]], [[0, 0.5], [0.65, 0.5]]], T: [[[0, 1], [0.76, 1]], [[0.38, 1], [0.38, 0]]], I: [[[0.1, 0], [0.1, 1]]], Z: [[[0, 1], [0.66, 1], [0, 0], [0.7, 0]]], E: [[[0.6, 1], [0, 1], [0, 0], [0.62, 0]], [[0, 0.5], [0.5, 0.5]]], É: [[[0.6, 1], [0, 1], [0, 0], [0.62, 0]], [[0, 0.5], [0.5, 0.5]], [[0.2, 1.14], [0.48, 1.38]]], P: [[[0, 0], [0, 1], [0.55, 0.9], [0.55, 0.55], [0, 0.45]]], M: [[[0, 0], [0.05, 1], [0.42, 0.45], [0.8, 1], [0.84, 0]]] };
    let X = x; [...t].forEach((l, i) => { const g = L[l]; if (g) { const inv = env.includes(i), lar = l === "I" ? 0.3 : l === "M" ? 0.84 : 0.72, dy = h * 0.09 * (this.s() - 0.5); for (const s of g) this.trait(s.map(([a, b]) => [X + (inv ? lar - a : a) * h, y + dy + b * h] as P), c, w, { rond: l === "O", base: 0.5 }); X += (lar + 0.24) * h; } else X += 0.4 * h; }); return X;
  }
}
export const ovale = (x: number, y: number, rx: number, ry: number, n = 22): P[] => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 2 * PI), y + ry * Math.sin((i / n) * 2 * PI)] as P);
const bande = (a: P, b: P, w0: number, w1 = w0): P[] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return [[a[0] + n[0] * w0, a[1] + n[1] * w0], [b[0] + n[0] * w1, b[1] + n[1] * w1], [b[0] - n[0] * w1, b[1] - n[1] * w1], [a[0] - n[0] * w0, a[1] - n[1] * w0]]; };
export { bande, coeurP };
export const etoileP = (x: number, y: number, r: number, n = 5, k = 0.45, a0 = PI / 2): P[] => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + (i * PI) / n, q = i % 2 ? r * k : r; return [x + q * Math.cos(a), y + q * Math.sin(a)] as P; });
const coeurP = (x: number, y: number, r: number): P[] => Array.from({ length: 22 }, (_, i) => { const t = (i / 22) * 2 * PI; return [x + r * 0.062 * 16 * Math.sin(t) ** 3, y + r * 0.062 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] as P; });

// ------------------------------------------------------------------ Le bonhomme
export type Bouche = "sourire" | "ouverte" | "grande" | "o" | "petite";
export type Regl = {
  x?: number; /** sol sous les pieds */ y?: number; k?: number;
  /** angles des bras (rad, 0 = à droite de l'image, π/2 = en haut) : le deuxième et le troisième partent du même côté */ bras?: number[]; lb?: number;
  /** écart des pieds et longueur des jambes */ pieds?: [number, number]; jambes?: [number, number]; leve?: [number, number];
  haut?: string; bas?: string; pied?: string; poil?: string; couronne?: number; bouche?: Bouche; regard?: P; sourcils?: "haut" | "triste" | null; nez?: boolean; penche?: number; torse?: boolean; doigts?: number; cligne?: boolean;
};
export type Repere = { mains: P[]; tete: P; epaule: P[]; haut: number; pieds: P[] };
/** La couronne jaune : trois pointes, des points de couleur. Sur chaque dessin, sans exception. */
export function couronne(M: Main, x: number, y: number, k: number, inc = 0): void {
  const r = (a: number, b: number): P => [x + (a * Math.cos(inc) - b * Math.sin(inc)) * k, y + (a * Math.sin(inc) + b * Math.cos(inc)) * k];
  const z: P[] = [r(-15, 0), r(-18, 15), r(-8.5, 8), r(0, 19), r(8.5, 8), r(18, 15), r(15, 0)];
  M.colorie(z, CR.jaune, { pas: 1.5 * Math.max(0.8, k), w: 2.5, a: 0.95, fond: 0.78, dep: 1.3 }); M.trait([...z, z[0]], CR.or, 2.0); for (const [a, b, c] of [[-18, 16.5, CR.rouge], [0, 20.5, CR.bleu], [18, 16.5, CR.rouge]] as const) { const q = r(a, b); M.disque(q[0], q[1], 2.0 * k, 2.0 * k, c, null, 1, { pas: 1.2, w: 1.5, dep: 0.4 }); }
}
export function visage(M: Main, x: number, y: number, k: number, o: Regl): void {
  const g = o.regard ?? [0, 0];
  for (const s of [-1, 1]) {
    const ex = x + s * 8.6 * k, ey = y + 3 * k;
    if (o.cligne) { M.trait([[ex - 4 * k, ey], [ex, ey + 2.6 * k], [ex + 4 * k, ey]], CR.noir, 1.7, { rond: true, base: 0.3 }); continue; }
    M.aplat(ovale(ex, ey, 5.2 * k, 5.8 * k), "#FFFFFF", 1); M.rond(ex, ey, 5.2 * k, 5.8 * k, CR.noir, 1.35);
    const px = ex + g[0] * 2.1 * k, py = ey + g[1] * 2.3 * k; M.aplat(ovale(px, py, 2.9 * k, 3.4 * k), CR.noir, 0.96); M.rond(px, py, 2.3 * k, 2.8 * k, CR.noir, 1.5); M.aplat(ovale(px + 0.9 * k, py + 1.3 * k, 0.95 * k, 0.95 * k), "#FFFFFF", 1);
  }
  if (o.sourcils) for (const s of [-1, 1]) { const dy = o.sourcils === "triste" ? 3.4 : -0.4; M.trait([[x + s * 4.5 * k, y + (11.2 + dy) * k], [x + s * 13.2 * k, y + (11.2 + (o.sourcils === "triste" ? -0.6 : 1.4)) * k]], CR.brun, 1.7, { base: 0.3 }); }
  for (const s of [-1, 1]) M.colorie(ovale(x + s * 15.2 * k, y - 4.6 * k, 4.1 * k, 3.3 * k), CR.rose, { pas: 1.4, w: 1.7, a: 0.72, fond: 0.34, dep: 0.8 });
  if (o.nez !== false) { M.colorie(ovale(x, y - 1.6 * k, 2.7 * k, 2.4 * k), CR.orange, { pas: 1.2, w: 1.5, fond: 0.6, dep: 0.5 }); M.rond(x, y - 1.6 * k, 2.7 * k, 2.4 * k, CR.brun, 1.2); }
  const b = o.bouche ?? "sourire", y0 = y - 6.4 * k;
  if (b === "sourire") M.trait([[x - 13 * k, y0 + 1.2 * k], [x - 8 * k, y0 - 5.6 * k], [x, y0 - 8 * k], [x + 8 * k, y0 - 5.6 * k], [x + 13 * k, y0 + 1.2 * k]], CR.rouge, 2.3, { rond: true, base: 0.4 });
  else if (b === "petite") M.trait([[x - 6.5 * k, y0 - 2.6 * k], [x, y0 - 4.6 * k], [x + 6.5 * k, y0 - 2.6 * k]], CR.rouge, 2.2, { rond: true, base: 0.3 });
  else if (b === "o") M.disque(x, y0 - 3.6 * k, 3.6 * k, 4.2 * k, CR.rouge, CR.rouge, 1.8, { pas: 1.3, w: 1.6, dep: 0.4, fond: 0.6 });
  else { const l = (b === "grande" ? 13 : 11) * k, h = (b === "grande" ? 11.5 : 7) * k, z: P[] = [[x - l, y0 + 1.2 * k], [x - l * 0.72, y0 - h * 0.62], [x, y0 - h], [x + l * 0.72, y0 - h * 0.62], [x + l, y0 + 1.2 * k]]; M.colorie(z, CR.rouge, { pas: 1.4, w: 1.9, a: 0.9, fond: 0.65, dep: 0.5 }); M.aplat([[x - l * 0.72, y0 + 0.9 * k], [x - l * 0.6, y0 - 2.4 * k], [x + l * 0.6, y0 - 2.4 * k], [x + l * 0.72, y0 + 0.9 * k]], "#FFFFFF", 0.95); M.trait([...z, z[0]], CR.rouge, 2.0, { base: 0.3 }); M.trait([[x, y0 + 0.9 * k], [x, y0 - 2.4 * k]], CR.gris, 0.9, { passes: 1, base: 0.1 }); }
}
/** Une main d'enfant : une boule et des bâtons, jamais le bon nombre. */
export function mainP(M: Main, x: number, y: number, a: number, k: number, n: number, c: string = CR.peau): void { for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * 0.48; M.trait([[x + 2.5 * k * Math.cos(b), y + 2.5 * k * Math.sin(b)], [x + 9.4 * k * Math.cos(b), y + 9.4 * k * Math.sin(b)]], c, 2.7 * k, { base: 0.2 }); M.trait([[x + 4 * k * Math.cos(b), y + 4 * k * Math.sin(b)], [x + 9.8 * k * Math.cos(b), y + 9.8 * k * Math.sin(b)]], CR.brun, 0.8, { passes: 1, base: 0.3, a: 0.8 }); } M.disque(x, y, 4.6 * k, 4.6 * k, c, CR.brun, 1.3, { pas: 1.5, w: 2, dep: 0.6, fond: 0.7 }); }
/** Noah vu par Zoé. */
export function bonhomme(M: Main, o: Regl = {}): Repere {
  const k = o.k ?? 1, X = o.x ?? 50, Y = o.y ?? 4, pn = o.penche ?? 0, J = o.jambes ?? [31, 42], H = Y + Math.max(J[0], J[1]) * k, haut = o.haut ?? CR.gris, bas = o.bas ?? CR.bleu, pc = o.pied ?? CR.rouge;
  const q = (a: number, b: number): P => [X + (a + pn * b) * k, H + b * k]; // repère du bassin, corps penché
  const ec = o.pieds ?? [-10, 10], lv = o.leve ?? [0, 0], pieds: P[] = [];
  for (const i of [0, 1]) { const h = q(i ? 8 : -8, 1), f: P = [X + ec[i] * k, H - J[i] * k + lv[i] * k]; pieds.push(f); M.forme(bande(h, [f[0], f[1] + 3 * k], 5.4 * k, 4.6 * k), bas, CR.marine, 1.5, { ang: 1.3 }); const s = i ? 1 : -1; M.disque(f[0] + s * 3.4 * k, f[1] + 2.4 * k, 9 * k, 4.4 * k, pc, CR.noir, 1.5, { ang: 0.2 }); M.trait([[f[0] - 1 * k + s * 3 * k, f[1] + 5 * k], [f[0] + 4 * k + s * 3 * k, f[1] + 1.5 * k]], "#FFFFFF", 1.2, { passes: 1, base: 0.2 }); }
  const ep: P[] = [q(-15, 34), q(15, 34), q(17, 17)], B = o.bras ?? [2.5, 0.65, -0.35], lb = (o.lb ?? 27) * k, mains: P[] = [];
  B.forEach((a, i) => { const e = ep[i] ?? ep[1], c = i === 0 ? -1 : 1, f: P = [e[0] + lb * 0.5 * Math.cos(a) + c * 0.0, e[1] + lb * 0.5 * Math.sin(a) - 1.5 * k], m: P = [e[0] + lb * Math.cos(a), e[1] + lb * Math.sin(a)]; mains.push([m[0] + 4 * k * Math.cos(a), m[1] + 4 * k * Math.sin(a)]); M.colorie(bande(e, f, 4.6 * k, 4.3 * k), haut, { ang: a + 0.6 }); M.colorie(bande(f, m, 4.3 * k, 4.1 * k), haut, { ang: a + 0.7 }); const n: P = [-Math.sin(a), Math.cos(a)]; for (const s of [-1, 1]) M.trait([[e[0] + s * n[0] * 4.6 * k, e[1] + s * n[1] * 4.6 * k], [f[0] + s * n[0] * 4.4 * k, f[1] + s * n[1] * 4.4 * k], [m[0] + s * n[0] * 4.1 * k, m[1] + s * n[1] * 4.1 * k]], CR.noir, 1.5); mainP(M, m[0] + 4 * k * Math.cos(a), m[1] + 4 * k * Math.sin(a), a, k, o.doigts ?? 4 + Math.floor(M.s() * 3)); });
  if (o.torse !== false) { const T: P[] = [q(-15.5, 38), q(15.5, 38), q(18.5, 1), q(-18, -1)]; M.forme(T, haut, CR.noir, 1.8, { ang: 0.75, dep: 2.6 }); M.trait([q(-8, 12), q(-6, 4), q(6, 4), q(8, 12), q(-8, 12)], CR.noir, 1.2, { passes: 1 }); for (const s of [-1, 1]) M.trait([q(s * 4, 37), q(s * 4.6, 25)], "#FFFFFF", 1.8, { base: 0.4 }); }
  const t = q(pn * 6, 57); // la tête, énorme
  M.boucles([t[0] - 23 * k, t[1] + 3 * k], [t[0] + 23 * k, t[1] + 3 * k], 5.4 * k, 6, o.poil ?? CR.brun, 2.2);
  M.disque(t[0], t[1], 22.5 * k, 20.5 * k, CR.peau, CR.noir, 1.9, { ang: 0.5, a: 0.55, fond: 0.5, dep: 1.0 });
  M.boucles([t[0] - 19 * k, t[1] + 13 * k], [t[0] + 19 * k, t[1] + 13 * k], 5.6 * k, 7, o.poil ?? CR.brun, 2.5); M.boucles([t[0] - 13 * k, t[1] + 18 * k], [t[0] + 13 * k, t[1] + 18 * k], 4.6 * k, 5, o.poil ?? CR.brun, 2.4);
  visage(M, t[0], t[1] - 2 * k, k, o); if ((o.couronne ?? 1) > 0) couronne(M, t[0], t[1] + 20 * k, k * (o.couronne ?? 1), -0.05 + 0.1 * (M.s() - 0.5));
  return { mains, tete: t, epaule: ep, haut: t[1] + 42 * k, pieds };
}

// ------------------------------------------------------------------ Le premier : Dessin-Noah (trois bras, couronne, une jambe trop courte)
export type PoseP = { bras: number[]; pieds?: [number, number]; leve?: [number, number]; bouche?: Bouche; sourcils?: "haut" | "triste" | null; regard?: P; penche?: number; cligne?: boolean };
export const LARG = 136, HAUT = 158;
export function toileNoah(p: PoseP, b: number): Toile { const M = new Main(1, b); bonhomme(M, { ...p, x: 68, y: 6, doigts: 5, jambes: [42, 30] }); return { w: LARG, h: HAUT, ops: M.ops, dx: 0, dy: 0 }; }
/** Toile au plus juste : tout le dessin tient dedans avec la marge du papier. */
export function ajuste(ops: Op[], m = 5.5): Toile {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const o of ops) { const w = o.w / 2; for (let i = 0; i < o.p.length; i += 2) { x0 = Math.min(x0, o.p[i] - w); x1 = Math.max(x1, o.p[i] + w); y0 = Math.min(y0, o.p[i + 1] - w); y1 = Math.max(y1, o.p[i + 1] + w); } }
  const dx = m - x0, dy = m - y0; return { dx, dy, w: x1 - x0 + 2 * m, h: y1 - y0 + 2 * m, ops: ops.map((o) => ({ ...o, p: o.p.map((v, i) => v + (i % 2 ? dy : dx)) })) };
}
/** Zoé vue par Noah : encore plus mal. `bras` false : corps seul (ses deux bras sont des rubans qui se plient). */
export function toileZoe(b: number, o: { bras?: boolean; ouverts?: number; cligne?: boolean } = {}): Toile & { /** nombre de traits de la cape (les premiers) */ nc: number } {
  const M = new Main(7, b, 1.55), x = 60;
  M.colorie([[x - 9, 82], [x + 10, 83], [x + 48, 20], [x + 18, 12], [x - 6, 17], [x - 26, 10], [x - 49, 22]], CR.rouge, { ang: 1.15, pas: 2.0, w: 2.6, a: 0.86, fond: 0.5, dep: 2.2 }); M.trait([[x - 9, 82], [x - 49, 22], [x - 26, 10], [x - 6, 17], [x + 18, 12], [x + 48, 20], [x + 10, 83]], CR.noir, 1.9); const nc = M.ops.length;
  for (const [a, c, l] of [[-7, -13, 0], [8, 12, 4]] as const) { M.trait([[x + a, 38], [x + c, 10 + l]], CR.violet, 5.4, { base: 1 }); M.disque(x + c * 1.25, 8 + l, 8.5, 4.2, CR.jaune, CR.noir, 1.6); }
  if (o.bras !== false) { const e = o.ouverts ?? 0; for (const s of [-1, 1]) { const a = s > 0 ? mel(-0.5, 0.35, e) : PI - mel(-0.35, 0.5, e), m: P = [x + s * 13 + 32 * Math.cos(a), 72 + 32 * Math.sin(a)]; M.trait([[x + s * 13, 72], [x + s * 13 + 16 * Math.cos(a), 70 + 16 * Math.sin(a)], m], CR.peau, 5.2, { rond: true }); M.trait([[x + s * 13, 74], m], CR.noir, 1.2, { passes: 1 }); mainP(M, m[0], m[1], a, 0.95, s > 0 ? 6 : 4); } }
  M.forme([[x - 14, 78], [x + 13, 80], [x + 17, 38], [x - 19, 36]], CR.violet, CR.noir, 2.0, { ang: 0.6, dep: 3 }); M.trait([[x - 8, 78], [x - 9, 62], [x + 8, 62], [x + 8, 79]], CR.noir, 1.5); M.disque(x - 7, 64, 2, 2, CR.jaune, CR.noir, 1); M.disque(x + 7, 64, 2, 2, CR.jaune, CR.noir, 1);
  const y = 103, tete: P[] = [[x - 21, y - 14], [x - 25, y + 6], [x - 15, y + 20], [x + 8, y + 21], [x + 24, y + 11], [x + 22, y - 12], [x + 5, y - 20], [x - 12, y - 20]]; // une tête patate
  M.colorie(tete, CR.peau, { ang: 0.4, a: 0.55, fond: 0.5 }); M.trait([...tete, tete[0], tete[1]], CR.noir, 2.0, { rond: true });
  for (const s of [-1, 1]) { const c: P = [x + s * 20, y + 20]; M.trait([[x + s * 14, y + 15], c], CR.rouge, 3); for (let i = 0; i < 5; i++) { const a = (s > 0 ? 0.35 : PI - 0.35) + s * (i * 0.42), q: P = [c[0] + 17 * Math.cos(a), c[1] + 17 * Math.sin(a)]; M.trait([c, [c[0] + 10 * Math.cos(a), c[1] + 10 * Math.sin(a) + 2], [q[0], q[1] - 4]], CR.brun, 2.4, { rond: true }); } } // les deux palmiers
  M.boucles([x - 14, y + 17], [x + 13, y + 18], 3.6, 6, CR.brun, 2.0);
  if (o.cligne) for (const s of [-1, 1]) M.trait([[x + s * 9 - 5, y + 1], [x + s * 9, y + 5], [x + s * 9 + 5, y + 1]], CR.noir, 2, { rond: true });
  else for (const [ex, ey, r] of [[-10, 2, 7.4], [9, 6, 5.2]] as const) { M.aplat(ovale(x + ex, y + ey, r, r), "#FFFFFF", 1); M.rond(x + ex, y + ey, r, r, CR.noir, 1.7); M.aplat(ovale(x + ex + 0.6, y + ey - 0.8, r * 0.52, r * 0.56), CR.noir, 0.95); M.aplat(ovale(x + ex + 1.6, y + ey + 0.7, 1.2, 1.2), "#FFFFFF", 1); }
  M.disque(x + 1, y - 4, 3.2, 2.6, CR.bleu, CR.noir, 1.2, { pas: 1.3, w: 1.6 }); // le feutre bleu qu'elle a toujours sur le nez
  for (const s of [-1, 1]) M.colorie(ovale(x + s * 16, y - 6, 4.4, 3.4), CR.rose, { pas: 1.5, w: 1.8, a: 0.7, fond: 0.3 });
  const m: P[] = [[x - 13, y - 7], [x - 8, y - 14], [x + 1, y - 16.5], [x + 10, y - 13], [x + 14, y - 6]]; M.colorie(m, CR.rouge, { pas: 1.5, w: 2, fond: 0.6, dep: 0.7 }); M.trait([...m, m[0]], CR.noir, 1.7); M.aplat([[x - 6, y - 8], [x - 5, y - 11.5], [x - 0.5, y - 11.5], [x - 0.5, y - 8]], "#FFFFFF", 1); M.aplat([[x + 4, y - 8], [x + 4.4, y - 11], [x + 8, y - 10.6], [x + 8.4, y - 7.6]], "#FFFFFF", 1);
  couronne(M, x + 1, y + 20, 0.78, 0.1);
  return { w: 120, h: 150, ops: M.ops, dx: 0, dy: 0, nc };
}
/** Un bras de la Zoé dessinée (ruban plat) : de l'épaule (x = 0) au bout des doigts. */
export function toileBras(b: number, manche: string = CR.peau): Toile { const M = new Main(23, b, 1.3); M.colorie([[0, 4], [84, 5], [84, 17], [0, 18]], manche, { ang: 0.8, a: 0.62, fond: 0.6, dep: 0.8 }); for (const y of [4, 18]) M.trait([[-2, y], [40, y + 0.6], [86, y + (y > 10 ? -1 : 1)]], CR.noir, 1.8); mainP(M, 90, 11, 0, 1.2, 5); for (const o of M.ops) for (let i = 1; i < o.p.length; i += 2) o.p[i] += 5; return { w: 112, h: 32, ops: M.ops, dx: 0, dy: 0 }; }
/** Un morceau de trait rouge gras (se répète le long du mur). */
export function toileTrait(b: number, c: string = CR.rouge): Toile { const M = new Main(29, b); for (let i = 0; i < 5; i++) M.trait([[-6, 5 + 3.2 * i], [30, 5.4 + 3.2 * i], [70, 4.6 + 3.2 * i], [106, 5 + 3.2 * i]], c, 3.6, { base: 1.1, a: 0.85 }); return { w: 100, h: 22, ops: M.ops, dx: 0, dy: 0 }; }
/** Le bonhomme en pointillé, sans visage : la place de celui qui regarde. */
export function toileToi(b: number): Toile { const M = new Main(41, b), t: P = [50, 98]; const pt = (q: P[]) => { for (let i = 0; i + 1 < q.length; i += 2) M.trait([q[i], q[i + 1]], CR.bleu, 2.4, { passes: 1, base: 0.3 }); }; const c = ovale(t[0], t[1], 24, 22, 28); pt([...c, c[0]]); pt([[33, 76], [32, 68], [31, 58], [31, 50], [31, 44], [38, 43], [46, 43], [54, 43], [62, 43], [69, 44], [69, 52], [68, 60], [68, 68], [67, 76]]); for (const s of [-1, 1]) { pt([[50 + s * 19, 70], [50 + s * 27, 76], [50 + s * 34, 83], [50 + s * 40, 91]]); pt([[50 + s * 9, 42], [50 + s * 10, 32], [50 + s * 11, 22], [50 + s * 12, 10]]); } couronne(M, 50, 120, 1.05); M.mot("TOI", 35, 88, 19, CR.rouge, 3.2); return { w: 100, h: 150, ops: M.ops, dx: 0, dy: 0 }; }
/** Le soleil à lunettes qui rentre chez lui, sa valise à la main. `p` = phase du pas (0..3). */
export function toileSoleil(p: number, b: number): Toile {
  const M = new Main(3, b), x = 60, y = 78, s = [1, 0, -1, 0][p % 4]; for (const i of [-1, 1]) { const a = i * s * 9; M.trait([[x + i * 9, 48], [x + i * 9 + a * 0.6, 28], [x + i * 9 + a, 9]], CR.orange, 3.4, { rond: true }); M.disque(x + i * 9 + a + 4, 8, 8, 4, CR.bleu, CR.noir, 1.5); }
  for (let i = 0; i < 11; i++) { const a = (i * 2 * PI) / 11 + 0.1 + 0.05 * s; M.forme([[x + 30 * Math.cos(a - 0.16), y + 30 * Math.sin(a - 0.16)], [x + (46 + 4 * (i % 2)) * Math.cos(a), y + (46 + 4 * (i % 2)) * Math.sin(a)], [x + 30 * Math.cos(a + 0.16), y + 30 * Math.sin(a + 0.16)]], CR.orange, CR.orange, 1.5, { dep: 1 }); }
  M.trait([[x + 28, y - 10], [x + 44, y - 22 + 2 * s], [x + 48, 40]], CR.orange, 3.4, { rond: true }); M.forme([[x + 36, 38], [x + 58, 39], [x + 58, 21], [x + 35, 20]], CR.brun, CR.noir, 1.7); M.trait([[x + 42, 39], [x + 43, 43], [x + 51, 43], [x + 52, 39]], CR.noir, 1.6);
  M.disque(x, y, 31, 30, CR.jaune, CR.orange, 2.2, { a: 0.9, fond: 0.75, ang: 0.6 }); for (const i of [-1, 1]) { M.disque(x + i * 11, y + 7, 9, 7, CR.noir, CR.noir, 1.8, { pas: 1.4, a: 0.95, fond: 0.8 }); M.trait([[x + i * 11 - 4, y + 9], [x + i * 11 - 1, y + 11]], "#FFFFFF", 1.6, { passes: 1, base: 0.1 }); } M.trait([[x - 3, y + 8], [x + 3, y + 8]], CR.noir, 2); M.trait([[x - 15, y - 7], [x - 7, y - 15], [x + 4, y - 16], [x + 15, y - 7]], CR.rouge, 2.6, { rond: true });
  return { w: 124, h: 132, ops: M.ops, dx: 0, dy: 0 };
}
/** Le chien à cinq pattes ; `p` 0..3 : il gratte, il remue la queue. */
export function toileChien(p: number, b: number): Toile {
  const M = new Main(5, b), s = [0, 1, 2, 1][p % 4] / 2, c = CR.orange; M.trait([[24, 50], [12, 62 + 8 * s], [16 - 8 * s, 78]], c, 5, { rond: true });
  for (let i = 0; i < 4; i++) { M.forme(bande([32 + i * 14, 36], [30 + i * 15, 7], 4), c, CR.brun, 1.6); M.disque(32 + i * 15, 6, 6, 3.6, CR.brun, CR.noir, 1.2); } const g: P = [102 + 7 * s, 58 + 12 * s]; M.forme(bande([84, 42], g, 4), c, CR.brun, 1.6); M.disque(g[0], g[1], 5, 4.6, CR.brun, CR.noir, 1.3);
  M.disque(54, 44, 34, 17, c, CR.brun, 2.0); for (const [x, y] of [[42, 48], [60, 40], [54, 54]]) M.colorie(ovale(x, y, 5, 4), CR.brun, { pas: 1.4 }); M.disque(86, 76, 21, 18, c, CR.brun, 2.0); for (const s2 of [-1, 1]) M.forme([[86 + s2 * 14, 90], [86 + s2 * 27, 86], [86 + s2 * 25, 66], [86 + s2 * 18, 74]], CR.brun, CR.noir, 1.6);
  for (const s2 of [-1, 1]) { M.aplat(ovale(86 + s2 * 7.5, 81, 4.6, 5), "#FFFFFF", 1); M.rond(86 + s2 * 7.5, 81, 4.6, 5, CR.noir, 1.3); M.aplat(ovale(87.5 + s2 * 7.5, 82, 2.4, 2.8), CR.noir, 1); } M.disque(88, 72, 4.4, 3.2, CR.noir, CR.noir, 1.4); M.trait([[76, 68], [82, 62], [88, 66], [94, 62], [99, 68]], CR.brun, 1.8, { rond: true }); M.forme([[84, 63], [90, 63], [89, 54], [85, 54]], CR.rose, CR.rouge, 1.3);
  return { w: 124, h: 112, ops: M.ops, dx: 0, dy: 0 };
}
