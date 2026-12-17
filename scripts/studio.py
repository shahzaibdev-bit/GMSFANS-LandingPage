"""Render the GMS loop, or export its model with blender -b -P scripts/studio.py -- web."""
import bpy, sys, math, os
from mathutils import Vector, Quaternion
from math import pi, sin, cos
from pathlib import Path
scene=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
folder=Path.cwd()/'.impeccable/review/supreme'
folder.mkdir(parents=True,exist_ok=True)
prefs=bpy.context.preferences.addons['cycles'].preferences
if 'web' not in args:
    prefs.compute_device_type='CUDA'
    prefs.get_devices()
    for device in prefs.devices:
        device.use=device.type=='CUDA'
scene.cycles.device='GPU' if 'cpu' not in args else 'CPU'
scene.cycles.samples=5
scene.render.film_transparent=True
scene.render.image_settings.color_mode="RGBA"
scene.cycles.use_denoising=True
scene.cycles.denoiser='OPENIMAGEDENOISE'
scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=1
scene.cycles.glossy_bounces=2
scene.render.use_persistent_data=True
scene.render.resolution_x=1200
scene.render.resolution_y=1100
scene.render.resolution_percentage=60 if 'preview' in args else 100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.compression=12
scene.render.fps=24
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
world=bpy.data.worlds.new('Studio')
world.color=(.00055,.00055,.0007)
scene.world=world

def mat(name,color,metal,rough,coat=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*color,1)),('Metallic',metal),('Roughness',rough),('Coat Weight',coat)]:
        b.inputs[k].default_value=v
    return m
ivory=mat('Pearl enamel',(.87,.865,.86),.12,.37,.12)
metal=mat('Champagne',(.95,.59,.23),1,.155,.1)
bronze=mat('Recesses',(.22,.017,.012),.7,.24)
black=mat('Obsidian',(.005,.005,.006),.1,.65)
steel=mat('Fasteners',(.52,.48,.41),1,.18)
def add(o,m,parent=None):
    o.data.materials.append(m)
    if parent:o.parent=parent
    return o
def empty(name):
    o=bpy.data.objects.new(name,None)
    scene.collection.objects.link(o)
    return o
hub=empty('Stationary spindle')
wheel=empty('Rotor')
def profile(name,points,m,parent=None):
    n=96 if 'web' in args else 192
    verts=[(r*cos(a*2*pi/n),r*sin(a*2*pi/n),z) for r,z in points for a in range(n)]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(points)-1) for i in range(n)]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    for poly in mesh.polygons:poly.use_smooth=True
    return add(obj,m,parent)
def ring(r,z,h,bevel,m):
    b=bevel
    profile('Trim',[(r-.03,z),(r-b,z),(r-b*.3,z+b*.26),(r,z+b),(r,z+h-b),(r-b*.3,z+h-b*.26),(r-b,z+h),(r-.03,z+h)],m)
profile('Canopy',[(0,.055),(.998,.055),(1,.068),(1,.14),(.996,.19),(.987,.215),(.961,.241),(.86,.292),(.695,.36),(.46,.423),(.32,.45),(.20,.466),(0,.47)],ivory)
profile('Shell',[(0,-.513),(.29,-.512),(.39,-.511),(.43,-.5),(.49,-.48),(.54,-.465),(.61,-.45),(.705,-.43),(.785,-.405),(.83,-.382),(.861,-.346),(.884,-.31),(.901,-.28),(.929,-.257),(.98,-.236),(.995,-.22),(1,-.189),(1,-.13),(.996,-.12),(.95,-.115),(0,-.115)],ivory)
ring(1.004,-.133,.064,.004,bronze)
ring(1.001,-.074,.14,.004,ivory)
ring(.428,-.528,.032,.005,metal)
wood=mat('Walnut',(.15,.016,.007),.02,.53,.04)
nodes=wood.node_tree.nodes
links=wood.node_tree.links
noise=nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value=3.6
noise.inputs['Detail'].default_value=6
vec=nodes.new('ShaderNodeVectorMath')
vec.operation='MULTIPLY'
vec.inputs[1].default_value=(2,16,1)
links.new(nodes.new('ShaderNodeTexCoord').outputs['Generated'],vec.inputs[0])
links.new(vec.outputs[0],noise.inputs['Vector'])
r=nodes.new('ShaderNodeValToRGB')
r.color_ramp.elements[0].color=(.035,.006,.003,1)
r.color_ramp.elements[1].color=(.24,.032,.007,1)
links.new(noise.outputs['Fac'],r.inputs[0])
links.new(r.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
profile('Badge',[(0,-.54),(.37,-.54),(.40,-.538),(.414,-.532),(.414,-.51),(0,-.51)],wood)
profile('Downrod',[(0,.436),(.093,.44),(.093,1.99),(0,1.99)],ivory)
profile('Crown',[(0,.36),(.56,.37),(.56,.51),(.52,.6),(.43,.71),(.29,.79),(.16,.81),(0,.81)],ivory)
ring(.18,.805,.105,.008,bronze)
profile('Cap',[(0,1.43),(.12,1.43),(.18,1.46),(.2,1.51),(.38,1.61),(.466,1.73),(.48,1.83),(.48,2.0),(0,2.0)],ivory)
ring(.481,1.86,.025,.003,bronze)
def rounded(name,loc,size,b,m,parent):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object
    o.name=name
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=o.modifiers.new('Edge','BEVEL')
    mod.width=b
    mod.segments=5
    o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return add(o,m,parent)
def bolt(loc,parent):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.048,location=loc)
    o=bpy.context.object
    o.scale.z=.5
    for p in o.data.polygons:p.use_smooth=True
    add(o,ivory,parent)
    rounded('slot',(loc[0],loc[1],loc[2]-.021),(.037,.008,.003),.001,black,parent)
for i in range(3):
    root=empty('Blade axis')
    root.parent=wheel
    root.rotation_euler=(.17,0,i*2*pi/3)
    root.location.z=.146
    rounded('Blade',(2.37,0,.026),(2.98,.84,.062),.03,ivory,root)
    rounded('Clamp',(1.04,0,.015),(.47,.755,.089),.038,ivory,root)
    for y in [-.225,.225]:bolt((1.17,y,-.038),root)

def box(name,loc,energy,width,height,color):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=energy
    data.shape='RECTANGLE'
    data.size=width
    data.size_y=height
    data.color=color
    o=bpy.data.objects.new(name,data)
    scene.collection.objects.link(o)
    point(o,loc)
    return o
def point(o,pos):
    o.location=pos
    o.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
key=box('Key',(3,-3,2),230,2.6,4,(1,.98,.97))
rim=box('Hair',(-3,2,1),520,4,1,(1,.92,.89))
strip=box('Reflection',(-4,-2,-1),172,.62,5,(1,.84,.69))
fill=box('Silk',(1,-2,-4),138,3,3,(1,.98,.96))
back=box('Edge',(1,2,-2),122,3,.45,(1,.8,.79))
camdata=bpy.data.cameras.new('Lens')
cam=bpy.data.objects.new('Camera',camdata)
scene.collection.objects.link(cam)
scene.camera=cam
camdata.lens=62
cam.rotation_mode='QUATERNION'
N=192
def frame(i):
    a=2*pi*i/N
    u=(1-cos(a))*.5
    dist=15.55-0.72*u
    elev=.46+.145*sin(a)+.21*u
    yaw=.32*sin(a)
    cam.location=Vector((sin(yaw)*cos(elev),-cos(yaw)*cos(elev),-sin(elev)))*dist
    target=Vector((.06*sin(a),0,.41-.33*u))
    cam.rotation_quaternion=(target-cam.location).to_track_quat('-Z','Y')@Quaternion((0,0,1),-.33+.14*sin(a))
    hub.rotation_euler.z=yaw
    wheel.rotation_euler.z=-.31+a+.24*sin(a)
    point(key,(3+1.4*sin(a),-3+1.25*cos(a),2.2))
    point(strip,(-3.3,-2.8-2.4*sin(a),-.7+1.7*cos(a)))
    point(fill,(1.55*cos(a),-2,-4))
    scene.render.filepath=str(folder/('%04d.png'%i))
    bpy.ops.render.render(write_still=True)
if 'web' in args:
    # Keep the spindle and rotor separate. The viewer recreates frame() in real time.
    bpy.ops.export_scene.gltf(
        filepath=str(Path.cwd()/'public/supreme-1020.glb'),
        export_format='GLB', export_apply=True, export_animations=False,
        export_lights=False, export_cameras=False, export_texcoords=False,
        export_materials='EXPORT', export_yup=True,
    )
else:
    for i in ([0,48,96,144] if 'preview' in args else range(N)):
        frame(i)
