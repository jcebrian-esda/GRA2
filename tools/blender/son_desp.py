from sonido import *
import subprocess
def leer(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout;return np.frombuffer(r,np.float32).reshape(-1,2).T.astype(float)
def mezcla(D,voz):
    t=np.arange(int(D*SR))/SR;y=np.zeros((2,len(t)));ab=sm(4.4,6.6,t)
    for k in range(2):
        # zumbido de la nave: tras el cristal llega apagado y se abre con la tapa
        g=rng.standard_normal(len(t));gr=lp(g,95,4)*3.2+sum(np.sin(2*np.pi*f*t+k*.7+f)*a for f,a in((49,.10),(73.5,.055),(98,.035)))*(1+.08*np.sin(2*np.pi*.23*t+k));ai=bp(rng.standard_normal(len(t)),180,900,1)*.055
        y[k]+=(gr*(.62+.38*ab)+ai*ab)*sm(0,1.4,t)*(1-sm(D-.7,D,t))*.5
        # cierre que se suelta, aire y motor de la tapa
        u=np.clip(t-3.96,0,None);y[k]+=(t>=3.96)*(np.sin(2*np.pi*(62*u+9*(1-np.exp(-u*22))))*np.exp(-u*13)*.42+lp(rng.standard_normal(len(t)),2400)*np.exp(-u*60)*.28)
        u=np.clip(t-4.02,0,None);y[k]+=bp(rng.standard_normal(len(t)),1300,6200)*sm(4.02,4.14,t)*np.exp(-u*2.3)*.17
        v=np.sin(np.pi*np.clip((t-4.4)/2.6,0,1))**.6*((t>4.4)&(t<7.0));f=58+26*v;ph=2*np.pi*np.cumsum(f)/SR;y[k]+=v*(np.sin(ph)*.10+np.sin(2*ph+k*.4)*.045+np.sin(3*ph)*.02+bp(rng.standard_normal(len(t)),300,1100)*.022)
        u=np.clip(t-6.98,0,None);y[k]+=(t>=6.98)*np.sin(2*np.pi*(54*u+5*(1-np.exp(-u*18))))*np.exp(-u*10)*.26
    y=sala(y,1.6,.18);y=y/np.abs(y).max()*10**(-9/20)
    if voz:
        x=leer(voz);i=int(9.95*SR);n=min(x.shape[1],y.shape[1]-i);d=np.ones(len(t));d[i:]=1-.45*sm(9.7,10.1,t[i:])*(1-sm(13.3,14.,t[i:]));y*=d;y[:,i:i+n]+=x[:,:n]*.95
    return y
if __name__=='__main__':
    wav('/home/claude/m/snd/despertar.wav',mezcla(14.5,'/home/claude/gra2/data/audio/ia_fuerte/ap01.mp3'))
