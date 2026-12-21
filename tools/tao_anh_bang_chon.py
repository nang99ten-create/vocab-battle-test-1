# Tạo ảnh cho bảng chọn nhân vật: cắt sát người, cùng chiều cao 200px -> sprites/chon/cN.webp
# Chạy: python3 tools/tao_anh_bang_chon.py .   (in ra bảng CHON để dán vào public/index.html)
import sys,hashlib,json,os
from PIL import Image
root=sys.argv[1]
src={'Naruto':'sprites/naruto/nho_naruto1.webp','Sasuke':'sprites/sasuke/nho_sasuke1.webp','Hùng HUST':'sprites/hung/nho_hung1.webp',
'Luffy':'sprites/luffy/nho_luffy1.webp','Bác Sĩ Duy':'sprites/duy/nho_duy1.webp','Eren':'sprites/eren/nho_eren1.webp','Lux Slight':'sprites/lux-slight/loop/portrait.webp',
'Mặc Dạ':'sprites/macda/loop/idle.webp','Selina':'sprites/thienthan/nho.webp','Yeti Hydrosmind':'sprites/yeti/nho.webp','Nyxaria':'sprites/nyxaria/nho.webp',
'Voltra':'sprites/voltra/nho.webp','Richter':'sprites/richter/nho.webp','Ariael':'sprites/ariael/nho.webp','Amanzo':'sprites/amanzo/nho.webp','Zhalech':'public/sprites/zhalech/nho.webp'}
out=os.path.join(root,'sprites/chon');os.makedirs(out,exist_ok=True);man={}
for i,(n,p) in enumerate(src.items()):
  im=Image.open(os.path.join(root,p)).convert('RGBA');a=im.split()[3].point(lambda v:255 if v>40 else 0);bb=a.getbbox()
  c=im.crop(bb);H=200;W=round(c.width*H/c.height);c=c.resize((W,H),Image.LANCZOS)
  f=os.path.join(out,f'c{i}.webp');c.save(f,'WEBP',quality=88,method=6)
  h=hashlib.md5(open(f,'rb').read()).hexdigest()[:8];man[n]=f'/sprites/chon/c{i}.webp?v={h}'
  print(n,im.size,bb,(W,H),os.path.getsize(f))
print(json.dumps(man,ensure_ascii=False))
