from pers import *
def paso(dst,t,cuatro):
    A=dict(np.load(M+'m_neutro.npz'));Bz=dict(np.load(M+f'm_{dst}.npz'));e=t*t*(3-2*t)
    for k in A:
        if k=='V' or k.startswith('J_'):Bz[k]=A[k]*(1-e)+Bz[k]*e
    np.savez(M+'m_tmp.npz',**Bz);c=C('tmp');V=c.V;F=c.D['body'];m=mat('pielA',(.085,.13,.135),.46,coat=.18);ex=c.vm(CAB+('wrist','finger','metacarpal'))
    malla('cuerpo',V,c.D['tights'],m);malla('extremos',V,F[ex[F].any(1)],m,sub=1)
    if cuatro and t>0:
        mk=c.vm(('upperarm','lowerarm','wrist','finger','metacarpal','shoulder','clavicle'));sh=(c.J('upperarm01.L')+c.J('upperarm01.R'))/2;s=np.array([.76,.80,.80])
        X=(V-sh)*(1+(s-1)*e)+sh+np.array([0,-1.70,.05])*e;malla('b2',X,F[mk[F].any(1)],m,sub=1)
for d,q in(('alienA',False),('alienB',True)):
    for i,t in enumerate((0,.4,.7,1)):
        reset();decorado('sil');paso(d,t,q);camara();render(f'{M}r_morf_{d}_{i}.png')
