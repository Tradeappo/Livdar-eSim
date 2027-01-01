"""Renders Toolkit illustrations from simple 3D shapes, in the style of the
approved art: soft plastic forms, studio light, transparent background, no
text, brands or currency symbols. Free and local: Blender as a Python module
(pip install bpy in a virtual environment outside the repository), CPU only.

  python scripts/tools-engine/render-art.py <emi|fd|fx> out.png 1200 128

The web file is the PNG cropped to its content, faint shadow removed, at most
400 x 300 px, WebP under 20 KB: public/toolkit/art/<slug>.webp.
"""
import bpy, math, sys, random
from mathutils import Vector
which, out, W, S = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c]+[1]
M={}
def mat(h,rough=.42,metal=0,trans=0):
    k=(h,rough,metal,trans)
    if k in M: return M[k]
    m=bpy.data.materials.new(str(k)); m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Transmission Weight'].default_value=trans
    if trans: b.inputs['IOR'].default_value=1.15
    M[k]=m; return m
def fin(o,m,bev=.03,smooth=True):
    o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; b.limit_method='ANGLE'; b.angle_limit=math.radians(40)
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
        if bev: o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def box(x,y,z,sx,sy,sz,m,bev=.04,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object
    o.data.transform(__import__('mathutils').Matrix.Diagonal((sx,sy,sz,1))); o.location=(x,y,z); o.rotation_euler=rot; o.parent=par
    return fin(o,m,bev)
def cyl(x,y,z,r,h,m,bev=.02,rot=(0,0,0),par=None,v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v); o=bpy.context.object
    o.location=(x,y,z); o.rotation_euler=rot; o.parent=par
    return fin(o,m,bev)
def tor(x,y,z,R,r,m,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=20); o=bpy.context.object
    o.location=(x,y,z); o.rotation_euler=rot; o.parent=par
    return fin(o,m,0)
def ball(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=48,ring_count=24); o=bpy.context.object
    o.location=(x,y,z); return fin(o,m,0)
def prism(x,y,z,w,d,h,m,bev=.03,par=None):
    v=[(-w/2,-d/2,0),(w/2,-d/2,0),(0,-d/2,h),(-w/2,d/2,0),(w/2,d/2,0),(0,d/2,h)]
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]); me.update()
    o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); o.location=(x,y,z); o.parent=par
    return fin(o,m,bev)
def empty(x,y,z,rz):
    o=bpy.data.objects.new('e',None); sc.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(0,0,rz); return o
GREEN='#12A150'; DEEP='#0E7A4F'; CREAM='#F3E3C8'; RED='#D9402F'; WHITE='#F7F6F2'; GOLD='#F2B01E'; GREY='#B9BCC0'; DARK='#3A3F45'
gold=mat('#F0A915',.28,.45); goldin=mat('#E0930A',.35,.45)
def coin(x,y,z,r=.34,rot=(0,0,0)):
    e=bpy.data.objects.new('c',None); sc.collection.objects.link(e); e.location=(x,y,z); e.rotation_euler=rot
    cyl(0,0,0,r,.12,gold,.025,par=e); tor(0,0,.06,r*.8,.022,gold,par=e); cyl(0,0,.058,r*.42,.02,goldin,.008,par=e)
def stack(x,y,n,r=.34):
    random.seed(int(x*100)+n)
    for i in range(n): coin(x+random.uniform(-.018,.018),y+random.uniform(-.018,.018),.06+i*.125,r)
def calendar(x,y,rz,s=1.0,marks=()):
    e=empty(x,y,0,rz); e.scale=(s,s,s)
    t=empty(0,0,0,0); t.parent=e; t.rotation_euler=(math.radians(-12),0,0)
    b=empty(0,.62,0,0); b.parent=e; b.rotation_euler=(math.radians(12),0,0)
    box(0,.0,.85,1.7,.09,1.62,mat('#DAD8D2'),.05,par=b)
    box(0,0,.85,1.7,.09,1.62,mat(WHITE),.05,par=t)
    box(0,-.012,1.5,1.72,.115,.36,mat(GREEN),.05,par=t)
    for r in range(3):
        for c in range(4):
            box(-.57+c*.38,-.05,1.08-r*.34,.25,.04,.21,mat(GREEN if (r,c) in marks else '#BFC3C6'),.025,par=t)
    for c in (-.5,0,.5): tor(c,.08,1.7,.13,.035,mat(DARK,.3,.4),(0,math.radians(90),0),par=t)
if which=='emi':
    e=empty(-1.05,.35,0,math.radians(18))
    box(0,.0,.07,2.55,2.15,.14,mat('#4FAE3D',.7),.06,par=e)
    box(0,.1,.78,1.65,1.4,1.3,mat(CREAM),.04,par=e)
    prism(0,.1,1.42,1.62,1.36,.86,mat(CREAM),.02,par=e)
    a=math.atan2(.86,.81); L=1.42
    for s in (-1,1):
        box(s*.50,.1,1.93,L,1.72,.12,mat(RED,.5),.04,(0,s*a,0),par=e)
    box(.45,.45,2.2,.26,.26,.7,mat(CREAM),.03,par=e); box(.45,.45,2.56,.34,.34,.1,mat(RED,.5),.03,par=e)
    box(.02,-.62,.5,.42,.08,.76,mat('#9A5B34'),.03,par=e); ball(0,0,0,.035,gold).parent=e; bpy.context.object.location=(.15,-.68,.5)
    for wx in (-.5,.52):
        box(wx,-.61,.86,.4,.07,.44,mat(WHITE),.02,par=e); box(wx,-.64,.86,.29,.05,.33,mat('#8EC5E8',.15),.01,par=e)
        box(wx,-.665,.86,.03,.03,.33,mat(WHITE),0,par=e); box(wx,-.665,.86,.29,.03,.03,mat(WHITE),0,par=e)
    cyl(0,-.62,1.72,.15,.08,mat('#8EC5E8',.15),.02,(math.radians(90),0,0),par=e); tor(0,-.65,1.72,.16,.03,mat(WHITE),(math.radians(90),0,0),par=e)
    for bx,by,r in ((-.95,-.72,.27),(-1.02,-.3,.22),(.88,-.72,.24),(1.05,-.35,.27),(-.6,-.82,.19)):
        o=ball(bx,by,.12+r*.75,r,mat('#3C9A35',.75)); o.parent=e
    calendar(1.55,.55,math.radians(-14),.98,((0,0),(1,0),(2,0)))
    for i,x in enumerate((.35,1.12,1.89,2.66)): stack(x-.1,-1.12-.02*i,4,.32)
    tgt,dist=(.55,0,1.0),13.5
if which=='fd':
    jx,jy=-.75,.1
    glass=mat('#DDF3EA',.03,0,1.0)
    pr=[(0,.03),(.78,.03),(.93,.1),(.97,.26),(.97,1.62),(.9,1.82),(.74,1.93),(.72,2.05),(.67,2.05),(.69,1.9),(.85,1.78),(.92,1.6),(.92,.28),(.88,.15),(.75,.09),(0,.09)]
    N=96; vs=[];fs=[]
    for i in range(N):
        a=2*math.pi*i/N; vs+=[(max(r,.001)*math.cos(a),max(r,.001)*math.sin(a),z) for r,z in pr]
    k=len(pr)
    for i in range(N):
        for j in range(k-1): fs.append((i*k+j,((i+1)%N)*k+j,((i+1)%N)*k+j+1,i*k+j+1))
    me=bpy.data.meshes.new('jar'); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new('jar',me); sc.collection.objects.link(o); o.location=(jx,jy,0); o.data.materials.append(glass)
    for p in me.polygons: p.use_smooth=True
    s=o.modifiers.new('s','SUBSURF'); s.levels=1; s.render_levels=1
    cyl(jx,jy,2.14,.8,.26,mat(GREEN),.06); cyl(jx,jy,2.3,.68,.08,mat(DEEP),.03)
    random.seed(5)
    for L,n in ((0,6),(1,6),(2,6),(3,6),(4,6),(5,5),(6,4)):
        for q in range(n):
            a=2*math.pi*(q/n)+L*.55; r=.5
            coin(jx+r*math.cos(a),jy+r*math.sin(a),.2+L*.17+random.uniform(0,.03),.31,(random.uniform(-.25,.25),random.uniform(-.25,.25),0))
        coin(jx,jy,.22+L*.17,.3,(random.uniform(-.2,.2),random.uniform(-.2,.2),0))
    calendar(1.32,.6,math.radians(-14),1.05,((2,3),))
    # padlock, standing in front
    p=empty(1.0,-1.0,0,math.radians(10))
    box(0,0,.36,.82,.36,.68,mat(GOLD,.3,.35),.1,par=p)
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.075; cu.bevel_resolution=8
    pts=[(-.24,0,.6),(-.24,0,.95)]+[(-.24*math.cos(t),0,.95+.24*math.sin(t)) for t in [math.pi*i/16 for i in range(1,16)]]+[(.24,0,.95),(.24,0,.6)]
    sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for q,v in zip(sp.points,pts): q.co=(*v,1)
    o=bpy.data.objects.new('sh',cu); sc.collection.objects.link(o); o.parent=p; cu.materials.append(mat('#C9CED3',.22,.7))
    cyl(0,-.185,.42,.085,.03,mat(DARK),.005,(math.radians(90),0,0),par=p); box(0,-.185,.28,.07,.03,.22,mat(DARK),.01,par=p)
    stack(2.0,-1.0,2,.33); stack(2.72,-.85,4,.33)
    tgt,dist=(.55,0,1.02),13.5
if which=='fx':
    silver=mat('#C3CBD3',.25,.55); silverin=mat('#9AA5B0',.32,.55)
    def big(x,y,z,m,mi,rz):
        e=empty(x,y,z,0); e.rotation_euler=(math.radians(78),0,rz)
        cyl(0,0,0,1,.26,m,.06,par=e,v=96); tor(0,0,.13,.82,.05,m,par=e); cyl(0,0,.13,.44,.06,mi,.02,par=e)
    big(-.55,.15,1.02,gold,goldin,math.radians(16)); big(1.6,.25,1.02,silver,silverin,math.radians(-16))
    def arrow(z,s):
        pts=[(.52-1.25*math.cos(t)*s,-.95,z+s*.62*math.sin(t)) for t in [math.radians(18+i*4) for i in range(33)]]
        cu=bpy.data.curves.new('a','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.095; cu.bevel_resolution=8; cu.use_fill_caps=True
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
        for q,v in zip(sp.points,pts): q.co=(*v,1)
        o=bpy.data.objects.new('a',cu); sc.collection.objects.link(o); cu.materials.append(mat(GREEN))
        d=(Vector(pts[-1])-Vector(pts[-3])).normalized()
        bpy.ops.mesh.primitive_cone_add(radius1=.26,radius2=.02,depth=.44,vertices=48); c=bpy.context.object
        c.location=Vector(pts[-1])+d*.16; c.rotation_euler=d.to_track_quat('Z','Y').to_euler(); fin(c,mat(GREEN),.03)
    arrow(1.75,1); arrow(.72,-1)
    tgt,dist=(.52,0,1.12),12
bpy.ops.mesh.primitive_plane_add(size=60); g=bpy.context.object; g.is_shadow_catcher=True
def area(loc,size,e,tg=(.4,0,.8)):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tg)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-5,-5,8),5,750); area((6,-6,4),6,220); area((1,6,6),4,250)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.55
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
d=Vector((.12,-1,.36)).normalized(); co.location=Vector(tgt)+d*dist; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.transmission_bounces=10; sc.cycles.film_transparent_glass=True
sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=-.12
sc.render.resolution_x=W; sc.render.resolution_y=W*3//4; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
