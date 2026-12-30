# Where everybody's joints are off duty, and what moves with what, for joint.py. The words are explained there. Read off the shapes from the front and from above.
# scale: so that their shoulders are as high off the ground as they are in armour. longer: worked out in joint.py, so their hands reach just as far as they do in armour (reach) and both get to a rifle
import numpy as np
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
WHO = {
    'rae': dict(scale=1.72, reach=.340, shoulder=(.088, .205), elbow=(.17, .2), wrist=(.262, .196), palm=(.288, .197), fingers=(.308, .328), thumb=(.058, .306, .197), hip=(.055, -.03), knee=(.08, -.2), ankle=(.095, -.385), neck=.262),
    'freddie': dict(scale=1.8, reach=.357, shoulder=(.085, .2), elbow=(.17, .192), wrist=(.262, .187), palm=(.3, .19), fingers=(.31, .335), thumb=(-.022, .322, .18), hip=(.05, -.03), knee=(.07, -.21), ankle=(.08, -.395), neck=.284),
    'beatrix': dict(scale=1.75, reach=.371, shoulder=(.075, .185), elbow=(.168, .183), wrist=(.268, .183), palm=(.298, .183), fingers=(.308, .33), thumb=(.054, .31, .184), hip=(.05, -.03), knee=(.075, -.215), ankle=(.085, -.39), neck=.238),
    'doug': dict(scale=1.93, reach=.364, shoulder=(.105, .197), elbow=(.19, .19), wrist=(.275, .18), palm=(.308, .178), fingers=(.325, .352), thumb=(.012, .322, .186), hip=(.06, -.03), knee=(.082, -.215), ankle=(.09, -.385), neck=.262, start=.12),
    'robin': dict(scale=1.81, reach=.367, shoulder=(.08, .168), elbow=(.17, .165), wrist=(.268, .165), palm=(.29, .168), fingers=(.3, .322), thumb=(.03, .316, .168), hip=(.055, -.03), knee=(.075, -.215), ankle=(.09, -.385), neck=.24),
    'jensen': dict(scale=1.76, reach=.388, shoulder=(.082, .21), elbow=(.166, .205), wrist=(.258, .2), palm=(.286, .198), fingers=(.3, .328), thumb=(.04, .315, .2), hip=(.05, -.03), knee=(.075, -.21), ankle=(.085, -.38), neck=.272),
    'gregor': dict(scale=1.9, reach=.347, shoulder=(.118, .225), elbow=(.205, .195), wrist=(.286, .168), palm=(.315, .165), fingers=(.325, .348), thumb=(.002, .335, .172), hip=(.07, -.03), knee=(.085, -.22), ankle=(.1, -.385), neck=.297, start=.14),
    'willow': dict(scale=1.85, reach=.364, shoulder=(.085, .175), elbow=(.165, .168), wrist=(.255, .162), palm=(.28, .16), fingers=(.295, .32), thumb=(.044, .31, .166), hip=(.05, -.03), knee=(.07, -.23), ankle=(.08, -.39), neck=.236),
}
NONE = lambda y: y > 9
def head(nk, y, m, hair, extra=()):   # hair (and what's in it) goes with the head, skin turns into neck, and collars stay where they are
    return np.where(hair, 1, np.where(m('skin'), sm(nk - .02, nk + .014, y), np.where(m(*extra) & (y > nk + .01) if extra else NONE(y), 1, np.where(y > nk + .07, 1, 0))))
def rae(x, ax, y, z, m, P): return np.where(m('hair'), sm(.12, .27, y), head(.262, y, m, NONE(y))), NONE(y), NONE(y), {}      # the two long locks are fixed to her head at the top and lie on her chest at the bottom
def freddie(x, ax, y, z, m, P): return head(.284, y, m, m('hair') & (y > .24)), NONE(y), NONE(y), {}
def beatrix(x, ax, y, z, m, P): return head(.238, y, m, m('hair') & (y > .2)), NONE(y), NONE(y), {}
def doug(x, ax, y, z, m, P): return head(.262, y, m, m('hair', 'dark') & (y > .25)), NONE(y), NONE(y), {}
def robin(x, ax, y, z, m, P): up = m('hair') & (y > .432) & (ax > .022); return head(.24, y, m, m('hair') & (y > .19)), NONE(y), NONE(y), {}
def jensen(x, ax, y, z, m, P): return head(.272, y, m, m('hair') & (y > .24)), NONE(y), NONE(y), {}
def gregor(x, ax, y, z, m, P): return head(.297, y, m, m('hair') & (y > .25)), NONE(y), NONE(y), {}
def willow(x, ax, y, z, m, P): return np.where(m('hair') & (y < .28), sm(.14, .26, y), head(.236, y, m, m('hair'), ('dark', 'yellow', 'red', 'metal'))), NONE(y), NONE(y), {}
# anything loose from the belt down: (how high it starts, how high it's all loose)
SKIRT = {'beatrix': (-.02, -.02), 'jensen': (.03, .02), 'willow': (-.05, .005)}
# Willow's coat and legs came as one piece: what's outside her legs is coat
def outer_willow(x, y, z):
    ax = np.abs(x); cx = np.interp(y, [-.27, -.2, -.1], [.053, .046, .046]); leg = np.hypot(ax - cx, z - .037); return (y < .012) & (y > -.292) & np.where(y < -.1, leg > np.interp(y, [-.14, -.1], [.049, .058]), (x / .108) ** 2 + ((z - .02) / .074) ** 2 > 1)
OUTER = {'willow': outer_willow}
