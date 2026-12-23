import sys
from pers import *
W_,H_,FPS=960,540,24;DUR=11.0;N=int(DUR*FPS)
S=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-a)/(b-a))))
def montar(q):
    reset();decorado('sil');hacer(q);s=bpy.context.scene;s.render.use_persistent_data=True;s.cycles.samples=14;s.cycles.max_bounces=3;s.cycles.use_adaptive_sampling=True
    # banda del escaner: emision en funcion de la altura
    zv=[]
    for m in bpy.data.materials:
        if not m.use_nodes or m.name in('fondo','tira'):continue
        nt=m.node_tree;p=nt.nodes.get('Principled BSDF')
        if not p or m.name in('luz','ojoR'):continue
        g=nt.nodes.new('ShaderNodeNewGeometry');x=nt.nodes.new('ShaderNodeSeparateXYZ');v=nt.nodes.new('ShaderNodeValue');v.label='zs';d=nt.nodes.new('ShaderNodeMath');d.operation='SUBTRACT';a=nt.nodes.new('ShaderNodeMath');a.operation='ABSOLUTE';r=nt.nodes.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';r.inputs[1].default_value=0;r.inputs[2].default_value=.016;r.inputs[3].default_value=3.2;r.inputs[4].default_value=0
        nt.links.new(g.outputs['Position'],x.inputs[0]);nt.links.new(x.outputs['Z'],d.inputs[0]);nt.links.new(v.outputs[0],d.inputs[1]);nt.links.new(d.outputs[0],a.inputs[0]);nt.links.new(a.outputs[0],r.inputs[0]);p.inputs['Emission Color'].default_value=(.25,.80,1,1);nt.links.new(r.outputs[0],p.inputs['Emission Strength']);zv.append(v)
    c=camara((W_,H_));c.data.lens=42;f=[n for n in bpy.data.materials['fondo'].node_tree.nodes if n.type=='EMISSION'][0]
    pe=lambda n:bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] if n in bpy.data.materials else None
    s.world.node_tree.nodes['Background'].inputs[1].default_value=.35
    def en(t):
        z=2.25-2.35*S(1.0,4.6,t) if t<4.7 else -9
        if t<.9:z=9
        for v in zv:v.outputs[0].default_value=z
        r=S(5.2,7.6,t)                      # sube el contraluz: aparece la silueta
        f.inputs[1].default_value=.8*r+.004;L=bpy.data.lights;L['contra'].energy=170*r+.01;L['bordeL'].energy=L['bordeR'].energy=34*r+.01
        pe('tira').default_value=.25+4.75*r
        for n,k in(('luz',5),('ojoR',5)):
            if pe(n):pe(n).default_value=k*S(6.6,7.8,t)
        u=S(5.0,9.2,t);c.location=(0,-5.4+1.75*u,1.12+.10*u);tar=Vector((0,0,.98+.17*u));c.rotation_euler=(tar-c.location).to_track_quat('-Z','Y').to_euler()
    return en
if __name__=='__main__':
    import subprocess,cv2,time
    q=sys.argv[1];en=montar(q)
    if sys.argv[2]=='x':
        T=[2.2,3.2,5.9,6.8,9.5];t0=time.time();R=[]
        for t in T:en(t);render(f'{M}x.png');R.append(cv2.imread(f'{M}x.png'));print(t,round(time.time()-t0,1))
        cv2.imwrite(M+'v.jpg',np.vstack([np.hstack(R[:3]),np.hstack(R[3:]+[R[0]*0])]))
    else:
        a,b=int(sys.argv[2]),int(sys.argv[3])
        for i in range(a,b):
            f=f'{M}fr/{q}_{i:04d}.png'
            if not os.path.exists(f):en(i/FPS);render(f[:-4]+'.tmp.png');os.rename(f[:-4]+'.tmp.png',f)
