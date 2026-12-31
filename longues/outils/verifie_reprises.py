# Chaque plan refait est-il bien dans le film final ? Compare le film à la reprise, image par image ; sort en erreur sinon.   python3 outils/verifie_reprises.py ep01
import glob, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

W, H = 64, 36
d = sys.argv[1] + '/sorties'


def lit(f, debut=0, n=None):
    c = ['ffmpeg', '-v', 'error', '-threads', '1', '-ss', str(max(0, (debut - 0.4) / 30)), '-i', f, *(['-frames:v', str(n)] if n else []), '-vf', f'scale={W}:{H}:flags=area,format=rgb24', '-f', 'rawvideo', '-']
    b = subprocess.run(c, capture_output=True, check=True).stdout
    return [b[i:i + W * H * 3] for i in range(0, len(b), W * H * 3)]


def controle(p):
    a = int(os.path.basename(p)[:5]); r = lit(p); f = lit(d + '/film_final.mp4', a, len(r))
    return a, len(r), [a + i for i in range(len(r)) if i >= len(f) or sum(abs(x - y) for x, y in zip(r[i], f[i])) / len(r[i]) > 3]


with ThreadPoolExecutor(4) as x:
    R = list(x.map(controle, sorted(glob.glob(d + '/reprises/[0-9]*[0-9].mp4'))))
for a, n, m in R:
    print(f'reprise {a} : {n - len(m)}/{n} images bien posées', m[:5] or '')
sys.exit(any(m for _, _, m in R))
