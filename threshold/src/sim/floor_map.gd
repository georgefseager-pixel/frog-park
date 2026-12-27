class_name FloorMap
extends RefCounted
## The fixed shape of a floor: walls, pillars, doorways and starting places.
## Sizes are millimetres unless they say cells.

const CELL := 500
## How surfaces are drawn in a map file: water, oil, ice, poison. "g" is gas.
const PUDDLES: Dictionary[String, int] = {"w": 1, "l": 2, "i": 3, "p": 5}

var w: int
var h: int
var start_facing: int
var starts: Array[Vector2i] = []
var hero_kinds: Array = ["sword"]
## {kind, pos, facing, squad, as (what it's pretending to be)}
var monsters: Array[Dictionary] = []
var title: String = ""
## The middle of the way down, or (-1, -1) in a practice room.
var stairs := Vector2i(-1, -1)
## How deep this floor is, or 0 in a practice room.
var depth: int = 0
## Which part of the dungeon it's in, for the colours: warren, crypt, caverns or lair.
var area: String = "warren"
## What is in each fight's box: a list of card names for each group of monsters.
var loot: Array = []
## What it was made from, for saving.
var source: Dictionary
## What is on the floor to begin with: [cell, surface]
var puddles: Array[Vector2i] = []
## Gas already in the air, by cell.
var gas: PackedInt32Array = []
var doors: Array[DoorSpec] = []
## 1 for wall or pillar.
var solid: PackedByteArray
## Door number in each cell, or -1.
var door_at: PackedInt32Array
## Which room each cell is in. Doorways and walls are -1.
var room_at: PackedInt32Array
## Walls and pillars merged into as few rectangles as is easy. Used for drawing and corners.
var wall_rects: Array[Rect2i] = []
## 1 where there is lava. You can see and shoot over it, but not walk on it.
var lava: PackedByteArray
var lava_rects: Array[Rect2i] = []
## A building taken from the outside, rather than a floor walked through.
var raid: bool = false
## Half the width of everybody's view here, in tenths of a degree, or 0 for the usual.
var cone_half: int = 0
## 1 for the open ground round a building.
var yard: PackedByteArray
## 1 where there is a window: you can see and shoot through it, but not climb through.
var window: PackedByteArray
var window_rects: Array[Rect2i] = []
## Where the party can start: {name, pos, face}
var flags: Array[Dictionary] = []
## Where the floor's one treasure chest stands, or (-1, -1).
var treasure := Vector2i(-1, -1)
## The walls, then the lava, then the doorways, as x0, y0, x1, y1, for quick line checks.
var _blocks: PackedInt32Array
var _stand: int
var _walk: int


static func load_file(path: String) -> FloorMap:
	return FloorMap.new(JSON.parse_string(FileAccess.get_file_as_string(path)))


func _init(data: Dictionary) -> void:
	_stand = Tuning.i("paths", "stand_clear_mm")
	_walk = Tuning.i("paths", "walk_clear_mm")
	source = data
	depth = int(data.get("depth", 0))
	loot = data.get("loot", [])
	area = data.get("area", area)
	raid = data.get("raid", false)
	if raid:
		cone_half = Tuning.i("raid", "cone_deg") * 5
	var rows: Array = data["rows"]
	h = rows.size()
	w = (rows[0] as String).length()
	start_facing = int(data["start_facing_deg"]) * 10
	solid.resize(w * h)
	lava.resize(w * h)
	yard.resize(w * h)
	window.resize(w * h)
	door_at.resize(w * h)
	door_at.fill(-1)
	var found: Dictionary[int, Vector2i] = {}
	for y in h:
		var row: String = rows[y]
		for x in w:
			var c := row[x]
			if c == "#" or c == "o":
				solid[y * w + x] = 1
			elif c == ",":
				yard[y * w + x] = 1
			elif c == "W":
				window[y * w + x] = 1
			elif c == "L":
				lava[y * w + x] = 1
			elif PUDDLES.has(c):
				puddles.append(Vector2i(y * w + x, PUDDLES[c]))
			elif c == "g":
				gas.append(y * w + x)
			elif c.is_valid_int():
				found[c.to_int()] = cell_centre(Vector2i(x, y))
	var order: Array = found.keys()
	order.sort()
	for n: int in order:
		starts.append(found[n])
	for y in h:
		for x in w:
			if (rows[y] as String)[x] in ["+", "="] and door_at[y * w + x] < 0:
				_add_door(rows, x, y)
	# Thin walls come last, so they don't change the numbers of the real doors.
	for y in h:
		for x in w:
			if (rows[y] as String)[x] == "%" and door_at[y * w + x] < 0:
				_add_door(rows, x, y)
	for d in doors:
		if raid and d.wall:
			d.wall = false
			d.cracked = true
			d.iron = true
			d.locked = true
	for n: float in data.get("locked", []):
		doors[int(n)].locked = true
	hero_kinds = data.get("heroes", hero_kinds)
	title = data.get("name", "")
	for m: Array in data.get("monsters", []):
		monsters.append({"kind": m[0], "pos": cell_centre(Vector2i(int(m[1]), int(m[2]))), "facing": int(m[3]) * 10, "squad": int(m[4]) if m.size() > 4 else 0, "as": m[5] if m.size() > 5 else ""})
	if data.has("stairs"):
		stairs = Vector2i(int(data["stairs"][0]), int(data["stairs"][1])) * CELL + Vector2i(CELL, CELL) / 2
	for f: Array in data.get("flags", []):
		flags.append({"name": f[0], "pos": cell_centre(Vector2i(int(f[1]), int(f[2]))), "face": int(f[3]) * 10, "side": int(f[4]) if f.size() > 4 else 1})
	for s: Array in data.get("starts", []):
		starts.append(cell_centre(Vector2i(int(s[0]), int(s[1]))))
	if data.has("treasure"):
		treasure = cell_centre(Vector2i(int(data["treasure"][0]), int(data["treasure"][1])))
	_find_rooms()
	wall_rects = _merged(solid)
	lava_rects = _merged(lava)
	window_rects = _merged(window)
	for r in wall_rects + lava_rects + window_rects:
		_blocks.append_array([r.position.x, r.position.y, r.end.x, r.end.y])
	for d in doors:
		_blocks.append_array([d.rect.position.x, d.rect.position.y, d.rect.end.x, d.rect.end.y])
	_settle_doors()


func _add_door(rows: Array, x: int, y: int) -> void:
	var size := Vector2i.ONE
	var mark := (rows[y] as String)[x]
	while x + size.x < w and (rows[y] as String)[x + size.x] == mark:
		size.x += 1
	while y + size.y < h and (rows[y + size.y] as String)[x] == mark:
		size.y += 1
	var d := DoorSpec.new()
	d.iron = mark == "="
	d.wall = mark == "%"
	d.id = doors.size()
	d.cells = Rect2i(x, y, size.x, size.y)
	d.rect = Rect2i(x * CELL, y * CELL, size.x * CELL, size.y * CELL)
	d.centre = d.rect.position + d.rect.size / 2
	d.sideways = size.y > size.x
	var reach := CELL / 2 + Tuning.i("paths", "door_step_mm")
	var step := Vector2i(reach, 0) if d.sideways else Vector2i(0, reach)
	d.front = d.centre - step
	d.back = d.centre + step
	for cy in range(y, y + size.y):
		for cx in range(x, x + size.x):
			door_at[cy * w + cx] = d.id
	doors.append(d)


func _find_rooms() -> void:
	room_at.resize(w * h)
	room_at.fill(-1)
	var room := 0
	for y in h:
		for x in w:
			if room_at[y * w + x] >= 0 or not is_open_floor(Vector2i(x, y)):
				continue
			var todo: Array[Vector2i] = [Vector2i(x, y)]
			room_at[y * w + x] = room
			while not todo.is_empty():
				var c: Vector2i = todo.pop_back()
				for step: Vector2i in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
					var to := c + step
					if is_open_floor(to) and room_at[to.y * w + to.x] < 0:
						room_at[to.y * w + to.x] = room
						todo.append(to)
			room += 1


func room_of(p: Vector2i) -> int:
	var c := cell_of(p)
	return room_at[c.y * w + c.x] if inside(c) else -1


## As few rectangles as will cover the marked cells.
func _merged(marks: PackedByteArray) -> Array[Rect2i]:
	var out: Array[Rect2i] = []
	var used := PackedByteArray()
	used.resize(w * h)
	for y in h:
		for x in w:
			if marks[y * w + x] == 0 or used[y * w + x] == 1:
				continue
			var x1 := x
			while x1 < w and marks[y * w + x1] == 1 and used[y * w + x1] == 0:
				x1 += 1
			var y1 := y + 1
			while y1 < h and _row_free(marks, used, x, x1, y1):
				y1 += 1
			for cy in range(y, y1):
				for cx in range(x, x1):
					used[cy * w + cx] = 1
			out.append(Rect2i(x * CELL, y * CELL, (x1 - x) * CELL, (y1 - y) * CELL))
	return out


func _row_free(marks: PackedByteArray, used: PackedByteArray, x0: int, x1: int, y: int) -> bool:
	for x in range(x0, x1):
		if marks[y * w + x] == 0 or used[y * w + x] == 1:
			return false
	return true


func size_mm() -> Vector2i:
	return Vector2i(w * CELL, h * CELL)


func cell_of(p: Vector2i) -> Vector2i:
	return Vector2i(floori(p.x / float(CELL)), floori(p.y / float(CELL)))


func cell_centre(c: Vector2i) -> Vector2i:
	return c * CELL + Vector2i(CELL / 2, CELL / 2)


func inside(c: Vector2i) -> bool:
	return c.x >= 0 and c.y >= 0 and c.x < w and c.y < h


## Floor that is not wall, pillar or doorway.
func is_open_floor(c: Vector2i) -> bool:
	return inside(c) and solid[c.y * w + c.x] == 0 and lava[c.y * w + c.x] == 0 and window[c.y * w + c.x] == 0 and door_at[c.y * w + c.x] < 0


func door_containing(p: Vector2i) -> DoorSpec:
	for d in doors:
		if d.in_doorway(p):
			return d
	return null


## Can a hero stand here, at least this far from every wall and doorway?
func can_stand(p: Vector2i, clear_mm: int = -1) -> bool:
	var r := _stand if clear_mm < 0 else clear_mm
	var c := cell_of(p)
	if not is_open_floor(c):
		return false
	for y in range(c.y - 1, c.y + 2):
		for x in range(c.x - 1, c.x + 2):
			if is_open_floor(Vector2i(x, y)):
				continue
			if p.x > x * CELL - r and p.x < (x + 1) * CELL + r and p.y > y * CELL - r and p.y < (y + 1) * CELL + r:
				return false
	return true


## In a corridor one step wide, the place to stand at a door is the middle of it.
func _settle_doors() -> void:
	for d in doors:
		if not can_stand(d.front) and is_open_floor(cell_of(d.front)):
			d.front = _stand_in_cell(cell_of(d.front), d.front)
		if not can_stand(d.back) and is_open_floor(cell_of(d.back)):
			d.back = _stand_in_cell(cell_of(d.back), d.back)


func is_lava(p: Vector2i) -> bool:
	var c := cell_of(p)
	return inside(c) and lava[c.y * w + c.x] == 1


## Is the straight walk from a to b clear of walls and doorways?
func is_clear(a: Vector2i, b: Vector2i, clear_mm: int = -1) -> bool:
	return not _hits(a, b, _walk if clear_mm < 0 else clear_mm, _blocks.size())


## The same, but only for walls. Doorways don't count.
func misses_walls(a: Vector2i, b: Vector2i, clear_mm: int) -> bool:
	return not _hits(a, b, clear_mm, (wall_rects.size() + lava_rects.size() + window_rects.size()) * 4)


func _hits(a: Vector2i, b: Vector2i, r: int, count: int) -> bool:
	var ax := a.x
	var ay := a.y
	var bx := b.x
	var by := b.y
	var min_x := mini(ax, bx) - r
	var max_x := maxi(ax, bx) + r
	var min_y := mini(ay, by) - r
	var max_y := maxi(ay, by) + r
	if min_x < 0 or min_y < 0 or max_x > w * CELL or max_y > h * CELL:
		return true
	var dx := bx - ax
	var dy := by - ay
	for n in range(0, count, 4):
		if _blocks[n] >= max_x or _blocks[n + 2] <= min_x or _blocks[n + 1] >= max_y or _blocks[n + 3] <= min_y:
			continue
		var x0 := _blocks[n] - r - ax
		var y0 := _blocks[n + 1] - r - ay
		var x1 := _blocks[n + 2] + r - ax
		var y1 := _blocks[n + 3] + r - ay
		var s0 := dx * y0 - dy * x0
		var s1 := dx * y0 - dy * x1
		var s2 := dx * y1 - dy * x0
		var s3 := dx * y1 - dy * x1
		if (s0 >= 0 and s1 >= 0 and s2 >= 0 and s3 >= 0) or (s0 <= 0 and s1 <= 0 and s2 <= 0 and s3 <= 0):
			if dx != 0 or dy != 0:
				continue
		return true
	return false


## The closest place to p where a hero can stand, preferring the same side of a wall as `from`.
## Returns `from` when there is nowhere within a finger's reach.
func nearest_standing(p: Vector2i, from: Vector2i) -> Vector2i:
	if can_stand(p):
		return p
	var reach := Tuning.i("paths", "finger_reach_mm")
	var penalty := Tuning.i("paths", "other_side_penalty_mm")
	var cells := reach / CELL + 1
	var c := cell_of(p)
	var best := from
	var best_cost := reach + penalty
	for y in range(c.y - cells, c.y + cells + 1):
		for x in range(c.x - cells, c.x + cells + 1):
			if not is_open_floor(Vector2i(x, y)):
				continue
			var q := _stand_in_cell(Vector2i(x, y), p)
			var cost := length(q - p)
			if cost > reach or cost >= best_cost:
				continue
			if not is_clear(from, q):
				cost += penalty
			if cost < best_cost:
				best_cost = cost
				best = q
	return best


func _stand_in_cell(c: Vector2i, p: Vector2i) -> Vector2i:
	var x0 := c.x * CELL + (0 if is_open_floor(c + Vector2i.LEFT) else _stand)
	var x1 := (c.x + 1) * CELL - (1 if is_open_floor(c + Vector2i.RIGHT) else _stand)
	var y0 := c.y * CELL + (0 if is_open_floor(c + Vector2i.UP) else _stand)
	var y1 := (c.y + 1) * CELL - (1 if is_open_floor(c + Vector2i.DOWN) else _stand)
	var q := Vector2i(clampi(p.x, x0, x1), clampi(p.y, y0, y1))
	return q if can_stand(q) else cell_centre(c)


static func length(v: Vector2i) -> int:
	return int(sqrt(float(v.x * v.x + v.y * v.y)))
