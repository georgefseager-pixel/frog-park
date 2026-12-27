#!/usr/bin/env python3
"""Lays out the gatehouse from rooms and doors, and writes data/raids/gatehouse.json.

Two corridors cross in the middle, so a door left open can be seen from three rooms away."""
import json, os
W, H = 40, 50            # one row of rock all round, which is off the edge of the map
g = [['#' if x in (0, W-1) or y in (0, H-1) else ',' for x in range(W)] for y in range(H)]
def box(x0, y0, x1, y1, c):
    for y in range(y0, y1+1):
        for x in range(x0, x1+1): g[y][x] = c
def room(x0, y0, x1, y1): box(x0, y0, x1, y1, '.')
# The building: walls from (4,4) to (35,45).
box(4, 4, 35, 45, '#')
room(18, 5, 20, 44)     # the long corridor, from the front gate to the back door
room(5, 23, 34, 25)     # and the one that crosses it, a window at one end, a door at the other
room(5, 5, 16, 12)      # bunks
room(5, 14, 16, 21)     # armoury
room(22, 5, 34, 13)     # treasure room
room(22, 15, 34, 21)    # kitchen
room(5, 27, 16, 34)     # mess
room(5, 36, 16, 44)     # guard room
room(22, 27, 34, 44)    # great hall
doors = {
  'front gate':      (18, 45, 19, 45, '+'),
  'yard door':       (27, 45, 28, 45, '+'),
  'east door':       (35, 23, 35, 24, '+'),
  'back door':       (19, 4, 20, 4, '='),
  'cracked wall':    (4, 39, 4, 40, '%'),
  'guard-corridor':  (17, 40, 17, 41, '+'),
  'hall-corridor':   (21, 40, 21, 41, '+'),
  'mess-corridor':   (17, 30, 17, 31, '+'),
  'hall-corridor 2': (21, 30, 21, 31, '+'),
  'guard-mess':      (9, 35, 10, 35, '+'),
  'mess-cross':      (12, 26, 13, 26, '+'),
  'hall-cross':      (28, 26, 29, 26, '+'),
  'armoury-cross':   (7, 22, 8, 22, '+'),
  'kitchen-cross':   (31, 22, 32, 22, '+'),
  'armoury-corridor':(17, 17, 17, 18, '+'),
  'kitchen-corridor':(21, 17, 21, 18, '+'),
  'armoury-bunks':   (13, 13, 14, 13, '+'),
  'bunks-corridor':  (17, 8, 17, 9, '+'),
  'kitchen-vault':   (25, 14, 26, 14, '+'),
  'corridor-vault':  (21, 8, 21, 9, '='),
}
for x0, y0, x1, y1, c in doors.values(): box(x0, y0, x1, y1, c)
for x0, y0, x1, y1 in [(4, 23, 4, 25), (4, 29, 4, 31), (35, 17, 35, 19), (8, 4, 10, 4), (35, 35, 35, 37), (24, 45, 25, 45), (10, 45, 11, 45)]: box(x0, y0, x1, y1, 'W')
# Things to hide behind: crates, tables, stoves, shelves, bunks, pillars.
for x0, y0, x1, y1 in [(20, 36, 20, 36), (18, 28, 18, 28), (20, 13, 20, 13), (10, 25, 10, 25), (27, 23, 27, 23),
                       (5, 5, 6, 6), (5, 11, 6, 12), (11, 5, 12, 6), (9, 9, 10, 9),
                       (10, 16, 11, 19), (5, 14, 5, 16), (15, 21, 16, 21),
                       (24, 5, 25, 6), (33, 12, 34, 13), (29, 11, 30, 12),
                       (26, 18, 29, 18), (34, 15, 34, 16), (22, 21, 24, 21),
                       (8, 30, 11, 31), (5, 34, 6, 34), (16, 27, 16, 28),
                       (12, 39, 13, 40), (5, 43, 6, 44), (15, 36, 16, 36), (7, 38, 7, 38),
                       (25, 30, 26, 31), (30, 30, 31, 31), (25, 38, 26, 39), (30, 38, 31, 39), (33, 27, 34, 28), (22, 43, 23, 44), (28, 34, 28, 35), (32, 44, 33, 44)]: box(x0, y0, x1, y1, 'o')
rows = [''.join(r) for r in g]
# Doors are numbered along each row from the top, with cracked walls last.
order = []
for y in range(H):
    for x in range(W):
        for name, (x0, y0, x1, y1, c) in doors.items():
            if c != '%' and (x, y) == (x0, y0): order.append(name)
locked = [order.index('back door'), order.index('corridor-vault')]
# Where guards can be: [x, y, the way they face, what suits the place]
rooms = {
  'corridor': {'must': 'far', 'most': 4, 'spots': [[19, 6, 90, 'far'], [19, 22, 90, 'far'], [6, 24, 0, 'far'], [33, 24, 180, 'far'], [18, 35, 90, 'any'], [20, 27, 90, 'any'], [18, 14, 270, 'any']]},
  'hall':     {'must': 'any', 'most': 4, 'spots': [[27, 36, 0, 'any'], [24, 34, 180, 'any'], [29, 41, 0, 'big'], [32, 33, 90, 'any'], [24, 28, 90, 'far'], [33, 43, 270, 'far'], [28, 29, 180, 'any']]},
  'guard':    {'most': 3, 'spots': [[14, 38, 60, 'any'], [9, 41, 0, 'any'], [6, 37, 0, 'far'], [11, 43, 0, 'big'], [15, 43, 180, 'any']]},
  'mess':     {'most': 3, 'spots': [[7, 28, 90, 'any'], [13, 33, 0, 'any'], [6, 32, 0, 'far'], [14, 29, 0, 'any'], [9, 33, 90, 'big']]},
  'kitchen':  {'most': 2, 'spots': [[24, 16, 90, 'any'], [30, 16, 180, 'any'], [28, 20, 180, 'any'], [33, 20, 180, 'far']]},
  'armoury':  {'most': 3, 'spots': [[7, 18, 90, 'any'], [14, 15, 90, 'any'], [13, 20, 0, 'big'], [6, 20, 0, 'any'], [8, 15, 0, 'far']]},
  'bunks':    {'most': 3, 'spots': [[8, 6, 90, 'any'], [14, 6, 180, 'any'], [7, 9, 0, 'far'], [12, 11, 325, 'any'], [15, 11, 180, 'any']]},
  'treasure': {'most': 2, 'must': 'big', 'spots': [[28, 9, 180, 'big'], [32, 6, 180, 'far'], [32, 10, 135, 'any']]},
}
data = {
  'name': 'The Gatehouse', 'raid': True, 'area': 'warren', 'depth': 1, 'start_facing_deg': 270, 'rows': rows, 'locked': locked,
  'flags': [['Front gate', 18, 48, 270], ['Yard door', 27, 48, 270], ['East door', 37, 23, 180], ['Back door', 20, 2, 90], ['Cracked wall', 2, 40, 0]],
  'treasure': [28, 7],
  'rooms': rooms,
  # Somebody walks each of these, from end to end and back.
  'beats': [[[19, 38], [19, 10]], [[7, 24], [32, 24]], [[24, 42], [32, 29]], [[7, 29], [14, 33]], [[23, 19], [33, 17]]],
}
out = os.path.join(os.path.dirname(__file__), '..', 'data', 'raids', 'gatehouse.json')
json.dump(data, open(out, 'w'), indent=1)
print('\n'.join(rows)); print(order)
