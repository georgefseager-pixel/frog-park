class_name PathLayer
extends Node2D
## Paths and waypoints. Lines and markers stay the same size on screen at any zoom.

const CM := MapCamera.CM

var _view: WorldView
var _key: Array = []


func setup(view: WorldView) -> void:
	_view = view


func update() -> void:
	var key: Array = [_view.session.orders.version, _view.cam.pt_per_m, _view.planner.look_version(), _view.session.world.tick, _view.session.is_running()]
	if key != _key:
		_key = key
		queue_redraw()


func _draw() -> void:
	var picked := _view.planner.hero
	for hero in _view.session.world.heroes:
		if hero.is_alive() and hero.index != picked:
			_draw_plan(hero.index, 1.0 if picked < 0 else 0.3, false)
	if picked >= 0 and _view.session.world.heroes[picked].is_alive():
		_draw_plan(picked, 1.0, true)


func _draw_plan(n: int, alpha: float, picked: bool) -> void:
	var plan := _view.planner.plan_shown(n)
	var pt := 1.0 / _view.cam.scale()
	var color := Color(Palette.hero(n), alpha)
	if plan.has_path():
		var points := PackedVector2Array()
		for node in plan.nodes:
			points.append(Vector2(node.pos) * CM)
		draw_polyline(points, Color(Palette.INK, alpha * 0.85), 8.0 * pt)
		for p in points:
			draw_circle(p, 4.0 * pt, Color(Palette.INK, alpha * 0.85))
		var move := Waypoint.WALK
		var run := PackedVector2Array([points[0]])
		var carry := 0.0
		for k in range(1, points.size()):
			move = plan.move_at(k - 1)
			run.append(points[k])
			if k == points.size() - 1 or plan.nodes[k].wp != null:
				carry = _draw_stretch(run, move, color, pt, carry)
				run = PackedVector2Array([points[k]])
	for k in range(0, plan.nodes.size()):
		var w := plan.nodes[k].wp
		if w == null or (k == 0 and not (picked and _view.planner.waypoint == 0)):
			continue
		_draw_waypoint(plan, k, n, alpha, picked and _view.planner.waypoint == w.id, pt)


## Creeping is dots, walking is a line, running is a line with arrowheads.
func _draw_stretch(points: PackedVector2Array, move: int, color: Color, pt: float, carry: float) -> float:
	if move != Waypoint.CREEP:
		draw_polyline(points, color, 4.5 * pt)
		for p in points:
			draw_circle(p, 2.25 * pt, color)
	if move == Waypoint.WALK:
		return 0.0
	var gap := (8.0 if move == Waypoint.CREEP else 20.0) * pt
	var next := gap - carry
	for k in range(1, points.size()):
		var a := points[k - 1]
		var length := a.distance_to(points[k])
		var dir := (points[k] - a).normalized()
		while next <= length:
			var p := a + dir * next
			if move == Waypoint.CREEP:
				draw_circle(p, 2.6 * pt, color)
			else:
				var side := dir.orthogonal()
				draw_polyline(PackedVector2Array([p - dir * 4.0 * pt + side * 5.5 * pt, p + dir * 3.0 * pt, p - dir * 4.0 * pt - side * 5.5 * pt]), Color(Palette.PAPER, color.a), 2.5 * pt)
			next += gap
		next -= length
	return gap - next


func _draw_waypoint(plan: Plan, k: int, n: int, alpha: float, on: bool, pt: float) -> void:
	var w := plan.nodes[k].wp
	var c := Vector2(plan.nodes[k].pos) * CM
	var color := Color(Palette.hero(n), alpha)
	var dir := Vector2.from_angle(Angles.radians(plan.looking_at(k, _view.session.world.heroes[n].facing)))
	var last := k == plan.nodes.size() - 1
	if on and not _view.planner.wants_loupe():
		var end := c + dir * Tuning.f("touch", "handle_distance_pt") * pt
		draw_line(c, end, Palette.INK, 7.0 * pt)
		draw_line(c, end, Palette.PAPER, 3.5 * pt)
		draw_circle(end, 16.0 * pt, Palette.INK)
		draw_circle(end, 14.0 * pt, Palette.PAPER)
		Icons.draw_named(self, &"eye", end, 9.0 * pt, Palette.INK)
	if k == 0:
		return
	var r := (12.0 if w.wait != Waypoint.NO_WAIT or w.act != Waypoint.NO_ACT else (9.0 if last else 7.5)) * pt
	if w.face != Waypoint.SAME and w.face != Waypoint.ALONG or last:
		var side := dir.orthogonal()
		draw_colored_polygon(PackedVector2Array([c + dir * (r + 11.0 * pt), c + side * r * 0.95, c - side * r * 0.95]), Color(Palette.INK, alpha))
		draw_colored_polygon(PackedVector2Array([c + dir * (r + 7.5 * pt), c + side * r * 0.7, c - side * r * 0.7]), color)
	if on:
		draw_circle(c, r + 6.0 * pt, Color(Palette.PAPER, 0.6))
	draw_circle(c, r + 2.0 * pt, Color(Palette.INK, alpha))
	match w.wait:
		Waypoint.SIGNAL:
			draw_circle(c, r, Color(Palette.INK, alpha))
			Icons.signal_icon(self, w.sig, c, r * 0.85, Color(Palette.SIGNALS[w.sig], alpha))
		Waypoint.SECONDS:
			draw_circle(c, r, Color(Palette.PAPER, alpha))
			draw_set_transform(c, 0.0, Vector2.ONE * pt)
			Icons.text(self, _view.font, Vector2.ZERO, seconds(w.wait_ms), 11, Color(Palette.INK, alpha))
			draw_set_transform(Vector2.ZERO)
		Waypoint.CLEAR:
			draw_circle(c, r, Color(Palette.PAPER, alpha))
			Icons.draw_named(self, &"clear", c, r * 0.7, Color(Palette.INK, alpha))
		_:
			draw_circle(c, r, color)
			draw_circle(c, r * 0.45, Color(Palette.PAPER, alpha))
	if w.act != Waypoint.NO_ACT:
		_draw_extra(c + Vector2(r + 8.0 * pt, -r - 4.0 * pt), Card.find(w.card).icon if w.act == Waypoint.CAST else Icons.act_icon(w.act), Palette.SIGNALS[w.act_sig] if w.act == Waypoint.BLAST else Palette.PAPER, alpha, pt)
	if w.hold != Waypoint.SAME:
		_draw_extra(c + Vector2(-r - 8.0 * pt, -r - 4.0 * pt), &"sword", Palette.SIGNALS[w.hold] if w.hold >= 0 else Palette.PAPER, alpha, pt)


func _draw_extra(c: Vector2, icon: StringName, color: Color, alpha: float, pt: float) -> void:
	draw_circle(c, 10.0 * pt, Color(Palette.INK, alpha))
	Icons.draw_named(self, icon, c, 6.5 * pt, Color(color, alpha))


static func seconds(ms: int) -> String:
	return "%d" % (ms / 1000) if ms % 1000 == 0 else "%.1f" % (ms / 1000.0)
