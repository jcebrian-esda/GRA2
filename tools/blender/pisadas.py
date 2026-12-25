"""sonido de los trayectos: pisadas y puertas, en la pista de audio de cada video.
   Grabaciones del Oculus Audio Pack, de Meta (CC BY 4.0: hay que citarlo). Zapato sobre suelo firme.
   Sin resonancias anadidas: la primera version llevaba una plancha metalica sintetica y sonaba falsa."""
import numpy as np,subprocess,sys,os
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;O='/home/claude/facebookincubator/meta-open-sound/corpora/oculus-audio-pack/ogg/';HD='/home/claude/m/hd/'
def lee(f,ch=1):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64).reshape(-1,ch).T
    return x
def fil(x,lo=None,hi=None):
    if lo:x=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),x)
    return sosfilt(butter(2,hi,'low',fs=SR,output='sos'),x) if hi else x
def uno(n):
    x=lee(O+n)[0];i=int(np.argmax(np.abs(x)>.04*np.abs(x).max()));x=x[max(0,i-60):];y=x+.9*fil(x,700);e=(np.sqrt((y[:int(.12*SR)]**2).mean())*4*np.abs(y).max())**.5;return x/e
B={'firme':[uno(f'FEETHmn_ShoeConcreteWalk_OS_0{i}.ogg') for i in range(1,6)]+[uno(f'FEETHmn_ShoeConcreteRun_OS_0{i}.ogg') for i in range(1,6)],'blando':[uno(f'FEETHmn_ShoeWoodWalk_OS_0{i}.ogg') for i in range(1,6)]+[uno(f'FEETHmn_ShoeConcreteWalk_OS_0{i}.ogg') for i in range(1,6)]}
AGUDO={'firme':7500,'blando':1500}
def tono(x,f):n=int(len(x)/f);return np.interp(np.arange(n)*f,np.arange(len(x)),x)
def sala(rt=.38,s=5):
    r=np.random.default_rng(s);n=int(rt*1.4*SR);t=np.arange(n)/SR;x=r.standard_normal((2,n))*np.exp(-6.9*t/rt)*np.minimum(1,t/.012);x=np.array([fil(y,220,2400) for y in x]);return x/np.sqrt((x**2).sum(1,keepdims=True))
# segundos entre pasos = a + b/velocidad. La camara va a 2,4 m/s, pero se desliza sin balanceo y se
# percibe como un paseo: con la zancada real salian 143 pasos por minuto y Jorge los noto acelerados.
RITMOS={'A':(.45,.24),'B':(.52,.30),'C':(.62,.36)}   # a 2,4 m/s: 0,55 / 0,645 / 0,77 s
RITMO='B'
def pasos(q,tipo,semilla,pico=-12.5):
    z=np.load(HD+q+'.npz');C=z['C'][:,:12].reshape(-1,3,4);p=np.array([-m[:,:3].T@m[:,3] for m in C]);n=len(p);v=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1)]*60;v=np.convolve(np.pad(v,8,'edge'),np.ones(17)/17,'valid')
    a_,b_=RITMOS[RITMO];fase=np.cumsum(v/(a_*v+b_))/60;r=np.random.default_rng(semilla);T=[];k=.30
    while k<fase[-1]:T.append(float(np.searchsorted(fase,k))/60);k+=1
    if T[-1]<n/60-1.05 and fase[-1]-(k-1)>.35:T.append(min(n/60-.45,T[-1]+a_+.22))
    N=int(n/60*SR);o=np.zeros((2,N+SR));ult=[]
    for i,t in enumerate(T):
        c=[j for j in range(10) if j not in ult[-4:]];j=int(r.choice(c));ult.append(j);vi=float(np.interp(t*60,np.arange(n),v))
        x=fil(tono(B[tipo][j],r.uniform(.93,1.05)*(1.015 if i%2 else .985)),95,AGUDO[tipo]*r.uniform(.8,1.2)*(.75+.12*vi));x=x+.9*fil(x,700);g=(.66+.14*min(vi,2.4))*r.uniform(.84,1.12)*(.65 if i==len(T)-1 else 1);a=int(max(0,(t+r.uniform(-.012,.012))*SR));pan=(.08 if i%2 else -.08)
        m=min(len(x),o.shape[1]-a);o[0,a:a+m]+=x[:m]*g*(1-pan);o[1,a:a+m]+=x[:m]*g*(1+pan)
    I=sala();o=o+.15*np.array([fftconvolve(o[c],I[c])[:o.shape[1]] for c in(0,1)]);o=o[:,:N];o*=10**(pico/20)/np.percentile([np.abs(o[:,int(t*SR):int((t+.15)*SR)]).max() for t in T],70);return np.clip(o,-.5,.5),T
def puerta(cual,abre):
    if cual=='juego':
        x=lee('/home/claude/w/juego/assets/audio/efectos/puerta.mp3',2);x=np.array([fil(y,90) for y in x]);return x/np.abs(x).max()*10**(-10/20),0.
    x=lee(O+('TRNDoor_TrainDoorsOpen_OS_01.ogg' if abre else 'TRNDoor_TrainDoorsClose_OS_01.ogg'),2);x=np.array([fil(y,45,7500) for y in x]);n=x.shape[1];f=int(.3*SR);x[:,n-f:]*=np.linspace(1,0,f);return x/np.abs(x).max()*10**(-9/20),(0. if abre else -.20)
# momento en que cada puerta empieza a moverse en el video
P={'cruce1':('12',11,[(.50,True)]),'cruce2':('23',23,[(.50,True),(14.59,False)]),'cruce3':('34',37,[(.50,True),(11.12,True)])}
def pista(s,tipo,cual):
    q,se,pu=P[s];o,T=pasos(q,tipo,se)
    for t,ab in pu:
        x,d=puerta(cual,ab);a=int((t+d)*SR);m=min(x.shape[1],o.shape[1]-a);o[:,a:a+m]+=x[:,:m]
    f=int(.12*SR);o[:,-f:]*=np.linspace(1,0,f);return o,T
def wav(o,f):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s16le',f],input=o.T.astype(np.float32).tobytes(),check=True)
def mete(tipo,cual,dirs):
    for s in P:
        o,T=pista(s,tipo,cual);w=f'/home/claude/m/snd/tray_{s}.wav';wav(o,w)
        for d in dirs:
            f=d+s+'.mp4';subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-i',w,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',f+'.t.mp4'],check=True);os.replace(f+'.t.mp4',f)
        print(s,len(T),'pasos; pico %.1f dB'%(20*np.log10(np.abs(o).max())))
if __name__=='__main__':mete(sys.argv[1],sys.argv[2],['/home/claude/m/hd/out/','/home/claude/w/juego/assets/salas/','/home/claude/w/juego/assets/salas/ligero/'])
