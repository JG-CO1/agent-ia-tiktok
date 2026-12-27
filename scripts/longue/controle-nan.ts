/** Cherche les images où une valeur invalide (NaN) ferait disparaître un personnage : npx tsx scripts/longue/controle-nan.ts <début s> <fin s> (monde « prenom »). Sortie 1 s'il y en a. */
const ctx: any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 1 : ctx), apply: () => ctx, set: () => true });
(globalThis as any).document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx }) };
const faux = (L: any): string[] => Object.entries(L ?? {}).flatMap(([k, v]) => (Array.isArray(v) ? (v as any[]).flatMap((x, i) => { const e = x?.m?.elements ?? x?.elements; return e && e.some((n: number) => !Number.isFinite(n)) ? [`${k}[${i}]`] : []; }) : []));
(async () => {
  const { DEF } = (await import("../../video/histoire/blocs/conte/prenom/def")) as any, [a, b] = process.argv.slice(2).map(Number); let n = 0;
  for (let i = Math.round(a * 30); i < Math.round(b * 30); i++) {
    const T = i / 30, ou = DEF.lieu({}, T), cam = { pos: [0, 2, 8], look: [0, 1, 0], fov: 45 }, r = [...faux(DEF.mobile({}, T, ou)), ...faux(DEF.effets({}, T, cam, ou)).map((s) => `effets ${s}`), ...DEF.acteurs({}, T).flatMap((x: any) => (JSON.stringify(x, (_k, v) => (typeof v === "number" && !Number.isFinite(v) ? "NaN!" : v)).includes("NaN!") ? [`acteur ${x.id}`] : []))];
    if (r.length && n++ < 20) console.log(T.toFixed(3), r.slice(0, 5).join(" "), r.length);
  }
  console.log(`${a}–${b} s : ${n} image(s) avec une valeur invalide`); process.exit(n ? 1 : 0);
})();
