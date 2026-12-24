"""lleva lo aprobado a la copia del juego: imagenes, clips, zonas y puzles"""
import cv2,numpy as np,subprocess,json,os,sys,re
from doble import doblar,entre
from PIL import Image
J='/home/claude/w/juego/';D=J+'assets/salas/';os.makedirs(D,exist_ok=True);W,H=1280,720
SA={'01_criogenizacion':('sala1',{'Mapas':'mesa1','Terminal':'terminal','Registro':'diario1','Puerta':'puerta1'}),'02_sala_comun':('sala2b',{'Ventana':'ventana2','Taza':'taza','Maqueta':'maqueta','Arcón':'arcon','Registro':'diario2','Laboratorio':'puerta2','Camarote':'puerta2b'}),'03_laboratorio':('sala3b',{'Muestras':'muestras','Banco':'banco','Registro':'diario3','Puerta':'puerta3'}),'04_camarote':('sala4b',{'Cápsulas':'capsulas4','Pertenencias':'pertenencias','Taquilla':'taquilla','Turnos':'registro_turnos','Puerta':'puerta4'})}
CER={'mesa1':'mapas','terminal':'terminal','diario1':'registro'}   # nombres de la primera tanda
def webp(a,b):
    if not os.path.exists(b) or os.path.getmtime(b)<os.path.getmtime(a):Image.open(a).convert('RGB').save(b,quality=90,method=5)
def codifica(fr,out,fps,extra=()):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-',*extra,'-c:v','libx264','-crf','23','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=-1)
    for x in fr:p.stdin.write(x.tobytes())
    p.stdin.close();assert p.wait()==0
lee=lambda f:cv2.resize(cv2.imread(f),(W,H),interpolation=cv2.INTER_CUBIC)
def zonas(sala):
    r=subprocess.run([sys.executable,'marcar.py','/tmp/z.jpg',sala],capture_output=True,text=True).stdout;assert 'SOLAPE' not in r,r
    return {m[0]:[int(m[1])/W,int(m[2])/H,int(m[3])/W,int(m[4])/H] for m in re.findall(r'^(\S+) \[(\d+), (\d+), (\d+), (\d+)\]',r,re.M)}
P={'nota':'Lo que se ve en cada sala. Las zonas son fracciones de la imagen: izquierda, arriba, derecha, abajo.','salas':{},'finales':{}}
for k,(s,ids) in SA.items():
    AC='ac/' if s=='sala1' else 'ac2/';sn=s.rstrip('b');webp(s+'.png',D+sn+'.webp');z=zonas(s);q={'fondo':f'assets/salas/{sn}.webp','objetos':{}};fijo=lee(s+'.png')
    for n,i in ids.items():
        o={'zona':[round(v,4) for v in z[n]]};c=CER.get(i,i)
        if os.path.exists(f'{AC}{c}.png'):
            webp(f'{AC}{c}.png',D+f'{i}.webp');o['cerca']=f'assets/salas/{i}.webp';fr=[f'{AC}{c}_{n:02d}.jpg' for n in range(1,34)]
            if all(os.path.exists(f) for f in fr[3:30]):
                if not os.path.exists(D+f'{i}__ida.mp4'):
                    Z=lee(f'{AC}{c}.png');v4,v30=lee(fr[3]),lee(fr[29]);w=lambda n:(lambda x:x*x*x*(x*(6*x-15)+10))(n/34)
                    F=[fijo]+[lee(fr[n-1]) if os.path.exists(fr[n-1]) else (entre(fijo,v4,w(n)/w(4)) if n<4 else entre(v30,Z,(w(n)-w(30))/(1-w(30)))) for n in range(1,34)]+[Z]*2
                    d=[cv2.absdiff(a,b).mean() for a,b in zip(F,F[1:])];print(i,'mayor cambio %.1f, primero %.1f, ultimo %.1f'%(max(d),d[0],d[-2]))
                    F=doblar(F);codifica(F,D+f'{i}__ida.mp4',48);codifica(F[::-1],D+f'{i}__vuelta.mp4',60)
                o['ida']=f'assets/salas/{i}__ida.mp4';o['vuelta']=f'assets/salas/{i}__vuelta.mp4'
        q['objetos'][i]=o
    P['salas'][k]=q
def cruce(D_,s0,s1,out,N=266):
    fs=sorted(int(f[:4]) for f in os.listdir(D_) if '.t.' not in f);im=lambda i:lee(f'{D_}{i:04d}.jpg');F=[]
    for i in range(N):
        if i<=fs[0]:x=im(fs[0])
        elif i>=fs[-1]:x=im(fs[-1])
        elif os.path.exists(f'{D_}{i:04d}.jpg'):x=im(i)
        else:
            a=max(k for k in fs if k<i);b=min(k for k in fs if k>i);assert b-a<=2,(a,b);x=entre(im(a),im(b),(i-a)/(b-a))
        F.append(x)
    a,b=lee(s0),lee(s1);d=[cv2.absdiff(p,q).mean() for p,q in zip(F,F[1:])];print(out,'mayor cambio %.1f; frente a las fijas %.1f y %.1f'%(max(d),cv2.absdiff(F[0],a).mean(),cv2.absdiff(F[-1],b).mean()))
    # los clips llevan menos rebotes de luz que las fijas: se iguala el tono, sin saltos
    m=lambda x:np.array(cv2.mean(x)[:3]);ga,gb=np.clip(m(a)/m(F[0]),.9,1.15),np.clip(m(b)/m(F[-1]),.9,1.15);print('  tono',ga.round(3),gb.round(3))
    for i in range(N):
        g=ga+(gb-ga)*S(.2,.8,i/(N-1));F[i]=cv2.LUT(F[i],np.stack([np.clip(np.arange(256)*k,0,255).round().astype(np.uint8) for k in g],1)[None])
    for i in range(N):
        u=1-S(.1,.45,i/24);w=S((N-14)/24,(N-2)/24,i/24)
        if u>0:F[i]=cv2.addWeighted(F[i],1-u,a,u,0)
        if w>0:F[i]=cv2.addWeighted(F[i],1-w,b,w,0)
    codifica(doblar(F),D+out,48)
S=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-a)/(b-a))))
def dato(q,k):
    m=re.search(k+r' ([0-9.]+)',open(f'rr{q}.log').read());return float(m[1])
for n,q,k,a,b,extra in((1,'12','01_criogenizacion','sala1','sala2b',None),(2,'23','02_sala_comun','sala2b','sala3b','cierra'),(3,'34','03_laboratorio','sala3b','sala4b','abre')):
    if not (os.path.exists(f'rr{q}.log') and 'FIN' in open(f'rr{q}.log').read()):print('falta el cruce',q);continue
    N=max(int(f[:4]) for f in os.listdir(f'rr{q}') if '.t.' not in f)+1
    if not os.path.exists(D+f'cruce{n}.mp4'):cruce(f'rr{q}/',a+'.png',b+'.png',f'cruce{n}.mp4',N)
    P['salas'][k]['cruce']=f'assets/salas/cruce{n}.mp4';P['salas'][k]['compuertas']=[.5]+([round(dato(q,extra)+.1,2)] if extra else [])
P['salas']['01_criogenizacion']['despertar']='assets/salas/despertar.mp4'
z=P['salas']['02_sala_comun']['objetos'];z['puerta2']['zona'][2]=.2281;z['puerta2b']['zona'][0]=.7719   # justo el marco: deja sitio al rotulo de Registro
if not os.path.exists(D+'despertar.mp4'):
    import son_desp;son_desp.wav('/home/claude/m/snd/despertar10.wav',son_desp.mezcla(10.3,None))
    s=open('montaje_desp.py').read().replace('D=14.5','D=10.3').replace('snd/despertar.wav','snd/despertar10.wav');open('/tmp/md.py','w').write(s);assert subprocess.run([sys.executable,'/tmp/md.py',D+'despertar.mp4'],cwd='/home/claude/m').returncode==0
for v,a,t,x in(('humano','humano',9.4,'un ser humano'),('robot','robot',9.4,'un robot'),('organismo no identificado','alien',11.1,'un organismo no identificado')):
    subprocess.run(['cp',f'sal/{a}.mp4',D+f'final-{a}.mp4'],check=True)
    if not os.path.exists(D+f'final-{a}.webp'):
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t+1.5),'-i',f'sal/{a}.mp4','-frames:v','1','/tmp/f.png'],check=True);webp('/tmp/f.png',D+f'final-{a}.webp')
    P['finales'][v]={'video':f'assets/salas/final-{a}.mp4','imagen':f'assets/salas/final-{a}.webp','segundo':t,'texto':f'La inteligencia artificial ha determinado que usted es {x}'}
json.dump(P,open(J+'src/escenas/planos.json','w'),ensure_ascii=False,indent=1)
d=json.load(open('prot/d.json'));webp('geo/mapa_pantalla.png',D+'mapa.webp')
Z={'laberinto':{'pregunta':'Una sonda está dentro de un cañón del planeta. Sólo una de las cuatro salidas comunica con ella. ¿Cuál es?','nombre':'Salida','descripcion':'Laberinto visto desde arriba, con la sonda en el centro y cuatro salidas: A arriba, B a la derecha, C abajo y D a la izquierda.','buena':'C','si':'El camino de la salida @ llega hasta la sonda.','no':'El camino de la salida @ se corta antes de llegar a la sonda.','trazo':[['#FFB45C',8]],'llega':{'cx':352,'cy':208,'r':19},'caminos':d['cam'],'dibujo':d['lab'].replace('mapa.jpg','assets/salas/mapa.webp')},
'cabos':{'tras_preguntas':True,'pregunta':'Cuatro cabos salen de debajo de la lona. Sólo uno llega al nudo naranja. ¿Cuál es?','nombre':'Cabo','descripcion':'Cuatro cabos, A, B, C y D, que se cruzan varias veces de izquierda a derecha. Al otro lado hay tres puntas sueltas y un nudo naranja.','buena':'D','si':'El cabo @ llega al nudo naranja.','no':'El cabo @ acaba suelto.','trazo':[['#0A121B',19],['#FF8A2A',10]],'caminos':{k:d['cab'][k] for k in 'ABCD'},'dibujo':d['cue']}}
json.dump(Z,open(J+'src/escenas/puzles.json','w'),ensure_ascii=False,indent=1);print('assets',sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'KB',len(os.listdir(D)))
