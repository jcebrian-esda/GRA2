import bpy,numpy as np,math,sys,os
from mathutils import Vector,Matrix
M='/home/claude/m/'
def T(v):v=np.asarray(v,float);return np.stack([v[...,0],-v[...,2],v[...,1]+8.19],-1)*.1   # Z arriba, metros
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=40;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.max_bounces=5;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.threads_mode='AUTO'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.010,.018,.034,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
def mat(n,c,rough=.5,metal=0,em=None,es=0,sss=0,coat=0):
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if em:p.inputs['Emission Color'].default_value=(*em,1);p.inputs['Emission Strength'].default_value=es
    if sss:p.inputs['Subsurface Weight'].default_value=sss;p.inputs['Subsurface Scale'].default_value=.02
    if coat:p.inputs['Coat Weight'].default_value=coat
    return m
def malla(n,V,F,m,smooth=True,sub=0):
    F=np.asarray(F);u,inv=np.unique(F,return_inverse=True);F=inv.reshape(F.shape)
    me=bpy.data.meshes.new(n);me.from_pydata(T(V[u]).tolist(),[],[list(dict.fromkeys(f)) for f in F.tolist()]);me.validate();me.update()
    o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);me.materials.append(m)
    if smooth:me.shade_smooth()
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
    return o
def area(n,loc,look,size,e,c,sy=None):
    l=bpy.data.lights.new(n,'AREA');l.energy=e;l.color=c;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new(n,l);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);o.visible_camera=False;return o
def caja(n,loc,dim,m,bev=.01):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.scale=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
    if bev:x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=2
    return o
def decorado(modo):
    s=bpy.context.scene;osc=mat('muro',(.035,.05,.085),.45,.35);sue=mat('suelo',(.05,.065,.10),.22,.2)
    caja('suelo',(0,1,-.05),(9,12,.1),sue,0)
    for x in(-1,1):
        caja('muroL',(x*2.35,1.6,1.8),(2.6,.35,3.7),osc,.04);caja('jamba',(x*1.0,1.36,1.55),(.16,.22,3.2),mat('jam',(.02,.03,.05),.35,.6),.03)
        caja('tira',(x*.905,1.25,1.5),(.018,.02,2.9),mat('tira',(0,0,0),em=(.25,.8,1.),es=5),0)
        caja('panel',(x*1.75,1.40,1.3),(.9,.06,1.5),mat('pan',(.05,.07,.115),.4,.4),.05)
    caja('dintel',(0,1.5,3.3),(7.3,.5,.6),osc,.04)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,4.2,1.6),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(7,5,1)
    m=bpy.data.materials.new('fondo');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();out=nt.nodes.new('ShaderNodeOutputMaterial');e=nt.nodes.new('ShaderNodeEmission');g=nt.nodes.new('ShaderNodeTexGradient');g.gradient_type='SPHERICAL';mp=nt.nodes.new('ShaderNodeMapping');tc=nt.nodes.new('ShaderNodeTexCoord');cr=nt.nodes.new('ShaderNodeValToRGB')
    mp.inputs['Scale'].default_value=(3.2,2.0,1);cr.color_ramp.elements[0].color=(.02,.07,.13,1);cr.color_ramp.elements[1].color=(.42,.83,1,1)
    nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],g.inputs[0]);nt.links.new(g.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],e.inputs[0]);e.inputs[1].default_value=.8;nt.links.new(e.outputs[0],out.inputs[0]);o.data.materials.append(m)
    area('contra',(0,3.2,2.2),(0,0,1.2),1.6,170,(.55,.85,1),2.2)
    area('bordeL',(-1.9,.9,2.3),(0,0,1.2),.5,34,(.35,.75,1));area('bordeR',(1.9,.9,2.3),(0,0,1.2),.5,34,(.45,.8,1))
    if modo=='luz':
        
        for o in(area('clave',(-1.5,-3.0,2.2),(0,0,1.25),1.3,100,(1,.95,.88)),area('relleno',(2.3,-2.4,1.3),(0,0,1.0),1.6,34,(.5,.72,1))):o.visible_glossy=False
def camara(res=(600,900),alto=1.72,cerca=False,k=1.0):
    if cerca:
        o=camara(res);o.location=(0,-1.6,1.55);o.rotation_euler=(Vector((0,0,1.45))-o.location).to_track_quat('-Z','Y').to_euler();return o
    s=bpy.context.scene;c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);s.camera=o;c.lens=62
    s.render.resolution_x,s.render.resolution_y=res;o.location=(0,-4.0*k,1.05);tar=Vector((0,0,.90*k))
    o.rotation_euler=(tar-o.location).to_track_quat('-Z','Y').to_euler();return o
def render(f):bpy.context.scene.render.filepath=f;bpy.ops.render.render(write_still=True)
