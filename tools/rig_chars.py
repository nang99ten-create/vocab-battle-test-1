"""Lắp tự động bộ phần rời (đợt 2): RIG_SRC=<Bo-13-nhan-vat> python3 tools/rig_chars.py [tên] -> ảnh so sánh rig_<tên>.jpg.
Ghi json: xem cuối README-ANIM. Mốc cơ thể (đỉnh đầu, cằm, vai, hông, gối, gót, tâm) là phần chiều cao khung ảnh đứng."""
import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rig_auto import *
C={
 'selina':('03-Selina','sprites/selina/loop/idle.webp','/sprites/selina/loop/idle',dict(headTop=.13,chin=.22,shoulder=.28,hip=.48,knee=.71,sole=.96,cx=.56),
   [('01-Toc-sau.png','hair','hairback'),('04-Ta-vay-sau.png','skirt','skirtback'),('13-Canh-A.png','wingA','wingA'),('14-Canh-B.png','wingB','wingB'),('15-Hao-quang.png','halo','halo')]),
 'yeti':('04-Yeti-Hydrosmind','sprites/yeti/y1.webp','/sprites/yeti/y1',dict(headTop=.0,chin=.17,shoulder=.24,hip=.41,knee=.67,sole=.99,cx=.5),
   [('04-Ao-choang-long.png','coat','cloak'),('01-Khan-long-vai.png','scarf','front')]),
 'nyxaria':('05-Nyxaria','sprites/nyxaria/v3/pose/idle.webp','/sprites/nyxaria/v3/pose/idle',dict(headTop=.05,chin=.17,shoulder=.21,hip=.46,knee=.72,sole=.98,cx=.43),
   [('01-Toc-sau.png','hair','hairback'),('04-Ao-choang.png','cloak','cloak'),('13-Duoi.png','tail','tail')]),
 'voltra':('06-Voltra','sprites/voltra/idle.webp','/sprites/voltra/idle',dict(headTop=.02,chin=.17,shoulder=.22,hip=.47,knee=.70,sole=.98,cx=.5),
   [('01-Mu-trum.png','hood','hood'),('04-Quan-dui.png','shorts','shorts')]),
 'ariael':('08-Ariael','sprites/ariael/loop/idle.webp','/sprites/ariael/loop/idle',dict(headTop=.06,chin=.21,shoulder=.25,hip=.50,knee=.72,sole=.98,cx=.5),
   [('01-Toc-sau.png','hair','hairback'),('04-Ta-vay-sau.png','skirt','skirtback'),('13-Canh-tren-A.png','wingA','wingA'),('14-Canh-tren-B.png','wingB','wingB'),('15-Canh-duoi-A.png','wingA2','wingA'),('16-Canh-duoi-B.png','wingB2','wingB'),('19-Hao-quang.png','halo','halo')]),
 'amanzo':('09-Amanzo','sprites/amanzo/loop/idle.webp','/sprites/amanzo/loop/idle',dict(headTop=.04,chin=.17,shoulder=.22,hip=.44,knee=.70,sole=.98,cx=.45),
   [('04-Ao-choang-lung.png','cape','cloak'),('01-Ao-choang-vai.png','mantle','front')]),
 'zhalech':('10-Zhalech','public/sprites/zhalech/idle.webp','/sprites/zhalech/idle',dict(headTop=.05,chin=.18,shoulder=.24,hip=.47,knee=.72,sole=.97,cx=.45),
   [('01-Toc-sau.png','hair','hairback'),('04-Ta-vay-sau.png','skirt','skirtback')]),
 'hurri':('11-Hurri-Kaine','sprites/hurri-kaine/loop/idle.webp','/sprites/hurri-kaine/loop/idle',dict(headTop=.02,chin=.15,shoulder=.19,hip=.43,knee=.67,sole=.97,cx=.5),
   [('04-Ta-ao.png','tails','skirtback'),('01-Khan-quang.png','scarf','front')]),
 'levi':('12-Levi-Hydrosmind','sprites/levi-hydrosmind/loop/idle.webp','/sprites/levi-hydrosmind/loop/idle',dict(headTop=.02,chin=.15,shoulder=.20,hip=.45,knee=.72,sole=.98,cx=.45),
   [('01-Toc-sau.png','hair','hairback'),('04-Ta-ao.png','robe','skirtback')]),
 'caelor':('13-Caelor','sprites/caelor/v2/ui/idle.webp','/sprites/caelor/v2/ui/idle',dict(headTop=.08,chin=.19,shoulder=.24,hip=.47,knee=.72,sole=.98,cx=.5),
   [('01-Toc-sau.png','hair','hairback'),('04-Ta-vay-sau.png','skirt','skirtback'),('13-Canh-A.png','wingA','wingA'),('14-Canh-B.png','wingB','wingB'),('18-Ong-ten.png','quiver','quiver')]),
 'cinder':('14-Cinder-Magma','sprites/cinder-magma/loop/idle.webp','/sprites/cinder-magma/loop/idle',dict(headTop=.02,chin=.17,shoulder=.22,hip=.42,knee=.70,sole=.97,cx=.5,legk=1.06),
   [('04-Ao-choang.png','cape','cloak'),('01-Vat-giap.png','skirtfront','shorts')]),
 'vexor':('15-Vexor','sprites/vexor/loop/idle.webp','/sprites/vexor/loop/idle',dict(headTop=.05,chin=.22,shoulder=.25,hip=.45,knee=.73,sole=.98,cx=.5),
   [('01-Bim-toc-A.png','braidA','hairback'),('04-Bim-toc-B.png','braidB','hairback'),('13-Ta-vay-sau.png','skirt','skirtback')]),
}
OVER={'selina':{'wingA':{'r0':42,'sk':.72},'wingB':{'r0':-42,'sk':.72}}}
def make(key):
    f,s,m,L,ex=C[key]; return build(key,f,s,m,L,ex,OVER.get(key))
if __name__=='__main__':
    ks=sys.argv[1:] or list(C)
    for k in ks:
        J=make(k); im=render(J,H=560); im.save(f'rig_{k}.jpg',quality=85)
