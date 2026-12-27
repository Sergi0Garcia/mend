import bpy,sys,math,random,json,time
import numpy as np
from mathutils import Vector,noise
from bpy_extras.object_utils import world_to_camera_view
mode,W,SPP=sys.argv[-3],int(sys.argv[-2]),int(sys.argv[-1]); night=mode in('night','nightboat','boat','well'); low=mode in('low','door')
random.seed(4);T0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
def w(x,y):return (x/10-50,-(y/10-50))
# coastline: same curve as the old map
nums="130 470 110 330 200 235 330 225 430 195 560 215 640 250 720 265 770 215 860 215 940 220 940 320 880 345 810 365 800 430 800 520 800 610 790 670 730 690 650 712 560 690 480 730 420 770 330 770 260 730 170 690 140 590 130 470".split()
q=np.array(nums,float).reshape(-1,2);pts=[]
for i in range(0,len(q)-1,3):
    a,b,c,d=q[i:i+4]
    for t in np.linspace(0,1,18,endpoint=False):pts.append(a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3)
poly=np.array([w(*p) for p in pts])
P=dict(square=(500,520),bakery=(380,440),well=(570,420),inn=(630,550),mill=(270,300),tower=(470,300),light=(850,270),shore=(712,700),jetty=(400,780),orchard=(200,540),school=(680,360),hill=(310,640))
paths=[[(500,545),(380,460),(270,330)],[(500,545),(570,440),(680,380),(850,300)],[(570,440),(470,320)],[(500,545),(630,575),(700,680)],[(500,545),(400,740)],[(380,460),(200,570),(310,670),(400,740)]]
def seg(p,a,b):
    a=np.array(a);b=np.array(b);t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-(a+t[:,None]*(b-a)),axis=1)
def field(p):
    d=np.full(len(p),1e9);ins=np.zeros(len(p),bool)
    for i in range(len(poly)):
        a,b=poly[i],poly[(i+1)%len(poly)];d=np.minimum(d,seg(p,a,b))
        c=((a[1]>p[:,1])!=(b[1]>p[:,1]));x=(b[0]-a[0])*(p[:,1]-a[1])/((b[1]-a[1]) or 1e-9)+a[0];ins^=c&(p[:,0]<x)
    return np.where(ins,d,-d)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def height(p):
    d=field(p);n=np.array([noise.fractal(Vector((x*.09,y*.09,3)),.9,2.1,5) for x,y in p]);n2=np.array([noise.fractal(Vector((x*.5,y*.5,9)),.8,2.1,3) for x,y in p])
    d=d+n*2.2
    h=np.where(d>0,d*.10,d*.16)+ss(2.5,9,d)*1.6+ss(2,10,d)*(n*.9+n2*.12)+n2*.05
    hx,hy=w(310,640);h+=1.8*np.exp(-(((p[:,0]-hx)/6)**2+((p[:,1]-hy)/4)**2))
    lx,ly=w(850,275);h+=1.6*np.exp(-(((p[:,0]-lx)/5)**2+((p[:,1]-ly)/4)**2))
    sx,sy=w(770,785);bar=np.exp(-(((p[:,0]-sx)/9)**2+((p[:,1]-sy)/5.5)**2)**2)
    h=np.where(d<1.5,np.maximum(h,-3+bar*2.55+n2*.05*bar),h)
    return np.maximum(h,-5),d,n
nx,ny=(620,520);X,Y=np.meshgrid(np.linspace(-72,72,nx),np.linspace(-58,58,ny));G=np.c_[X.ravel(),Y.ravel()]
H,D,N=height(G);Hg=H.reshape(ny,nx)
def z(x,y):
    i=(x+72)/144*(nx-1);j=(y+58)/116*(ny-1);a,b=int(i),int(j);u,v=i-a,j-b
    return float((Hg[b,a]*(1-u)+Hg[b,a+1]*u)*(1-v)+(Hg[b+1,a]*(1-u)+Hg[b+1,a+1]*u)*v)
idx=np.arange(nx*ny).reshape(ny,nx);F=np.c_[idx[:-1,:-1].ravel(),idx[:-1,1:].ravel(),idx[1:,1:].ravel(),idx[1:,:-1].ravel()]
me=bpy.data.meshes.new('land');me.from_pydata(np.c_[G,H].tolist(),[],F.tolist());me.shade_smooth()
pd=np.min([seg(G,w(*a),w(*b)) for L in paths for a,b in zip(L,L[1:])],axis=0);sqx,sqy=w(500,545);pd=np.minimum(pd,np.maximum(np.hypot((G[:,0]-sqx)/1.5,G[:,1]-sqy)-2.6,0))
mix=lambda a,b,t:a*(1-t[:,None])+np.array(b)*t[:,None]
c=np.tile([.40,.31,.19],(len(G),1));c=mix(c,[.17,.13,.08],ss(.05,-.5,H));g=ss(3,4.6,D)
gr=mix(np.tile([.060,.105,.022],(len(G),1)),[.17,.18,.055],np.clip(N*.9+.45,0,1));c=c*(1-g[:,None])+gr*g[:,None]
c=mix(c,[.27,.21,.14],ss(1.0,.45,pd+N*.25)*ss(1,3,D))
at=me.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[c,np.ones(len(c))].ravel())
def mat(name,rgb,rough=.8,bump=None,emit=0,var=.25,scale=3):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;b.inputs['Roughness'].default_value=rough
    if rgb=='attr':
        a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';src=a.outputs['Color']
    else:
        a=t.nodes.new('ShaderNodeRGB');a.outputs[0].default_value=(*rgb,1);src=a.outputs[0]
    o=t.nodes.new('ShaderNodeTexCoord');nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=8;L(o.outputs['Object'],nz.inputs['Vector'])
    mr=t.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.3;mr.inputs['From Max'].default_value=.7;mr.inputs['To Min'].default_value=1-var;mr.inputs['To Max'].default_value=1+var;L(nz.outputs[0],mr.inputs['Value'])
    v=t.nodes.new('ShaderNodeVectorMath');v.operation='SCALE';L(src,v.inputs[0]);L(mr.outputs[0],v.inputs['Scale']);out=v.outputs[0];hgt=nz.outputs[0]
    if bump in('stone','tile'):
        if bump=='stone':
            k=t.nodes.new('ShaderNodeTexVoronoi');k.feature='DISTANCE_TO_EDGE';k.inputs['Scale'].default_value=2.6;r=t.nodes.new('ShaderNodeMapRange');r.inputs['From Max'].default_value=.07;r.inputs['To Min'].default_value=.45;L(o.outputs['Object'],k.inputs['Vector']);L(k.outputs['Distance'],r.inputs['Value'])
        else:
            k=t.nodes.new('ShaderNodeTexWave');k.inputs['Scale'].default_value=1.7;k.bands_direction='X';k.inputs['Distortion'].default_value=.6;r=t.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=.55;L(o.outputs['Object'],k.inputs['Vector']);L(k.outputs[0],r.inputs['Value'])
        v2=t.nodes.new('ShaderNodeVectorMath');v2.operation='SCALE';L(out,v2.inputs[0]);L(r.outputs[0],v2.inputs['Scale']);out=v2.outputs[0];hgt=r.outputs[0]
    bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.12;L(hgt,bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal']);L(out,b.inputs['Base Color'])
    if emit:b.inputs['Emission Color'].default_value=(1,.55,.18,1);b.inputs['Emission Strength'].default_value=emit
    return m
Mland=mat('land','attr',.95,scale=1.2,var=.35);me.materials.append(Mland)
def add(me,loc=(0,0,0),rz=0,s=1,mats=()):
    o=bpy.data.objects.new(me.name,me);o.location=loc;o.rotation_euler[2]=rz;o.scale=(s,s,s) if not isinstance(s,tuple) else s
    if not me.materials:
        for m in mats:me.materials.append(m)
    col.objects.link(o);return o
add(me)
# sea
bpy.ops.mesh.primitive_plane_add(size=900,location=(0,0,-.95 if low else 0));sea=bpy.context.object
m=bpy.data.materials.new('sea');m.use_nodes=True;t=m.node_tree;L=t.links.new;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.35,.72,.72,1);b.inputs['Roughness'].default_value=.07;b.inputs['IOR'].default_value=1.33;b.inputs['Transmission Weight'].default_value=1
va=t.nodes.new('ShaderNodeVolumeAbsorption');va.inputs['Color'].default_value=(.06,.50,.55,1);va.inputs['Density'].default_value=.75;L(va.outputs[0],t.nodes['Material Output'].inputs['Volume'])
o=t.nodes.new('ShaderNodeTexCoord');bp0=None
for sc_,st in((.35,.35),(1.6,.22)):
    nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=sc_;nz.inputs['Detail'].default_value=6;L(o.outputs['Object'],nz.inputs['Vector']);bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=.5;L(nz.outputs[0],bp.inputs['Height'])
    if bp0:L(bp0.outputs[0],bp.inputs['Normal'])
    bp0=bp
L(bp0.outputs[0],b.inputs['Normal']);sea.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=900,location=(0,0,-4.9));bpy.context.object.data.materials.append(mat('bed',(.05,.09,.08)))
# materials
E_=14 if night else 0
stone=mat('stone',(.42,.38,.31),bump='stone');white=mat('white',(.72,.69,.62),var=.12);tile=mat('tile',(.36,.105,.05),bump='tile');slate=mat('slate',(.10,.12,.13),bump='tile');wood=mat('wood',(.17,.105,.06),bump='tile');dark=mat('dark',(.02,.02,.02),.3);win=mat('win',(.03,.04,.05),.15,emit=E_);red=mat('red',(.42,.035,.025),.5,var=.1);lampm=mat('lamp',(.9,.8,.5),emit=400 if night else .3)
def mesh(name,parts,mats):
    V=[];F=[];M=[]
    for v,f,mi in parts:
        k=len(V);V+=v;F+=[[i+k for i in q] for q in f];M+=[mi]*len(f)
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);[me.materials.append(m) for m in mats];me.polygons.foreach_set('material_index',M);me.validate();return me
def box(x,y,z0,a,b_,h,mi=0):
    a/=2;b_/=2;v=[(x+i*a,y+j*b_,k) for k in(z0,z0+h) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];return v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mi
def gable(x,y,z0,a,b_,h,mi,th=.16):
    a=a/2+.3;b_=b_/2+.35;v=[]
    for k in(0,th):v+=[(x-a,y-b_,z0-.15+k),(x+a,y-b_,z0-.15+k),(x+a,y,z0+h+k),(x-a,y,z0+h+k),(x-a,y+b_,z0-.15+k),(x+a,y+b_,z0-.15+k)]
    return v,[(6,7,8,9),(9,8,11,10),(0,3,2,1),(3,4,5,2),(0,1,7,6),(4,10,11,5),(0,6,9,3),(3,9,10,4),(1,2,8,7),(2,5,11,8)],mi
def tri(x,y,z0,a,b_,h,mi=0):
    a/=2;b_/=2;return [(x-a,y-b_,z0),(x-a,y+b_,z0),(x-a,y,z0+h),(x+a,y-b_,z0),(x+a,y+b_,z0),(x+a,y,z0+h)],[(0,2,1),(3,4,5)],mi
def cyl(x,y,z0,r1,r2,h,mi=0,n=28):
    v=[(x+r*math.cos(i/n*math.tau),y+r*math.sin(i/n*math.tau),k) for r,k in((r1,z0),(r2,z0+h)) for i in range(n)];return v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n,2*n)),tuple(range(n-1,-1,-1))],mi
def house(a,b_,h,wall,roof,chim=1):
    r=b_*.42;p=[box(0,0,-1.5,a,b_,h+1.5),tri(0,0,h,a,b_,r),gable(0,0,h,a,b_,r,1),box(0,-b_/2-.03,0,.8,.1,1.5,2)]
    k=max(1,int(a/2.4))
    for i in range(k):
        for s in(-1,1):
            x=s*(1.35+i*1.25)
            if abs(x)<a/2-.4:p+=[box(x,-b_/2-.03,.75,.6,.1,.75,3),box(x,-b_/2-.06,.62,.8,.16,.1,4)]
    for s in(-1,1):p.append(box(s*(a/2+.02),0,.8,.08,.6,.7,3))
    if chim:p.append(box(a*.3,b_*.12,h,.6,.6,r+.9))
    return mesh('house',p,[wall,roof,wood,win,white])
def put(me,x,y,rz=0,s=1,dz=0):X_,Y_=w(x,y);return add(me,(X_,Y_,z(X_,Y_)+dz),rz,s)
put(house(6,4,2.3,stone,tile),380,415,.12);put(house(7.5,4.6,3.1,white,slate),630,525,-.15);put(house(6.6,4,2.2,white,tile,0),680,335,.1)
tx,ty=470,280;put(mesh('tower',[box(0,0,-1,2.6,2.6,7.5),box(0,-1.31,4.6,1,.1,1.3,2),box(1.31,0,4.6,.1,1,1.3,2),([(-1.6,-1.6,6.5),(1.6,-1.6,6.5),(1.6,1.6,6.5),(-1.6,1.6,6.5),(0,0,9.2)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],1)],[stone,slate,dark]),tx,ty,.1)
mill=[cyl(0,0,-1,1.9,1.35,6),cyl(0,0,5,1.6,.15,1.5,1),box(0,-1.75,0,.8,.3,1.5,2),box(0,-1.9,4.7,.25,1.4,.25,2)]
for i in range(4):
    a=i*math.pi/2+.35;ca,sa=math.cos(a),math.sin(a);R=lambda u,v:(u*ca-v*sa,-2.6,4.8+u*sa+v*ca)
    mill.append(([R(0,-.06),R(4,-.06),R(4,.06),R(0,.06)],[(0,1,2,3)],2));mill.append(([R(.8,.1),R(4,.1),R(4,.95),R(.8,.95)],[(0,1,2,3)],3))
put(mesh('mill',mill,[white,wood,wood,white]),270,275,.25)
lh=[cyl(0,0,-1+i*2.0,1.45-i*.1,1.35-i*.1,2.0,i%2) for i in range(5)]+[cyl(0,0,9,1.35,1.35,.2,2),cyl(0,0,9.2,.7,.7,1.2,3),cyl(0,0,10.4,1.0,.05,.9,1)]
put(mesh('lh',lh,[white,red,dark,lampm]),850,250);put(house(3.4,2.6,1.7,white,slate),885,262,.3)
put(mesh('well',[cyl(0,0,-.5,1.15,1.15,1.4),cyl(0,0,.86,.9,.9,.05,2),box(-1,0,0,.16,.16,2.7,1),box(1,0,0,.16,.16,2.7,1),gable(0,0,2.6,2.4,1.7,.8,3)],[stone,wood,dark,tile]),570,400)
for i,(x,y,r) in enumerate([(430,500,1.2),(445,575,-.5),(545,590,.3),(575,500,1.4),(330,400,.5),(610,455,.2),(415,370,-.2),(520,365,.15),(725,420,1.1),(700,560,-.3),(345,500,.9),(560,320,.2)]):
    put(house(4.2+i%3*.5,3.2,1.9+i%2*.3,[stone,white][i%2],[tile,slate,tile][i%3]),x,y,r)
j=[box(0,-i*.42,.55,4.6,.36,.12) for i in range(30)]+[cyl(sx*2,-i*2.3,-4,.17,.17,5.1,0,10) for i in range(6) for sx in(-1,1)];X_,Y_=w(400,735);add(mesh('jetty',j,[wood]),(X_,Y_,0))
for x,y in((285,620),(345,615),(300,655)):put(mesh('grave',[box(0,0,-.3,.8,.2,1.4)],[stone]),x,y,.2)
if low:
    X_,Y_=w(790,790);add(mesh('door',[box(0,0,-.1,3.3,5.2,.26)]+[box(-1.08+i*.36,0,.16,.34,4.4,.07,1) for i in range(7)]+[box(0,s*1.4,.23,2.5,.32,.06,1) for s in(-1,1)]+[cyl(.9,.1,.23,.13,.13,.05,2,20),box(.9,.32,.27,.07,.6,.07,2)],[stone,wood,mat('brass',(.7,.45,.12),.25)]),(X_,Y_,z(X_,Y_)-.1),.35)
if mode in('nightboat','boat'):
    X_,Y_=w(505,835);boat=mesh('boat',[([(-2.6,0,.9),(-1.6,-.95,.75),(1.8,-1,.75),(2.1,1,.75),(-1.6,.95,.75),(-2,0,-.3),(1.6,-.6,-.3),(1.6,.6,-.3)],[(0,1,5),(1,2,6,5),(2,3,7,6),(3,4,5,7),(4,0,5),(0,4,3,2,1),(5,6,7)],0),box(.5,0,.75,1.5,1.2,1.2,1),box(.5,-.62,1.2,.9,.05,.45,2),box(.5,0,1.95,1.8,1.5,.1,0)],[red,white,win]);add(boat,(X_,Y_,0),.2)
# trees: leaf quads around blobs, shared meshes
def tree(seed,H,R,fruit=0):
    r=random.Random(seed);V=[];F=[];M=[]
    a,b_,_=cyl(0,0,-.4,.17,.08,H*.7,0,8);V+=a;F+=[list(f) for f in b_];M+=[0]*len(b_)
    bl=[(Vector((r.gauss(0,R*.42),r.gauss(0,R*.42),H*.72+r.gauss(0,R*.33))),R*r.uniform(.4,.65)) for _ in range(9)]
    for i in range(3800):
        ce,rad=r.choice(bl);d=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized();p=ce+d*rad*r.uniform(.75,1.05);u=d.cross(Vector((r.random(),r.random(),r.random()))).normalized();v=(d.cross(u)+d*r.uniform(-.8,.8)).normalized();s=r.uniform(.07,.13);k=len(V)
        V+=[tuple(p+u*s),tuple(p+v*s*.6),tuple(p-u*s),tuple(p-v*s*.6)];F.append([k,k+1,k+2,k+3]);M.append(2 if fruit and r.random()<.02 else 1)
    me=bpy.data.meshes.new('tree');me.from_pydata(V,[],F);[me.materials.append(m) for m in(wood,leaf[seed%3],red)];me.polygons.foreach_set('material_index',M);return me
leaf=[mat('leaf%d'%i,c,.6) for i,c in enumerate([(.055,.105,.02),(.085,.13,.028),(.035,.075,.022)])]
T=[tree(i,2.6+i%3*.5,1.25+i%2*.25) for i in range(6)];Ta=[tree(20+i,1.9,.95,1) for i in range(3)];Bu=[tree(40+i,.35,.5) for i in range(3)]
keep=[w(*v) for v in P.values()]+[w(x,y) for x,y in((380,415),(630,525),(680,335),(470,280),(270,275),(850,250),(885,262),(570,400),(430,500),(445,575),(545,590),(575,500),(330,400),(610,455),(415,370),(520,365),(725,420),(700,560),(345,500),(560,320))]
C=np.array([(random.uniform(-40,46),random.uniform(-30,30)) for _ in range(5200)]);dd=field(C);pp=np.min([seg(C,w(*a),w(*b)) for L_ in paths for a,b in zip(L_,L_[1:])],axis=0)
nt=0
for (x,y),d,pt in zip(C,dd,pp):
    if d<4.5 or pt<1.1:continue
    kd=min(math.hypot(x-a,y-b_) for a,b_ in keep);dens=noise.noise(Vector((x*.13,y*.13,1)));ox,oy=w(200,540)
    if kd>4 and dens>.12 and math.hypot(x-ox,y-oy)>7 and random.random()<.42:add(random.choice(T),(x,y,z(x,y)),random.random()*6,random.uniform(.7,1.25));nt+=1
    elif kd>2.6 and random.random()<.25:add(random.choice(Bu),(x,y,z(x,y)),random.random()*6,random.uniform(.5,1.2))
for i in range(5):
    for k in range(5):
        x,y=w(160+i*25+k*6,475+k*30)
        if math.hypot(x-w(200,540)[0],y-w(200,540)[1])>1.8:add(random.choice(Ta),(x,y,z(x,y)),random.random()*6,random.uniform(.85,1.1))
# rocks
ro=[]
for i in range(4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1);o=bpy.context.object;me=o.data
    for v in me.vertices:v.co*=1+.5*noise.fractal(v.co*1.3+Vector((i*7,0,0)),.9,2,4)
    me.materials.append(mat('rock%d'%i,(.16,.145,.125),bump='x'));ro.append(me);bpy.data.objects.remove(o)
for _ in range(420):
    a=random.choice(poly);x,y=a[0]+random.gauss(0,1.3),a[1]+random.gauss(0,1.3)
    if min(math.hypot(x-p[0],y-p[1]) for p in(w(400,740),w(720,720),w(780,780)))>7:add(random.choice(ro),(x,y,z(x,y)),random.random()*6,random.uniform(.12,.75)*(1.6 if x>30 else 1))
# light
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background']
if night:bg.inputs[0].default_value=(.010,.020,.045,1);bg.inputs[1].default_value=1.3
else:bg.inputs[0].default_value=(.42,.60,.85,1);bg.inputs[1].default_value=.75
s=bpy.data.lights.new('sun','SUN');s.energy=.32 if night else 4.2;s.color=(.6,.75,1) if night else (1,.88,.72);s.angle=.01;o=bpy.data.objects.new('sun',s);o.rotation_euler=(math.radians(52),0,math.radians(-48));col.objects.link(o)
if night:
    for k,e in dict(square=260,bakery=170,well=230,inn=230,school=150,mill=80,tower=90,jetty=110).items():
        l=bpy.data.lights.new(k,'POINT');l.energy=e;l.color=(1,.56,.22);l.shadow_soft_size=.2;x,y=w(*P[k]);o=bpy.data.objects.new(k,l);o.location=(x+.6,y-.4,max(z(x,y),.6)+2.1);col.objects.link(o)
cam=bpy.data.cameras.new('c');cam.lens=50;co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co
co.location=(3,-88,92);tg=Vector((3,-1.2,0));co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler();co.data.clip_end=2000
def shot(at,off,up,lens,fs):
    x,y=w(*at);zz=max(z(x,y),0 if not low else -1);tgv=Vector((x,y,zz+up));co.location=tgv+Vector(off);co.location.z=max(co.location.z,z(co.location.x,co.location.y)+.7);co.rotation_euler=(tgv-co.location).to_track_quat('-Z','Y').to_euler();cam.lens=lens;cam.dof.use_dof=True;cam.dof.focus_distance=(tgv-co.location).length;cam.dof.aperture_fstop=fs
if mode=='door':shot((790,790),(-4.5,-6.5,6.2),.2,36,.5)
if mode=='boat':shot((497,815),(11,-9,3.2),1.0,34,.12)
if mode=='well':shot((570,400),(-7,-3.6,1.9),1.2,34,.25)
r=sc.render;r.engine='CYCLES';r.resolution_x=W;r.resolution_y=W*3//4 if mode in('day','night','nightboat','low') else W*2//3;r.image_settings.file_format='PNG'
cy=sc.cycles;cy.samples=SPP;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=8;cy.sample_clamp_indirect=4
pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d in pr.devices:d.use=True
cy.device='GPU';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.9 if night else .45
bpy.context.view_layer.update();spots={}
for k,(x,y) in P.items():
    X_,Y_=w(x,y);v=world_to_camera_view(sc,co,Vector((X_,Y_,max(z(X_,Y_),.6))));spots[k]=[round(v.x*100,1),round((1-v.y)*100,1)]
json.dump(spots,open('isl/spots.json','w'));r.filepath=f'{__import__("os").getcwd()}/isl/{mode}-{W}.png'
print('built',round(time.time()-T0),'trees',nt,spots,flush=True);bpy.ops.render.render(write_still=True);print('DONE',mode,round(time.time()-T0),'s',flush=True)
