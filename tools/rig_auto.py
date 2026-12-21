import json, os, sys, math, numpy as np
from PIL import Image
P=os.environ.get('RIG_SRC','Bo-13-nhan-vat').rstrip('/')+'/'
REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def A(path): return np.array(Image.open(path).convert('RGBA'))[...,3]>60
def bbox(a): ys,xs=np.nonzero(a); return int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1
def rowx(a,y):
    r=np.nonzero(a[int(y)])[0]; return (int(r.min()),int(r.max())) if len(r) else None
def ball(a, top):
    x0,y0,x1,y1=bbox(a); r=18.0; cx=(x0+x1)/2
    for _ in range(6):
        y=int(y0+r) if top else int(y1-1-r); rr=rowx(a,y)
        if not rr: break
        r=(rr[1]-rr[0])/2*.98; cx=(rr[0]+rr[1])/2
    return [round(cx,1), round(y0+r if top else y1-r,1)]
def topc(a, f=.08):
    x0,y0,x1,y1=bbox(a); y=y0+(y1-y0)*f; rr=rowx(a,y); return [round((rr[0]+rr[1])/2,1), round(y,1)]
def botc(a, f=.06):
    x0,y0,x1,y1=bbox(a); y=y1-(y1-y0)*f; rr=rowx(a,y); return [round((rr[0]+rr[1])/2,1), round(y,1)]
ROLE=[('Bap-tay-A','armA'),('Bap-tay-B','armB'),('Cang-tay-va-ban-tay-A','foreA'),('Cang-tay-va-ban-tay-B','foreB'),('Dui-A','thighA'),('Dui-B','thighB'),
      ('Cang-chan-va-ban-chan-A','shinA'),('Cang-chan-va-ban-chan-B','shinB'),('Dau-va-co','head'),('Than','torso')]
def build(key, folder, sprite, match, L, extras, over=None):
    """L: dict headTop, chin, shoulder, hip, knee, sole (phần chiều cao khung ảnh đứng), cx; extras: [(tệp, tên, kiểu)]"""
    D=P+folder+'/PNG/'; files=sorted(os.listdir(D)); parts={}
    sp=Image.open(REPO+sprite).convert('RGBA'); bb=sp.getbbox(); H=bb[3]-bb[1]; Wb=bb[2]-bb[0]
    Y=lambda f: bb[1]+f*H
    fmap={}
    for f in files:
        for k,r in ROLE:
            if k in f and r not in fmap: fmap[r]=f; break
    a={r:A(D+f) for r,f in fmap.items()}
    # chân trước: tỉ lệ chân đáng tin nhất (đùi, cẳng chân tách sạch)
    tp={s:topc(a['thigh'+s],.06) for s in 'AB'}; kb={s:ball(a['thigh'+s],False) for s in 'AB'}; sb={s:ball(a['shin'+s],True) for s in 'AB'}
    sbot={s:bbox(a['shin'+s])[3] for s in 'AB'}
    legpx=np.mean([(kb[s][1]-tp[s][1])+(sbot[s]-sb[s][1]) for s in 'AB'])
    sL=(L['sole']-L['hip'])*H*1.02/legpx*L.get('legk',1.0)
    # thân: cùng tỉ lệ với chân; hông nằm bên trong phần thân (thân có thể gồm cả váy dài)
    t=a['torso']; x0,y0,x1,y1=bbox(t); th=y1-y0
    sT=sL*L.get('tk',1.0)
    neck=topc(t,.03)
    hy=min(y1-th*.04, neck[1]+(L['hip']-L['shoulder']+.035)*H/sT)
    rh=rowx(t,hy) or rowx(t,y1-th*.1); hw=rh[1]-rh[0]; hipc=[round((rh[0]+rh[1])/2,1), round(hy,1)]
    hpA=[rh[0]+hw*.3, hy-4]; hpB=[rh[1]-hw*.3, hy-4]
    ys=neck[1]+.045*H/sT; rs=rowx(t,ys); sw=rs[1]-rs[0]; shA=[rs[0]+sw*.18, ys]; shB=[rs[1]-sw*.18, ys]
    parts['torso']={'file':fmap['torso'],'pivot':hipc,'s':round(sT,4)}
    # đầu
    h=a['head']; hx0,hy0,hx1,hy1=bbox(h); hb=botc(h,.04)
    sH=(L['chin']-L['headTop'])*H/((hy1-hy0)*.74)
    parts['head']={'file':fmap['head'],'parent':'torso','at':[neck[0],neck[1]+.02*H/sT],'pivot':hb,'s':round(sH,4),'limb':'head'}
    for s,hp in (('A',hpA),('B',hpB)):
        parts['thigh'+s]={'file':fmap['thigh'+s],'parent':'torso','at':[round(hp[0],1),round(hp[1],1)],'pivot':tp[s],'s':round(sL,4),'cut':round(kb[s][1]-2,0),'limb':'leg'}
        parts['shin'+s]={'file':fmap['shin'+s],'parent':'thigh'+s,'at':kb[s],'pivot':sb[s],'s':round(sL,4),'limb':'shin'}
    # tay
    ap={s:topc(a['arm'+s],.06) for s in 'AB'}; eb={s:ball(a['arm'+s],False) for s in 'AB'}; fb={s:ball(a['fore'+s],True) for s in 'AB'}
    fbot={s:bbox(a['fore'+s])[3] for s in 'AB'}
    armpx=np.mean([(eb[s][1]-ap[s][1])+(fbot[s]-fb[s][1]) for s in 'AB'])
    sA=(L['hip']-L['shoulder'])*H*1.42/armpx
    for s,sh in (('A',shA),('B',shB)):
        parts['arm'+s]={'file':fmap['arm'+s],'parent':'torso','at':[round(sh[0],1),round(sh[1],1)],'pivot':ap[s],'s':round(sA,4),'cut':round(eb[s][1]-2,0),'limb':'arm'}
        parts['fore'+s]={'file':fmap['fore'+s],'parent':'arm'+s,'at':eb[s],'pivot':fb[s],'s':round(sA,4),'limb':'fore'}
    for s in 'AB':
        for n in ('arm','fore','thigh','shin'): parts[n+s+'']['dark']=.8 if s=='A' else None
        for n in ('arm','fore','thigh','shin'):
            if parts[n+s]['dark'] is None: del parts[n+s]['dark']
    back=[]; front=[]
    for f,name,kind in extras:
        e=A(D+f); ex0,ey0,ex1,ey1=bbox(e); ew,eh=ex1-ex0,ey1-ey0
        if kind in ('wingA','wingB') and L.get('wingtilt'):
            pass
        if kind=='hairback':   # tóc sau: gắn sau đầu
            parts[name]={'file':f,'parent':'head','at':[ (hx0+hx1)/2, hy0+(hy1-hy0)*.22],'pivot':[ex0+ew*.5, ey0+eh*.12],'s':round(sH,4)}; back.append(name)
        elif kind=='halo':
            parts[name]={'file':f,'parent':'head','at':[(hx0+hx1)/2, hy0+(hy1-hy0)*.25],'pivot':[ex0+ew*.5,ey0+eh*.5],'s':round(sH,4)}; back.insert(0,name)
        elif kind=='wingA' or kind=='wingB':  # cánh: gốc cánh ở mép trong, gắn lưng trên
            inner = ex0+ew*.85 if kind=='wingA' else ex0+ew*.15
            parts[name]={'file':f,'parent':'torso','at':[neck[0]+(-.15 if kind=='wingA' else .15)*sw, ys+.03*H/sT],'pivot':[inner, ey0+eh*.75],'s':round(sT,4)}; back.insert(0,name)
        elif kind=='cloak':    # áo choàng / tà sau: treo từ cổ, nằm sau thân và chân
            parts[name]={'file':f,'parent':'torso','at':[neck[0], neck[1]+th*.04],'pivot':[ex0+ew*.5, ey0+eh*.05],'s':round(sT,4)}; back.append(name)
        elif kind=='skirtback':
            parts[name]={'file':f,'parent':'torso','at':[hipc[0], hipc[1]-.06*H/sT],'pivot':[ex0+ew*.5, ey0+eh*.04],'s':round(sT,4)}; back.append(name)
        elif kind=='front':    # khăn, vạt giáp, áo choàng vai: phủ trước thân
            parts[name]={'file':f,'parent':'torso','at':[neck[0], neck[1]+th*.02],'pivot':[ex0+ew*.5, ey0+eh*.08],'s':round(sT,4)}; front.append(name)
        elif kind=='shorts':
            parts[name]={'file':f,'parent':'torso','at':[hipc[0], hipc[1]-.05*H/sT],'pivot':[ex0+ew*.5, ey0+eh*.06],'s':round(sL,4)}; front.insert(0,name)
        elif kind=='hood':     # mũ trùm sau gáy
            parts[name]={'file':f,'parent':'head','at':[(hx0+hx1)/2, hy0+(hy1-hy0)*.55],'pivot':[ex0+ew*.5, ey0+eh*.4],'s':round(sH,4)}; back.append(name)
        elif kind=='hat':
            parts[name]={'file':f,'parent':'head','at':[(hx0+hx1)/2, hy0+(hy1-hy0)*.18],'pivot':[ex0+ew*.5, ey0+eh*.72],'s':round(sH,4)}; front.append(name)
        elif kind=='tail':
            parts[name]={'file':f,'parent':'torso','at':[hpA[0], hpA[1]],'pivot':[ex0+ew*.1, ey0+eh*.1],'s':round(sT,4)}; back.append(name)
        elif kind=='quiver':
            parts[name]={'file':f,'parent':'torso','at':[shA[0], shA[1]+th*.1],'pivot':[ex0+ew*.5, ey0+eh*.3],'s':round(sT,4)}; back.append(name)
    sh=[x[1] for x in extras if x[2]=='shorts']
    order=back+['foreA','armA','shinA','thighA','shinB','thighB','torso']+[n for n in front if n in sh]+['foreB','armB','head']+[n for n in front if n not in sh]
    J={'name':key,'match':match,'src':folder+'/PNG','sprite':{'file':sprite,'root':[round(bb[0]+L['cx']*Wb,1),round(Y(L['hip']),1)],'ground':round(Y(L['sole']),1)},
       'root':'torso','parts':parts,'order':order,'stand':{'thighA':4,'thighB':-3,'armA':5,'armB':-5}}
    if over:
        for k,v in over.items():
            if k in ('order','stand'): J[k]=v
            else:
                p=J['parts'].setdefault(k,{}); v=dict(v)
                if 'sk' in v: p['s']=round(p['s']*v.pop('sk'),4)
                p.update(v)
    return J

def M(tx,ty,ang=0,s=1):
    c,si=math.cos(math.radians(ang))*s, math.sin(math.radians(ang))*s
    return np.array([[c,-si,tx],[si,c,ty],[0,0,1]])
def render(J, angles=None, root_ang=0, scale=None, H=700):
    angles=angles if angles is not None else J['stand']
    sp=Image.open(REPO+J['sprite']['file']).convert('RGBA'); k=(scale or H/sp.height)
    out=Image.new('RGBA',(int(sp.width*k*1.0),int(sp.height*k)),(70,90,110,255))
    D=P+J['src']+'/'; W={}
    def go(n, F):
        p=J['parts'][n]; W[n]=F@np.diag([p['s'],p['s'],1])@np.array([[1,0,-p['pivot'][0]],[0,1,-p['pivot'][1]],[0,0,1]])
        for c,q in J['parts'].items():
            if q.get('parent')==n:
                go(c, F@M((q['at'][0]-p['pivot'][0])*p['s'],(q['at'][1]-p['pivot'][1])*p['s'], angles.get(c,0)+q.get('r0',0)))
    r=J['sprite']['root']; go(J['root'], M(r[0],r[1],root_ang+J['parts'][J['root']].get('r0',0)))
    for n in J['order']:
        p=J['parts'][n]; im=Image.open(D+p['file']).convert('RGBA')
        if p.get('cut'): a=np.array(im); a[int(p['cut']):,:,3]=0; im=Image.fromarray(a)
        Mx=np.diag([k,k,1])@W[n]; inv=np.linalg.inv(Mx)
        lay=im.transform(out.size, Image.AFFINE, tuple(inv[:2].flatten()), Image.BICUBIC)
        if p.get('dark'): arr=np.array(lay).astype(float); arr[...,:3]*=p['dark']; lay=Image.fromarray(arr.clip(0,255).astype('uint8'))
        out.alpha_composite(lay)
    ref=Image.new('RGBA',out.size,(70,90,110,255)); ref.alpha_composite(sp.resize(out.size))
    both=Image.new('RGB',(out.width*2+8,out.height)); both.paste(ref.convert('RGB'),(0,0)); both.paste(out.convert('RGB'),(out.width+8,0))
    return both
