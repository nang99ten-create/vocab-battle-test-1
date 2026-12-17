#!/usr/bin/env python3
"""Build separately generated Ariael finisher pose/FX frames.
Use --draft to inspect incomplete sources; full build refuses missing/cropped frames.
Raw names follow Hướng dẫn điều khiển Gemini: fin3_01_03.png or fin_01.png,
fx/fx3_01_03.png or fx/fx_01.png. Run after each manually verified copy.
"""
import argparse, hashlib, json, re, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from build_gemini_sheet import figures, matte_black, kill_sparkle, save_webp, merge
ROOT=Path(__file__).resolve().parents[1]


def white(rgb):
    # Preserve the white fabric of her gown: only remove white connected to
    # canvas edges, plus genuinely white holes in the upper half (halo/arm).
    mn=rgb.min(2).astype(np.float32)
    near=((mn>242)&((rgb.max(2).astype(float)-mn)<8)).astype(np.uint8)
    n,lab,stats,_=cv2.connectedComponentsWithStats(near,8)
    edge=set(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])); edge.discard(0)
    bg=np.isin(lab,list(edge))
    for j in range(1,n):
        x,y,w,h,a=stats[j]
        if j not in edge and a>30 and y+h<rgb.shape[0]*.49 and (mn[lab==j]>=252).mean()>.65: bg|=lab==j
    fg=~bg
    alpha=fg.astype(float)
    soft=cv2.dilate(bg.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)&fg
    alpha[soft]=np.clip((255-mn[soft])/95,0,1)
    a=alpha[...,None]
    color=np.clip((rgb.astype(float)-(1-a)*255)/np.maximum(a,.02),0,255)
    return np.dstack([color,alpha*255]).astype(np.uint8)


def process(path,kind):
    m=re.fullmatch(r'(fin|fx)([23])?_(\d+)(?:_(\d+))?\.png',path.name)
    if not m: return []
    count=int(m[2] or 1); start=int(m[3]); end=int(m[4] or start)
    if end-start+1!=count: raise ValueError(f'Wrong frame range: {path}')
    rgb=np.array(Image.open(path).convert('RGB'))
    a=white(rgb) if kind=='pose' else matte_black(kill_sparkle(rgb.copy(),(0,0,0)))
    masks=figures(a,cols=count,rows=1)
    result=[]
    for i,mask in enumerate(masks):
        name=('fin' if kind=='pose' else 'finfx')+f'{start+i:02d}'
        if (path.name,name)==('fin3_13_15.png','fin13'):
            print('REJECT anatomy (extra arm)',path.name,name);continue
        if not mask.any(): print('REJECT empty',path.name,name);continue
        # Any significant foreground at the *actual source* border means
        # possible clipping. Crossing a dividing line is OK: figures() isolates.
        core=mask&(a[...,3]>128)
        if any(v.any() for v in (core[0],core[-1],core[:,0],core[:,-1])):
            print('REJECT source edge',path.name,name);continue
        ys,xs=np.where(mask);y0,y1=max(0,ys.min()-4),min(a.shape[0],ys.max()+5);x0,x1=max(0,xs.min()-4),min(a.shape[1],xs.max()+5)
        cut=a[y0:y1,x0:x1].copy();cut[...,3]=np.where(mask[y0:y1,x0:x1],cut[...,3],0)
        h,w=cut.shape[:2]
        if kind=='pose':
            yy,xx=np.where(cut[...,3]>128); top,gy=int(yy.min()),int(yy.max()); soles=xx[yy>=gy-max(8,int((gy-top)*.08))]
            ax=(float(soles.min())+float(soles.max()))/2;unit=398/655 if name in ('fin19','fin20','fin21') else 398/max(1,gy-top)
            meta=dict(w=round(w*unit,1),h=round(h*unit,1),ax=round(ax*unit,1),gy=round(gy*unit,1))
        else:
            wg=cut[...,3].astype(float)**2;yy,xx=np.indices(wg.shape);s=wg.sum();meta=dict(w=w,h=h,cx=round(float((xx*wg).sum()/s),1),cy=round(float((yy*wg).sum()/s),1))
        result.append((name,cut,meta))
    return result


def main():
    p=argparse.ArgumentParser();p.add_argument('--draft',action='store_true');p.add_argument('--src',type=Path,default=ROOT/'gemini_raw/ariael/fin');p.add_argument('--qa',type=Path);a=p.parse_args()
    collected={};seen=set()
    for kind,folder in [('pose',a.src),('fx',a.src/'fx')]:
        for file in sorted(folder.glob('*.png')):
            digest=hashlib.sha256(file.read_bytes()).hexdigest()
            if digest in seen: raise ValueError(f'Duplicate source: {file}')
            seen.add(digest)
            for name,im,meta in process(file,kind):
                if name in collected:raise ValueError(f'Duplicate animation frame: {name}')
                collected[name]=(kind,im,meta)
    expected={f'fin{i:02d}' for i in range(1,33)}|{f'finfx{i:02d}' for i in range(1,29)}
    missing=expected-collected.keys();extra=collected.keys()-expected
    if extra: raise ValueError(f'Unexpected names: {sorted(extra)}')
    if missing and not a.draft:sys.exit(f'Missing frames (not writing): {sorted(missing)}')
    # Draft does not touch active game manifest or production assets.
    output=(ROOT/'_ariael_fin_draft') if a.draft else ROOT/'sprites/ariael'
    entries={'pose':{},'fx':{}}
    for name,(kind,im,meta) in collected.items():
        folder=output/('fx' if kind=='fx' else '');folder.mkdir(parents=True,exist_ok=True)
        meta['v']=save_webp(im,str(folder/(name+'.webp')));entries[kind][name]=meta
    if not a.draft:
        for kind in entries:merge(str(ROOT/'public/ardata.js'),'ARD',kind,entries[kind])
    else:
        output.mkdir(parents=True,exist_ok=True);(output/'metadata.json').write_text(json.dumps(entries,indent=2))
    if a.qa:
        a.qa.mkdir(parents=True,exist_ok=True)
        for name,(_,im,_) in collected.items():
            rgba=Image.fromarray(im);bg=Image.new('RGBA',rgba.size,(52,64,90,255));bg.alpha_composite(rgba);bg.convert('RGB').save(a.qa/(name+'.png'))
    print(f'Accepted {len(entries["pose"])}/32 poses, {len(entries["fx"])}/28 effects. Missing: {sorted(missing)}')

if __name__=='__main__':main()
