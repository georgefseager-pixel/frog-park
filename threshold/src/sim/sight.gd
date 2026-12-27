class_name Sight
extends RefCounted
## What can be seen from where: a long cone ahead and a short circle all round.


## Half the width of what anybody can see ahead. Raids are tighter, so it matters more
## where people look.
static func _half(map: FloorMap) -> int:
	return map.cone_half if map.cone_half > 0 else Tuning.shared().cone_half


## The rule. Whole numbers only.
static func can_see(map: FloorMap, blocks: PackedByteArray, from: Vector2i, facing: int, to: Vector2i, half: int = -1, near: int = -1) -> bool:
	var t := Tuning.shared()
	var gap := to - from
	var dist2 := gap.x * gap.x + gap.y * gap.y
	var close := t.near_mm if near < 0 else near
	if dist2 > close * close:
		if dist2 > t.range_mm * t.range_mm:
			return false
		if absi(Angles.diff(facing, Angles.of(gap))) > (_half(map) if half < 0 else half):
			return false
	return clear_line(map, blocks, from, to)


## Walks the cells between two points and stops at anything that blocks sight.
static func clear_line(map: FloorMap, blocks: PackedByteArray, from: Vector2i, to: Vector2i) -> bool:
	var size := FloorMap.CELL
	var x := from.x / size
	var y := from.y / size
	var end_x := to.x / size
	var end_y := to.y / size
	var dx := absi(to.x - from.x)
	var dy := absi(to.y - from.y)
	var sx := 1 if to.x > from.x else -1
	var sy := 1 if to.y > from.y else -1
	# Distance to the next cell edge on each axis, both scaled by dx * dy to stay whole.
	var to_x := ((x + 1) * size - from.x if sx > 0 else from.x - x * size) * dy
	var to_y := ((y + 1) * size - from.y if sy > 0 else from.y - y * size) * dx
	var left := absi(end_x - x) + absi(end_y - y)
	while left > 0:
		if (to_x < to_y and x != end_x) or y == end_y:
			x += sx
			to_x += size * dy
		else:
			y += sy
			to_y += size * dx
		left -= 1
		if blocks[y * map.w + x] == 1:
			return false
	return true


## Marks every cell along a fan of lines from the eye.
static func mark_seen(map: FloorMap, blocks: PackedByteArray, from: Vector2i, facing: int, seen: PackedByteArray) -> void:
	var t := Tuning.shared()
	var half := _half(map)
	var a := -half
	while a < Angles.FULL - half:
		var ahead := a <= half
		var angle := Angles.radians(facing + a)
		var reach := t.range_mm if ahead else t.near_mm
		_mark_line(map, blocks, from, from + Vector2i(roundi(cos(angle) * reach), roundi(sin(angle) * reach)), seen)
		a += t.seen_line_gap if ahead else t.seen_line_gap * t.range_mm / t.near_mm


static func _mark_line(map: FloorMap, blocks: PackedByteArray, from: Vector2i, to: Vector2i, seen: PackedByteArray) -> void:
	var size := FloorMap.CELL
	var x := from.x / size
	var y := from.y / size
	var dx := absi(to.x - from.x)
	var dy := absi(to.y - from.y)
	var sx := 1 if to.x > from.x else -1
	var sy := 1 if to.y > from.y else -1
	var to_x := ((x + 1) * size - from.x if sx > 0 else from.x - x * size) * dy
	var to_y := ((y + 1) * size - from.y if sy > 0 else from.y - y * size) * dx
	var end := dx * dy
	seen[y * map.w + x] = 1
	while mini(to_x, to_y) < end:
		if to_x < to_y:
			x += sx
			to_x += size * dy
		else:
			y += sy
			to_y += size * dx
		var n := y * map.w + x
		if blocks[n] == 1:
			return
		seen[n] = 1


## The outline of what can be seen, for drawing. Starts with the eye, then goes round it.
static func outline(map: FloorMap, blocks: PackedByteArray, from: Vector2, facing_deg: float, half_tenths: int = -1, near_mm: int = -1) -> PackedVector2Array:
	var t := Tuning.shared()
	var half := deg_to_rad((_half(map) if half_tenths < 0 else half_tenths) / 10.0)
	var ahead := deg_to_rad(facing_deg)
	var nudge := deg_to_rad(Tuning.f("view", "corner_nudge_deg"))
	var arc := deg_to_rad(Tuning.f("view", "arc_step_deg"))
	var angles := PackedFloat32Array()
	var a := -half
	while a < half:
		angles.append(a)
		a += arc
	angles.append(half)
	a = half
	while a < TAU - half:
		angles.append(a + nudge)
		a += arc
	angles.append(TAU - half - nudge)
	var far := float(t.range_mm)
	var near := float(t.near_mm if near_mm < 0 else near_mm)
	var box := Rect2(from - Vector2(far, far), Vector2(far, far) * 2.0)
	for r in map.wall_rects:
		if box.intersects(Rect2(r)):
			_add_corners(angles, map, blocks, from, ahead, half, nudge, far, near, Rect2(r))
	for d in map.doors:
		if box.intersects(Rect2(d.rect)):
			_add_corners(angles, map, blocks, from, ahead, half, nudge, far, near, Rect2(d.rect))
	angles.sort()
	var out := PackedVector2Array([from])
	var last := -INF
	for angle in angles:
		# Corners that touch each other give the same line twice.
		if angle - last < 0.00001:
			continue
		last = angle
		var reach := far if angle <= half else near
		var dir := Vector2.from_angle(ahead + angle)
		out.append(from + dir * _cast(map, blocks, from, dir, reach))
	return out


static func _add_corners(angles: PackedFloat32Array, map: FloorMap, blocks: PackedByteArray, from: Vector2, ahead: float, half: float, nudge: float, far: float, near: float, r: Rect2) -> void:
	for p: Vector2 in [r.position, r.end, Vector2(r.end.x, r.position.y), Vector2(r.position.x, r.end.y)]:
		var gap := p - from
		var long := gap.length()
		if long > far or _is_flat(map, blocks, p):
			continue
		var a := wrapf(gap.angle() - ahead, -half, TAU - half)
		if a > half and long > near:
			continue
		angles.append(a)
		if a - nudge > -half:
			angles.append(a - nudge)
		if a + nudge < half or a > half:
			angles.append(minf(a + nudge, TAU - half))


## Where two bits of the same straight wall meet, there's no corner to look round.
static func _is_flat(map: FloorMap, blocks: PackedByteArray, p: Vector2) -> bool:
	var x := int(p.x) / FloorMap.CELL
	var y := int(p.y) / FloorMap.CELL
	if x < 1 or y < 1 or x >= map.w or y >= map.h or x * FloorMap.CELL != int(p.x) or y * FloorMap.CELL != int(p.y):
		return false
	var at := y * map.w + x
	var here := blocks[at]
	var left := blocks[at - 1]
	var up := blocks[at - map.w]
	var both := blocks[at - map.w - 1]
	return here == left and up == both or here == up and left == both


static func _cast(map: FloorMap, blocks: PackedByteArray, from: Vector2, dir: Vector2, reach: float) -> float:
	var size := float(FloorMap.CELL)
	var x := floori(from.x / size)
	var y := floori(from.y / size)
	var sx := 1 if dir.x > 0.0 else -1
	var sy := 1 if dir.y > 0.0 else -1
	var step_x := size / absf(dir.x) if dir.x != 0.0 else INF
	var step_y := size / absf(dir.y) if dir.y != 0.0 else INF
	var to_x := ((x + 1) * size - from.x if sx > 0 else from.x - x * size) / absf(dir.x) if dir.x != 0.0 else INF
	var to_y := ((y + 1) * size - from.y if sy > 0 else from.y - y * size) / absf(dir.y) if dir.y != 0.0 else INF
	while true:
		var at := 0.0
		if to_x < to_y:
			at = to_x
			to_x += step_x
			x += sx
		else:
			at = to_y
			to_y += step_y
			y += sy
		if at >= reach:
			return reach
		if x < 0 or y < 0 or x >= map.w or y >= map.h or blocks[y * map.w + x] == 1:
			return at
	return reach
