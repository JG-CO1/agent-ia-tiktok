#!/usr/bin/env python3
"""Planche contact : python3 tools/planche.py ep001 essai2"""
import sys;from pathlib import Path;from PIL import Image,ImageDraw
d=Path(__file__).resolve().parent.parent/f'sorties/{sys.argv[1]}';F=sorted((d/sys.argv[2]).glob('*.jpg'));L=Image.open(F[0]);L=L.width>L.height;c=min(5 if L else 8,len(F));w=2000//max(c,5 if L else 6);h=w*9//16 if L else w*16//9
S=Image.new('RGB',(c*w,-(-len(F)//c)*h))
for i,f in enumerate(F): im=Image.open(f).resize((w,h));ImageDraw.Draw(im).text((4,4),f.stem,fill=(0,0,0));S.paste(im,(i%c*w,i//c*h))
S.save(d/f'{sys.argv[2]}.jpg',quality=88);print(d/f'{sys.argv[2]}.jpg')
