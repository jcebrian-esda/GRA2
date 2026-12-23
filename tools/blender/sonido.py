import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;rng=np.random.default_rng(7)
def sm(a,b,t):x=np.clip((t-a)/(b-a),0,1);return x*x*(3-2*x)
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,fs=SR,output='sos'),x)
def sala(x,seg=1.8,mez=.22):
    n=int(seg*SR);o=[]
    for k in range(2):
        ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*4.2);ir=lp(ir,2600);ir/=np.sqrt((ir**2).sum());o.append(fftconvolve(x[k],ir)[:x.shape[1]])
    return x*(1-mez)+np.array(o)*mez
def escaner(d=3.6):
    t=np.arange(int((d+.9)*SR))/SR;y=[]
    env=sm(0,.7,t)*(1-sm(d-.55,d,t))
    for k in(-1,1):
        ph=2*np.pi*np.cumsum(98*(1+k*.0022)*(1-.05*t/d))/SR     # baja un poco, como la linea
        z=sum(np.sin(ph*h+h*k*.4)*a for h,a in((1,.55),(2,.42),(3,.20),(4,.13),(5,.05)))
        z*=1+.10*np.sin(2*np.pi*1.7*t+k*.6)
        f=2300-1300*sm(0,d,t);w=rng.standard_normal(len(t));c=np.exp(-2j*np.pi*np.cumsum(f)/SR)   # aire filtrado que baja con el escaner
        b=lp((w*c).real,130)+1j*lp((w*c).imag,130);a=(b*np.conj(c)).real*2
        y.append((z*.5+a*1.25)*env)
    return sala(np.array(y))
def aparicion(d,cola):
    """d: duracion total; quinta sin tercera, ni alegre ni triste, igual para los tres"""
    t=np.arange(int(d*SR))/SR;y=[]
    env=sm(0,2.0,t)**1.4*(np.exp(-np.clip(t-2.2,0,None)/cola))*(1-sm(d-1.0,d,t))
    for k in(-1,1):
        z=0
        for f,a in((65.41,.62),(130.81,.50),(98.0,.30),(196.0,.20),(261.63,.09)):
            for q in(-.0016,.0011):z=z+a*.5*np.sin(2*np.pi*f*(1+q*(1+.3*k))*t+rng.uniform(0,6.28))
        z=np.tanh(z*1.15);y.append(lp(z,900)*env)
    return sala(np.array(y),2.4,.30)
def norm(x,pk):return x/np.abs(x).max()*10**(pk/20)
def wav(n,x):wavfile.write(n,SR,(np.clip(x,-1,1).T*32767).astype(np.int16))
if __name__=='__main__':
    import os,subprocess
    O='/home/claude/m/snd/';os.makedirs(O,exist_ok=True)
    e=norm(escaner(),-12);wav(O+'escaner.wav',e)
    for n,dv in(('',13.5),('_alien',15.1667)):
        a=norm(aparicion(dv-5.2,4.2 if not n else 5.4),-8);wav(O+f'aparicion{n}.wav',a)
        m=np.zeros((2,int(dv*SR)+1));i=int(.95*SR);m[:,i:i+e.shape[1]]+=e;i=int(5.2*SR);j=min(a.shape[1],m.shape[1]-i);m[:,i:i+j]+=a[:,:j];wav(O+f'mezcla{n}.wav',m)
