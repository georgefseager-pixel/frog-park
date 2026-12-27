class_name Sound
extends RefCounted
## How far a sound carries. It spreads across open floor, stops at walls, and loses half
## of what it has left at a shut door.

## A diagonal step is this many thousandths of a straight one.
const DIAGONAL := 1414


## Loudness left in each cell it reaches, by cell number.
static func spread(map: FloorMap, door_open: PackedByteArray, from: Vector2i, radius_mm: int) -> Dictionary[int, int]:
	var left: Dictionary[int, int] = {}
	var c := map.cell_of(from)
	if not map.inside(c):
		return left
	var step := FloorMap.CELL
	var buckets: Array[PackedInt32Array] = []
	var width := step / 4
	buckets.resize(radius_mm / width + 1)
	left[c.y * map.w + c.x] = radius_mm
	buckets[radius_mm / width].append(c.y * map.w + c.x)
	for b in range(buckets.size() - 1, -1, -1):
		var n := 0
		while n < buckets[b].size():
			var here := buckets[b][n]
			n += 1
			var have := left[here]
			if have / width != b:
				continue
			var x := here % map.w
			var y := here / map.w
			for dy in range(-1, 2):
				for dx in range(-1, 2):
					if dx == 0 and dy == 0:
						continue
					var to := (y + dy) * map.w + x + dx
					if x + dx < 0 or x + dx >= map.w or to < 0 or to >= map.solid.size() or map.solid[to] == 1:
						continue
					if dx != 0 and dy != 0 and (map.solid[y * map.w + x + dx] == 1 or map.solid[(y + dy) * map.w + x] == 1):
						continue
					var rest := have - (step * DIAGONAL / 1000 if dx != 0 and dy != 0 else step)
					var door := map.door_at[to]
					if door >= 0 and door_open[door] == 0 and map.door_at[here] != door:
						if map.doors[door].wall:
							continue
						rest /= 2
					if rest <= 0 or rest <= left.get(to, 0):
						continue
					left[to] = rest
					buckets[rest / width].append(to)
	return left
