#!/usr/bin/env python3
"""Build reviewed hand-drawn Gemini transitions for fin18>19>20>21.
RIFE trials for these three pairs were rejected. Original 32 keys stay untouched.
The middle figure in transition3_18_20 has an extra arm and is never used."""
from pathlib import Path
import json,re
import numpy as np
from PIL import Image
from build_ariael_fin import white,figures,save_webp
ROOT=Path(__file__).resolve().parents[1]
src=ROOT/'gemini_raw/ariael/fin/transitions'
ard=json.loads(re.search(r'window\.ARD=(\{.*\});',(ROOT/'public/ardata.js').read_text(),re.S).group(1))['pose']
file=ROOT/'public/middata.js';raw=file.read_text()
data=json.loads(re.search(r'window\.MIDDATA=(\{.*\});',raw,re.S).group(1))
out=ROOT/'sprites/ariael/mid';out.mkdir(exist_ok=True)
def images(path,count):
    rgba=white(np.array(Image.open(path).convert('RGB')))
    return rgba,figures(rgba,cols=count,rows=1)
def add(i,items):
    A,B=f'fin{i:02d}',f'fin{i+1:02d}';lst=[]
    for j,(rgba,mask) in enumerate(items):
        core=mask&(rgba[...,3]>128)
        if not core.any() or any(v.any() for v in (core[0],core[-1],core[:,0],core[:,-1])):
            raise ValueError(f'Clipped or empty transition {i}:{j}')
        ys,xs=np.where(mask);y0,y1=max(0,ys.min()-4),min(rgba.shape[0],ys.max()+5);x0,x1=max(0,xs.min()-4),min(rgba.shape[1],xs.max()+5)
        cut=rgba[y0:y1,x0:x1].copy();cut[...,3]=np.where(mask[y0:y1,x0:x1],cut[...,3],0)
        YY,XX=np.where(cut[...,3]>128)
        top,gy=YY.min(),YY.max();soles=XX[YY>=gy-max(8,int((gy-top)*.08))];ax=(soles.min()+soles.max())/2
        t=(j+1)/(len(items)+1);target=ard[A]['gy']*(1-t)+ard[B]['gy']*t;u=target/max(1,gy-top)
        h,w=cut.shape[:2];name=f'afin{i:02d}_{i+1:02d}_{j+1}.webp';v=save_webp(cut,str(out/name))
        url=f'/sprites/ariael/mid/{name}?v={v}'
        lst.append(dict(s=url,src=url,w=round(w*u,2),h=round(h*u,2),ax=round(ax*u,2),gy=round(gy*u,2),k=1))
    data[f'/sprites/ariael/{A}.webp>/sprites/ariael/{B}.webp']=lst
rgba,masks=images(src/'transition3_18_20.png',3)
add(18,[(rgba,masks[0])]);add(20,[(rgba,masks[2])])
rgba,masks=images(src/'takeoff2_19_20.png',2)
add(19,[(rgba,m) for m in masks])
file.write_text(raw[:raw.index('window.MIDDATA=')]+'window.MIDDATA='+json.dumps(data,separators=(',',':'))+';\n')
print('Added 4 reviewed drawn transitions to MIDDATA')
