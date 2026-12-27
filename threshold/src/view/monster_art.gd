class_name MonsterArt
extends RefCounted
## Everybody who isn't a goblin, an orc or a wolf, drawn from above out of plain shapes.
## `r` is their size, `ahead` and `side` are directions one long.


## True when it knew how.
static func draw(on: CanvasItem, m: Monster, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> bool:
	match m.kind.id:
		"skeleton":
			_skull(on, c, r, ahead, side, color, true)
		"bone_king":
			_skull(on, c, r, ahead, side, color, true)
			crown(on, c, r, ahead, side)
		"bone_pile":
			_pile(on, c, r, color)
		"ghost":
			_ghost(on, c, r, ahead, side, color)
		"slime":
			_slime(on, c, r * (0.55 + 0.45 * sqrt(float(m.health) / m.kind.health)), ahead, side, color)
		"mimic":
			_mimic(on, c, r, ahead, side, color, m.windup_ms >= 0)
		"ogre":
			_ogre(on, c, r, ahead, side, color)
		"imp":
			_imp(on, c, r, ahead, side, color)
		"golem":
			_golem(on, c, r, ahead, side, color)
		"dragon":
			_dragon(on, m, c, r, ahead, side, color)
		_:
			return false
	return true


static func crown(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2) -> void:
	var points := PackedVector2Array()
	for k in 7:
		points.append(c - ahead * r * (0.05 if k % 2 == 1 else 0.75) + side * r * (k - 3) * 0.3)
	points.append(c + ahead * r * 0.2 + side * r * 0.9)
	points.append(c + ahead * r * 0.2 - side * r * 0.9)
	on.draw_colored_polygon(points, Palette.INK)
	for k in 3:
		on.draw_circle(c - ahead * r * 0.45 + side * r * (k - 1) * 0.6, r * 0.24, Palette.PAUSE)
	on.draw_line(c + side * r * 0.62 - ahead * r * 0.05, c - side * r * 0.62 - ahead * r * 0.05, Palette.PAUSE, r * 0.26)


static func _bone(on: CanvasItem, a: Vector2, b: Vector2, wide: float, color: Color) -> void:
	for pass_n in 2:
		var paint := Palette.INK if pass_n == 0 else color
		var grow := wide * 0.45 if pass_n == 0 else 0.0
		on.draw_line(a, b, paint, wide + grow)
		var way := (b - a).normalized().orthogonal() * wide * 0.5
		for p: Vector2 in [a + way, a - way, b + way, b - way]:
			on.draw_circle(p, wide * 0.55 + grow * 0.5, paint)


static func _skull(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color, arms: bool) -> void:
	if arms:
		for s: float in [-1.0, 1.0]:
			_bone(on, c + side * s * r * 0.8, c + side * s * r * 1.35 + ahead * r * 0.75, r * 0.2, color)
	var jaw := PackedVector2Array([c + ahead * r * 1.25 + side * r * 0.42, c + ahead * r * 1.25 - side * r * 0.42, c + ahead * r * 0.3 - side * r * 0.62, c + ahead * r * 0.3 + side * r * 0.62])
	on.draw_circle(c, r * 1.08, Palette.INK)
	on.draw_polyline(PackedVector2Array([jaw[3], jaw[0], jaw[1], jaw[2]]), Palette.INK, r * 0.3)
	on.draw_circle(c, r * 0.92, color)
	on.draw_colored_polygon(jaw, color)
	for k in 3:
		on.draw_line(c + ahead * r * 0.95 + side * r * (k - 1) * 0.24, c + ahead * r * 1.25 + side * r * (k - 1) * 0.24, Palette.INK, r * 0.08)
	for s: float in [-1.0, 1.0]:
		on.draw_circle(c + ahead * r * 0.36 + side * s * r * 0.38, r * 0.28, Palette.INK)
		on.draw_circle(c + ahead * r * 0.4 + side * s * r * 0.38, r * 0.1, Palette.DANGER)


static func _ghost(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> void:
	var sway := sin(Time.get_ticks_msec() * 0.004) * r * 0.16
	for pass_n in 2:
		var paint := Color(Palette.INK, 0.55) if pass_n == 0 else Color(color, 0.85)
		var grow := r * 0.14 if pass_n == 0 else 0.0
		var shape := PackedVector2Array()
		for k in 13:
			var a := -PI / 2.0 + PI * k / 12.0
			shape.append(c + ahead * cos(a) * (r + grow) + side * sin(a) * (r + grow))
		for k in 5:
			var deep := 1.75 if k % 2 == 0 else 1.15
			shape.append(c - ahead * (r * deep + grow) + side * ((r * 0.9 + grow) * (1.0 - k * 0.5) + sway))
		on.draw_colored_polygon(shape, paint)
	for s: float in [-1.0, 1.0]:
		on.draw_circle(c + ahead * r * 0.35 + side * s * r * 0.36, r * 0.22, Palette.INK)
	on.draw_circle(c + ahead * r * 0.78, r * 0.17, Palette.INK)


static func _slime(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> void:
	var beat := Time.get_ticks_msec() * 0.005
	for pass_n in 2:
		var grow := r * 0.14 if pass_n == 0 else 0.0
		var shape := PackedVector2Array()
		for k in 24:
			var a := TAU * k / 24.0
			shape.append(c + Vector2.from_angle(a) * (r * (1.08 + 0.08 * sin(a * 3.0 + beat)) + grow))
		on.draw_colored_polygon(shape, color.darkened(0.6) if pass_n == 0 else color)
	on.draw_circle(c, r * 0.72, color.lightened(0.25))
	for p: Vector2 in [Vector2(-0.35, 0.4), Vector2(-0.5, -0.25), Vector2(0.1, -0.55)]:
		on.draw_circle(c + ahead * p.x * r + side * p.y * r, r * 0.13, color.darkened(0.25))
	for s: float in [-1.0, 1.0]:
		on.draw_circle(c + ahead * r * 0.42 + side * s * r * 0.34, r * 0.21, Palette.PAPER)
		on.draw_circle(c + ahead * r * 0.5 + side * s * r * 0.34, r * 0.11, Palette.INK)


static func _mimic(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color, biting: bool) -> void:
	var gape := 0.75 if biting else 0.42
	var back := PackedVector2Array([c - ahead * r * 1.05 + side * r * 1.15, c - ahead * r * 1.05 - side * r * 1.15, c + ahead * r * 0.1 - side * r * 1.15, c + ahead * r * 0.1 + side * r * 1.15])
	var lip := c + ahead * r * (0.1 + gape)
	var front := PackedVector2Array([lip + side * r * 1.15, lip - side * r * 1.15, lip + ahead * r * 0.42 - side * r * 1.05, lip + ahead * r * 0.42 + side * r * 1.05])
	on.draw_colored_polygon(_grown(PackedVector2Array([back[0], back[1], front[2], front[3]]), r * 0.16), Palette.INK)
	on.draw_colored_polygon(back, color)
	on.draw_colored_polygon(front, color)
	on.draw_line(c - ahead * r * 0.45 + side * r * 1.15, c - ahead * r * 0.45 - side * r * 1.15, Palette.PAUSE, r * 0.2)
	on.draw_line(c + ahead * r * 0.1, lip + ahead * r * 0.2, Palette.BLOOD, r * 0.55)
	for k in 5:
		var at := side * r * (k - 2) * 0.46
		on.draw_colored_polygon(PackedVector2Array([c + ahead * r * 0.08 + at + side * r * 0.2, c + ahead * r * 0.08 + at - side * r * 0.2, c + ahead * r * 0.4 + at]), Palette.PAPER)
		on.draw_colored_polygon(PackedVector2Array([lip + at + side * r * 0.2, lip + at - side * r * 0.2, lip - ahead * r * 0.3 + at]), Palette.PAPER)
	for s: float in [-1.0, 1.0]:
		on.draw_circle(c - ahead * r * 0.12 + side * s * r * 0.6, r * 0.27, Palette.INK)
		on.draw_circle(c - ahead * r * 0.1 + side * s * r * 0.6, r * 0.2, Palette.PAUSE)
		on.draw_circle(c - ahead * r * 0.04 + side * s * r * 0.6, r * 0.09, Palette.INK)


static func _grown(shape: PackedVector2Array, by: float) -> PackedVector2Array:
	var middle := Vector2.ZERO
	for p in shape:
		middle += p / shape.size()
	var out := PackedVector2Array()
	for p in shape:
		out.append(p + (p - middle).normalized() * by * 1.5)
	return out


static func _ogre(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> void:
	# A club over one shoulder, and shoulders wider than any door.
	var hand := c + side * r * 1.15 + ahead * r * 0.35
	for pass_n in 2:
		var grow := r * 0.16 if pass_n == 0 else 0.0
		on.draw_line(hand - ahead * r * 0.3, hand + ahead * r * 1.0, Palette.INK if pass_n == 0 else Palette.WOOD_DARK, r * 0.24 + grow)
		on.draw_circle(hand + ahead * r * 1.05, r * 0.36 + grow * 0.5, Palette.INK if pass_n == 0 else Palette.WOOD)
	for pass_n in 2:
		var grow := r * 0.13 if pass_n == 0 else 0.0
		for s: float in [-1.0, 1.0]:
			on.draw_circle(c + side * s * r * 0.95 - ahead * r * 0.1, r * 0.48 + grow, Palette.INK if pass_n == 0 else color.darkened(0.15))
		on.draw_circle(c, r * 0.95 + grow, Palette.INK if pass_n == 0 else color)
	on.draw_circle(c + ahead * r * 0.25, r * 0.55, color.lightened(0.18))
	for s: float in [-1.0, 1.0]:
		on.draw_circle(c + ahead * r * 0.42 + side * s * r * 0.24, r * 0.1, Palette.INK)
		on.draw_colored_polygon(PackedVector2Array([c + ahead * r * 0.7 + side * s * r * 0.2, c + ahead * r * 0.7 + side * s * r * 0.42, c + ahead * r * 1.08 + side * s * r * 0.36]), Palette.PAPER)
	on.draw_line(c + ahead * r * 0.56 + side * r * 0.42, c + ahead * r * 0.62 - side * r * 0.42, Palette.INK, r * 0.08)


static func _imp(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> void:
	var beat := Time.get_ticks_msec() * 0.012
	for pass_n in 2:
		var grow := r * 0.16 if pass_n == 0 else 0.0
		var flame := PackedVector2Array()
		for k in 18:
			var a := PI * 0.42 + PI * 1.16 * k / 17.0
			var out := 1.0 + (0.62 + 0.22 * sin(beat + k * 1.7) if k % 2 == 1 else 0.12)
			flame.append(c + (ahead * cos(a) + side * sin(a)) * (r * out + grow))
		on.draw_colored_polygon(flame, Palette.INK if pass_n == 0 else Palette.PAUSE)
		on.draw_circle(c, r * 0.95 + grow, Palette.INK if pass_n == 0 else color)
	for s: float in [-1.0, 1.0]:
		on.draw_colored_polygon(PackedVector2Array([c + ahead * r * 0.45 + side * s * r * 0.85, c + ahead * r * 0.8 + side * s * r * 0.4, c + ahead * r * 1.4 + side * s * r * 0.95]), Palette.INK)
		on.draw_circle(c + ahead * r * 0.35 + side * s * r * 0.36, r * 0.24, Palette.PAPER)
		on.draw_circle(c + ahead * r * 0.44 + side * s * r * 0.32, r * 0.12, Palette.INK)
	on.draw_line(c + ahead * r * 0.74 + side * r * 0.28, c + ahead * r * 0.74 - side * r * 0.28, Palette.INK, r * 0.12)


static func _golem(on: CanvasItem, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> void:
	for pass_n in 2:
		var grow := r * 0.13 if pass_n == 0 else 0.0
		for s: float in [-1.0, 1.0]:
			on.draw_colored_polygon(_block(c + side * s * r * 1.05 + ahead * r * 0.35, ahead, side, r * 0.42 + grow, r * 0.34 + grow), Palette.INK if pass_n == 0 else color.darkened(0.2))
		on.draw_colored_polygon(_block(c, ahead, side, r * 0.8 + grow, r * 0.95 + grow), Palette.INK if pass_n == 0 else color)
	on.draw_colored_polygon(_block(c + ahead * r * 0.15, ahead, side, r * 0.45, r * 0.5), color.lightened(0.15))
	on.draw_polyline(PackedVector2Array([c - ahead * r * 0.7 + side * r * 0.5, c - ahead * r * 0.35 + side * r * 0.2, c - ahead * r * 0.45 - side * r * 0.25]), Palette.PAUSE, r * 0.12)
	on.draw_line(c + ahead * r * 0.35 + side * r * 0.36, c + ahead * r * 0.35 - side * r * 0.36, Palette.INK, r * 0.3)
	for s: float in [-1.0, 1.0]:
		on.draw_circle(c + ahead * r * 0.35 + side * s * r * 0.24, r * 0.12, Palette.PAUSE)


static func _block(c: Vector2, ahead: Vector2, side: Vector2, long: float, wide: float) -> PackedVector2Array:
	var cut := minf(long, wide) * 0.35
	return PackedVector2Array([c + ahead * long + side * (wide - cut), c + ahead * long - side * (wide - cut), c + ahead * (long - cut) - side * wide, c - ahead * (long - cut) - side * wide, c - ahead * long - side * (wide - cut), c - ahead * long + side * (wide - cut), c - ahead * (long - cut) + side * wide, c + ahead * (long - cut) + side * wide])


static func _dragon(on: CanvasItem, m: Monster, c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> void:
	var now := Time.get_ticks_msec() * 0.001
	var flap := 0.12 * sin(now * 2.0)
	var full := 1.0 - float(m.windup_ms) / Tuning.i("dragon", "windup_ms") if m.is_breathing and m.windup_ms >= 0 else 0.0
	for pass_n in 2:
		var grow := r * 0.1 if pass_n == 0 else 0.0
		# Tail.
		for k in 9:
			var at := c - ahead * r * (0.8 + k * 0.19) + side * sin(now * 1.5 + k * 0.5) * r * 0.05 * k
			on.draw_circle(at, r * (0.36 - k * 0.032) + grow, Palette.INK if pass_n == 0 else color.darkened(0.05 * k))
		# Wings.
		for s: float in [-1.0, 1.0]:
			var root := c + side * s * r * 0.4 + ahead * r * 0.2
			var wing := PackedVector2Array([root + ahead * (r * 0.25 + grow), c + side * s * r * (1.5 + flap) + ahead * (r * 0.55 + grow), c + side * s * (r * (2.0 + flap) + grow) - ahead * r * 0.25, c + side * s * r * 1.45 - ahead * (r * 0.3 - grow), c + side * s * r * (1.4 + flap) - ahead * (r * 0.95 + grow), c + side * s * r * 0.95 - ahead * (r * 0.5 + grow), root - ahead * (r * 0.8 + grow)])
			on.draw_colored_polygon(wing, Palette.INK if pass_n == 0 else color.darkened(0.3))
		on.draw_circle(c, r * 0.72 + grow, Palette.INK if pass_n == 0 else color)
		on.draw_circle(c + ahead * r * 0.55, r * 0.46 + grow, Palette.INK if pass_n == 0 else color)
		on.draw_colored_polygon(_block(c + ahead * r * 1.05, ahead, side, r * 0.46 + grow, r * 0.4 + grow), Palette.INK if pass_n == 0 else color.lightened(0.08))
	for k in 4:
		var at := c - ahead * r * (0.95 - k * 0.42)
		on.draw_colored_polygon(PackedVector2Array([at + ahead * r * 0.2, at + side * r * 0.13 - ahead * r * 0.1, at - side * r * 0.13 - ahead * r * 0.1]), Palette.PAUSE)
	for s: float in [-1.0, 1.0]:
		on.draw_colored_polygon(PackedVector2Array([c + ahead * r * 0.82 + side * s * r * 0.24, c + ahead * r * 0.72 + side * s * r * 0.44, c + ahead * r * 0.3 + side * s * r * 0.68]), Palette.PAPER)
		on.draw_circle(c + ahead * r * 1.05 + side * s * r * 0.26, r * 0.12, Palette.PAUSE)
		on.draw_circle(c + ahead * r * 1.09 + side * s * r * 0.26, r * 0.055, Palette.INK)
		on.draw_circle(c + ahead * r * 1.42 + side * s * r * 0.13, r * 0.05, Palette.INK)
	if full > 0.0:
		on.draw_circle(c + ahead * r * 1.55, r * (0.12 + 0.3 * full), Palette.PAUSE)
		on.draw_circle(c + ahead * r * 1.55, r * (0.06 + 0.18 * full), Palette.PAPER)


## A heap with a skull on top.
static func _pile(on: CanvasItem, c: Vector2, r: float, color: Color) -> void:
	for k in 7:
		var a := k * 2.4
		var d := Vector2.from_angle(a)
		_bone(on, c + d * r * 1.05, c - d.rotated(0.7) * r * 0.55, r * 0.22, color.darkened(0.12 * (k % 3)))
	_skull(on, c + Vector2(0, -r * 0.1), r * 0.55, Vector2.DOWN, Vector2.LEFT, color, false)


## What's left of a skeleton, and how long until it gets up.
static func bones(on: CanvasItem, m: Monster, c: Vector2, r: float, color: Color, pt: float) -> void:
	for k in 4:
		var d := Vector2.from_angle(k * 1.9 + m.index)
		_bone(on, c + d * r * 0.95, c + d.rotated(1.9) * r * 0.35, r * 0.17, color.darkened(0.1))
	_skull(on, c, r * 0.48, Vector2.DOWN, Vector2.LEFT, color, false)
	var part := 1.0 - float(m.bones_ms) / m.kind.rises_ms
	on.draw_arc(c, r * 1.5, -PI / 2.0, -PI / 2.0 + TAU * part, 32, Palette.INK, 7.0 * pt)
	on.draw_arc(c, r * 1.5, -PI / 2.0, -PI / 2.0 + TAU * part, 32, Palette.DANGER, 4.0 * pt)


## A mimic keeping still. Watch it long enough and an eye opens.
static func disguise(on: CanvasItem, m: Monster, c: Vector2, pt: float) -> void:
	var peeks := (Time.get_ticks_msec() + m.index * 1700) % 5200 < 260
	if m.disguise == "door":
		var out := Vector2.from_angle(Angles.radians(m.facing))
		var at := c - out * FloorMap.CELL * MapCamera.CM * 0.62
		var along := out.orthogonal() * 48.0
		on.draw_line(at - along, at + along, Palette.WOOD_DARK, 26.0)
		on.draw_line(at - along * 0.94, at - along * 0.04, Palette.WOOD, 15.0)
		on.draw_line(at + along * 0.04, at + along * 0.94, Palette.WOOD, 15.0)
		for s: float in [-1.0, 1.0]:
			on.draw_circle(at + along * s * 0.2, 5.0, Palette.PAPER if peeks else Palette.PAUSE)
		return
	on.draw_circle(c, 20.0 * pt, Color(Palette.PAUSE, 0.25))
	LootScreen.draw_box(on, c, 13.0 * pt, 0.0)
	if peeks:
		for s: float in [-1.0, 1.0]:
			on.draw_circle(c + Vector2(s * 4.5, -1.0) * pt, 2.6 * pt, Palette.PAPER)
			on.draw_circle(c + Vector2(s * 4.5, -1.0) * pt, 1.3 * pt, Palette.INK)
