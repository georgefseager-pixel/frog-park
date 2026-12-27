class_name Icons
extends RefCounted
## Small pictures made of plain shapes. `r` is roughly half the width.


static func signal_icon(on: CanvasItem, sig: int, c: Vector2, r: float, color: Color) -> void:
	match sig:
		Waypoint.SUN:
			on.draw_circle(c, r * 0.52, color)
			for k in 8:
				var d := Vector2.from_angle(TAU * k / 8.0)
				on.draw_line(c + d * r * 0.68, c + d * r, color, r * 0.2)
		Waypoint.MOON:
			var pts := PackedVector2Array()
			for k in 15:
				pts.append(c + Vector2.from_angle(lerpf(-2.2, 2.2, k / 14.0) + PI * 0.9) * r * 0.92)
			for k in 11:
				pts.append(c + Vector2(r * 0.42, -r * 0.12) + Vector2.from_angle(lerpf(1.95, -1.95, k / 10.0) + PI * 0.9) * r * 0.66)
			on.draw_colored_polygon(pts, color)
		_:
			on.draw_colored_polygon(star(c, r, 5, 0.45), color)


static func star(c: Vector2, r: float, points: int, inner: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for k in points * 2:
		pts.append(c + Vector2.from_angle(-PI / 2.0 + PI * k / points) * (r if k % 2 == 0 else r * inner))
	return pts


## The shape for a place in the party. It goes with the class.
static func hero_mark(n: int, c: Vector2, r: float) -> PackedVector2Array:
	var at := ["knight", "rogue", "wizard", "cleric", "barbarian", "ranger", "druid", "bard"].find(Palette.kind(n))
	return hero_shape(at if at >= 0 else n, c, r)


## Shapes you can tell apart without the colours: shield, dagger, hat, cross, hammer,
## arrowhead, leaf and note.
static func hero_shape(n: int, c: Vector2, r: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	match n % 8:
		0:
			for p: Vector2 in [Vector2(-0.82, -0.82), Vector2(0.82, -0.82), Vector2(0.82, 0.2), Vector2(0.0, 1.05), Vector2(-0.82, 0.2)]:
				pts.append(c + p * r)
		1:
			for p: Vector2 in [Vector2(0.0, -1.1), Vector2(0.95, 0.0), Vector2(0.0, 1.1), Vector2(-0.95, 0.0)]:
				pts.append(c + p * r)
		2:
			for p: Vector2 in [Vector2(0.0, -1.15), Vector2(1.05, 0.8), Vector2(-1.05, 0.8)]:
				pts.append(c + p * r)
		4:
			for p: Vector2 in [Vector2(-1.05, -0.95), Vector2(1.05, -0.95), Vector2(1.05, -0.15), Vector2(0.26, -0.15), Vector2(0.26, 1.1), Vector2(-0.26, 1.1), Vector2(-0.26, -0.15), Vector2(-1.05, -0.15)]:
				pts.append(c + p * r)
		5:
			for p: Vector2 in [Vector2(0.0, -1.15), Vector2(0.95, 0.95), Vector2(0.0, 0.35), Vector2(-0.95, 0.95)]:
				pts.append(c + p * r)
		6:
			for k in 16:
				var a := TAU * k / 16.0
				pts.append(c + Vector2(sin(a) * 0.72 * absf(cos(a / 2.0)) * 1.3, -cos(a) * 1.1) * r)
		7:
			for p: Vector2 in [Vector2(0.0, -1.1), Vector2(0.9, -0.65), Vector2(0.9, -0.05), Vector2(0.3, -0.35), Vector2(0.3, 0.75), Vector2(-0.05, 1.05), Vector2(-0.6, 1.0), Vector2(-0.75, 0.6), Vector2(-0.45, 0.3), Vector2(0.0, 0.3)]:
				pts.append(c + p * r)
		_:
			for p: Vector2 in [Vector2(-0.38, -1.0), Vector2(0.38, -1.0), Vector2(0.38, -0.38), Vector2(1.0, -0.38), Vector2(1.0, 0.38), Vector2(0.38, 0.38), Vector2(0.38, 1.0), Vector2(-0.38, 1.0), Vector2(-0.38, 0.38), Vector2(-1.0, 0.38), Vector2(-1.0, -0.38), Vector2(-0.38, -0.38)]:
				pts.append(c + p * r)
	return pts


static func draw_named(on: CanvasItem, icon: StringName, c: Vector2, r: float, color: Color) -> void:
	match icon:
		&"sun":
			signal_icon(on, Waypoint.SUN, c, r, color)
		&"moon":
			signal_icon(on, Waypoint.MOON, c, r, color)
		&"star":
			signal_icon(on, Waypoint.STAR, c, r, color)
		&"go":
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-0.6, -0.85) * r, c + Vector2(0.95, 0.0) * r, c + Vector2(-0.6, 0.85) * r]), color)
		&"pause":
			on.draw_rect(Rect2(c + Vector2(-0.7, -0.8) * r, Vector2(0.5, 1.6) * r), color)
			on.draw_rect(Rect2(c + Vector2(0.2, -0.8) * r, Vector2(0.5, 1.6) * r), color)
		&"undo":
			on.draw_arc(c + Vector2(0.05, 0.1) * r, r * 0.65, -PI * 0.75, PI * 0.6, 20, color, r * 0.24)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-1.0, -0.3) * r, c + Vector2(-0.15, -0.95) * r, c + Vector2(-0.05, 0.0) * r]), color)
		&"map":
			for k in 4:
				var d := Vector2(1 if k % 2 == 0 else -1, 1 if k < 2 else -1)
				var corner := c + d * r * 0.85
				on.draw_line(corner + Vector2(d.x * r * 0.1, 0), corner - Vector2(d.x * r * 0.6, 0), color, r * 0.22)
				on.draw_line(corner + Vector2(0, d.y * r * 0.1), corner - Vector2(0, d.y * r * 0.6), color, r * 0.22)
		&"remove":
			on.draw_line(c + Vector2(-0.6, -0.6) * r, c + Vector2(0.6, 0.6) * r, color, r * 0.28)
			on.draw_line(c + Vector2(-0.6, 0.6) * r, c + Vector2(0.6, -0.6) * r, color, r * 0.28)
		&"clock":
			on.draw_arc(c, r * 0.8, 0.0, TAU, 28, color, r * 0.2)
			on.draw_line(c, c + Vector2(0, -0.5) * r, color, r * 0.2)
			on.draw_line(c, c + Vector2(0.4, 0.1) * r, color, r * 0.2)
		&"eye":
			var pts := PackedVector2Array()
			for k in 13:
				pts.append(c + Vector2(lerpf(-1.0, 1.0, k / 12.0), -sin(PI * k / 12.0) * 0.6) * r)
			for k in 13:
				pts.append(c + Vector2(lerpf(1.0, -1.0, k / 12.0), sin(PI * k / 12.0) * 0.6) * r)
			on.draw_polyline(pts, color, r * 0.18)
			on.draw_circle(c, r * 0.28, color)


		&"listen":
			for k in 3:
				on.draw_arc(c + Vector2(-0.7, 0.0) * r, r * (0.45 + 0.5 * k), -0.8, 0.8, 12, color, r * 0.2)
		&"door":
			on.draw_rect(Rect2(c + Vector2(-0.55, -0.9) * r, Vector2(1.1, 1.8) * r), color)
			on.draw_circle(c + Vector2(0.28, 0.1) * r, r * 0.14, Palette.INK)
		&"kick":
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-0.75, -0.9) * r, c + Vector2(-0.05, -0.9) * r, c + Vector2(0.0, 0.05) * r, c + Vector2(0.9, 0.3) * r, c + Vector2(0.9, 0.85) * r, c + Vector2(-0.75, 0.85) * r]), color)
		&"blast":
			on.draw_colored_polygon(star(c, r * 1.05, 8, 0.5), color)
		&"clear":
			on.draw_polyline(PackedVector2Array([c + Vector2(-0.8, 0.0) * r, c + Vector2(-0.2, 0.6) * r, c + Vector2(0.85, -0.6) * r]), color, r * 0.28)
		&"sword":
			on.draw_line(c + Vector2(-0.8, 0.8) * r, c + Vector2(0.85, -0.85) * r, color, r * 0.26)
			on.draw_line(c + Vector2(-0.75, 0.05) * r, c + Vector2(-0.05, 0.75) * r, color, r * 0.22)
		&"again":
			on.draw_arc(c, r * 0.7, -PI * 0.35, PI * 1.35, 22, color, r * 0.24)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(0.05, -1.05) * r, c + Vector2(0.95, -0.75) * r, c + Vector2(0.2, -0.1) * r]), color)
		&"box":
			LootScreen.draw_box(on, c, r * 0.95, 0.0)
		&"cards":
			on.draw_rect(Rect2(c + Vector2(-0.85, -0.75) * r, Vector2(1.05, 1.5) * r), Color(color, 0.5))
			on.draw_rect(Rect2(c + Vector2(-0.25, -0.75) * r, Vector2(1.1, 1.5) * r), Palette.BUTTON)
			on.draw_rect(Rect2(c + Vector2(-0.12, -0.75) * r, Vector2(1.0, 1.5) * r), color)
		&"stairs":
			for k in 4:
				on.draw_rect(Rect2(c + Vector2(-1.0 + k * 0.5, -0.8 + k * 0.45) * r, Vector2(0.5, 1.7 - k * 0.45) * r), color)
		&"blink", &"swap", &"toad", &"chicken", &"feet", &"glass", &"bow", &"cloak", &"fire", &"bolt", &"water", &"oil", &"poison", &"frost", &"wind", &"heal", &"shield", &"bash", &"sneak", &"key", &"lock", &"roar", &"note", &"chord":
			_power(on, icon, c, r, color)
		&"magnet", &"cloud", &"banana", &"fangs", &"meteor", &"spikes", &"skull", &"hammer", &"spear", &"daggers", &"pan", &"boots", &"mask", &"ring", &"ghost":
			_thing(on, icon, c, r, color)
		&"stack", &"split", &"cross", &"hold", &"two":
			_sweep_icon(on, icon, c, r, color)


## A wall with a doorway in it, seen from above, and where people go.
static func _sweep_icon(on: CanvasItem, icon: StringName, c: Vector2, r: float, color: Color) -> void:
	var w := r * 0.16
	var wall := c + Vector2(0, r * 0.15)
	var gaps: Array = [[-0.28, 0.28]] if icon != &"two" else [[-0.75, -0.35], [0.35, 0.75]]
	var from := -1.15
	for gap: Array in gaps:
		on.draw_line(wall + Vector2(from * r, 0), wall + Vector2(gap[0] * r, 0), color, w * 1.3)
		from = gap[1]
	on.draw_line(wall + Vector2(from * r, 0), wall + Vector2(1.15 * r, 0), color, w * 1.3)
	match icon:
		&"stack":
			for x: float in [-0.95, -0.5, 0.5, 0.95]:
				on.draw_circle(c + Vector2(x, 0.65) * r, r * 0.19, color)
		&"split":
			for x: float in [-1.0, 1.0]:
				_arrow(on, PackedVector2Array([c + Vector2(x * 0.14, 0.95) * r, c + Vector2(x * 0.14, -0.3) * r, c + Vector2(x * 0.95, -0.45) * r]), color, w)
		&"cross":
			for x: float in [-1.0, 1.0]:
				_arrow(on, PackedVector2Array([c + Vector2(x * 0.6, 0.95) * r, c + Vector2(-x * 0.75, -0.75) * r]), color, w)
		&"hold":
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(0, 0.95) * r, c + Vector2(-0.6, -0.85) * r, c + Vector2(0.6, -0.85) * r]), Color(color, color.a * 0.5))
			on.draw_circle(c + Vector2(0, 0.85) * r, r * 0.2, color)
		&"two":
			for x: float in [-0.55, 0.55]:
				_arrow(on, PackedVector2Array([c + Vector2(x, 0.95) * r, c + Vector2(x, -0.8) * r]), color, w)


static func _arrow(on: CanvasItem, points: PackedVector2Array, color: Color, w: float) -> void:
	on.draw_polyline(points, color, w)
	var tip := points[-1]
	var dir := (tip - points[-2]).normalized()
	var side := dir.orthogonal()
	on.draw_colored_polygon(PackedVector2Array([tip + dir * w * 2.0, tip + side * w * 1.8 - dir * w, tip - side * w * 1.8 - dir * w]), color)


static func act_icon(act: int) -> StringName:
	return [&"", &"listen", &"eye", &"door", &"kick", &"blast", &"key", &"blast", &"bash"][act]


## Icons for abilities and conditions.
static func _power(on: CanvasItem, icon: StringName, c: Vector2, r: float, color: Color) -> void:
	match icon:
		&"fire":
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(0.05, -1.1) * r, c + Vector2(0.75, -0.1) * r, c + Vector2(0.6, 0.65) * r, c + Vector2(0, 1.0) * r, c + Vector2(-0.6, 0.65) * r, c + Vector2(-0.8, 0.0) * r, c + Vector2(-0.35, -0.3) * r]), color)
		&"bolt":
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(0.35, -1.05) * r, c + Vector2(-0.7, 0.2) * r, c + Vector2(-0.05, 0.2) * r]), color)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-0.35, 1.05) * r, c + Vector2(0.7, -0.2) * r, c + Vector2(0.05, -0.2) * r]), color)
		&"water", &"oil", &"poison":
			on.draw_circle(c + Vector2(0, 0.3) * r, r * 0.65, color)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -1.05) * r, c + Vector2(0.58, 0.05) * r, c + Vector2(-0.58, 0.05) * r]), color)
			if icon == &"oil":
				on.draw_circle(c + Vector2(0.75, -0.55) * r, r * 0.25, color)
			elif icon == &"poison":
				on.draw_circle(c + Vector2(-0.22, 0.25) * r, r * 0.15, Palette.INK)
				on.draw_circle(c + Vector2(0.22, 0.25) * r, r * 0.15, Palette.INK)
		&"frost":
			for k in 3:
				var way := Vector2.from_angle(k * PI / 3.0 + PI / 2.0) * r
				on.draw_line(c - way, c + way, color, r * 0.22)
		&"wind":
			for y: float in [-0.5, 0.05, 0.6]:
				on.draw_polyline(PackedVector2Array([c + Vector2(-0.9, y) * r, c + Vector2(-0.2, y - 0.2) * r, c + Vector2(0.3, y + 0.1) * r, c + Vector2(0.95, y - 0.12) * r]), color, r * 0.2)
		&"heal":
			on.draw_rect(Rect2(c + Vector2(-0.28, -0.9) * r, Vector2(0.56, 1.8) * r), color)
			on.draw_rect(Rect2(c + Vector2(-0.9, -0.28) * r, Vector2(1.8, 0.56) * r), color)
		&"shield", &"bash":
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-0.75, -0.85) * r, c + Vector2(0.75, -0.85) * r, c + Vector2(0.7, 0.2) * r, c + Vector2(0, 1.0) * r, c + Vector2(-0.7, 0.2) * r]), color)
			if icon == &"bash":
				for y: float in [-0.6, 0.0, 0.6]:
					on.draw_line(c + Vector2(0.95, y) * r, c + Vector2(1.35, y * 1.2) * r, color, r * 0.16)
		&"sneak":
			on.draw_arc(c + Vector2(0, 0.1) * r, r * 0.85, PI, TAU, 16, color, r * 0.2)
			on.draw_arc(c + Vector2(0, 0.1) * r, r * 0.85, 0.0, PI, 16, color, r * 0.2)
			on.draw_line(c + Vector2(-0.9, 0.9) * r, c + Vector2(0.9, -0.7) * r, color, r * 0.24)
		&"blink":
			on.draw_circle(c + Vector2(-0.55, 0.5) * r, r * 0.3, Color(color, 0.45))
			on.draw_circle(c + Vector2(-0.05, 0.1) * r, r * 0.2, Color(color, 0.7))
			on.draw_colored_polygon(star(c + Vector2(0.45, -0.4) * r, r * 0.7, 4, 0.35), color)
		&"swap":
			for s: float in [-1.0, 1.0]:
				on.draw_line(c + Vector2(-0.75 * s, 0.42 * s) * r, c + Vector2(0.45 * s, 0.42 * s) * r, color, r * 0.26)
				on.draw_colored_polygon(PackedVector2Array([c + Vector2(1.0 * s, 0.42 * s) * r, c + Vector2(0.4 * s, 0.0) * r, c + Vector2(0.4 * s, 0.84 * s) * r]), color)
		&"toad":
			on.draw_circle(c + Vector2(0, 0.25) * r, r * 0.75, color)
			for s: float in [-1.0, 1.0]:
				on.draw_circle(c + Vector2(0.5 * s, -0.45) * r, r * 0.36, color)
				on.draw_circle(c + Vector2(0.5 * s, -0.5) * r, r * 0.16, Palette.INK)
			on.draw_line(c + Vector2(-0.45, 0.4) * r, c + Vector2(0.45, 0.4) * r, Palette.INK, r * 0.14)
		&"chicken":
			on.draw_circle(c + Vector2(-0.1, 0.25) * r, r * 0.65, color)
			on.draw_circle(c + Vector2(0.45, -0.4) * r, r * 0.38, color)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(0.78, -0.5) * r, c + Vector2(1.15, -0.3) * r, c + Vector2(0.75, -0.2) * r]), Palette.PAUSE)
			on.draw_circle(c + Vector2(0.4, -0.82) * r, r * 0.18, Palette.DANGER)
			on.draw_circle(c + Vector2(0.52, -0.45) * r, r * 0.09, Palette.INK)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-0.55, 0.1) * r, c + Vector2(-1.1, -0.45) * r, c + Vector2(-0.5, -0.25) * r]), color)
		&"feet":
			for s: float in [-0.45, 0.45]:
				on.draw_circle(c + Vector2(s, 0.35 - s * 0.6) * r, r * 0.33, color)
				on.draw_circle(c + Vector2(s, -0.15 - s * 0.6) * r, r * 0.28, color)
		&"glass":
			on.draw_circle(c + Vector2(-0.3, 0.3) * r, r * 0.55, color)
			on.draw_line(c + Vector2(-0.3, 0.3) * r, c + Vector2(0.85, -0.75) * r, color, r * 0.5)
			on.draw_line(c + Vector2(-0.4, 0.1) * r, c + Vector2(0.1, 0.45) * r, Palette.INK, r * 0.1)
		&"bow":
			on.draw_arc(c + Vector2(-0.35, 0) * r, r * 0.95, -1.1, 1.1, 16, color, r * 0.22)
			on.draw_line(c + Vector2(0.08, -0.85) * r, c + Vector2(0.08, 0.85) * r, color, r * 0.08)
			on.draw_line(c + Vector2(-0.9, 0) * r, c + Vector2(0.9, 0) * r, color, r * 0.14)
		&"cloak":
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-0.35, -0.9) * r, c + Vector2(0.35, -0.9) * r, c + Vector2(0.85, 0.75) * r, c + Vector2(0.3, 0.95) * r, c + Vector2(0, 0.65) * r, c + Vector2(-0.3, 0.95) * r, c + Vector2(-0.85, 0.75) * r]), color)
		&"roar":
			on.draw_circle(c + Vector2(-0.45, 0.1) * r, r * 0.55, color)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(-0.5, 0.1) * r, c + Vector2(0.2, -0.35) * r, c + Vector2(0.2, 0.55) * r]), Palette.INK)
			for k in 2:
				on.draw_arc(c + Vector2(-0.4, 0.1) * r, r * (0.95 + 0.42 * k), -0.7, 0.7, 12, color, r * 0.2)
		&"note", &"chord":
			on.draw_circle(c + Vector2(-0.4, 0.65) * r, r * 0.36, color)
			on.draw_line(c + Vector2(-0.12, 0.65) * r, c + Vector2(-0.12, -0.9) * r, color, r * 0.2)
			if icon == &"note":
				on.draw_line(c + Vector2(-0.12, -0.8) * r, c + Vector2(0.6, -0.35) * r, color, r * 0.28)
			else:
				on.draw_circle(c + Vector2(0.55, 0.45) * r, r * 0.36, color)
				on.draw_line(c + Vector2(0.83, 0.45) * r, c + Vector2(0.83, -1.05) * r, color, r * 0.2)
				on.draw_line(c + Vector2(-0.2, -0.82) * r, c + Vector2(0.92, -1.0) * r, color, r * 0.32)
		&"key":
			on.draw_arc(c + Vector2(-0.45, -0.1) * r, r * 0.42, 0.0, TAU, 18, color, r * 0.24)
			on.draw_line(c + Vector2(0.0, -0.1) * r, c + Vector2(1.0, -0.1) * r, color, r * 0.24)
			on.draw_line(c + Vector2(0.62, -0.1) * r, c + Vector2(0.62, 0.45) * r, color, r * 0.2)
			on.draw_line(c + Vector2(0.92, -0.1) * r, c + Vector2(0.92, 0.35) * r, color, r * 0.2)
		&"lock":
			on.draw_arc(c + Vector2(0, -0.25) * r, r * 0.45, PI, TAU, 14, color, r * 0.24)
			on.draw_rect(Rect2(c + Vector2(-0.7, -0.2) * r, Vector2(1.4, 1.1) * r), color)


## Icons for things you find.
static func _thing(on: CanvasItem, icon: StringName, c: Vector2, r: float, color: Color) -> void:
	match icon:
		&"magnet":
			on.draw_arc(c + Vector2(0, 0.15) * r, r * 0.6, 0.0, PI, 16, color, r * 0.42)
			for s: float in [-1.0, 1.0]:
				on.draw_line(c + Vector2(0.6 * s, 0.17) * r, c + Vector2(0.6 * s, -0.45) * r, color, r * 0.42)
				on.draw_line(c + Vector2(0.6 * s, -0.5) * r, c + Vector2(0.6 * s, -0.95) * r, Palette.PAPER, r * 0.42)
		&"cloud":
			for p: Vector3 in [Vector3(-0.5, 0.2, 0.45), Vector3(0.05, -0.2, 0.6), Vector3(0.6, 0.2, 0.42)]:
				on.draw_circle(c + Vector2(p.x, p.y) * r, r * p.z, color)
			on.draw_rect(Rect2(c + Vector2(-0.55, 0.15) * r, Vector2(1.15, 0.48) * r), color)
		&"banana":
			on.draw_arc(c + Vector2(0, -0.65) * r, r * 1.05, 0.35, PI - 0.35, 18, color, r * 0.4)
			on.draw_circle(c + Vector2(-0.98, -0.3) * r, r * 0.13, Palette.WOOD_DARK)
			on.draw_circle(c + Vector2(0.98, -0.3) * r, r * 0.13, Palette.WOOD_DARK)
		&"fangs":
			on.draw_arc(c + Vector2(0, -0.9) * r, r * 0.95, 0.35, PI - 0.35, 16, color, r * 0.3)
			for s: float in [-1.0, 1.0]:
				on.draw_colored_polygon(PackedVector2Array([c + Vector2(0.18 * s, -0.05) * r, c + Vector2(0.72 * s, -0.25) * r, c + Vector2(0.46 * s, 0.95) * r]), Palette.PAPER)
		&"meteor":
			for k in 3:
				on.draw_line(c + Vector2(0.95 - k * 0.1, -1.0 + k * 0.45) * r, c + Vector2(-0.1, 0.1 + k * 0.12) * r, Color(color, 0.55), r * 0.2)
			on.draw_circle(c + Vector2(-0.3, 0.35) * r, r * 0.62, color)
			on.draw_circle(c + Vector2(-0.45, 0.2) * r, r * 0.15, Palette.INK)
			on.draw_circle(c + Vector2(-0.1, 0.55) * r, r * 0.11, Palette.INK)
		&"spikes":
			on.draw_circle(c, r * 0.55, color)
			for k in 8:
				var way := Vector2.from_angle(k * TAU / 8.0)
				on.draw_colored_polygon(PackedVector2Array([c + way * r * 1.1, c + way.rotated(0.32) * r * 0.55, c + way.rotated(-0.32) * r * 0.55]), color)
		&"skull":
			on.draw_circle(c + Vector2(0, -0.2) * r, r * 0.78, color)
			on.draw_rect(Rect2(c + Vector2(-0.42, 0.3) * r, Vector2(0.84, 0.6) * r), color)
			for s: float in [-1.0, 1.0]:
				on.draw_circle(c + Vector2(0.33 * s, -0.15) * r, r * 0.22, Palette.INK)
			for x: float in [-0.14, 0.14]:
				on.draw_line(c + Vector2(x, 0.55) * r, c + Vector2(x, 0.92) * r, Palette.INK, r * 0.1)
		&"hammer":
			on.draw_line(c + Vector2(-0.75, 0.95) * r, c + Vector2(0.3, -0.35) * r, Palette.WOOD, r * 0.24)
			on.draw_line(c + Vector2(-0.25, -0.85) * r, c + Vector2(0.85, 0.1) * r, color, r * 0.62)
		&"spear":
			on.draw_line(c + Vector2(-0.9, 0.95) * r, c + Vector2(0.55, -0.55) * r, Palette.WOOD, r * 0.18)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(1.0, -1.0) * r, c + Vector2(0.75, -0.15) * r, c + Vector2(0.15, -0.75) * r]), color)
		&"daggers":
			for s: float in [-1.0, 1.0]:
				on.draw_line(c + Vector2(-0.6 * s, 0.85) * r, c + Vector2(-0.28 * s, 0.4) * r, Palette.WOOD, r * 0.26)
				on.draw_colored_polygon(PackedVector2Array([c + Vector2(0.75 * s, -1.0) * r, c + Vector2(-0.12 * s, 0.52) * r, c + Vector2(-0.48 * s, 0.26) * r]), color)
				on.draw_line(c + Vector2(-0.62 * s, 0.16) * r, c + Vector2(0.02 * s, 0.62) * r, color, r * 0.16)
		&"pan":
			on.draw_circle(c + Vector2(-0.25, -0.25) * r, r * 0.72, color)
			on.draw_circle(c + Vector2(-0.25, -0.25) * r, r * 0.5, color.darkened(0.35))
			on.draw_line(c + Vector2(0.25, 0.25) * r, c + Vector2(1.0, 1.0) * r, color, r * 0.3)
		&"boots":
			for s: float in [-0.52, 0.42]:
				on.draw_rect(Rect2(c + Vector2(s - 0.24, -0.85) * r, Vector2(0.48, 1.3) * r), color)
				on.draw_rect(Rect2(c + Vector2(s - 0.24, 0.3) * r, Vector2(0.78, 0.45) * r), color)
				on.draw_rect(Rect2(c + Vector2(s - 0.24, 0.72) * r, Vector2(0.78, 0.16) * r), Palette.INK)
		&"mask":
			on.draw_circle(c + Vector2(0, -0.15) * r, r * 0.8, color)
			for s: float in [-1.0, 1.0]:
				on.draw_circle(c + Vector2(0.36 * s, -0.3) * r, r * 0.26, Palette.INK)
				on.draw_circle(c + Vector2(0.55 * s, 0.6) * r, r * 0.32, color.darkened(0.25))
			on.draw_circle(c + Vector2(0, 0.35) * r, r * 0.22, Palette.INK)
		&"ring":
			on.draw_arc(c + Vector2(0, 0.28) * r, r * 0.6, 0.0, TAU, 28, color, r * 0.24)
			on.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -1.1) * r, c + Vector2(0.42, -0.68) * r, c + Vector2(0, -0.22) * r, c + Vector2(-0.42, -0.68) * r]), Palette.DANGER)
		&"ghost":
			var sheet := PackedVector2Array()
			for k in 13:
				sheet.append(c + Vector2(cos(PI + PI * k / 12.0) * 0.72, -0.25 + sin(PI + PI * k / 12.0) * 0.75) * r)
			for k in 5:
				sheet.append(c + Vector2(0.72 - k * 0.36, 0.95 if k % 2 == 0 else 0.6) * r)
			on.draw_colored_polygon(sheet, color)
			for s: float in [-1.0, 1.0]:
				on.draw_circle(c + Vector2(0.28 * s, -0.25) * r, r * 0.16, Palette.INK)


static func text(on: CanvasItem, font: Font, c: Vector2, words: String, size: int, color: Color) -> void:
	var wide := font.get_string_size(words, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
	var drop := (font.get_ascent(size) - font.get_descent(size)) / 2.0
	on.draw_string(font, c + Vector2(-wide / 2.0, drop), words, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)
