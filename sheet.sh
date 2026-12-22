#!/bin/bash
# sheet.sh dir cols width
montage -version >/dev/null 2>&1 && montage out/$1/*.jpg -tile $2x -geometry $3x+4+4 out/$1.jpg || python3 - $1 $2 $3 <<'P'
import sys,glob
from PIL import Image,ImageDraw
d,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=sorted(glob.glob(f"out/{d}/*.jpg"));h=w*16//9
S=Image.new("RGB",(c*(w+4),-(-len(F)//c)*(h+4)))
for i,f in enumerate(F):
    m=Image.open(f).resize((w,h));ImageDraw.Draw(m).text((6,6),f[-9:-4],fill="white");S.paste(m,(i%c*(w+4),i//c*(h+4)))
S.save(f"out/{d}.jpg",quality=90)
P
