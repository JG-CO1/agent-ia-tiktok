"""Sécurité des personnes photosensibles : pas plus de 3 flashs par seconde. python3 scripts/lots/clignote.py <mp4>…
Un flash = la lumière d'une case monte puis redescend (ou l'inverse) d'au moins 10 % du blanc, la case sombre restant sous 80 %. On compte, par
fenêtre d'une seconde, les flashs communs à au moins un quart de l'image. Seuils repris des règles d'accessibilité du web (WCAG 2.3.1).
Limite : grille de 9 x 16 cases, changements de plan compris (deux coupes sombre/clair/sombre comptent pour un flash, comme pour l'œil).
Essai de l'outil sur de faux flashs : python3 scripts/lots/clignote.py --essai"""
import subprocess, sys
import numpy as np

def mesure(f, ips=30):
    t = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip().strip(",").split(",")
    w, h = (9, 16) if int(t[0]) < int(t[1]) else (16, 9)
    b = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", f, "-vf", f"scale={w}:{h}:flags=area,format=rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    x = np.frombuffer(b, np.uint8).reshape(-1, w * h, 3) / 255.0
    lin = np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
    L = lin @ np.array([0.2126, 0.7152, 0.0722]); n, m = L.shape
    # sens = dernier grand changement de chaque case ; un flash = deux changements opposés
    ref, sens, bas = L[0].copy(), np.zeros(m), L[0].copy(); sg = np.zeros((n, m), np.int8)
    for i in range(1, n):
        d = L[i] - ref
        meme = (sens * d) > 0; ref = np.where(meme, L[i], ref)  # on suit l'extrême tant que ça va dans le même sens
        g = (np.abs(d) >= 0.10) & (np.minimum(L[i], ref) < 0.80) & ~meme
        sg[i] = np.where(g, np.sign(d), 0); sens = np.where(g, np.sign(d), sens); ref = np.where(g, L[i], ref)
    # changements communs ET DANS LE MÊME SENS sur 3 images : des plumes ou des bulles qui passent éclairent des cases pendant qu'elles en assombrissent
    # d'autres (mouvement) ; un flash éclaire, puis assombrit, toute une zone d'un coup.
    c = np.array([sg[max(0, i - 2):i + 1].sum(axis=0).clip(-1, 1).mean() for i in range(n)]); e, dernier = [], 0
    for i in range(n):
        q = int(np.sign(c[i])) if abs(c[i]) >= 0.25 else 0
        if q and q != dernier: e.append(i); dernier = q
    e = np.array(e); pire, ou = 0.0, []
    for i in e:
        k = ((e >= i) & (e < i + ips)).sum() / 2
        if k > pire: pire = k
        if k > 3: ou.append(round(float(i / ips), 1))
    return pire, ou

def essai():
    import os, tempfile
    d = tempfile.mkdtemp(); r = np.random.default_rng(1); ok = True
    def film(nom, images):
        p = os.path.join(d, nom + ".mp4"); q = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", "180x320", "-r", "30", "-i", "-", "-pix_fmt", "yuv420p", p], stdin=subprocess.PIPE)
        for x in images: q.stdin.write(np.clip(x, 0, 255).astype(np.uint8).tobytes())
        q.stdin.close(); q.wait(); return p
    fond = np.full((320, 180), 90.0); clair = np.full((320, 180), 230.0)
    def flashs(par_s, part=1.0):
        for i in range(90):
            x = fond.copy(); n = int(320 * part)
            if (i * par_s / 30) % 1 < 0.3: x[:n] = clair[:n]
            yield x
    pos = r.random((150, 2)); v = (r.random((150, 2)) - 0.5) * 0.09
    def plumes():
        for i in range(90):
            x = np.full((320, 180), 120.0)
            for k in range(150):
                a, b = ((pos[k] + v[k] * i) % 1) * (290, 150); x[int(a):int(a) + 30, int(b):int(b) + 30] = 250 if k % 2 else 20
            yield x
    for nom, im, mini, maxi in [("6 par seconde", flashs(6), 5, 7), ("4 par seconde, tiers haut", flashs(4, 0.34), 3.5, 5), ("2 par seconde", flashs(2), 1.5, 2.5), ("6 par seconde, coin de 10 %", flashs(6, 0.1), 0, 0.5), ("plumes qui volent", plumes(), 0, 1.5)]:
        p = mesure(film("t", im))[0]; bon = mini <= p <= maxi; ok &= bon; print(f"{'ok ' if bon else 'NON'} {nom} : {p}")
    return ok

if __name__ == "__main__":
    if sys.argv[1:] == ["--essai"]: sys.exit(0 if essai() else 1)
    mal = 0
    for f in sys.argv[1:]:
        p, ou = mesure(f); mal += p > 3
        print(f"{'TROP' if p > 3 else 'ok  '} {p:.1f} flash(s) par seconde au pire{' à ' + str(ou[:12]) if ou else ''}  {f}")
    sys.exit(1 if mal else 0)
