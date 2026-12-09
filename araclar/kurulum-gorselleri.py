# Kurulum sihirbazı görsellerini üretir: kaynak/kurulum/karsilama.bmp (164x314) ve baslik.bmp (150x57)
# Logo: araclar/logo/ (logo-koyu.png koyu zemin, logo-acik.png açık zemin, e-acik.png işaret)
# Kullanım: python3 araclar/kurulum-gorselleri.py
import os
from PIL import Image, ImageDraw, ImageFont
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKIS = os.path.join(KOK, 'kaynak', 'kurulum'); LOGO = os.path.join(KOK, 'araclar', 'logo')
R = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
SARI, SIYAH, GRI = (255,194,14), (21,21,20), (150,150,145)
def sigdir(im, gen):
    o = gen / im.width; return im.resize((int(im.width*o), int(im.height*o)), Image.LANCZOS)
def ortala(d, y, t, f, renk, W):
    bb = d.textbbox((0,0),t,font=f); d.text(((W-(bb[2]-bb[0]))/2-bb[0], y), t, font=f, fill=renk)
K = 3
# karşılama: koyu zemin, ortada işaret + yazı logo
W, H = 164*K, 314*K
im = Image.new('RGBA',(W,H),SIYAH+(255,)); d = ImageDraw.Draw(im)
s = 64*K; x = (W-s)//2; y = 70*K
d.rounded_rectangle([x,y,x+s,y+s], radius=int(s*0.24), fill=SARI)
e = Image.open(os.path.join(LOGO,'e-acik.png')).convert('RGBA'); e = sigdir(e, int(s*0.52))
im.alpha_composite(e, (x+(s-e.width)//2, y+(s-e.height)//2+int(s*0.02)))
lk = sigdir(Image.open(os.path.join(LOGO,'logo-koyu.png')).convert('RGBA'), int(132*K))
im.alpha_composite(lk, ((W-lk.width)//2, 160*K))
d.rectangle([(W-30*K)//2,222*K,(W+30*K)//2,224*K], fill=SARI)
ortala(d,236*K,'Ensar Makina',ImageFont.truetype(R,11*K),GRI,W)
ortala(d,253*K,'Erenler · Sakarya',ImageFont.truetype(R,9*K),(105,105,100),W)
im.convert('RGB').resize((164,314), Image.LANCZOS).save(os.path.join(CIKIS,'karsilama.bmp'))
# başlık: beyaz zemin, sağda açık zemin logosu
W, H = 150*K, 57*K
im = Image.new('RGBA',(W,H),(255,255,255,255))
la = sigdir(Image.open(os.path.join(LOGO,'logo-acik.png')).convert('RGBA'), int(128*K))
im.alpha_composite(la, ((W-la.width)//2, (H-la.height)//2))
im.convert('RGB').resize((150,57), Image.LANCZOS).save(os.path.join(CIKIS,'baslik.bmp'))
print('kurulum görselleri yazıldı')
