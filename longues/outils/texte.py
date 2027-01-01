"""Le texte d'un épisode : python outils/texte.py ep05  lit ep05/texte.txt et écrit texte.json (pour les voix) et texte_a_lire.md.
Lignes : « = titre », « @ rôle voix NOM », « # partie », « [pause avant] A1 rôle phrase|pause après »."""
import json, re, sys
VOIX = dict(hugo='3Tp5mYhT9wrfnry9pzvV', jeanne='txtf1EDouKke753vN8SL', garcon='R89ZQJowZAEgiPNyC3dQ', fille='FvmvwvObRqIHojkEGh5N', femme='t8BrjWUT5Z23DLLBzbuY', mamie='EMuO6fFLrXKOryHzij6K', papa='OKpKhTrwN6S16IfQTHzZ', garde='TTtB1x9U8PF0Vgf20IAP', vieux='5Qfm4RqcAer0xoyWtoHC', jeune='xclXfpLYbMIBNgiHTm8S')
ep = sys.argv[1]; X = dict(titre='', voix={}, avant={}, apres={}, phrases=[]); noms = {}; md = []
for l in open(f'{ep}/texte.txt'):
    l = l.strip()
    if not l: continue
    if l[0] == '=': X['titre'] = l[2:]; md.append(f"# {l[2:]} (épisode {int(ep[2:])})\n"); continue
    if l[0] == '@': _, q, v, *nom = l.split(' '); X['voix'][q] = VOIX[v]; noms[q] = ' '.join(nom); continue
    if l[0] == '#': md.append(f"\n## {l[2:]}\n"); continue
    m = re.fullmatch(r'(?:([\d.]+) )?([A-KQ]\d+) (\w+) (.*?)(?:\|([\d.]+))?', l); assert m, l
    a, i, q, t, p = m.groups(); assert q in X['voix'], (q, l); assert '|' not in t and not re.search(r'\d', t), l
    if a: X['avant'][i] = float(a)
    if p: X['apres'][i] = float(p)
    X['phrases'].append([i, q, t]); md.append((f"**{noms[q]} :** " if q != 'n' else '') + t + '  ')
assert len({p[0] for p in X['phrases']}) == len(X['phrases']), 'numéro en double'
assert len(set(X['voix'].values())) == len(X['voix']), 'deux rôles avec la même voix'
assert {q for _, q, _ in X['phrases']} == set(X['voix']), 'rôle sans phrase'
json.dump(X, open(f'{ep}/texte.json', 'w'), ensure_ascii=False, indent=1); open(f'{ep}/texte_a_lire.md', 'w').write('\n'.join(md) + '\n')
