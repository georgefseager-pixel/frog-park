extends Node
## Joins the rules, the drawing and the touch screen together.

const MAP := "res://data/maps/training.json"
const BUILD := "res://data/build.txt"

var session: Session
var cam: MapCamera
var planner := Planner.new()
var view := WorldView.new()
var touch := MapTouch.new()
var hud := Hud.new()
var loupe := Loupe.new()

var _clock := 0.0
var _whole_map := false
var _before_whole := Vector3.ZERO
var _safe := Vector4.ZERO
var _debug := false
var _screen := Vector2.ZERO


func _ready() -> void:
	var font := FontVariation.new()
	font.base_font = ThemeDB.fallback_font
	font.variation_embolden = 0.55
	session = Session.new(FloorMap.load_file(MAP))
	cam = MapCamera.new(session.map)
	planner.setup(session, cam, view)
	add_child(view)
	view.setup(session, cam, planner, font)
	var under := CanvasLayer.new()
	under.layer = 1
	add_child(under)
	under.add_child(touch)
	add_child(hud)
	hud.setup(session, planner, font, _build_number())
	add_child(loupe)
	loupe.setup(get_viewport().world_2d)
	_connect()
	_fit_screen()
	_on_web()
	hud.update(_screen, _safe)
	cam.area = hud.free
	var start := Vector2(session.map.starts[0] + session.map.starts[3]) / 2.0
	cam.jump_to(start + Vector2(0, -cam.area.size.y * Tuning.f("camera", "start_drop") * 1000.0 / cam.pt_per_m))
	hud.say("Drag from a hero to draw a path.", 6.0)


func _build_number() -> String:
	return FileAccess.get_file_as_string(BUILD).strip_edges() if FileAccess.file_exists(BUILD) else "dev"


func _connect() -> void:
	touch.tapped.connect(_on_tap)
	touch.held.connect(_on_hold)
	touch.hold_over.connect(hud.hush)
	touch.drag_began.connect(_on_drag_began)
	touch.dragged.connect(func(now: Vector2, by: Vector2) -> void:
		if planner.is_editing():
			planner.drag(now)
		else:
			_whole_map = false
			cam.pan(by))
	touch.drag_ended.connect(func() -> void:
		if planner.is_editing():
			planner.drag_end()
			_reveal())
	touch.drag_dropped.connect(planner.drag_cancel)
	touch.pinched.connect(func(centre: Vector2, factor: float, by: Vector2) -> void:
		_whole_map = false
		cam.pan(by)
		cam.zoom_at(centre, factor))
	hud.go_pressed.connect(_on_go)
	hud.undo_pressed.connect(_on_undo)
	hud.map_pressed.connect(_on_map)
	hud.signal_pressed.connect(_on_signal)
	hud.chip_pressed.connect(_on_chip)
	hud.scrubbed.connect(func(t: float) -> void:
		planner.drag_cancel()
		planner.scrub = t)


func _process(delta: float) -> void:
	_fit_screen()
	var step := float(Tuning.shared().step_ms)
	_clock += delta * 1000.0
	if session.is_running():
		var room := 4
		while _clock >= step and session.is_running() and room > 0:
			_clock -= step
			room -= 1
			view.remember()
			session.step()
			if not session.is_running():
				_on_stopped()
		_clock = minf(_clock, step)
	planner.update(delta)
	hud.update(_screen, _safe)
	cam.area = hud.free
	cam.update(delta)
	view.update(delta, clampf(_clock / step, 0.0, 1.0))
	loupe.look(planner.wants_loupe(), planner.focus_mm(), planner.finger(), cam, _screen)
	if _debug:
		_report()


func _fit_screen() -> void:
	var sharp := DisplayServer.screen_get_scale() if OS.has_feature("web") else 1.0
	var window := get_window()
	if window.content_scale_factor != sharp:
		window.content_scale_factor = sharp
	var now := Vector2(window.size) / sharp
	if now != _screen:
		_screen = now
		_read_safe_area()


func _on_go() -> void:
	if session.is_running():
		session.pause()
		return
	planner.scrub = 0.0
	planner.clear()
	hud.hush()
	if session.go():
		_clock = 0.0
		view.remember()


func _on_stopped() -> void:
	if session.state == Session.WAITING:
		hud.say("Everyone is ready. Tap a signal to send them.")
	else:
		hud.say("Plan finished.", 1.6)


func _on_signal(sig: int) -> void:
	var was := session.is_running()
	if session.give_signal(sig) > 0 and not was and session.is_running():
		planner.scrub = 0.0
		planner.clear()
		hud.hush()
		_clock = 0.0
		view.remember()


func _on_undo() -> void:
	var n := session.orders.undo()
	if n >= 0:
		planner.drag_cancel()
		planner.pick(n, planner.waypoint if n == planner.hero and session.orders.plan_of(n).index_of(planner.waypoint) >= 0 else -1)


func _on_chip(n: int) -> void:
	if not session.is_running():
		if planner.hero == n:
			planner.clear()
		else:
			planner.pick(n, 0)
	_reveal_at(Vector2(session.world.heroes[n].pos))


func _on_map() -> void:
	if _whole_map:
		cam.glide_to(Vector2(_before_whole.x, _before_whole.y), _before_whole.z)
	else:
		_before_whole = Vector3(cam.centre.x, cam.centre.y, cam.pt_per_m)
		cam.glide_to(cam.middle(), cam.fit_scale())
	_whole_map = not _whole_map


func _on_tap(p: Vector2) -> void:
	hud.hush()
	if session.is_running():
		session.pause()
		return
	planner.tap(p)
	_reveal()


func _on_drag_began(from: Vector2, now: Vector2) -> void:
	hud.hush()
	if session.is_running() or not planner.drag_start(from, now):
		_whole_map = false
		cam.pan(now - from)


func _on_hold(p: Vector2) -> void:
	var at := planner.what_is_at(p)
	var topic: String = ["", "handle", "waypoint", "end", "hero", "path", "door"][at["kind"]]
	if topic == "":
		var c := session.map.cell_of(Vector2i(cam.to_mm(p)))
		if not session.map.inside(c) or session.map.solid[c.y * session.map.w + c.x] == 1:
			topic = "wall"
		else:
			topic = "seen" if session.world.seen[c.y * session.map.w + c.x] == 1 else "unseen"
	hud.explain(topic)


## Moves the map if the panel is covering what was just picked.
func _reveal() -> void:
	if planner.hero < 0 or planner.waypoint < 0:
		return
	var plan := session.orders.plan_of(planner.hero)
	var n := plan.index_of(planner.waypoint)
	if n >= 0:
		hud.update(_screen, _safe)
		_reveal_at(Vector2(plan.nodes[n].pos))


func _reveal_at(mm: Vector2) -> void:
	cam.reveal(mm, Tuning.f("touch", "handle_distance_pt"))


# --- The web page round the game ----------------------------------------------

func _on_web() -> void:
	if not OS.has_feature("web"):
		return
	_debug = JavaScriptBridge.eval("location.search.indexOf('debug') >= 0", true)
	_read_safe_area()


func _read_safe_area() -> void:
	if not OS.has_feature("web"):
		return
	var parts := str(JavaScriptBridge.eval("window.safeArea ? window.safeArea() : '0,0,0,0'", true)).split(",")
	if parts.size() == 4:
		_safe = Vector4(parts[0].to_float(), parts[1].to_float(), parts[2].to_float(), parts[3].to_float())


## Lets the browser test find things on screen. Only with ?debug in the address.
func _report() -> void:
	var heroes: Array = []
	for hero in session.world.heroes:
		var at := cam.to_screen(Vector2(hero.pos))
		var plan := planner.plan_shown(hero.index)
		var way: Array = []
		for n in plan.nodes:
			var q := cam.to_screen(Vector2(n.pos))
			way.append([roundi(q.x), roundi(q.y), n.wp != null, n.wp.wait if n.wp != null else 0])
		heroes.append({"x": at.x, "y": at.y, "mm": [hero.pos.x, hero.pos.y], "path": way})
	var buttons := hud.places()
	var info := {"heroes": heroes, "state": session.state, "tick": session.world.tick, "picked": [planner.hero, planner.waypoint], "buttons": buttons, "doors": Array(session.world.door_open), "plan": planner.preview.events if planner.preview != null else [], "fps": Engine.get_frames_per_second(), "origin": [cam.to_screen(Vector2.ZERO).x, cam.to_screen(Vector2.ZERO).y], "ppm": cam.pt_per_m}
	JavaScriptBridge.eval("window.threshold = %s" % JSON.stringify(info), true)
