class_name FloorBuilder
extends RefCounted
## Joins handmade rooms into a floor. The same seed always gives the same floor.
## This and the loot are the only places that use random numbers.

static var _floors: Array

var _rng := RandomNumberGenerator.new()
## For thin walls, puddles and mimics, so adding to those doesn't move the rooms about.
var _extra := RandomNumberGenerator.new()
var _spec: Dictionary
var _depth: int
var _unit: int
var _boss: String
var _grid: Vector2i
## Which room each unit belongs to, or -1 for rock.
var _taken: PackedInt32Array
## {piece, at (unit), cells (Rect2i of the inside)}
var _rooms: Array[Dictionary] = []
var _w: int
var _h: int
var _cells: PackedStringArray
## {a, b, at, sideways}
var _doors: Array[Dictionary] = []
## The first cell of each thin wall.
var _thin: Array[Vector2i] = []


## The recipe for a floor. Floors deeper than the list use the last one.
static func spec(depth: int) -> Dictionary:
	if _floors.is_empty():
		_floors = JSON.parse_string(FileAccess.get_file_as_string("res://data/floors.json"))
	return _floors[clampi(depth, 1, _floors.size()) - 1]


static func how_many() -> int:
	spec(1)
	return _floors.size()


## Everything FloorMap needs. Tries again until the rules in FloorRules are kept.
static func build(depth: int, seed_number: int, party: Array) -> Dictionary:
	for n in Tuning.i("floors", "tries"):
		var b := FloorBuilder.new()
		b._rng.seed = hash([seed_number, depth, n])
		b._extra.seed = hash([seed_number, depth, n, "extra"])
		var data := b._try(depth, party)
		if not data.is_empty() and FloorRules.problems(data).is_empty():
			return data
	push_error("No floor for seed %d, depth %d" % [seed_number, depth])
	return {}


func _try(depth: int, party: Array) -> Dictionary:
	_depth = depth
	_spec = spec(depth)
	_unit = Tuning.i("floors", "unit_cells")
	var sizes: Array = _spec["sizes"]
	var size: Array = _pick(sizes)
	_grid = Vector2i(int(size[0]), int(size[1]))
	_fill_grid()
	_draw_cells()
	if not _join_rooms():
		return {}
	return _furnish(party)


func _pick(from: Array) -> Variant:
	return from[_rng.randi_range(0, from.size() - 1)]


func _chance(pct: int) -> bool:
	return _rng.randi_range(0, 99) < pct


func _shuffled(from: Array, rng: RandomNumberGenerator = _rng) -> Array:
	var out := from.duplicate()
	for n in range(out.size() - 1, 0, -1):
		var k := rng.randi_range(0, n)
		var swap: Variant = out[n]
		out[n] = out[k]
		out[k] = swap
	return out


# --- Rooms -------------------------------------------------------------------------------

func _fill_grid() -> void:
	_taken.resize(_grid.x * _grid.y)
	_taken.fill(-1)
	_boss = _spec.get("boss", "")
	if _boss != "":
		for piece in Piece.all():
			if piece.boss == _boss:
				var it := piece.turned(_rng.randi_range(0, 7))
				_put(it, _rng.randi_range(0, _grid.x - it.size.x), _rng.randi_range(0, _grid.y - it.size.y))
	var used: Dictionary[String, bool] = {}
	var big := 0
	for y in _grid.y:
		for x in _grid.x:
			if _taken[y * _grid.x + x] >= 0 or _chance(Tuning.i("floors", "rock_pct")):
				continue
			for wanted: Piece in _shuffled(Piece.all()):
				if used.has(wanted.name) or wanted.boss != "" or wanted.area != "" and wanted.area != _spec.get("rooms", _spec["look"]):
					continue
				var piece := wanted.turned(_rng.randi_range(0, 7))
				if not _fits(piece, x, y):
					piece = piece.turned(1)
				if not _fits(piece, x, y):
					continue
				if piece.size.x * piece.size.y > 6:
					if big >= Tuning.i("floors", "big_rooms"):
						continue
					big += 1
				used[piece.name] = true
				_put(piece, x, y)
				break


func _put(piece: Piece, x: int, y: int) -> void:
	for uy in piece.size.y:
		for ux in piece.size.x:
			_taken[(y + uy) * _grid.x + x + ux] = _rooms.size()
	_rooms.append({"piece": piece, "cells": Rect2i(x * _unit + 1, y * _unit + 1, piece.size.x * _unit - 1, piece.size.y * _unit - 1)})


func _fits(piece: Piece, x: int, y: int) -> bool:
	if x + piece.size.x > _grid.x or y + piece.size.y > _grid.y:
		return false
	for uy in piece.size.y:
		for ux in piece.size.x:
			if _taken[(y + uy) * _grid.x + x + ux] >= 0:
				return false
	return true


func _draw_cells() -> void:
	_w = _grid.x * _unit + 1
	_h = _grid.y * _unit + 1
	_cells.resize(_w * _h)
	_cells.fill("#")
	for room in _rooms:
		var piece: Piece = room["piece"]
		var inside: Rect2i = room["cells"]
		for y in piece.rows.size():
			for x in piece.rows[y].length():
				var c := piece.rows[y][x]
				_cells[(inside.position.y + y) * _w + inside.position.x + x] = "." if c in ["m", "a", "k", "S"] else c


func _is_floor(c: Vector2i) -> bool:
	return c.x > 0 and c.y > 0 and c.x < _w and c.y < _h and not _cells[c.y * _w + c.x] in ["#", "o", "L"]


# --- Doors -------------------------------------------------------------------------------

func _join_rooms() -> bool:
	var choices: Dictionary[Vector2i, Array] = {}
	for y in range(1, _h - 1):
		for x in range(1, _w - 1):
			for sideways: bool in [false, true]:
				var pair := _door_pair(x, y, sideways)
				if pair.x >= 0:
					if not choices.has(pair):
						choices[pair] = []
					choices[pair].append([Vector2i(x, y), sideways])
	var pairs := _shuffled(choices.keys())
	var group: PackedInt32Array = range(_rooms.size())
	var needed: Dictionary[Vector2i, bool] = {}
	for pair: Vector2i in pairs:
		if group[pair.x] != group[pair.y]:
			var old := group[pair.y]
			for n in group.size():
				if group[n] == old:
					group[n] = group[pair.x]
			needed[pair] = true
	for n in group.size():
		if group[n] != group[0]:
			return false
	for pair: Vector2i in pairs:
		var spots: Array = _shuffled(choices[pair])
		# Doors that go round in a circle can be locked: there is always another way.
		_add_door(pair, spots[0], not needed.has(pair))
		if spots.size() >= Tuning.i("floors", "second_door_cells") and _chance(Tuning.i("floors", "second_door_pct")):
			for spot: Array in spots:
				var gap: Vector2i = (spot[0] - spots[0][0]).abs()
				if gap.x + gap.y >= _unit:
					_add_door(pair, spot, true)
					break
	if _boss != "":
		_add_boss_doors(choices)
	_add_thin_walls(choices)
	return true


## Cracked stretches of wall between neighbours, well away from the doors.
func _add_thin_walls(choices: Dictionary[Vector2i, Array]) -> void:
	for pair in choices:
		if _extra.randi_range(0, 99) >= Tuning.i("floors", "thin_wall_pct"):
			continue
		for spot: Array in _shuffled(choices[pair], _extra):
			var at: Vector2i = spot[0]
			var clear := true
			for other: Vector2i in _doors.map(func(d: Dictionary) -> Vector2i: return d["at"]) + _thin:
				var gap := (other - at).abs()
				clear = clear and gap.x + gap.y >= Tuning.i("floors", "thin_wall_gap_cells")
			if not clear:
				continue
			var along := Vector2i.DOWN if spot[1] else Vector2i.RIGHT
			for n in 2:
				_cells[(at.y + along.y * n) * _w + at.x + along.x * n] = "%"
			_thin.append(at)
			break


## The boss room is always room 0. It gets more doors until it has enough.
func _add_boss_doors(choices: Dictionary[Vector2i, Array]) -> void:
	var want := int(_spec["boss_doors"])
	var spots: Array = []
	for pair in choices:
		if pair.x == 0:
			for spot: Array in choices[pair]:
				spots.append([pair, spot])
	for item: Array in _shuffled(spots):
		var have := 0
		var clear := true
		for d in _doors:
			if d["a"] == 0:
				have += 1
				var gap: Vector2i = (d["at"] - item[1][0]).abs()
				clear = clear and gap.x + gap.y >= _unit
		if have >= want:
			return
		if clear:
			_add_door(item[0], item[1], true)


## The two rooms a two-cell doorway here would join, or (-1, -1).
func _door_pair(x: int, y: int, sideways: bool) -> Vector2i:
	var along := Vector2i.DOWN if sideways else Vector2i.RIGHT
	var across := Vector2i.RIGHT if sideways else Vector2i.DOWN
	var c := Vector2i(x, y)
	for n in 2:
		var at := c + along * n
		if _cells[at.y * _w + at.x] != "#":
			return Vector2i(-1, -1)
		for deep in 2:
			if not _is_floor(at - across * (deep + 1)) or not _is_floor(at + across * (deep + 1)):
				return Vector2i(-1, -1)
	var a := _room_at(c - across)
	var b := _room_at(c + across)
	return Vector2i(-1, -1) if a == b or a < 0 or b < 0 else Vector2i(mini(a, b), maxi(a, b))


func _room_at(c: Vector2i) -> int:
	for n in _rooms.size():
		if (_rooms[n]["cells"] as Rect2i).has_point(c):
			return n
	return -1


func _add_door(pair: Vector2i, spot: Array, spare: bool) -> void:
	var at: Vector2i = spot[0]
	var along := Vector2i.DOWN if spot[1] else Vector2i.RIGHT
	var iron := _chance(Tuning.i("floors", "iron_pct"))
	for n in 2:
		_cells[(at.y + along.y * n) * _w + at.x + along.x * n] = "=" if iron else "+"
	_doors.append({"a": pair.x, "b": pair.y, "at": at, "locked": iron and spare and _chance(Tuning.i("floors", "locked_pct"))})


# --- What's in the rooms --------------------------------------------------------------------

func _furnish(party: Array) -> Dictionary:
	var ends := _furthest_rooms()
	var corner := _room_for_four(ends[0])
	if corner.x < 0:
		return {}
	for n in 4:
		var c := corner + Vector2i((n % 2) * 2, (n / 2) * 2)
		_cells[c.y * _w + c.x] = str(n + 1)
	var stairs := _stairs_spot(ends[1])
	if stairs.x < 0:
		return {}
	var fights := _choose_fights(ends[0])
	if fights.is_empty():
		return {}
	var monsters: Array = []
	var counts: Dictionary[String, int] = {}
	for n in fights.size():
		_add_fight(fights[n], n, monsters, counts, stairs)
	var squads := fights.size()
	if _boss != "":
		_add_boss(squads, monsters)
		if not _add_piles(squads, ends[0], monsters):
			return {}
		squads += 1
	var mimics := _add_mimics(squads, [0 if _boss != "" else ends[1], ends[0], ends[1]], monsters, stairs)
	_add_puddles(ends[0])
	var loot := _fill_boxes(fights.size())
	for n in mimics:
		loot.append([pick_card(_extra, _depth).id])
	var rows: Array = []
	for y in _h:
		rows.append("".join(_cells.slice(y * _w, (y + 1) * _w)))
	return {"name": "Floor %d" % _depth, "rows": rows, "heroes": party, "start_facing_deg": 270, "monsters": monsters, "locked": _locked_doors(rows), "stairs": [stairs.x, stairs.y], "depth": _depth, "area": _spec["look"], "loot": loot}


## FloorMap numbers doors as it reads the rows, so ask it which ones are locked.
func _locked_doors(rows: Array) -> Array:
	var out: Array = []
	var number := 0
	for y in rows.size():
		for x in (rows[y] as String).length():
			for d in _doors:
				if d["at"] == Vector2i(x, y):
					if d["locked"]:
						out.append(number)
					number += 1
	return out


## The two rooms with the most doors between them.
func _furthest_rooms() -> PackedInt32Array:
	var best: PackedInt32Array = [0, 0]
	var most := -1
	for a: int in _shuffled(range(_rooms.size())):
		if _boss != "" and a == 0:
			continue
		var far := _doors_from(a)
		for b in _rooms.size() if _boss == "" else 1:
			var small := _size_of(a) + _size_of(b)
			if far[b] * 100 - small > most:
				most = far[b] * 100 - small
				best = [a, b]
	return best


func _size_of(room: int) -> int:
	var piece: Piece = _rooms[room]["piece"]
	return piece.size.x * piece.size.y


func _doors_from(room: int) -> PackedInt32Array:
	var far: PackedInt32Array = []
	far.resize(_rooms.size())
	far.fill(-1)
	far[room] = 0
	var todo: Array[int] = [room]
	while not todo.is_empty():
		var here: int = todo.pop_front()
		for d in _doors:
			if d["locked"]:
				continue
			for pair: Array in [[d["a"], d["b"]], [d["b"], d["a"]]]:
				if pair[0] == here and far[pair[1]] < 0:
					far[pair[1]] = far[here] + 1
					todo.append(pair[1])
	return far


## Somewhere the whole party can stand, a metre apart.
func _room_for_four(room: int) -> Vector2i:
	var inside: Rect2i = _rooms[room]["cells"]
	var middle := inside.get_center()
	var best := Vector2i(-1, -1)
	var best_gap := 1 << 30
	for y in range(inside.position.y, inside.end.y - 2):
		for x in range(inside.position.x, inside.end.x - 2):
			var ok := true
			for n in 9:
				ok = ok and _cells[(y + n / 3) * _w + x + n % 3] == "."
			var gap := (Vector2i(x + 1, y + 1) - middle).length_squared()
			if ok and gap < best_gap:
				best_gap = gap
				best = Vector2i(x, y)
	return best


## Two cells by two of bare floor, near the middle of the room.
func _stairs_spot(room: int) -> Vector2i:
	var marked := (_rooms[room]["piece"] as Piece).spots("S")
	if not marked.is_empty():
		return (_rooms[room]["cells"] as Rect2i).position + marked[0]
	var spot := _room_for_four(room)
	if spot.x < 0:
		return spot
	return spot + Vector2i.ONE


func _choose_fights(start: int) -> Array:
	var able: Array = []
	for n in _rooms.size():
		if n != start and (_boss == "" or n != 0) and (_rooms[n]["piece"] as Piece).spots("ma").size() >= 3:
			able.append(n)
	var limits: Array = _spec["fights"]
	var least := int(limits[0])
	if able.size() < least:
		return []
	var extra := 0 if _boss == "" else 1
	var count := mini(_rng.randi_range(least, int(limits[1])) - extra, able.size())
	return _shuffled(able).slice(0, count)


## The boss, with everybody who stands round it.
func _add_boss(squad: int, monsters: Array) -> void:
	var inside: Rect2i = _rooms[0]["cells"]
	var piece: Piece = _rooms[0]["piece"]
	var middle := inside.get_center()
	var places: Array = [[_boss, piece.spots("k")]]
	var front := _shuffled(piece.spots("m"))
	var behind := _shuffled(piece.spots("a"))
	var escort: Dictionary = _spec["escort"]
	for kind: String in escort:
		for n in int(escort[kind]):
			var from := behind if UnitKind.monster(kind).back_row else front
			if not from.is_empty():
				places.append([kind, [from.pop_back()]])
	for place: Array in places:
		var c: Vector2i = place[1][0] + inside.position
		var way := roundi(rad_to_deg(Vector2(middle - c).angle()) / 45.0) * 45 if place[0] == _boss else roundi(rad_to_deg(Vector2(_look_from(0, c) - c).angle()) / 45.0) * 45
		monsters.append([place[0], c.x, c.y, posmod(way, 360), squad])


## The heaps that keep the Skeleton King's army going, each in a room of its own.
func _add_piles(squad: int, start: int, monsters: Array) -> bool:
	var left := int(_spec.get("piles", 0))
	for room: int in _shuffled(range(1, _rooms.size()), _extra):
		if left == 0:
			break
		if room == start:
			continue
		var c := _open_spot(room, monsters)
		if c.x >= 0:
			monsters.append([UnitKind.monster(_boss).piles, c.x, c.y, 90 * _extra.randi_range(0, 3), squad])
			left -= 1
	return left == 0


## Somewhere with a clear metre round it and nobody close, or (-1, -1).
func _open_spot(room: int, monsters: Array) -> Vector2i:
	var inside: Rect2i = _rooms[room]["cells"]
	var able: Array = []
	for y in range(inside.position.y + 1, inside.end.y - 1):
		for x in range(inside.position.x + 1, inside.end.x - 1):
			var ok := true
			for n in 9:
				ok = ok and _cells[(y - 1 + n / 3) * _w + x - 1 + n % 3] == "."
			for m: Array in monsters:
				ok = ok and (Vector2i(int(m[1]), int(m[2])) - Vector2i(x, y)).length_squared() > 4
			if ok:
				able.append(Vector2i(x, y))
	return Vector2i(-1, -1) if able.is_empty() else able[_extra.randi_range(0, able.size() - 1)]


## Mimics are a fight of their own, with a real box inside. Returns how many there are.
func _add_mimics(squad: int, not_here: Array, monsters: Array, stairs: Vector2i) -> int:
	var limits: Array = _spec.get("mimics", [0, 0])
	var want := _extra.randi_range(int(limits[0]), int(limits[1]))
	var count := 0
	for room: int in _shuffled(range(_rooms.size()), _extra):
		if count == want:
			break
		if not_here.has(room):
			continue
		var door := _extra.randi_range(0, 1) == 0
		var spot := _wall_spot(room, monsters) if door else Vector3i(_open_spot(room, monsters).x, _open_spot(room, monsters).y, 90)
		if spot.x < 0 or (Vector2i(spot.x, spot.y) - stairs).length_squared() <= 9:
			continue
		monsters.append(["mimic", spot.x, spot.y, spot.z, squad + count, "door" if door else "box"])
		count += 1
	return count


## A place against a bare wall, and the way it faces: (x, y, degrees).
func _wall_spot(room: int, monsters: Array) -> Vector3i:
	var inside: Rect2i = _rooms[room]["cells"]
	var able: Array = []
	for y in range(inside.position.y, inside.end.y):
		for x in range(inside.position.x, inside.end.x):
			for k in 4:
				var out: Vector2i = [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP][k]
				var along := Vector2i(out.y, out.x)
				var ok := true
				for n in range(-2, 3):
					var c := Vector2i(x, y) + along * n
					var behind := c - out
					ok = ok and behind.x >= 0 and behind.y >= 0 and behind.x < _w and behind.y < _h and _cells[behind.y * _w + behind.x] == "#"
					ok = ok and inside.has_point(c) and _cells[c.y * _w + c.x] == "." and _cells[(c.y + out.y) * _w + c.x + out.x] == "."
				for m: Array in monsters:
					ok = ok and (Vector2i(int(m[1]), int(m[2])) - Vector2i(x, y)).length_squared() > 4
				if ok:
					able.append(Vector3i(x, y, k * 90))
	return Vector3i(-1, -1, 0) if able.is_empty() else able[_extra.randi_range(0, able.size() - 1)]


## Patches of whatever this part of the dungeon is full of.
func _add_puddles(start: int) -> void:
	var recipe: Dictionary = _spec.get("puddles", {})
	for letter: String in recipe:
		var limits: Array = recipe[letter]
		for n in _extra.randi_range(int(limits[0]), int(limits[1])):
			var room := _extra.randi_range(0, _rooms.size() - 1)
			var inside: Rect2i = _rooms[room]["cells"]
			var middle := Vector2i(_extra.randi_range(inside.position.x, inside.end.x - 1), _extra.randi_range(inside.position.y, inside.end.y - 1))
			var reach := _extra.randi_range(Tuning.i("floors", "puddle_least"), Tuning.i("floors", "puddle_most"))
			if room == start and letter != "w":
				continue
			for y in range(inside.position.y, inside.end.y):
				for x in range(inside.position.x, inside.end.x):
					if (Vector2i(x, y) - middle).length_squared() <= reach and _cells[y * _w + x] == ".":
						_cells[y * _w + x] = letter


## What's in each box is settled now, so closing the game can't change it.
func _fill_boxes(fights: int) -> Array:
	var out: Array = []
	for n in fights + (0 if _boss == "" else 1):
		var cards: Array = []
		for k in Tuning.i("loot", "boss_cards") if n == fights else 1:
			cards.append(pick_card(_rng, _depth).id)
		out.append(cards)
	return out


## One random card, with the odds for that floor.
static func pick_card(rng: RandomNumberGenerator, depth: int) -> Card:
	var odds: Array = Tuning.list("loot", "odds")
	var row: Array = odds[clampi((depth - 1) / 2, 0, odds.size() - 1)]
	var roll := rng.randi_range(0, 99)
	var from := Card.loot("common" if roll < int(row[0]) else ("rare" if roll < int(row[0]) + int(row[1]) else "epic"))
	return from[rng.randi_range(0, from.size() - 1)]


func _add_fight(room: int, squad: int, monsters: Array, counts: Dictionary[String, int], stairs: Vector2i) -> void:
	var inside: Rect2i = _rooms[room]["cells"]
	var piece: Piece = _rooms[room]["piece"]
	var front := _shuffled(piece.spots("m"))
	var behind := _shuffled(piece.spots("a"))
	var budget: Array = _spec["budget"]
	var left := _rng.randi_range(int(budget[0]), int(budget[1]))
	var most: Dictionary = _spec["most"]
	var number := 0
	while left > 0 and not (front.is_empty() and behind.is_empty()):
		var kind := _pick_monster(left, most, counts, number == 0)
		if kind == "":
			break
		var k := UnitKind.monster(kind)
		var from := behind if k.back_row and not behind.is_empty() or front.is_empty() else front
		var c: Vector2i = from.pop_back() + inside.position
		left -= k.cost
		if (c - stairs).length_squared() <= 2:
			continue
		counts[kind] = counts.get(kind, 0) + 1
		number += 1
		var look: Vector2i = _look_from(room, c)
		var way := roundi(rad_to_deg(Vector2(look - c).angle()) / 45.0) * 45
		monsters.append([kind, c.x, c.y, posmod(way, 360), squad])


## Towards one of the room's doors, so somebody is usually watching each way in.
func _look_from(room: int, c: Vector2i) -> Vector2i:
	var here: Array = []
	for d in _doors:
		if d["a"] == room or d["b"] == room:
			here.append(d["at"])
	var look: Vector2i = _pick(here)
	return look if look != c else c + Vector2i.DOWN


func _pick_monster(left: int, most: Dictionary, counts: Dictionary[String, int], first: bool) -> String:
	var weights: Dictionary = _spec["monsters"]
	var total := 0
	var able: Dictionary[String, int] = {}
	for kind: String in weights:
		var k := UnitKind.monster(kind)
		if k.cost > left or counts.get(kind, 0) >= int(most.get(kind, 1000)) or first and k.damage == 0:
			continue
		able[kind] = int(weights[kind])
		total += able[kind]
	if total == 0:
		return ""
	var roll := _rng.randi_range(0, total - 1)
	for kind in able:
		roll -= able[kind]
		if roll < 0:
			return kind
	return ""
