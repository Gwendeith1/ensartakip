# Kurulum sihirbazı görsellerini üretir: kaynak/kurulum/karsilama.bmp (164x314) ve baslik.bmp (150x57)
# Kullanım: python3 araclar/kurulum-gorselleri.py
import os
from PIL import Image, ImageDraw, ImageFont
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKIS = os.path.join(KOK, 'kaynak', 'kurulum')
B = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
R = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
SARI, SIYAH, GRI = (255,194,14), (30,30,30), (150,150,150)
AD1, AD2 = 'Ensar', 'Asistan'
def logo(d, x, y, s):
    d.rounded_rectangle([x,y,x+s,y+s], radius=int(s*0.2), fill=SARI)
    f = ImageFont.truetype(B, int(s*0.72)); bb = d.textbbox((0,0),'E',font=f)
    d.text((x+(s-(bb[2]-bb[0]))/2-bb[0], y+(s-(bb[3]-bb[1]))/2-bb[1]-s*0.04), 'E', font=f, fill=SIYAH)
    d.rounded_rectangle([x+s*0.2,y+s*0.8,x+s*0.8,y+s*0.85], radius=2, fill=SIYAH)
def seritler(d, x0, y0, x1, y1, w):
    d.rectangle([x0,y0,x1,y1], fill=SARI)
    for i in range(-(y1-y0), x1-x0+(y1-y0), w*2):
        d.polygon([(x0+i,y1),(x0+i+w,y1),(x0+i+w+(y1-y0),y0),(x0+i+(y1-y0),y0)], fill=SIYAH)
def ortala(d, y, t, f, renk, W):
    bb = d.textbbox((0,0),t,font=f); d.text(((W-(bb[2]-bb[0]))/2-bb[0], y), t, font=f, fill=renk)
K = 2; W, H = 164*K, 314*K
im = Image.new('RGB',(W,H),SIYAH); d = ImageDraw.Draw(im)
seritler(d,0,0,W,14*K,10*K)
logo(d,(W-76*K)//2,54*K,76*K)
ortala(d,148*K,AD1,ImageFont.truetype(B,25*K),SARI,W)
ortala(d,178*K,AD2,ImageFont.truetype(B,25*K),(255,255,255),W)
d.rectangle([(W-36*K)//2,216*K,(W+36*K)//2,219*K], fill=SARI)
ortala(d,232*K,'Ensar Makina',ImageFont.truetype(R,12*K),GRI,W)
ortala(d,250*K,'Erenler · Sakarya',ImageFont.truetype(R,10*K),(110,110,110),W)
seritler(d,0,H-28*K,W,H,12*K)
im.resize((164,314),Image.LANCZOS).save(os.path.join(CIKIS,'karsilama.bmp'))
W, H = 150*K, 57*K
im = Image.new('RGB',(W,H),(255,255,255)); d = ImageDraw.Draw(im)
logo(d,W-48*K,8*K,41*K)
f = ImageFont.truetype(B,13*K); t = AD1+' '+AD2; d.text((W-58*K-d.textlength(t,font=f),15*K), t, font=f, fill=SIYAH)
f2 = ImageFont.truetype(R,10*K); d.text((W-58*K-d.textlength('Ensar Makina',font=f2),33*K),'Ensar Makina',font=f2,fill=(120,120,120))
im.resize((150,57),Image.LANCZOS).save(os.path.join(CIKIS,'baslik.bmp'))
print('kurulum görselleri yazıldı:', CIKIS)
