"""Skeleton, skin weights and animations. python rig.py <work dir> -> raptor.blend, raptor.glb
Rest pose = sculpt pose, so the game's own part joints keep working on the same mesh."""
import sys, json, numpy as np, bpy
from mathutils import Vector, Matrix, Quaternion
from math import sin, cos, pi, radians as rad, atan2, acos
from sculpt import *
from anim import run, idle, bite, roar, hit
W = sys.argv[1]; FAST = '--no-glb' in sys.argv; L = np.load(W+'/game.npz'); V, V0, T, kind, nskin, ebone = L['V'], L['V0'], L['tri'], L['kind'], int(L['nskin']), L['ebone']
B = {}                                                       # name: (parent, head, tail, radius) in game axes
def b(n, p, h, t, r): B[n] = (p, np.array(h, float), np.array(t, float), r)
b('hips', None, (0,1.07,-.10), (0,1.07,-.32), .15); b('spine1', 'hips', (0,1.07,-.10), (0,1.05,.18), .15); b('spine2', 'spine1', (0,1.05,.18), (0,1.05,.44), .15); b('chest', 'spine2', (0,1.05,.44), NECK[0], .14)
for i in range(4): b(f'neck{i+1}', 'chest' if i == 0 else f'neck{i}', NECK[i], NECK[i+1], (.11,.085,.075,.065)[i])
b('head', 'neck4', NECK[4], (0,1.455,1.69), .07); b('jaw', 'head', JAW_PIV, (0,1.300,1.64), .03)
tl = [(0,1.07,-.32),(0,1.07,-.62),(0,1.075,-.92),(0,1.088,-1.25),(0,1.105,-1.60),(0,1.118,-1.95),(0,1.115,-2.35),(0,1.08,-2.82)]
for i in range(7): b(f'tail{i+1}', 'hips' if i == 0 else f'tail{i}', tl[i], tl[i+1], (.13,.10,.08,.055,.035,.022,.012)[i])
for s, n in ((1, '.L'), (-1, '.R')):
    m = lambda p: (p[0]*s, p[1], p[2])
    b('thigh'+n, 'hips', m(HIP), m(KNEE), .12); b('shin'+n, 'thigh'+n, m(KNEE), m(ANKLE), .05); b('foot'+n, 'shin'+n, m(ANKLE), m(MTP), .03)
    b('toe3'+n, 'foot'+n, m(TOES[0][0]), m(TOES[0][3]), .025); b('toe4'+n, 'foot'+n, m(TOES[1][0]), m(TOES[1][3]), .022); b('toe2'+n, 'foot'+n, m(TOE2[0]), m(TOE2[2]), .02)
    b('upperarm'+n, 'chest', m(SHO), m(ELB), .045); b('forearm'+n, 'upperarm'+n, m(ELB), m(WRI), .03); b('hand'+n, 'forearm'+n, m(WRI), m(HAND), .02)
    for i, f in enumerate(FING): b(f'finger{i+1}'+n, 'hand'+n, m(f[0]), m(f[2]), .012)
names = list(B); ix = {n: i for i, n in enumerate(names)}
# ---- weights: distance to each bone's flesh, then smoothed over the mesh ----
def cap(P, h, t, r): d = t-h; k = np.clip((P-h)@d/(d@d), 0, 1); return np.linalg.norm(P-h-k[:, None]*d, axis=1)-r
P = V0[:nskin]; D = np.stack([cap(P, *B[n][1:]) for n in names], 1); x, y, z = P.T
for i, n in enumerate(names):
    if n.endswith('.L'): D[x < 0, i] = 9
    if n.endswith('.R'): D[x > 0, i] = 9
    if n[:5] in ('thigh',): D[:, i] += np.clip((y-1.02)*1.2, 0, .3)
    if n[:3] in ('upp',): D[np.abs(x) < .06, i] += .1
up = np.interp(z, [1.10, 1.165, 1.27, 1.38, 1.50, 1.64], [1.425, 1.424, 1.412, 1.398, 1.385, 1.37]); inh = z > 1.125
D[inh & (y > up), ix['jaw']] = 9; D[inh & (y <= up), ix['head']] += np.where(z[inh & (y <= up)] > 1.18, 9, .02); D[~inh, ix['jaw']] += .05
Wt = np.exp(-np.maximum(D-D.min(1)[:, None], 0)/.016); Wt /= Wt.sum(1)[:, None]
import scipy.sparse as sp
sk = T[kind == 0]; e = np.vstack([sk[:, :2], sk[:, 1:], sk[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (nskin,)*2).tocsr(); A = ((A+A.T) > 0).astype(float); A = sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A
face = (z > 1.14); 
for _ in range(6): N_ = .5*Wt+.5*(A@Wt); Wt = np.where(face[:, None], Wt, N_)
for _ in range(2): Wt = np.where((face & (z < 1.22))[:, None], .5*Wt+.5*(A@Wt), Wt)
WA = np.zeros((len(V), len(names))); WA[:nskin] = Wt
for i, n in enumerate(ebone): WA[nskin+i, ix[str(n)]] = 1
from shape import warp
for n in names: p, h, t, r = B[n]; B[n] = (p, *warp(np.stack([h, t])), r)      # joints follow the proportions
o4 = np.argsort(-WA, 1)[:, :4]; w4 = np.take_along_axis(WA, o4, 1); w4 /= w4.sum(1)[:, None]
np.savez(W+'/skin.npz', idx=o4, w=w4, names=names, parent=[ix.get(B[n][0], -1) for n in names], head=[B[n][1] for n in names], tail=[B[n][2] for n in names])
# ---- Blender objects ----
g2b = lambda p: Vector((p[0], -p[2], p[1])); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.fps = 30
me = bpy.data.meshes.new('Raptor'); me.vertices.add(len(V)); me.vertices.foreach_set('co', np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).ravel().astype('f')); me.loops.add(T.size); me.loops.foreach_set('vertex_index', T.ravel().astype('i')); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(len(T))*3); me.update(); me.uv_layers.new(name='UVMap').uv.foreach_set('vector', L['uv'].ravel().astype('f')); me.shade_smooth()
ob = bpy.data.objects.new('Raptor', me); S.collection.objects.link(ob); ob.shadow_terminator_geometry_offset = .1; ob.shadow_terminator_shading_offset = .15; ar = bpy.data.armatures.new('Skeleton'); ao = bpy.data.objects.new('Skeleton', ar); S.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
for n in names:
    p, h, t, r = B[n]; q = ar.edit_bones.new(n); q.head = g2b(h); q.tail = g2b(t); d = (q.tail-q.head).normalized(); q.align_roll(Vector((1, 0, 0)).cross(d)); q.parent = ar.edit_bones[p] if p else None
bpy.ops.object.mode_set(mode='OBJECT'); ob.parent = ao; mod = ob.modifiers.new('Skeleton', 'ARMATURE'); mod.object = ao
for i, n in enumerate(names):
    g = ob.vertex_groups.new(name=n); m = o4 == i; vi, sl = np.where(m)
    for w in np.unique(np.round(w4[m], 3)):
        if w > .002: g.add(vi[np.round(w4[vi, sl], 3) == w].tolist(), float(w), 'REPLACE')
mat = bpy.data.materials.new('Raptor'); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']; me.materials.append(mat)
def tex(f, cs): f = f.replace('.png', '.jpg') if not FAST else f; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{W}/{f}'); t.image.colorspace_settings.name = cs; return t.outputs[0]
from pathlib import Path
if Path(W+'/tangent.jpg').exists(): nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex('tangent.jpg', 'Non-Color'), nm.inputs['Color']); nt.links.new(nm.outputs[0], bs.inputs['Normal'])
nt.links.new(tex('albedo.png', 'sRGB'), bs.inputs['Base Color']); nt.links.new(tex('rough.png', 'Non-Color'), bs.inputs['Roughness'])
# ---- animation: every pose is given as rotations about the game's x (nod), y (turn) and z (roll) axis ----
PB = ao.pose.bones; [setattr(q, 'rotation_mode', 'QUATERNION') for q in PB]; RM = {n: ar.bones[n].matrix_local.to_3x3() for n in names}
AX = {'x': Vector((1, 0, 0)), 'y': Vector((0, 0, 1)), 'z': Vector((0, -1, 0))}
def rot(n, **a):
    q = Quaternion(); 
    for k in 'zyx':
        if k in a: q = Quaternion(AX[k], a[k])@q
    m = RM[n]; return (m.inverted()@q.to_matrix()@m).to_quaternion()
def key(f, R, loc=(0, 0, 0)):
    for n in names: PB[n].rotation_quaternion = rot(n, **R.get(n, {})); PB[n].keyframe_insert('rotation_quaternion', frame=f)
    PB['hips'].location = RM['hips'].inverted()@Vector((loc[0], -loc[2], loc[1])); PB['hips'].keyframe_insert('location', frame=f)
def action(name, n, fn, step=1):
    a = bpy.data.actions.new(name); a.use_fake_user = True; ao.animation_data_create(); ao.animation_data.action = a
    for f in range(0, n+1, step): key(f, *fn(f/n))
    ao.animation_data.action = None; tr = ao.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, a); tr.mute = True
if __name__ == '__main__':
    action('Lauf', 16, run); action('Ruhe', 120, idle, 4); action('Biss', 26, bite); action('Schrei', 60, roar); action('Treffer', 18, hit)
    [setattr(q, 'rotation_quaternion', Quaternion()) for q in PB]; PB['hips'].location = (0, 0, 0); S.frame_set(0); bpy.ops.wm.save_as_mainfile(filepath=W+'/raptor.blend')
    if not FAST: bpy.ops.export_scene.gltf(filepath=W+'/raptor.glb', export_format='GLB', export_animation_mode='NLA_TRACKS', export_image_format='JPEG', export_jpeg_quality=88, export_yup=True)
    print('bones', len(names), 'tris', len(T))
