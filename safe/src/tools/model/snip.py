# step 3d for somebody off duty: python3 snip.py rae      cuts off things Meshy made up that aren't in the approved picture. Reads and writes <who>-off-mid.npz and -mesh.glb. After skull.py, and only needed for people in the list
import sys, os, numpy as np, trimesh; S = os.path.dirname(os.path.abspath(__file__)) + '/../../../art/models/'
def rae(V): x, y, z = V.T; m = (y > -.38) & (y < -.325) & (z < -.0905); V[m, 2] = -.0905 + (z[m] + .0905) * .02      # her ankle straps had long loops sticking out behind, like spurs
WHO = dict(rae=rae)
for who in sys.argv[1:]:
    f = S + who + '-off-mid.npz'; d = dict(np.load(f)); d['V'] = np.array(d['V']); WHO[who](d['V']); np.savez(f, **d); f = S + who + '-off-mesh.glb'; m = trimesh.load(f, process=False, force='mesh'); V = np.array(m.vertices); WHO[who](V); trimesh.Trimesh(V, m.faces, process=False).export(f); print(who, 'snipped')
