class_name FloorBuilder
extends RefCounted
## Joins handmade rooms into a floor. The same seed always gives the same floor.
## This and the loot are the only places that use random numbers.

static var _floors: Array

var _rng := RandomNumberGenerator.new()
var _spec: Dictionary
var _depth: int
var _unit: int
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


## The recipe for a floor. Floors deeper than the list use the last one.
static func spec(depth: int) -> Dictionary:
	if _floors.is_empty():
		_floors = JSON.parse_string(FileAccess.get_file_as_string("res://data/floors.json"))
	return _floors[clampi(depth, 1, _floors.size()) - 1]


## Everything FloorMap needs. Tries again until the rules in FloorRules are kept.
static func build(depth: int, seed_number: int, party: Array) -> Dictionary:
	for n in Tuning.i("floors", "tries"):
		var b := FloorBuilder.new()
		b._rng.seed = hash([seed_number, depth, n])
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


func _shuffled(from: Array) -> Array:
	var out := from.duplicate()
	for n in range(out.size() - 1, 0, -1):
		var k := _rng.randi_range(0, n)
		var swap: Variant = out[n]
		out[n] = out[k]
		out[k] = swap
	return out


# --- Rooms -------------------------------------------------------------------------------

func _fill_grid() -> void:
	_taken.resize(_grid.x * _grid.y)
	_taken.fill(-1)
	var used: Dictionary[String, bool] = {}
	var big := 0
	for y in _grid.y:
		for x in _grid.x:
			if _taken[y * _grid.x + x] >= 0 or _chance(Tuning.i("floors", "rock_pct")):
				continue
			for wanted: Piece in _shuffled(Piece.all()):
				if used.has(wanted.name):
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
				for uy in piece.size.y:
					for ux in piece.size.x:
						_taken[(y + uy) * _grid.x + x + ux] = _rooms.size()
				_rooms.append({"piece": piece, "cells": Rect2i(x * _unit + 1, y * _unit + 1, piece.size.x * _unit - 1, piece.size.y * _unit - 1)})
				break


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
				_cells[(inside.position.y + y) * _w + inside.position.x + x] = "." if c == "m" or c == "a" else c


func _is_floor(c: Vector2i) -> bool:
	return c.x > 0 and c.y > 0 and c.x < _w and c.y < _h and _cells[c.y * _w + c.x] != "#" and _cells[c.y * _w + c.x] != "o"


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
	return true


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
	var rows: Array = []
	for y in _h:
		rows.append("".join(_cells.slice(y * _w, (y + 1) * _w)))
	return {"name": "Floor %d" % _depth, "rows": rows, "heroes": party, "start_facing_deg": 270, "monsters": monsters, "locked": _locked_doors(rows), "stairs": [stairs.x, stairs.y], "depth": _depth, "fights": fights.size()}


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
		var far := _doors_from(a)
		for b in _rooms.size():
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
	var spot := _room_for_four(room)
	if spot.x < 0:
		return spot
	return spot + Vector2i.ONE


func _choose_fights(start: int) -> Array:
	var able: Array = []
	for n in _rooms.size():
		if n != start and (_rooms[n]["piece"] as Piece).spots("ma").size() >= 3:
			able.append(n)
	var limits: Array = _spec["fights"]
	var least := int(limits[0])
	if able.size() < least:
		return []
	var count := mini(_rng.randi_range(least, int(limits[1])), able.size())
	return _shuffled(able).slice(0, count)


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
