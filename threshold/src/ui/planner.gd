class_name Planner
extends RefCounted
## Works out what a touch on the map means and turns it into orders.

signal changed

enum { FLOOR, HANDLE, WAYPOINT, END, HERO, PATH, DOOR }

var session: Session
var cam: MapCamera
var view: WorldView

## What is picked, or -1.
var hero: int = -1
var waypoint: int = -1
## The door whose actions are showing, or -1.
var door: int = -1
## How a sweep opens its door. Follows the last way of opening that was picked.
var sweep_act: int = Waypoint.KICK
var sound_changed: Callable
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
	if sound_changed.is_valid():
		sound_changed.call()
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
	if hero != n or waypoint != id or door >= 0:
		hero = n
		waypoint = id
		door = -1
		_touch()


## Shows a door's actions. Whoever is picked does them, or whoever is going that way,
## or whoever is closest.
func pick_door(id: int) -> void:
	var d := session.map.doors[id]
	if hero < 0:
		for h in session.world.heroes:
			if h.is_alive() and h.plan.crossing(d) >= 0:
				hero = h.index
				break
	if hero < 0:
		var best := 1 << 40
		for h in session.world.heroes:
			if h.is_alive():
				var gap := mini(FloorMap.length(h.plan.nodes[-1].pos - d.front), FloorMap.length(h.plan.nodes[-1].pos - d.back))
				if gap < best:
					best = gap
					hero = h.index
	waypoint = -1
	door = id
	_touch()


## Another hero for the door that is showing.
func pick_for_door(n: int) -> void:
	hero = n
	_touch()


## What the picked hero will do at the picked door.
func door_waypoint() -> Waypoint:
	if door < 0 or hero < 0:
		return null
	for n in session.orders.plan_of(hero).nodes:
		if n.wp != null and n.wp.act != Waypoint.NO_ACT and n.wp.door == door:
			return n.wp
	return null


## Tapping an action sets it. Tapping it again steps through its choices, then takes it off.
func door_act(act: int) -> void:
	var now := door_waypoint()
	var ms := 0
	var sig := Waypoint.SUN
	var peeks := Tuning.list("doors", "peek_choices_ms")
	if act == Waypoint.PEEK:
		ms = int(peeks[0])
	if now != null and now.act == act:
		var more := false
		if act == Waypoint.PEEK:
			for p: float in peeks:
				if int(p) > now.act_ms:
					ms = int(p)
					more = true
					break
		elif act == Waypoint.BLAST and now.act_sig + 1 < Waypoint.SIGNALS:
			sig = now.act_sig + 1
			more = true
		if not more:
			session.orders.clear_act(hero, now.id)
			return
	session.orders.set_door_act(hero, door, act, ms, sig)
	if act >= Waypoint.OPEN:
		sweep_act = act


func sweep(kind: int) -> bool:
	var plans := Sweeps.plans(session.world, door, kind, sweep_act)
	return session.orders.set_plans(plans)


## The sound of what is picked: {pos, radius}, or empty.
func noise_shown() -> Dictionary:
	if session.is_running() or hero < 0:
		return {}
	if door >= 0:
		var w := door_waypoint()
		var key: String = "" if w == null else ["", "", "peek_noise_mm", "open_noise_mm", "kick_noise_mm", "blast_noise_mm"][w.act]
		return {} if key == "" else {"pos": session.map.doors[door].centre, "radius": Tuning.i("doors", key)}
	if waypoint < 0 or _brush != null or session.world.monsters.is_empty():
		return {}
	var plan := plan_shown(hero)
	var n := plan.index_of(waypoint)
	if n < 0 or not plan.has_path():
		return {}
	return {"pos": plan.nodes[n].pos, "radius": Tuning.shared().step_noise_mm[plan.move_at(n)]}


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
		if not h.is_alive():
			continue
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
		if hero >= 0 and h.index != hero or not h.is_alive():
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
		DOOR:
			pick_door(at["id"])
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
	door = -1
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
		if not session.world.heroes[h].is_alive():
			continue
		var from := preview.facings[h][n]
		var turn := Angles.diff(from, preview.facings[h][next]) * (scrub - n)
		out.append({"hero": h, "pos": preview.positions[h][n].lerp(preview.positions[h][next], scrub - n), "facing": (from + turn) / 10.0})
	return out


func glow_key() -> Array:
	return [scrub, _look, session.is_running(), session.world.door_open.count(1)]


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
