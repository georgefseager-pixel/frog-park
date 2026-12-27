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


## Four shapes you can tell apart without the colours: shield, dagger, hat, cross.
static func hero_shape(n: int, c: Vector2, r: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	match n % 4:
		0:
			for p: Vector2 in [Vector2(-0.82, -0.82), Vector2(0.82, -0.82), Vector2(0.82, 0.2), Vector2(0.0, 1.05), Vector2(-0.82, 0.2)]:
				pts.append(c + p * r)
		1:
			for p: Vector2 in [Vector2(0.0, -1.1), Vector2(0.95, 0.0), Vector2(0.0, 1.1), Vector2(-0.95, 0.0)]:
				pts.append(c + p * r)
		2:
			for p: Vector2 in [Vector2(0.0, -1.15), Vector2(1.05, 0.8), Vector2(-1.05, 0.8)]:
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


static func text(on: CanvasItem, font: Font, c: Vector2, words: String, size: int, color: Color) -> void:
	var wide := font.get_string_size(words, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
	var drop := (font.get_ascent(size) - font.get_descent(size)) / 2.0
	on.draw_string(font, c + Vector2(-wide / 2.0, drop), words, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)
