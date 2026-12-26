/** Couleurs du monde `laisse` : mélange, nuance, et la version « éteinte » d'une couleur. PUR. */
const cx = (n: number): string => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
const lire = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const teinte = (c: string, k: number): string => { const [r, g, b] = lire(c); return `#${cx(r * k)}${cx(g * k)}${cx(b * k)}`; };
/** Mélange par paliers de 1/16 (peu de couleurs différentes en mémoire). */
export function melC(a: string, b: string, k: number): string { const q = Math.round(Math.max(0, Math.min(1, k)) * 16) / 16; if (q === 0) return a; if (q === 1) return b; const A = lire(a), B = lire(b); return `#${cx(A[0] + (B[0] - A[0]) * q)}${cx(A[1] + (B[1] - A[1]) * q)}${cx(A[2] + (B[2] - A[2]) * q)}`; }
const memo = new Map<string, string>();
/** La même couleur, éteinte : presque grise, un peu froide, un peu plus sombre. */
export function terne(c: string): string { let v = memo.get(c); if (!v) { const [r, g, b] = lire(c), l = 0.3 * r + 0.55 * g + 0.15 * b; memo.set(c, (v = `#${cx((r * 0.2 + l * 0.8) * 0.82)}${cx((g * 0.2 + l * 0.8) * 0.85)}${cx((b * 0.2 + l * 0.8) * 0.93)}`)); } return v; }
export const eteint = (c: string, k: number): string => melC(c, terne(c), k);
