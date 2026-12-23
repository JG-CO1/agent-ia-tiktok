"""Sécurité des personnes photosensibles : pas plus de 3 flashs par seconde. python3 scripts/lots/clignote.py <mp4>…
Un flash = la lumière d'une case monte puis redescend (ou l'inverse) d'au moins 10 % du blanc, la case sombre restant sous 80 %. On compte, par
fenêtre d'une seconde, les flashs communs à au moins un quart de l'image. Seuils repris des règles d'accessibilité du web (WCAG 2.3.1).
Limite : grille de 9 x 16 cases, changements de plan compris (deux coupes sombre/clair/sombre comptent pour un flash, comme pour l'œil)."""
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
    ref, sens, bas = L[0].copy(), np.zeros(m), L[0].copy(); ch = np.zeros((n, m), bool)
    for i in range(1, n):
        d = L[i] - ref
        meme = (sens * d) > 0; ref = np.where(meme, L[i], ref)  # on suit l'extrême tant que ça va dans le même sens
        g = (np.abs(d) >= 0.10) & (np.minimum(L[i], ref) < 0.80) & ~meme
        ch[i] = g; sens = np.where(g, np.sign(d), sens); ref = np.where(g, L[i], ref)
    # changements communs : au moins un quart des cases changent en 3 images
    c = np.array([ch[max(0, i - 2):i + 1].any(axis=0).mean() for i in range(n)]); e = []
    for i in range(n):
        if c[i] >= 0.25 and (not e or i - e[-1] > 2): e.append(i)
    e = np.array(e); pire, ou = 0.0, []
    for i in e:
        k = ((e >= i) & (e < i + ips)).sum() / 2
        if k > pire: pire = k
        if k > 3: ou.append(round(float(i / ips), 1))
    return pire, ou

if __name__ == "__main__":
    mal = 0
    for f in sys.argv[1:]:
        p, ou = mesure(f); mal += p > 3
        print(f"{'TROP' if p > 3 else 'ok  '} {p:.1f} flash(s) par seconde au pire{' à ' + str(ou[:12]) if ou else ''}  {f}")
    sys.exit(1 if mal else 0)
