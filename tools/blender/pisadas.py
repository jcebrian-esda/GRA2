"""pisadas de los trayectos: una por cada paso que da la camara, y ninguna igual a otra.
   Grabaciones de Kenney, Impact Sounds (CC0): tacon de hormigon, cuerpo de madera y roce de moqueta,
   con la resonancia de una plancha metalica y la reverberacion de la sala."""
import numpy as np,subprocess,glob,sys,os
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
SR=48000;K='/home/claude/w/kenney/k/';HD='/home/claude/m/hd/'
def lee(n):
    f=glob.glob(K+f'**/{n}.ogg',recursive=True)[0];x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64);x=x[max(0,int(np.argmax(np.abs(x)>.02))-20):];return x/np.abs(x).max()
B={k:[lee(f'footstep_{k}_00{i}') for i in range(5)] for k in('concrete','wood','carpet')}
fil=lambda x,lo=None,hi=None:sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(2,lo or hi,'high' if lo else 'low',fs=SR,output='sos'),x)
def tono(x,f):   # cambia altura y duracion, como un zapato algo mas pesado o mas ligero
    n=int(len(x)/f);return np.interp(np.arange(n)*f,np.arange(len(x)),x)
def pon(a,x,i,g):
    i=int(i);n=min(len(x),len(a)-i)
    if n>0:a[i:i+n]+=x[:n]*g
def paso(r,pie,fuerza,metal,usados):
    while True:
        c=tuple(r.integers(0,5,3))
        if c not in usados[-14:] and (not usados or c[0]!=usados[-1][0]):break
    usados.append(c);a=np.zeros(int(.55*SR));f=.90*(1.035 if pie else .975)*r.uniform(.955,1.045);t0=.01*SR
    pon(a,fil(tono(B['concrete'][c[0]],f),110,5200),t0,.80*r.uniform(.85,1.1));pon(a,fil(tono(B['wood'][c[1]],f*r.uniform(.94,1.06)),55,900),t0,.62*r.uniform(.8,1.15))
    d=r.uniform(.075,.115)-.025*(fuerza-.8);pon(a,fil(tono(B['carpet'][c[2]],f*r.uniform(.9,1.1)),250,4200),t0+d*SR,.24*r.uniform(.6,1.2));pon(a,fil(tono(B['concrete'][c[2]],f*1.12),200,3000),t0+d*SR,.16*r.uniform(.6,1.2))
    t=np.arange(int(.32*SR))/SR;m=np.zeros_like(t)                         # la plancha del suelo
    for q,g,k in((172,1.,22),(311,.55,27),(468,.42,33),(742,.30,40),(1130,.2,52),(1712,.11,70)):m+=g*r.uniform(.6,1.3)*np.sin(2*np.pi*q*r.uniform(.94,1.06)*t+r.uniform(0,6))*np.exp(-t*k*r.uniform(.85,1.2))
    m*=np.minimum(1,t/.002);pon(a,m,t0,metal*.085*r.uniform(.75,1.25));return a*fuerza
def ir(rt,semilla,hi):
    r=np.random.default_rng(semilla);n=int(rt*1.3*SR);t=np.arange(n)/SR;x=r.standard_normal((2,n))*np.exp(-6.9*t/rt);x=np.array([fil(fil(y,None,hi),180) for y in x]);x[:,:int(.007*SR)]=0
    for d in(.009,.014,.021,.029,.038):x[r.integers(0,2),int(d*SR*r.uniform(.9,1.1))]+=r.choice([-1,1])*3.2*np.exp(-d*22)
    return x/np.sqrt((x**2).sum(1,keepdims=True))
def pista(q,pasillos,semilla):
    z=np.load(HD+q+'.npz');C=z['C'][:,:12].reshape(-1,3,4);p=np.array([-m[:,:3].T@m[:,3] for m in C]);n=len(p);v=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1)]*60;v=np.convolve(np.pad(v,8,'edge'),np.ones(17)/17,'valid')
    L=.50+.205*v;fase=np.cumsum(v/L)/60;r=np.random.default_rng(semilla);T=[]
    k=.30
    while k<fase[-1]:T.append(float(np.searchsorted(fase,k))/60);k+=1
    if T[-1]<n/60-.75 and fase[-1]-(k-1)>.35:T.append(min(n/60-.45,T[-1]+.62))     # junta los pies al parar
    N=int(n/60*SR);seco=np.zeros((2,N+SR));hu=np.zeros((2,N+SR));us=[];en=lambda t:max([0.]+[min(1,max(0,min((t-a+.35)/.35,(b+.35-t)/.35))) for a,b in pasillos])
    for i,t in enumerate(T):
        vi=float(np.interp(t*60,np.arange(n),v));e=en(t);f=(.62+.16*min(vi,2.4))*r.uniform(.88,1.08)*(.72 if i==len(T)-1 else 1);x=paso(r,i%2,f,.8+.7*e,us);j=max(0,(t+r.uniform(-.010,.010)-.01)*SR);pan=(.10 if i%2 else -.10)+r.uniform(-.03,.03)
        for c,g in((0,1-pan),(1,1+pan)):pon(seco[c],x,j,g);pon(hu[c],x,j,g*(.30+.26*e))
    I=ir(.55,semilla+1,3400);w=np.array([fftconvolve(hu[c],I[c])[:N+SR] for c in(0,1)]);o=(seco+w*.9)[:,:N];o*=10**(-11.5/20)/np.percentile([np.abs(o[:,int(t*SR):int((t+.2)*SR)]).max() for t in T],70);o=np.tanh(o*1.15)/1.15;fin=int(.25*SR);o[:,-fin:]*=np.linspace(1,0,fin)
    return o,T,v
P={'cruce1':('12',[(5.0,6.6)],11),'cruce2':('23',[(5.9,8.0)],23),'cruce3':('34',[(4.7,6.6),(12.2,13.7)],37)}
if __name__=='__main__':
    for s,(q,pa,se) in P.items():
        o,T,v=pista(q,pa,se);f=f'/home/claude/m/snd/pasos_{s}.wav';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s16le',f],input=o.T.astype(np.float32).tobytes(),check=True)
        d=np.diff(T);print(s,len(T),'pasos; primero %.2f, ultimo %.2f; entre pasos %.2f a %.2f s; pico %.1f dB; vmax %.2f m/s'%(T[0],T[-1],d.min(),d.max(),20*np.log10(np.abs(o).max()),v.max()))
    # se meten en el propio video: asi van a la par, callan al saltarlo y siguen el interruptor de sonido
    for s in P:
        for d in('/home/claude/m/hd/out/','/home/claude/w/juego/assets/salas/','/home/claude/w/juego/assets/salas/ligero/'):
            f=d+s+'.mp4';subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-i',f'/home/claude/m/snd/pasos_{s}.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',f+'.t.mp4'],check=True);os.replace(f+'.t.mp4',f)
