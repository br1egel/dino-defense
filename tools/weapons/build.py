"""python build.py <output weapons.js> [name,...]   builds the weapons; without names all of them. Data of single weapons is kept in W/"""
import sys, json, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, guns
ORDER = ['shotgun', 'minigun', 'rocket', 'flame', 'tesla', 'void', 'railgun', 'nuke', 'orbital', 'grenade', 'cryo']
tmp = os.environ.get('W', '/tmp/weapons'); os.makedirs(tmp, exist_ok=True)
for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ORDER):
    t = time.time(); kit.reset(); getattr(guns, n)(); d = kit.export(n, 1024); json.dump(d, open(f'{tmp}/{n}.json', 'w')); print(n, round(time.time()-t, 1), 's', flush=True)
D = {n: json.load(open(f'{tmp}/{n}.json')) for n in ORDER if os.path.exists(f'{tmp}/{n}.json')}
open(sys.argv[1], 'w').write('// weapons, built by tools/weapons\nwindow.TK_WEAPONS=' + json.dumps(D, separators=(',', ':')) + ';\n'); print('MB', round(os.path.getsize(sys.argv[1])/1e6, 2))
