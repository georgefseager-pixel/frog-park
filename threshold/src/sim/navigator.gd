class_name Navigator
extends RefCounted
## Finds walking routes and keeps paths legal. A legal step is either clear of walls and
## doorways, or goes straight through a doorway from one standing point to the other.

var map: FloorMap
var _grid := AStarGrid2D.new()


func _init(floor_map: FloorMap) -> void:
	map = floor_map
	_grid.region = Rect2i(0, 0, map.w, map.h)
	_grid.cell_size = Vector2(FloorMap.CELL, FloorMap.CELL)
	_grid.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	_grid.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	_grid.default_estimate_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	_grid.update()
	for y in map.h:
		for x in map.w:
			if map.solid[y * map.w + x] == 1 or map.lava[y * map.w + x] == 1 or map.window[y * map.w + x] == 1:
				_grid.set_point_solid(Vector2i(x, y))
	for d in map.doors:
		set_door(d, false)


## Finding a way round avoids shut doors, so nobody is sent through a room you haven't
## opened just because it's shorter. Drawing through a door yourself always works.
## Thin walls are no way through at all until somebody has made a hole.
func set_door(d: DoorSpec, open: bool) -> void:
	if (d.wall or d.cracked) and not open:
		block_door(d)
		return
	if d.wall or d.cracked:
		unblock_door(d)
	var cost := 1.0 if open else Tuning.f("paths", "shut_door_cost")
	for y in range(d.cells.position.y, d.cells.end.y):
		for x in range(d.cells.position.x, d.cells.end.x):
			_grid.set_point_weight_scale(Vector2i(x, y), cost)


## As if it were a wall.
func block_door(d: DoorSpec) -> void:
	for y in range(d.cells.position.y, d.cells.end.y):
		for x in range(d.cells.position.x, d.cells.end.x):
			_grid.set_point_solid(Vector2i(x, y))


func unblock_door(d: DoorSpec) -> void:
	for y in range(d.cells.position.y, d.cells.end.y):
		for x in range(d.cells.position.x, d.cells.end.x):
			_grid.set_point_solid(Vector2i(x, y), false)


## A thin wall somebody means to smash can be planned through like a shut door.
func plan_through(d: DoorSpec) -> void:
	unblock_door(d)
	for y in range(d.cells.position.y, d.cells.end.y):
		for x in range(d.cells.position.x, d.cells.end.x):
			_grid.set_point_weight_scale(Vector2i(x, y), Tuning.f("paths", "shut_door_cost"))


## The way somebody goes who walks through thin walls. They'd sooner do that than use a door.
func route_through_walls(a: Vector2i, b: Vector2i, doors_open: PackedByteArray) -> Array[Vector2i]:
	for d in map.doors:
		if d.wall and doors_open[d.id] == 0:
			unblock_door(d)
			for y in range(d.cells.position.y, d.cells.end.y):
				for x in range(d.cells.position.x, d.cells.end.x):
					_grid.set_point_weight_scale(Vector2i(x, y), Tuning.f("paths", "thin_wall_cost"))
	var out := route(a, b)
	for d in map.doors:
		if d.wall and doors_open[d.id] == 0:
			block_door(d)
	return out


## For drawing with a finger, a shut door is no further than an open one.
static func for_drawing(floor_map: FloorMap) -> Navigator:
	var nav := Navigator.new(floor_map)
	for d in floor_map.doors:
		nav.unblock_door(d)
		for y in range(d.cells.position.y, d.cells.end.y):
			for x in range(d.cells.position.x, d.cells.end.x):
				nav._grid.set_point_weight_scale(Vector2i(x, y), Tuning.f("stroke", "cracked_cost" if d.cracked else "door_cost"))
	return nav


func door_cost(d: DoorSpec) -> float:
	return _grid.get_point_weight_scale(d.cells.position)


func is_legal(a: Vector2i, b: Vector2i) -> bool:
	if map.is_clear(a, b, Tuning.i("paths", "keep_clear_mm")):
		return true
	for d in map.doors:
		if d.is_crossing(a, b) or (d.in_doorway(a) and (b == d.front or b == d.back)):
			return true
	return false


## The corners from a to b, not counting a. Empty when there is no way there.
func route(a: Vector2i, b: Vector2i) -> Array[Vector2i]:
	var out: Array[Vector2i] = []
	if a == b or map.is_clear(a, b):
		out.append(b)
		return out
	if not map.can_stand(b):
		return out
	var cells := _grid.get_id_path(map.cell_of(a), map.cell_of(b))
	if cells.is_empty():
		return out
	var anchor := a
	var open: Array[Vector2i] = []
	var n := 0
	while n < cells.size():
		var door_id := map.door_at[cells[n].y * map.w + cells[n].x]
		if door_id < 0:
			open.append(map.cell_centre(cells[n]))
			n += 1
			continue
		var first := n
		while n < cells.size() and map.door_at[cells[n].y * map.w + cells[n].x] == door_id:
			n += 1
		var d := map.doors[door_id]
		var leave := d.near_side(map.cell_centre(cells[n]))
		if first > 0:
			var enter := d.near_side(map.cell_centre(cells[first - 1]))
			open.append(enter)
			_pull(anchor, open, out)
			if enter == leave:
				anchor = enter
				open.clear()
				continue
		out.append(leave)
		anchor = leave
		open.clear()
	open.append(b)
	_pull(anchor, open, out)
	return out


## Pulls a string tight through `points` and adds the corners that are left to `out`.
func _pull(from: Vector2i, points: Array[Vector2i], out: Array[Vector2i]) -> void:
	var kept: Array[Vector2i] = [from]
	var last := points[0]
	for n in range(1, points.size()):
		if not map.is_clear(kept[-1], points[n]):
			kept.append(last)
		last = points[n]
	kept.append(last)
	var n := kept.size() - 2
	while n > 0:
		if map.is_clear(kept[n - 1], kept[n + 1]):
			kept.remove_at(n)
		n -= 1
	for k in range(1, kept.size()):
		if kept[k] != kept[k - 1]:
			out.append(kept[k])


static func length_of(from: Vector2i, points: Array[Vector2i]) -> int:
	var total := 0
	var last := from
	for p in points:
		total += FloorMap.length(p - last)
		last = p
	return total


## Makes every step between two nodes legal, adding corners where it has to.
func repair(nodes: Array[PathNode], from: int, to: int) -> int:
	var n := from
	var end := to
	while n < end:
		if not is_legal(nodes[n].pos, nodes[n + 1].pos):
			var way := route(nodes[n].pos, nodes[n + 1].pos)
			for k in way.size() - 1:
				nodes.insert(n + 1 + k, PathNode.at(way[k]))
			n += maxi(way.size() - 1, 0)
			end += maxi(way.size() - 1, 0)
		n += 1
	return end


## Takes the wobble out of a stretch of path and drops corners it doesn't need.
func tidy(nodes: Array[PathNode], from: int) -> void:
	drop_repeats(nodes, from)
	for n in range(from + 1, nodes.size() - 1):
		if nodes[n].wp != null or is_door_point(nodes[n].pos):
			continue
		var p := (nodes[n - 1].pos + nodes[n].pos * 2 + nodes[n + 1].pos) / 4
		if map.can_stand(p) and map.is_clear(nodes[n - 1].pos, p) and map.is_clear(p, nodes[n + 1].pos):
			nodes[n].pos = p
	var near := Tuning.i("paths", "tidy_mm")
	var anchor := from
	while anchor < nodes.size() - 2:
		var far := anchor + 1
		while far + 1 < nodes.size() and nodes[far].wp == null and _straight_enough(nodes, anchor, far + 1, near):
			far += 1
		for k in far - anchor - 1:
			nodes.remove_at(anchor + 1)
		anchor += 1


func drop_repeats(nodes: Array[PathNode], from: int) -> void:
	var n := nodes.size() - 1
	while n > from:
		if nodes[n].pos == nodes[n - 1].pos:
			if nodes[n].wp == null:
				nodes.remove_at(n)
			elif nodes[n - 1].wp == null:
				nodes.remove_at(n - 1)
		n -= 1


func _straight_enough(nodes: Array[PathNode], a: int, b: int, near: int) -> bool:
	for n in range(a + 1, b):
		var q := Plan.closest_on_line(nodes[a].pos, nodes[b].pos, nodes[n].pos)
		if FloorMap.length(q - nodes[n].pos) > near:
			return false
	return map.is_clear(nodes[a].pos, nodes[b].pos)


func is_door_point(p: Vector2i) -> bool:
	for d in map.doors:
		if p == d.front or p == d.back:
			return true
	return false
