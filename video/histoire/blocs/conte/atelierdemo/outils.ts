export * from "../atelier/decors";
import type { ListeO } from "../atelier/dessin";
export const memo = (f: () => ListeO): (() => ListeO) => { let L: ListeO | undefined; return () => (L ??= f()); };
