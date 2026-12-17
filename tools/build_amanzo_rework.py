#!/usr/bin/env python3
"""Convert accepted Gemini source sheets for Amanzo without re-encoding the original assets.
No aggressive edge fading, no fake frames; preserve detail and add transparent padding.
The separate raw folder intentionally allows selective regeneration."""
from pathlib import Path
import argparse, re, json, hashlib
import cv2, numpy as np
from PIL import Image
from build_gemini_sheet import kill_sparkle, matte_white, matte_black, matte_solid, figures, feet
ROOT=Path(__file__).resolve().parents[1]
RAW=ROOT/'gemini_raw/amanzo/rework'
OUT=ROOT/'sprites/amanzo'
DATA=ROOT/'public/amdata.js'
POSES={
 'c_pull': (['cp1','cp2','cp3'],402,0),
 'c_recover': (['cr1','cr2','cr3'],402,0),
 'c_stomp': (['ct1','ct2','ct3'],420,1),
 'c_opening': (['co1','co2'],420,0),
 'f_awaken': (['fa1','fa2','fa3'],420,0),
 'f_turn': (['ft1','ft2','ft3'],420,0),
 'f_summon': (['fs1','fs2','fs3'],420,2),
 'f_return': (['fr1','fr2'],420,1),
 'f_command': (['fc1','fc2','fc3'],420,0),
}
FX={
 'wall_clean_start': (['wallStart'],True),
 'wall_clean_peak': (['wallPeak'],True),
 'wall_clean_end': (['wallEnd'],True),
 'roots_clean_first': (['root1','root2','root3'],True),
 'roots_clean_last': (['root4','root5','root6'],True),
 'vine_clean': (['vine1','vine2','vine3'],True),
 'leaf_blade': (['leaf1','leaf2','leaf3'],False),
 'storm_start': (['stormStart'],False),
 'storm_end': (['stormEnd'],False),
 'combo_burst_start': (['comboBurstStart'],False),
 'combo_burst_end': (['comboBurstEnd'],False),
 'firefly': (['firefly1','firefly2','firefly3'],False),
 'debris': (['debris1','debris2','debris3'],True),
 'seed': (['seed'],False),
 'plant_bud': (['plantBud'],True),
 'plant_stem': (['plantStem'],True),
 'plant_half': (['plantHalf'],True),
 'plant_open': (['plantOpen'],True),
 'plant_lunge': (['plantLunge'],True),
 'plant_close': (['plantClose'],True),
 'plant_mature_bud': (['plantMatureBud'],True),
 'plant_overload': (['plantOverload'],True),
 'plant_dissolve': (['plantDissolve'],True),
}
def write(a,name,kind):
 path=(OUT/'fx' if kind=='fx' else OUT)/(name+'.webp')
 Image.fromarray(a).save(path,'WEBP',quality=94,alpha_quality=100,method=6)
 return hashlib.sha256(path.read_bytes()).hexdigest()[:10]
def trim(a,m,pad=12):
 y,x=np.where(m)
 if not len(y):raise ValueError('Blank frame')
 c=a[y.min():y.max()+1,x.min():x.max()+1].copy()
 c[...,3]=np.where(m[y.min():y.max()+1,x.min():x.max()+1],c[...,3],0)
 return np.pad(c,((pad,pad),(pad,pad),(0,0)))
def poses(meta,src,names,height,ref):
 rgb=np.array(Image.open(src).convert('RGB'))
 a=matte_white(kill_sparkle(rgb.copy(),(255,255,255)))
 masks=figures(a,cols=len(names),rows=1)
 cuts=[]
 for n,m in zip(names,masks):
  if not m.any() or m[0].any() or m[-1].any() or m[:,0].any() or m[:,-1].any():raise ValueError(f'Bad pose border {n}')
  c=trim(a,m,10)
  ax,gy=feet(c[...,3])
  top=np.where((c[...,3]>128).any(1))[0][0]
  cuts.append((c,ax,gy,top))
 unit=height/(cuts[ref][2]-cuts[ref][3])
 for n,(c,ax,gy,top) in zip(names,cuts):
  h,w=c.shape[:2]
  meta['pose'][n]={'w':round(w*unit,1),'h':round(h*unit,1),'ax':round(ax*unit,1),'gy':round(gy*unit,1),'v':write(c,n,'pose')}
def effects(meta,src,names,solid):
 rgb=kill_sparkle(np.array(Image.open(src).convert('RGB')),(0,0,0))
 H,W=rgb.shape[:2];n=len(names)
 for i,name in enumerate(names):
  c=rgb[:,round(i*W/n):round((i+1)*W/n)]
  # reject truly visible content crossing the original image border; a little
  # vapor at the foot of a grounded root may touch its baseline, never a jaw.
  edge=np.concatenate((c[0],c[-1],c[:,0],c[:,-1]),axis=0)
  if (edge.max(1)>100).sum()>20:raise ValueError(f'Bright source clipped at border: {name}')
  a=(matte_solid if solid else matte_black)(c)
  mask=a[...,3]>8
  cut=trim(a,mask,14)
  h,w=cut.shape[:2]
  weights=cut[...,3].astype(float)**2
  yy,xx=np.indices((h,w))
  cx,cy=(weights*xx).sum()/weights.sum(),(weights*yy).sum()/weights.sum()
  meta['fx'][name]={'w':w,'h':h,'cx':round(cx,1),'cy':round(cy,1),'v':write(cut,name,'fx')}
  if name.startswith('plant'):
   # Foot/root centroid in the lower fifth; independent of the head width.
   # The fixed root anchor eliminates a sideways snap as the trap opens.
   foot=weights.copy();foot[:int(h*.79)]=0
   if foot.sum():
    meta['fx'][name].update(gx=round(float((foot*xx).sum()/foot.sum()),1),gy=round(float(np.where(cut[...,3]>16)[0].max()),1))
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--strict',action='store_true');ap.add_argument('--only',nargs='*')
 args=ap.parse_args()
 meta=json.loads(re.search(r'AMD=(\{.*\});',DATA.read_text()).group(1))
 absent=[]
 for kind,table in [('pose',POSES),('fx',FX)]:
  for stem,spec in table.items():
   if args.only and stem not in args.only:continue
   src=RAW/kind/(stem+'.png')
   if not src.exists():absent.append(stem);continue
   (poses if kind=='pose' else effects)(meta,src,*spec)
   print(kind,stem,','.join(spec[0]))
 if args.strict and absent:raise ValueError('Missing raw: '+', '.join(absent))
 DATA.write_text('/* Amanzo art metadata; generated by tools/build_amanzo.py and build_amanzo_rework.py. */\nwindow.AMD='+json.dumps(meta,separators=(',',':'))+';\n')
 print('Pending:',','.join(absent))
if __name__=='__main__':main()
