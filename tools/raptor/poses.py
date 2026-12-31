"""Contact sheet of animation poses: python poses.py <work dir> <out prefix> <action:frame,...> [w h samples view]"""
import sys, bpy
from mathutils import Vector
W, out, L = sys.argv[1:4]; w, h, s = [int(v) for v in sys.argv[4:7]] if len(sys.argv) > 6 else (480, 270, 6); view = sys.argv[7] if len(sys.argv) > 7 else 'side'
bpy.ops.wm.open_mainfile(filepath=W+'/raptor.blend'); S = bpy.context.scene; ao = bpy.data.objects['Skeleton']; [setattr(t, 'mute', True) for t in ao.animation_data.nla_tracks]
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; g = wd.node_tree.nodes['Background']; g.inputs[0].default_value = (.50,.62,.80,1); g.inputs[1].default_value = .75
l = bpy.data.lights.new('s', 'SUN'); l.energy = 4.6; l.angle = .03; l.color = (1,.93,.82); lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.75,.45,.7); S.collection.objects.link(lo)
gm = bpy.data.meshes.new('g'); gm.from_pydata([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)], [], [(0,1,2,3)]); go = bpy.data.objects.new('g', gm); S.collection.objects.link(go); mm = bpy.data.materials.new('g'); mm.use_nodes = True; mm.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.20,.19,.16,1); gm.materials.append(mm)
VW = {'side': ((7,.45,1.15),(0,.45,.80),52), 'q': ((3.6,-5.2,1.5),(0,0,.85),50)}; p, q, f = VW[view]
S.render.engine = 'CYCLES'; S.cycles.samples = s; S.cycles.use_denoising = True; S.render.use_persistent_data = True; S.render.resolution_x, S.render.resolution_y = w, h; S.view_settings.view_transform = 'AgX'; c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); S.collection.objects.link(co); S.camera = co; co.location = p; co.rotation_euler = (Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler(); c.lens = f
for i, a in enumerate(L.split(',')): n, fr = a.split(':'); ao.animation_data.action = bpy.data.actions[n]; S.frame_set(int(fr)); S.render.filepath = f'{out}{i:03d}.png'; bpy.ops.render.render(write_still=True)
