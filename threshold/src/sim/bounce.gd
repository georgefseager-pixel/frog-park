class_name Bounce
extends RefCounted
## Finds where a shot has to hit a wall to come off it and reach something round a corner.

const NONE := Vector2i(-1, -1)


## The bounce with the shortest flight, or NONE. Works by aiming at the reflection.
static func find(map: FloorMap, blocks: PackedByteArray, from: Vector2i, to: Vector2i, reach: int) -> Vector2i:
	var best := NONE
	var best_length := reach
	for r in map.wall_rects:
		for side in 4:
			var upright := side < 2
			var line: int = [r.position.x, r.end.x, r.position.y, r.end.y][side]
			var a := from.x if upright else from.y
			var b := to.x if upright else to.y
			# Both have to be on the outside of this face.
			var outside := 1 if side % 2 == 1 else -1
			if (a - line) * outside <= 0 or (b - line) * outside <= 0:
				continue
			var mirror := Vector2i(line * 2 - to.x, to.y) if upright else Vector2i(to.x, line * 2 - to.y)
			var gap := mirror - from
			var length := FloorMap.length(gap)
			if length >= best_length:
				continue
			var hit := Vector2i(line, from.y + gap.y * (line - from.x) / gap.x) if upright else Vector2i(from.x + gap.x * (line - from.y) / gap.y, line)
			var along := hit.y if upright else hit.x
			if along < (r.position.y if upright else r.position.x) or along > (r.end.y if upright else r.end.x):
				continue
			# Stop just short of the wall, so the wall itself isn't in the way.
			hit += Vector2i(outside * 10, 0) if upright else Vector2i(0, outside * 10)
			if Sight.clear_line(map, blocks, from, hit) and Sight.clear_line(map, blocks, hit, to):
				best = hit
				best_length = length
	return best
