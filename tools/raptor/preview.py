"""Quick clay render: python preview.py mesh.npz out.png view[,view] [w h samples]"""
import sys, numpy as np, bpy
from mathutils import Vector
d = np.load(sys.argv[1]); P, T = d['P'], d['T']
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
me = bpy.data.meshes.new('m'); B = np.stack([P[:,0], -P[:,2], P[:,1]], 1); me.vertices.add(len(B)); me.vertices.foreach_set('co', B.ravel().astype('f'))
me.loops.add(T.size); me.loops.foreach_set('vertex_index', T.ravel()); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(len(T))*3); me.update(); me.validate(); me.shade_smooth()
o = bpy.data.objects.new('m', me); S.collection.objects.link(o)
m = bpy.data.materials.new('c'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.42,.38,.33,1); b.inputs['Roughness'].default_value = .5; me.materials.append(m)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5,.6,.75,1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
l = bpy.data.lights.new('s', 'SUN'); l.energy = 4; l.angle = .05; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, .35, .9); S.collection.objects.link(lo)
V = {'side': ((6,.6,1.0),(0,.6,.85),50), 'head': ((1.6,-2.3,1.62),(0,-1.36,1.44),85), 'front': ((1.8,-5,1.5),(0,-.2,.85),50), 'foot': ((1.2,-1.5,.6),(.2,0,.2),60), 'headside': ((2.2,-1.36,1.46),(0,-1.36,1.46),85), 'back': ((3.2,3.8,2.2),(0,.2,.9),50), 'arm': ((1.7,-1.6,1.0),(.1,-.6,.85),60)}
S.render.engine = 'CYCLES'; S.cycles.samples = int(sys.argv[6]) if len(sys.argv) > 6 else 12; S.cycles.use_denoising = True
S.render.resolution_x = int(sys.argv[4]) if len(sys.argv) > 4 else 900; S.render.resolution_y = int(sys.argv[5]) if len(sys.argv) > 5 else 520; S.view_settings.view_transform = 'Standard'
c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); S.collection.objects.link(co); S.camera = co
for v in sys.argv[3].split(','):
    p, t, f = V[v]; co.location = p; co.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); c.lens = f; S.render.filepath = sys.argv[2].replace('.png', f'-{v}.png'); bpy.ops.render.render(write_still=True)
