import json,sys
from PIL import Image,ImageDraw,ImageFont
M='/home/claude/m/';W,H=1280,720
F=lambda s,b=False:ImageFont.truetype('/home/claude/gra2/assets/fuentes/jetbrains-mono-%d.woff2'%(700 if b else 400),s)
SA=sys.argv[2] if len(sys.argv)>2 else 'sala1';B=json.load(open(M+SA+'.json'));N={k:('Puerta cerrada' if k in('Puerta','Laboratorio','Camarote') else k) for k in B};IT=('Terminal','Taza','Maqueta','Arcón','Banco','Taquilla','Turnos')
P={k:[b[0]*W-14,b[1]*H-14,b[2]*W+14,b[3]*H+14] for k,b in B.items()}
for _p in('Puerta','Laboratorio','Camarote'):
    if _p in P:P[_p]=[P[_p][0]+9,P[_p][1]+6,P[_p][2]-9,P[_p][3]-6]
if 'Ventana' in P:P['Ventana']=[P['Ventana'][0]+4,P['Ventana'][1]+4,P['Ventana'][2]-4,P['Ventana'][3]-6]
for k in P:P[k]=[max(10,P[k][0]),max(56,P[k][1]),min(W-10,P[k][2]),min(H-24,P[k][3])]
ALT=30
def con_rotulo(b):return [b[0],b[1],b[2],b[3]]
def choca(a,b):return min(a[2],b[2])>max(a[0],b[0]) and min(a[3],b[3])>max(a[1],b[1])
if __name__=='__main__':
    ks=list(P)
    for i,a in enumerate(ks):
        print(a,[round(v) for v in P[a]],'%dx%d'%(P[a][2]-P[a][0],P[a][3]-P[a][1]))
        for b in ks[i+1:]:
            if choca(con_rotulo(P[a]),con_rotulo(P[b])):print('  SOLAPE',a,b)
    I=Image.open(M+SA+'.png').convert('RGB').resize((W,H),Image.LANCZOS).convert('RGBA');O=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(O);C=(110,228,245)
    for k,(x0,y0,x1,y1) in P.items():
        q=k in IT;c=C if k not in('Puerta','Laboratorio','Camarote') else (190,202,216)
        d.rectangle((x0,y0,x1,y1),fill=(*c,34 if q else 16),outline=(*c,200),width=2);L=22
        for x,sx in((x0,1),(x1,-1)):
            for y,sy in((y0,1),(y1,-1)):d.line((x,y,x+sx*L,y),fill=(*c,255),width=6);d.line((x,y,x,y+sy*L),fill=(*c,255),width=6)
        t=N[k];f=F(19,True);w=d.textlength(t,font=f)+24
        d.rectangle((x0-2,y0-ALT,x0+w,y0),fill=(*c,255) if q else (8,14,22,235),outline=(*c,255),width=2);d.text((x0+11,y0-ALT/2),t,font=f,fill=(6,14,22,255) if q else (*c,255),anchor='lm')
    Image.alpha_composite(I,O).convert('RGB').save(sys.argv[1],quality=93)
