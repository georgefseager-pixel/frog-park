class_name RaidPaths
extends PathLayer
## Everybody's way through the building as one smooth line each, with a spot beside every
## door where they'll wait. No handles, no waypoints.


func _draw() -> void:
	super()
	_draw_eye()
	_draw_tail()


## From the end of the line to the finger, so the line never seems to lag behind it.
func _draw_tail() -> void:
	var director := _view.planner as Director
	if not director.is_drawing():
		return
	var pt := 1.0 / _view.cam.scale()
	var tip := director.plan_shown(director.hero).nodes[-1].pos
	var to := Vector2i(_view.cam.to_mm(director.finger()))
	if _view.session.map.is_clear(tip, to):
		draw_line(Vector2(tip) * CM, Vector2(to) * CM, Color(Palette.hero(director.hero), 0.9), 5.5 * pt)


## What to drag to turn whoever is picked at the end of their way.
func _draw_eye() -> void:
	if _view.session.is_running() or _view.session.is_over():
		return
	var director := _view.planner as Director
	var pt := 1.0 / _view.cam.scale()
	for e in director.eyes():
		var c := _view.cam.to_mm(e["at"]) * CM
		var from := _view.cam.to_mm(e["from"]) * CM
		draw_line(from, c, Color(Palette.INK, 0.7), 5.0 * pt)
		draw_dashed_line(from, c, Palette.PAPER, 2.5 * pt, 6.0 * pt)
		draw_circle(from, 5.5 * pt, Palette.INK)
		draw_circle(from, 3.5 * pt, Palette.PAPER)
		draw_circle(c, 13.0 * pt, Palette.INK)
		draw_circle(c, 11.0 * pt, Palette.PAPER)
		Icons.draw_named(self, &"eye", c, 7.5 * pt, Palette.INK)


func _draw_plan(n: int, alpha: float, picked: bool) -> void:
	var plan := _view.planner.plan_shown(n)
	var pt := 1.0 / _view.cam.scale()
	var running := _view.session.is_running()
	if not running and not picked:
		# Where everybody else has been told to look, just a hint of it.
		for k in range(1, plan.nodes.size()):
			var w := plan.nodes[k].wp
			if w != null and w.face == Waypoint.AT and plan.nodes[k].auto < 0:
				draw_dashed_line(Vector2(plan.nodes[k].pos) * CM, Vector2(w.watch) * CM, Color(Palette.hero(n), 0.55), 2.0 * pt, 6.0 * pt)
	if not running:
		alpha = maxf(alpha, 0.75)
	else:
		alpha = 0.45
	var color := Color(Palette.hero(n), alpha)
	var points := _smooth(_kept(plan))
	if points.size() > 1:
		draw_polyline(points, Color(Palette.INK, alpha * 0.7), (9.0 if picked else 7.0) * pt)
		draw_polyline(points, color, (5.5 if picked else 4.0) * pt)
		if not running:
			_draw_end(plan, points, color, alpha, picked, pt)
	if running:
		return
	# A ring where they'll wait for the others, with a thread to the door.
	for k in range(1, plan.nodes.size()):
		var w := plan.nodes[k].wp
		if w != null and w.wait == Waypoint.SIGNAL and w.sig >= Breach.GO:
			var c := Vector2(plan.nodes[k].pos) * CM
			var r := _view.hero_radius_pt() * pt
			draw_circle(c, r, Color(Palette.INK, 0.35))
			draw_arc(c, r, 0.0, TAU, 28, Palette.INK, 5.0 * pt)
			draw_arc(c, r, 0.0, TAU, 28, Palette.hero(n), 3.0 * pt)
			draw_colored_polygon(Icons.hero_mark(n, c, r * 0.5), Palette.hero(n))


func _draw_end(plan: Plan, points: PackedVector2Array, color: Color, alpha: float, picked: bool, pt: float) -> void:
	var c := points[-1]
	var way := Vector2.from_angle(Angles.radians(plan.looking_at(plan.nodes.size() - 1, 0)))
	var side := way.orthogonal()
	var r := (8.5 if picked else 6.5) * pt
	draw_colored_polygon(PackedVector2Array([c + way * r * 2.2, c + side * r * 1.1, c - side * r * 1.1]), Color(Palette.INK, alpha))
	draw_circle(c, r * 1.25, Color(Palette.INK, alpha))
	draw_circle(c, r, color)
	draw_colored_polygon(PackedVector2Array([c + way * r * 1.75, c + side * r * 0.75, c - side * r * 0.75]), color)


## The way as it was drawn, leaving out the steps to the side at each door.
func _kept(plan: Plan) -> Array[Vector2i]:
	var map := _view.session.map
	var out: Array[Vector2i] = [plan.nodes[0].pos]
	for k in range(1, plan.nodes.size()):
		if plan.nodes[k].auto >= 0:
			var next := k + 1
			while next < plan.nodes.size() and plan.nodes[next].auto >= 0:
				next += 1
			if next < plan.nodes.size() and map.is_clear(out[-1], plan.nodes[next].pos):
				continue
		out.append(plan.nodes[k].pos)
	return out


## Rounds the corners off, for looking at only.
func _smooth(way: Array[Vector2i]) -> PackedVector2Array:
	var points := PackedVector2Array()
	for p in way:
		var q := Vector2(p) * CM
		if points.is_empty() or points[-1].distance_to(q) > 0.5:
			points.append(q)
	var most := Tuning.f("raid", "round_mm") * CM
	for again in 3:
		if points.size() < 3:
			return points
		var out := PackedVector2Array([points[0]])
		for k in range(1, points.size() - 1):
			var a := points[k - 1] - points[k]
			var b := points[k + 1] - points[k]
			out.append(points[k] + a.limit_length(minf(a.length() * 0.3, most)))
			out.append(points[k] + b.limit_length(minf(b.length() * 0.3, most)))
		out.append(points[-1])
		points = out
	return points
