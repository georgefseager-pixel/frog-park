class_name Guide
extends CanvasLayer
## Shows somebody new one thing at a time on the first floor, and stops once they've done it.

const DATA := "res://data/guide.json"

## The things this player has already done, on any run.
static var _learnt: PackedStringArray
static var _loaded := false
static var _hints: Array = []

var _session: Session
var _planner: Planner
var _hud: Hud
var _cam: MapCamera
var _ring := Control.new()
var _now: Dictionary = {}
var _left := 0.0
var _rest := 0.0
var _shown: Dictionary[String, int] = {}
var _was_waiting := false


func setup(session: Session, planner: Planner, hud: Hud, cam: MapCamera) -> void:
	layer = 3
	_session = session
	_planner = planner
	_hud = hud
	_cam = cam
	_all()
	if not _loaded:
		_loaded = true
		_learnt = Store.setting("learnt").split(",", false)
	_ring.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_ring.draw.connect(_draw_ring)
	add_child(_ring)


## Still something to show? Turning hints on forgets what has been learnt, for somebody new.
static func is_on() -> bool:
	return not _all().all(func(h: Dictionary) -> bool: return h["id"] in _learnt)


static func turn(on: bool) -> void:
	_learnt.clear()
	if not on:
		for h: Dictionary in _all():
			_learnt.append(h["id"])
	Store.set_setting("learnt", ",".join(_learnt))


static func _all() -> Array:
	if _hints.is_empty():
		_hints = JSON.parse_string(FileAccess.get_file_as_string(DATA))
	return _hints


func update(delta: float, covered: bool) -> void:
	visible = not covered
	for hint: Dictionary in _hints:
		if hint["id"] not in _learnt and _is_done(hint["id"]):
			_learn(hint["id"])
	_was_waiting = _waiting_for() >= 0
	if not visible:
		return
	if not _now.is_empty():
		_left -= delta
		if _left <= 0.0 or _now["id"] in _learnt or not _is_time(_now["id"]):
			_now = {}
			_hud.hush()
		elif not _hud.is_saying():
			# They touched something, so they've read it. Leave them alone for a bit.
			_now = {}
			_rest = Tuning.f("view", "guide_rest_seconds")
	else:
		_rest = maxf(_rest - delta, 0.0)
		for hint: Dictionary in _hints:
			if hint["id"] not in _learnt and _is_time(hint["id"]):
				# Some can't wait for whatever else is being said.
				if hint.get("urgent", false) or not _hud.is_saying() and _rest <= 0.0:
					_show(hint)
				break
	_ring.queue_redraw()


func _show(hint: Dictionary) -> void:
	_now = hint
	_left = Tuning.f("view", "guide_seconds")
	_hud.say(hint["text"], _left)
	# Somebody who has read it this often knows, and has their reasons.
	_shown[hint["id"]] = _shown.get(hint["id"], 0) + 1
	if _shown[hint["id"]] >= Tuning.i("view", "guide_times"):
		_learn(hint["id"])


func _learn(id: String) -> void:
	if id not in _learnt:
		_learnt.append(id)
		Store.set_setting("learnt", ",".join(_learnt))


func _is_time(id: String) -> bool:
	var world := _session.world
	if _session.is_running() or _session.is_over():
		return false
	match id:
		"path":
			return not _any_path() and _planner.door < 0
		"go":
			return _any_path() and _waiting_for() < 0
		"door":
			return world.tick > 0 and not world.is_fighting() and _planner.door < 0 and _door() >= 0
		"signal":
			return _waiting_for() >= 0
		"spotted":
			return world.is_fighting() and world.any_in_view()
		"power":
			return world.is_fighting() and world.any_in_view() and "spotted" in _learnt
		"box":
			return not world.is_fighting() and world.waiting_box() >= 0
		"stairs":
			return not world.is_fighting() and world.monsters.all(func(m: Monster) -> bool: return not m.is_alive())
	return false


func _is_done(id: String) -> bool:
	match id:
		"path":
			return _any_path()
		"go":
			return _session.is_running()
		"door":
			return _planner.door >= 0
		"signal":
			return _was_waiting and _waiting_for() < 0
		"spotted":
			return _now.get("id", "") == "spotted" and _session.is_running()
		"power":
			return _session.world.heroes.any(func(h: Hero) -> bool: return h.plan.nodes.any(func(n: PathNode) -> bool: return n.wp != null and n.wp.act == Waypoint.CAST))
		"box":
			return _session.world.boxes.any(func(b: Dictionary) -> bool: return b["opened"] > 0)
		"stairs":
			return _session.world.can_go_down()
	return false


func _any_path() -> bool:
	return _session.world.heroes.any(func(h: Hero) -> bool: return h.is_alive() and h.plan.has_path())


func _waiting_for() -> int:
	for hero in _session.world.heroes:
		if hero.is_alive() and hero.waiting_sig() >= 0:
			return hero.waiting_sig()
	return -1


## The nearest shut door they have seen.
func _door() -> int:
	var world := _session.world
	var best := -1
	var gap := 0
	for d in world.map.doors:
		if d.wall or world.door_open[d.id] == 1:
			continue
		var far := FloorMap.length(d.centre - world.heroes[0].pos)
		if (best < 0 or far < gap) and _knows_of(d):
			best = d.id
			gap = far
	return best


func _knows_of(d: DoorSpec) -> bool:
	var map := _session.map
	var c := map.cell_of(d.centre)
	for y in range(-1, 2):
		for x in range(-1, 2):
			var at := c + Vector2i(x, y)
			if map.inside(at) and _session.world.seen[at.y * map.w + at.x] == 1:
				return true
	return false


## The thing to touch, on the screen. No size means there's nothing to point at.
func _target() -> Rect2:
	var spot := Vector2.INF
	match _now["point"]:
		"hero":
			for hero in _session.world.heroes:
				if hero.is_alive():
					spot = Vector2(hero.pos)
					break
		"door":
			spot = Vector2(_session.map.doors[_door()].centre)
		"stairs":
			spot = Vector2(_session.map.stairs)
		"signal":
			return _hud.rect_of("signal%d" % _waiting_for())
		_:
			return _hud.rect_of(_now["point"])
	return Rect2(_cam.to_screen(spot), Vector2.ZERO).grow(Tuning.f("view", "guide_ring_pt"))


func _draw_ring() -> void:
	if _now.is_empty() or _now["point"] == "":
		return
	var box := _target()
	if box.size == Vector2.ZERO:
		return
	var wave := 0.5 + 0.5 * sin(Time.get_ticks_msec() / 200.0)
	var style := StyleBoxFlat.new()
	style.draw_center = false
	style.set_corner_radius_all(int(box.size.x) if _now["point"] in ["hero", "door", "stairs"] else 16)
	style.corner_detail = 16
	for pass_n in 2:
		style.border_color = Color(Palette.INK, 0.8) if pass_n == 0 else Palette.PAUSE
		style.set_border_width_all(8 if pass_n == 0 else 4)
		_ring.draw_style_box(style, box.grow(4.0 + 6.0 * wave - (0.0 if pass_n == 0 else 2.0)))
