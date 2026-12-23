"""Avancée d'un rendu en cours : compte les images déjà encodées dans chaque pre-encode.mp4 encore ouvert (l'index n'est écrit qu'à la fin).
   python3 scripts/longue/avancee.py            → une ligne par tranche ouverte : images, minutes, images par minute"""
import glob, os, struct, time

for f in sorted(glob.glob("/tmp/rendu-*/react-motion-render*/pre-encode.mp4")):
    if time.time() - os.path.getmtime(f) > 900:
        continue
    d = open(f, "rb").read()
    i = d.find(b"mdat")
    if i < 0:
        continue
    p, n = i + 4 + (8 if d[i - 4:i] == b"\0\0\0\1" else 0), 0
    while p + 5 < len(d):
        (t,) = struct.unpack(">I", d[p:p + 4])
        if t == 0 or t > 50_000_000:
            break
        n += (d[p + 4] & 31) in (1, 5)
        p += 4 + t
    m = (time.time() - os.stat(os.path.dirname(os.path.dirname(f)) + "/node-compile-cache").st_mtime) / 60
    print(f"{f.split('/')[2]} : {n} images encodées, {len(d) / 1e6:.1f} Mo, {m:.1f} min, {n / m:.1f} images/min")
