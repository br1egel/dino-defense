// What sets the wildlife apart. hp, scale and reward; props: joints for the shader; body: height of the trunk for blasts; ball: head (z, y, r) and trunk (y, r) for turrets;
// rest: chest, hips, half width, side height and back of the ragdoll with their radii; wide: half width against walls; bite: start and length of the attack clip; float: depth of the feet below the surface, deep: water it needs
const WILD = {
  10: { file: "para", mesh: buildParaMesh, hp: 480, scale: [2.75, 0.3], pay: [260, 55, 58], dot: 4, body: 1.1, kick: 0.30, wide: 0.24, bite: [0.15, 0.87], snd: { n: "para", g: 0.85, ref: 24, w: 0.6, gap: 0.5, v: 0.07 }, ball: [1.0, 1.1, 0.15, 0.85, 0.36],
    props: { hipX: 0.17, hipY: 0.82, neckY: 0.85, neckZ: 0.50, legZ: 0.34, girth: 0.21, rough: 0.64, rim: [1.0,0.95,0.75] }, rest: [[0,0.82,0.38],[0,0.88,-0.40],0.21,0.90,[0,0.98,0]], rad: [0.17,0.23,0.06,0.09] },
  11: { file: "stego", mesh: buildStegoMesh, hp: 950, scale: [2.4, 0.25], pay: [420, 90, 95], dot: 4.2, body: 1.5, kick: 0.16, wide: 0.36, bite: [0, 1.25], snd: { n: "stego", g: 0.8, ref: 18, w: 0.35, gap: 0.4, v: 0.08 }, ball: [1.08, 0.5, 0.13, 0.88, 0.46],
    props: { hipX: 0.25, hipY: 0.82, neckY: 0.60, neckZ: 0.58, legZ: 0.38, girth: 0.33, rough: 0.67, rim: [1.0,0.9,0.7] }, rest: [[0,0.72,0.38],[0,0.84,-0.40],0.33,0.88,[0,1.0,-0.1]], rad: [0.25,0.30,0.08,0.12] },
  12: { file: "croc", mesh: buildCrocMesh, hp: 420, scale: [1.65, 0.25], pay: [300, 60, 64], dot: 3, body: 0.5, kick: 0.40, wide: 0.24, bite: [0.05, 0.75], float: 0.40, deep: 0.55, snd: { n: "croc", g: 0.8, ref: 13, w: 0.2, gap: 0.4, v: 0.08 }, ball: [1.3, 0.33, 0.12, 0.31, 0.25],
    props: { hipX: 0.20, hipY: 0.40, neckY: 0.33, neckZ: 0.70, legZ: 0.47, girth: 0.30, rough: 0.55, rim: [0.9,1.0,0.8] }, rest: [[0,0.30,0.45],[0,0.30,-0.45],0.24,0.32,[0,0.42,0]], rad: [0.15,0.16,0.05,0.05] },
  13: { file: "plesio", mesh: buildPlesioMesh, hp: 680, scale: [1.95, 0.25], pay: [420, 85, 90], dot: 4, body: 0.6, kick: 0.28, wide: 0.26, bite: [0, 2.0], float: 0.38, deep: 1.15, snd: { n: "plesio", g: 0.85, ref: 22, w: 0.6, gap: 0.5, v: 0.06 }, ball: [1.55, 1.1, 0.13, 0.31, 0.28],
    props: { hipX: 0.20, hipY: 0.40, neckY: 0.32, neckZ: 0.66, legZ: 0.43, girth: 0.28, rough: 0.42, rim: [0.8,0.95,1.05] }, rest: [[0,0.31,0.45],[0,0.30,-0.45],0.26,0.32,[0,0.44,0]], rad: [0.14,0.16,0.05,0.05] }
};
for (const k in WILD) WILD[k].props.metal = 0;
