#!/usr/bin/env python3
"""Lays out the gatehouse from rooms and doors, and writes data/raids/gatehouse.json."""
import json, os
W, H = 30, 44            # one row of rock all round, which is off the edge of the screen
g = [['#' if x in (0, W-1) or y in (0, H-1) else ',' for x in range(W)] for y in range(H)]
def box(x0, y0, x1, y1, c):
    for y in range(y0, y1+1):
        for x in range(x0, x1+1): g[y][x] = c
def room(x0, y0, x1, y1): box(x0, y0, x1, y1, '.')
# The building: walls from (4,4) to (25,38).
box(4, 4, 25, 38, '#')
room(5, 5, 12, 13)      # barracks
room(14, 5, 16, 13)     # back passage
room(18, 5, 24, 13)     # treasure room
room(5, 15, 15, 25)     # mess hall
room(17, 15, 24, 25)    # kitchen
room(5, 27, 10, 37)     # guard room
room(12, 27, 18, 37)    # front hall
room(20, 27, 24, 37)    # store
doors = {
  'front gate':   (14, 38, 15, 38, '+'),
  'side door':    (25, 31, 25, 32, '+'),
  'back door':    (14, 4, 15, 4, '='),
  'cracked wall': (4, 19, 4, 20, '%'),
  'hall-mess':    (13, 26, 14, 26, '+'),
  'hall-guard':   (11, 32, 11, 33, '+'),
  'hall-store':   (19, 29, 19, 30, '+'),
  'store-kitchen':(21, 26, 22, 26, '+'),
  'kitchen-mess': (16, 20, 16, 21, '+'),
  'kitchen-vault':(20, 14, 21, 14, '+'),
  'mess-passage': (14, 14, 15, 14, '+'),
  'passage-bunks':(13, 9, 13, 10, '+'),
  'passage-vault':(17, 7, 17, 8, '='),
  'bunks-mess':   (7, 14, 8, 14, '+'),
}
for x0, y0, x1, y1, c in doors.values(): box(x0, y0, x1, y1, c)
for x0, y0, x1, y1 in [(4, 29, 4, 31), (25, 18, 25, 20), (7, 4, 9, 4), (8, 38, 9, 38)]: box(x0, y0, x1, y1, 'W')
# Things to hide behind: tables, stoves, shelves, bunks.
for x0, y0, x1, y1 in [(8, 18, 9, 21), (12, 23, 13, 23), (19, 17, 20, 17), (23, 23, 24, 24), (5, 5, 5, 6), (10, 12, 11, 12), (5, 36, 6, 37),
                       (13, 34, 13, 34), (17, 34, 17, 34), (24, 27, 24, 28), (20, 36, 21, 36), (18, 12, 18, 13), (24, 5, 24, 6)]: box(x0, y0, x1, y1, 'o')
rows = [''.join(r) for r in g]
# Doors are numbered along each row from the top, with cracked walls last.
order = []
for y in range(H):
    for x in range(W):
        for name, (x0, y0, x1, y1, c) in doors.items():
            if c != '%' and (x, y) == (x0, y0): order.append(name)
locked = [order.index('back door'), order.index('passage-vault')]
# Where guards can be: [x, y, the way they face, what suits the place]
rooms = {
  'hall':     {'most': 3, 'spots': [[13, 29, 90, 'any'], [17, 29, 90, 'any'], [15, 32, 90, 'big'], [13, 36, 0, 'any'], [17, 36, 180, 'any'], [16, 28, 180, 'far']]},
  'guard':    {'most': 3, 'spots': [[6, 28, 60, 'any'], [9, 30, 180, 'far'], [6, 33, 0, 'any'], [9, 36, 270, 'any'], [8, 32, 0, 'big']]},
  'store':    {'most': 2, 'spots': [[21, 28, 90, 'any'], [23, 31, 180, 'any'], [22, 34, 270, 'any'], [21, 37, 0, 'far']]},
  'mess':     {'most': 4, 'spots': [[6, 17, 90, 'any'], [11, 17, 180, 'any'], [11, 20, 180, 'any'], [7, 23, 0, 'any'], [14, 18, 180, 'far'], [10, 24, 90, 'big'], [6, 25, 270, 'far']]},
  'kitchen':  {'most': 2, 'spots': [[18, 16, 90, 'any'], [22, 17, 180, 'any'], [19, 22, 0, 'any'], [23, 21, 180, 'far']]},
  'bunks':    {'most': 3, 'spots': [[7, 6, 90, 'any'], [11, 6, 180, 'any'], [6, 10, 0, 'any'], [11, 9, 0, 'far'], [8, 12, 270, 'any']]},
  'passage':  {'most': 1, 'spots': [[15, 7, 90, 'any'], [15, 12, 270, 'any']]},
  'treasure': {'most': 2, 'must': 'big', 'spots': [[21, 10, 90, 'big'], [23, 12, 180, 'far'], [19, 6, 90, 'any']]},
}
data = {
  'name': 'The Gatehouse', 'raid': True, 'area': 'warren', 'depth': 1, 'start_facing_deg': 270, 'rows': rows, 'locked': locked,
  'flags': [['Front gate', 14, 41, 270], ['Side door', 27, 34, 180], ['Back door', 14, 2, 90], ['Cracked wall', 2, 22, 0]],
  'treasure': [21, 7],
  'rooms': rooms,
  # Somebody walks each of these, from end to end and back.
  'beats': [[[14, 20], [6, 24]], [[15, 12], [15, 6]], [[18, 23], [23, 16]], [[15, 29], [15, 36]]],
}
out = os.path.join(os.path.dirname(__file__), '..', 'data', 'raids', 'gatehouse.json')
json.dump(data, open(out, 'w'), indent=1)
print('\n'.join(rows)); print(order)
