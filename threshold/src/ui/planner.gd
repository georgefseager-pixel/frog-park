class_name Planner
extends RefCounted
## Works out what a touch on the map means and turns it into orders.

signal changed
signal hint(text: String)

enum { FLOOR, HANDLE, WAYPOINT, END, HERO, PATH, DOOR }

var session: Session
var cam: MapCamera
var view: WorldView

## What is picked, or -1.
var hero: int = -1
var waypoint: int = -1
var preview: Preview
## Where the slider is, in steps from now.
var scrub: float = 0.0

var _seen_version := -1
var _look := 0
var _grab := FLOOR
var _live: Plan
var _brush: PathBrush
var _offset := Vector2.ZERO
var _finger := Vector2.ZERO
var _travel := 0.0
var _dragging := false


func setup(s: Session, camera: MapCamera, v: WorldView) -> void:
	session = s
	cam = camera
	view = v


func look_version() -> int:
	return _look


func _touch() -> void:
	_look += 1
	changed.emit()


func update(delta: float) -> void:
	if _seen_version != session.orders.version and not session.is_running():
		_seen_version = session.orders.version
		preview = Preview.of(session.world)
		scrub = minf(scrub, preview.ticks)
		if hero >= 0 and waypoint > 0 and session.orders.plan_of(hero).index_of(waypoint) < 0:
			waypoint = -1
		_touch()
	if _dragging and is_editing():
		_edge_pan(delta)


func plan_shown(n: int) -> Plan:
	if n == hero and _live != null:
		return _live
	return session.orders.plan_of(n)


func pick(n: int, id: int) -> void:
	if hero != n or waypoint != id:
		hero = n
		waypoint = id
		_touch()


func clear() -> void:
	pick(-1, -1)


## True while a finger is drawing or moving something, so the magnifier should show.
func is_editing() -> bool:
	return _dragging and _grab in [HERO, END, WAYPOINT, HANDLE]


func wants_loupe() -> bool:
	return _dragging and _grab in [HERO, END, WAYPOINT]


## The spot the magnifier looks at.
func focus_mm() -> Vector2:
	if _brush != null:
		return Vector2(_brush.shown_tip())
	if _live != null:
		var n := _live.index_of(waypoint)
		if n >= 0:
			return Vector2(_live.nodes[n].pos)
	return cam.to_mm(_finger)


func finger() -> Vector2:
	return _finger


# --- What is under a finger -------------------------------------------------

func what_is_at(p: Vector2) -> Dictionary:
	var reach := Tuning.f("touch", "hit_radius_pt")
	if hero >= 0 and waypoint >= 0:
		var handle := _handle_at()
		if handle.distance_to(p) < reach:
			return {"kind": HANDLE, "hero": hero, "id": waypoint}
	var best := {"kind": FLOOR, "hero": -1, "id": -1}
	var best_gap := reach
	if hero >= 0:
		var plan := session.orders.plan_of(hero)
		for n in range(1, plan.nodes.size()):
			var w := plan.nodes[n].wp
			if w == null:
				continue
			var gap := cam.to_screen(Vector2(plan.nodes[n].pos)).distance_to(p)
			if gap < best_gap:
				best_gap = gap
				best = {"kind": END if n == plan.nodes.size() - 1 else WAYPOINT, "hero": hero, "id": w.id}
	for h in session.world.heroes:
		var gap := cam.to_screen(Vector2(h.pos)).distance_to(p)
		if gap < best_gap:
			best_gap = gap
			best = {"kind": HERO, "hero": h.index, "id": 0}
	if best["kind"] != FLOOR:
		return best
	var mm := Vector2i(cam.to_mm(p))
	var near := Tuning.f("touch", "path_hit_pt") * 1000.0 / cam.pt_per_m
	var closest := near
	for h in session.world.heroes:
		if hero >= 0 and h.index != hero:
			continue
		var gap: float = h.plan.nearest_on_path(mm)["gap"]
		if h.plan.has_path() and gap < closest:
			closest = gap
			best = {"kind": PATH, "hero": h.index, "id": -1}
	if best["kind"] != FLOOR:
		return best
	for d in session.map.doors:
		if Rect2(d.rect).grow(near).has_point(mm):
			return {"kind": DOOR, "hero": -1, "id": d.id}
	return best


func _handle_at() -> Vector2:
	var plan := plan_shown(hero)
	var n := plan.index_of(waypoint)
	if n < 0:
		return Vector2.INF
	var dir := Vector2.from_angle(Angles.radians(plan.looking_at(n, session.world.heroes[hero].facing)))
	return cam.to_screen(Vector2(plan.nodes[n].pos)) + dir * Tuning.f("touch", "handle_distance_pt")


# --- Gestures ----------------------------------------------------------------

func tap(p: Vector2) -> void:
	var at := what_is_at(p)
	match at["kind"]:
		HERO, WAYPOINT, END:
			pick(at["hero"], at["id"])
		HANDLE:
			pass
		PATH:
			var id := session.orders.add_waypoint(at["hero"], Vector2i(cam.to_mm(p)))
			pick(at["hero"], id)
		_:
			clear()


## Returns false when the drag should move the map instead.
func drag_start(p: Vector2, now: Vector2) -> bool:
	var at := what_is_at(p)
	_grab = at["kind"]
	if _grab in [FLOOR, PATH, DOOR]:
		return false
	hero = at["hero"]
	waypoint = at["id"]
	scrub = 0.0
	_dragging = true
	_travel = 0.0
	_finger = p
	var plan := session.orders.plan_of(hero)
	match _grab:
		HERO:
			_brush = PathBrush.fresh(session.nav, plan)
			_offset = Vector2(plan.nodes[0].pos) - cam.to_mm(p)
		END:
			_brush = PathBrush.new(session.nav, plan)
			_offset = Vector2(plan.nodes[-1].pos) - cam.to_mm(p)
		WAYPOINT:
			_offset = Vector2(plan.nodes[plan.index_of(waypoint)].pos) - cam.to_mm(p)
	drag(now)
	return true


func drag(p: Vector2) -> void:
	_travel += cam.to_mm(p).distance_to(cam.to_mm(_finger))
	_finger = p
	_follow()


func _follow() -> void:
	var mm := cam.to_mm(_finger)
	match _grab:
		HERO, END:
			# The line starts at the hero and catches up with the finger over the first stretch.
			var ease := maxf(0.0, 1.0 - _travel / Tuning.f("touch", "grab_ease_mm"))
			_brush.add(Vector2i(mm + _offset * ease))
			_live = _brush.shown()
		WAYPOINT:
			_live = session.orders.with_moved(hero, waypoint, Vector2i(mm + _offset))
		HANDLE:
			_live = session.orders.plan_of(hero).copy()
			var n := _live.index_of(waypoint)
			var gap := Vector2i(mm) - _live.nodes[n].pos
			if gap != Vector2i.ZERO:
				_live.nodes[n].wp.face = Angles.of(gap)
	_touch()


func drag_end() -> void:
	if not _dragging:
		return
	var plan := _live
	if _brush != null:
		plan = _brush.finish()
		if plan.length() < Tuning.i("paths", "min_length_mm"):
			plan.nodes.resize(1)
		waypoint = plan.nodes[-1].wp.id
	session.orders.set_plan(hero, plan)
	_stop_drag()


func drag_cancel() -> void:
	if _dragging:
		_stop_drag()


func _stop_drag() -> void:
	_live = null
	_brush = null
	_dragging = false
	_grab = FLOOR
	_touch()


## Slides the map when the finger gets near the edge.
func _edge_pan(delta: float) -> void:
	if _grab == HANDLE:
		return
	var room := cam.area.grow(-Tuning.f("touch", "edge_pan_margin_pt"))
	var over := _finger - _finger.clamp(room.position, room.end)
	if over == Vector2.ZERO:
		return
	var push := (over / Tuning.f("touch", "edge_pan_margin_pt")).limit_length(1.0)
	cam.pan(-push * Tuning.f("touch", "edge_pan_pt_s") * delta)
	_travel += push.length() * delta * 1000.0
	_follow()


# --- What to draw besides the real thing ---------------------------------------

func ghosts() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if scrub <= 0.0 or preview == null or session.is_running():
		return out
	var n := int(scrub)
	var next := mini(n + 1, preview.ticks)
	for h in session.world.heroes.size():
		var from := preview.facings[h][n]
		var turn := Angles.diff(from, preview.facings[h][next]) * (scrub - n)
		out.append({"hero": h, "pos": preview.positions[h][n].lerp(preview.positions[h][next], scrub - n), "facing": (from + turn) / 10.0})
	return out


func glow_key() -> Array:
	return [scrub, _look, session.is_running()]


func glows() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if session.is_running():
		return out
	if scrub > 0.0:
		var blocks := _sight_with(preview.doors_open_at(int(scrub)))
		for g in ghosts():
			out.append({"blocks": blocks, "pos": g["pos"], "facing": g["facing"], "color": Color(Palette.hero(g["hero"]), 0.4)})
	elif hero >= 0 and waypoint >= 0 and _brush == null:
		var plan := plan_shown(hero)
		var n := plan.index_of(waypoint)
		if n > 0 or (n == 0 and _grab == HANDLE) or (n == 0 and plan.face_at(0) >= 0):
			var doors := session.world.door_open.duplicate()
			for k in range(1, n + 1):
				for d in session.map.doors:
					if d.is_crossing(plan.nodes[k - 1].pos, plan.nodes[k].pos):
						doors[d.id] = 1
			var facing := plan.looking_at(n, session.world.heroes[hero].facing) / 10.0
			out.append({"blocks": _sight_with(doors), "pos": Vector2(plan.nodes[n].pos), "facing": facing, "color": Color(Palette.hero(hero), 0.45)})
	return out


func _sight_with(doors: PackedByteArray) -> PackedByteArray:
	var map := session.map
	var blocks := map.solid.duplicate()
	for n in blocks.size():
		if map.door_at[n] >= 0 and doors[map.door_at[n]] == 0:
			blocks[n] = 1
	return blocks
