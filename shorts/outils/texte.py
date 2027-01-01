"""Le texte d'un Short : python outils/texte.py s001  lit s001/texte.txt, écrit texte.json (voix).
« = TITRE », « genre/desc/tags : … », « @ rôle voix », puis « [pause avant] rôle phrase|pause après » ; les phrases sont numérotées 1, 2, 3…"""
import json, re, sys
VOIX = dict(hugo='3Tp5mYhT9wrfnry9pzvV', jeanne='txtf1EDouKke753vN8SL', garcon='R89ZQJowZAEgiPNyC3dQ', fille='FvmvwvObRqIHojkEGh5N', femme='t8BrjWUT5Z23DLLBzbuY', mamie='EMuO6fFLrXKOryHzij6K', papa='OKpKhTrwN6S16IfQTHzZ', garde='TTtB1x9U8PF0Vgf20IAP', vieux='5Qfm4RqcAer0xoyWtoHC', jeune='xclXfpLYbMIBNgiHTm8S')
ep = sys.argv[1]; X = dict(titre='', genre='', desc='', tags='', voix={}, avant={}, apres={}, phrases=[])
for l in open(f'{ep}/texte.txt'):
    l = l.strip()
    if not l: continue
    if l[0] == '=': X['titre'] = l[2:]; continue
    if m := re.match(r'(genre|desc|tags) : (.*)', l): X[m[1]] = m[2]; continue
    if l[0] == '@': _, q, v = l.split(); X['voix'][q] = VOIX[v]; continue
    m = re.fullmatch(r'(?:([\d.]+) )?(\w+) (.*?)(?:\|([\d.]+))?', l); a, q, t, p = m.groups(); i = str(len(X['phrases']) + 1); assert q in X['voix'], (q, l); assert '|' not in t and not re.search(r'\d', t), l
    if a: X['avant'][i] = float(a)
    if p: X['apres'][i] = float(p)
    X['phrases'].append([i, q, t])
assert X['titre'] and X['genre'] in ('émotion', 'drôle', 'intrigue') and X['desc'] and X['tags'], 'en-tête incomplet'
assert len(set(X['voix'].values())) == len(X['voix']), 'deux rôles avec la même voix'
X['voix'] = {q: v for q, v in X['voix'].items() if any(p[1] == q for p in X['phrases'])}
json.dump(X, open(f'{ep}/texte.json', 'w'), ensure_ascii=False, indent=1); print(ep, X['titre'], sum(len(t) for *_, t in X['phrases']), 'caractères')
