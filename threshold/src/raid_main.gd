extends Node
## Joins the building, the drawing and the touch screen together.

const SAVE := "raid"
const BUILD := "res://data/build.txt"

## Outlives the scene being built again for the next raid.
static var raid: Raid

var session: RaidSession
var cam: MapCamera
var director := Director.new()
var view := RaidView.new()
var touch := MapTouch.new()
var hud := RaidHud.new()

var _speech := Speech.new()
var _cover: Cover
var _font := FontVariation.new()
var _clock := 0.0
var _slow_ms := 0.0
var _screen := Vector2.ZERO
var _safe := Vector4.ZERO
var _fitted := Rect2()
## Time left before it goes from the whole building down to the team.
var _show_ms := 0.0
## How fast a finger is moving the map, and when it last did.
var _flick := Vector2.ZERO
## What the finger has moved since the last frame, and how long it's been still.
var _panned := Vector2.ZERO
var _still_ms := 0.0
var _still_frames := 0
## How many times faster time runs, for the browser test.
var _hurry := 1
## Powers used since the page opened, for the browser test.
var _used := 0
var _edges := EdgeMarks.new()
var _debug := false
var _state_was := -1
## The door somebody is peeking round, so it stays picked.
var _peeked := -1
var _told := false
var _saved_version := -1
var _unsaved_ms := 0.0
var _on_hide: JavaScriptObject
var _on_show: JavaScriptObject


func _ready() -> void:
	Sounds.start(get_tree().root)
	_font.base_font = ThemeDB.fallback_font
	_font.variation_embolden = 0.55
	if raid == null:
		raid = Raid.from_text(Store.setting(SAVE))
	if raid == null:
		raid = _new_raid()
	session = raid.session
	cam = MapCamera.new(session.map)
	director.setup(session, cam, view)
	add_child(view)
	Palette.set_party(session.world.heroes)
	view.setup(session, cam, director, _font)
	var under := CanvasLayer.new()
	under.layer = 1
	add_child(under)
	under.add_child(_edges)
	under.add_child(touch)
	_edges.setup(session, cam, view)
	_speech.font = _font
	under.add_child(_speech)
	add_child(hud)
	hud.setup(raid, director, _font)
	_connect()
	_on_web()
	_fit_screen()
	if not session.has_begun and not session.world.heroes.any(func(h: Hero) -> bool: return h.plan.has_path()):
		_first_places()
	if session.world.tick > 0 and not session.is_over():
		hud.say("Welcome back. Everything is where you left it.")
	if not session.has_begun and Store.setting("has_drawn") == "":
		view.show_how(false)
	_state_was = session.state
	_save()


## Two at the front and two at the side, so the first idea anybody has is two doors.
func _first_places() -> void:
	for n in session.world.heroes.size():
		Raid.place(session, n, 0 if n in [0, 3] else 1)
	session.orders.forget()


func _connect() -> void:
	touch.can_hold = false
	touch.touched.connect(func(p: Vector2) -> void:
		cam.stop()
		view.stop_showing()
		director.press(p))
	touch.let_go.connect(director.let_go)
	touch.tapped.connect(_on_tap)
	touch.drag_began.connect(func(from: Vector2, now: Vector2) -> void:
		hud.hush()
		_show_ms = 0.0
		if _takes_hold(from):
			_stop_time()
			if director.drag_start(from, now):
				return
		director.let_go()
		_flick = Vector2.ZERO
		cam.pan(now - from))
	touch.dragged.connect(func(now: Vector2, by: Vector2) -> void:
		if director.is_editing():
			director.drag(now)
		else:
			_pan(by))
	touch.drag_ended.connect(func() -> void:
		if director.is_editing():
			director.drag_end()
		elif _panned != Vector2.ZERO or _still_ms < Tuning.f("camera", "flick_within_ms") or _still_frames < Tuning.i("camera", "flick_within_frames"):
			cam.flick(_flick if _panned == Vector2.ZERO else _flick.lerp(_panned / get_process_delta_time(), 0.5))
			_panned = Vector2.ZERO)
	touch.drag_dropped.connect(director.drag_cancel)
	touch.pinched.connect(func(centre: Vector2, factor: float, by: Vector2) -> void:
		_show_ms = 0.0
		cam.pan(by)
		cam.zoom_at(centre, factor))
	director.spoke.connect(func(words: String) -> void: hud.say(words))
	hud.main_pressed.connect(_on_main)
	hud.undo_pressed.connect(func() -> void:
		if session.orders.undo() >= 0:
			director.settle())
	hud.menu_pressed.connect(_show_menu)
	hud.chip_pressed.connect(func(n: int) -> void:
		hud.hush()
		_stop_time()
		var at := Vector2(session.world.heroes[n].pos)
		var shown := cam.area.grow(-Tuning.f("raid_touch", "hero_pt")).has_point(cam.to_screen(at))
		director.pick(-1 if director.hero == n and director.casting == "" and director.door < 0 and shown else n, -1)
		cam.frame([at], Tuning.f("raid_touch", "chip_margin_pt")))
	hud.way_pressed.connect(director.open_with)
	hud.peek_pressed.connect(func(door: int) -> void:
		_frame_doors([door])
		Breach.start_peek(session.world, door)
		_let_time_run()
		_peeked = door)
	hud.in_pressed.connect(func(door: int) -> void: _breach([door]))
	hud.card_pressed.connect(func(card: Card) -> void:
		_stop_time()
		hud.hush()
		var words := director.use(card)
		if words != "":
			hud.say(words, 6.0))


## Would a drag from here draw something? While time runs only people can be picked up.
func _takes_hold(p: Vector2) -> bool:
	if session.is_over():
		return false
	return not session.is_running() or director._hero_near(p, Tuning.f("raid_touch", "hero_pt")) >= 0


func _process(delta: float) -> void:
	_fit_screen()
	var step := float(Tuning.shared().step_ms)
	_slow_ms -= delta * 1000.0
	_clock += delta * 1000.0 * (Tuning.f("raid", "slow_speed") if _slow_ms > 0.0 else 1.0) * _hurry
	if session.is_running():
		var most := 4 * _hurry
		while _clock >= step and session.is_running() and most > 0:
			_clock -= step
			most -= 1
			view.remember()
			session.step()
			view.happened()
			_react()
		_clock = minf(_clock, step)
		if not session.is_running():
			_on_stopped()
	_keep_saved(delta)
	director.update(delta)
	if director.has_drawn and not _told:
		_told = true
		Store.set_setting("has_drawn", "yes")
	hud.update(delta, _screen, _safe)
	_time_flick(delta)
	_fit_map(delta)
	cam.update(delta)
	_edges.queue_redraw()
	view.update(delta, clampf(_clock / step, 0.0, 1.0))
	_speech.update(delta, view, cam, hud.free)
	Sounds.mood("silence" if session.state == Session.LOST else ("fight" if session.world.is_fighting() else "explore"), session.map.area)
	if _debug:
		_report()


# --- Where the map is ------------------------------------------------------------------------------

## A new raid shows the whole building for a moment, then goes down to the team.
func _fit_map(delta: float) -> void:
	cam.area = hud.free
	if _show_ms > 0.0:
		_show_ms -= minf(delta, 0.05) * 1000.0
		if _show_ms <= 0.0:
			_frame_team()
	if hud.free == _fitted:
		return
	_fitted = hud.free
	var size := Vector2(session.map.size_mm()) - Vector2.ONE * FloorMap.CELL * 2.0
	cam.least = minf(hud.free.size.x / size.x, hud.free.size.y / size.y) * 1000.0
	cam.jump_to(Vector2(session.map.size_mm()) / 2.0, cam.least)
	if session.has_begun or session.is_over():
		_frame_team()
	else:
		_show_ms = Tuning.f("raid", "show_all_ms")


func _frame_team() -> void:
	var spots: Array[Vector2] = []
	for h in session.world.heroes:
		if h.is_alive():
			spots.append(Vector2(h.pos))
	cam.frame(spots, Tuning.f("raid_touch", "team_margin_pt"), Tuning.f("raid", "close_pt_per_m"))


## Everybody who's about to move, and as far as they'll get before they stop again.
func _frame_moves(sent: Array[int]) -> void:
	var spots: Array[Vector2] = []
	for h in session.world.heroes:
		if not h.is_alive() or not h.plan.has_path():
			continue
		if sent.size() == 1 and not h.index in Breach.going_through(session.world, session.map.doors[sent[0]]):
			continue
		spots.append(Vector2(h.pos))
		for n in range(1, h.plan.nodes.size()):
			spots.append(Vector2(h.plan.nodes[n].pos))
			if h.plan.nodes[n].wp != null and h.plan.nodes[n].wp.wait == Waypoint.SIGNAL:
				break
	cam.frame(spots, Tuning.f("raid_touch", "moves_margin_pt"))


func _frame_doors(doors: Array[int]) -> void:
	var spots: Array[Vector2] = []
	for d in doors:
		spots.append(Vector2(session.map.doors[d].centre))
	cam.frame(spots, Tuning.f("raid_touch", "moves_margin_pt") * 2.0)


## Moves the map with the finger, and remembers how fast for when it lets go.
func _pan(by: Vector2) -> void:
	_panned += by
	cam.pan(by)


## How fast the finger is going, frame by frame, because several touches can come in one.
func _time_flick(delta: float) -> void:
	if _panned == Vector2.ZERO:
		_still_ms += delta * 1000.0
		_still_frames += 1
		return
	_flick = _flick.lerp(_panned / maxf(delta, 0.001), 0.5) if _still_frames < 2 else _panned / maxf(delta, 0.001)
	_panned = Vector2.ZERO
	_still_ms = 0.0
	_still_frames = 0


func _fit_screen() -> void:
	var sharp := DisplayServer.screen_get_scale() if OS.has_feature("web") else 1.0
	var window := get_window()
	if window.content_scale_factor != sharp:
		window.content_scale_factor = sharp
	var now := Vector2(window.size) / sharp
	if now != _screen:
		_screen = now
		_read_safe_area()


# --- Time -----------------------------------------------------------------------------------------------

func _stop_time() -> void:
	if session.is_running():
		Sounds.hear("pause")
		session.pause()
		_save()


func _on_tap(p: Vector2) -> void:
	hud.hush()
	var off := _edges.under(p)
	if off != EdgeMarks.NOBODY:
		cam.frame([off], Tuning.f("raid_touch", "chip_margin_pt"))
		return
	if session.is_running():
		_stop_time()
	elif not session.is_over():
		director.tap(p)


func _on_main() -> void:
	hud.hush()
	if session.is_running():
		_stop_time()
	elif session.state == Session.LOST:
		_again()
	elif session.state == Session.CLEARED:
		if session.world.boxes[0]["opened"] < session.world.boxes[0]["cards"].size():
			_open_chest()
		else:
			raid.next()
			_reload()
	elif not hud.breaching().is_empty():
		_breach(hud.breaching())
	elif not session.has_begun and hud.is_idle():
		hud.say(hud.nobody_goes(), 6.0)
		view.show_how(true)
	else:
		_let_time_run()


func _let_time_run() -> void:
	director.pick(-1, -1)
	if session.go():
		_frame_moves([])
		Sounds.hear("go")
		_clock = 0.0
		view.remember()


func _breach(doors: Array) -> void:
	var these: Array[int] = []
	these.assign(doors)
	director.pick(-1, -1)
	if not Breach.ready_doors(session.world).is_empty():
		_frame_moves(these)
	if session.breach(these) > 0:
		Sounds.hear("signal")
		_clock = 0.0
		view.remember()


func _react() -> void:
	for e in session.world.events:
		if e["kind"] == World.CAST:
			_used += 1
		if e["kind"] == World.DOOR_OPENED and e["hero"] >= 0 and session.is_breaching() or e["kind"] == World.DOOR_OPENED and e["how"] == Waypoint.BLAST:
			_slow_ms = Tuning.f("raid", "slow_ms")
	if not session.just_cleared.is_empty() and session.is_running():
		Sounds.hear("card")
	for line in raid.chatter.listen(session):
		_talk(line)


## What people say goes in the bar. A bubble would sit on the room you're trying to look into.
func _talk(line: Dictionary) -> void:
	hud.gossip("%s: \u201c%s\u201d" % [session.world.heroes[line["hero"]].called(), line["text"]], Tuning.f("raid", "talk_s"))


func _on_stopped() -> void:
	_slow_ms = 0.0
	_save()
	if session.is_over():
		Sounds.hear("win" if session.state == Session.CLEARED else "lose")
		_show_end.call_deferred()
		return
	if not session.notice.is_empty():
		hud.say(session.notice["text"], 6.0)
		if session.notice.get("pos", Vector2i.ZERO) != Vector2i.ZERO:
			cam.frame([Vector2(session.notice["pos"])], Tuning.f("raid_touch", "chip_margin_pt"))
	else:
		for h in session.world.heroes:
			if h.is_alive() and not h.plan.has_path() and Throws.is_pointed(h):
				hud.say(RaidHud.words()["powers"]["still"] % [h.called(), Card.find(h.ready.card).short], 6.0)
	if _peeked >= 0 and session.world.door_open[_peeked] == 0:
		director.door = _peeked
	_peeked = -1
	for line in raid.chatter.stacked(session):
		if session.breached_at > 0 and session.notice.is_empty():
			_talk(line)


# --- Screens on top ---------------------------------------------------------------------------------------

func _is_covered() -> bool:
	return is_instance_valid(_cover) and not _cover.is_queued_for_deletion()


func _show_end() -> void:
	await get_tree().create_timer(Tuning.f("raid", "end_wait_s")).timeout
	if not session.is_over() or _is_covered():
		return
	var end := RaidEnd.new()
	_cover = end
	add_child(end)
	end.setup(raid, _font, _screen, _safe)
	end.again.connect(_again)
	end.onward.connect(_open_chest)


func _open_chest() -> void:
	Sounds.hear("box")
	var chest := LootScreen.new()
	_cover = chest
	add_child(chest)
	chest.setup(session.world, 0, _font, _screen, _safe)
	chest.handed.connect(func(hero: int, card: Card) -> void:
		Sounds.hear("card")
		for line in raid.chatter.pulled(session.world, hero, card):
			_speech.say(session.world.heroes[line["hero"]], line["text"])
		_save.call_deferred())
	chest.finished.connect(func(words: String) -> void:
		hud.say(words, 3.0)
		_save())


func _show_menu() -> void:
	_stop_time()
	var menu := RaidMenu.new()
	_cover = menu
	add_child(menu)
	menu.setup(_font, _screen, _safe, _build_number())
	menu.again.connect(_again)
	menu.fresh.connect(func() -> void:
		raid = _new_raid()
		_reload())


func _again() -> void:
	raid.again()
	_reload()


func _reload() -> void:
	get_tree().reload_current_scene()


func _new_raid() -> Raid:
	if OS.has_feature("web"):
		var asked := str(JavaScriptBridge.eval("(/debug.*seed=(\\d+)/.exec(location.search) || ['', ''])[1]", true))
		if asked.is_valid_int():
			var r := Raid.fresh(asked.to_int())
			# For looking at the end: ?debug&won&seed=1
			if JavaScriptBridge.eval("location.search.indexOf('won') >= 0", true):
				r.session.world.monsters.clear()
				r.session.has_begun = true
				r.session.state = Session.CLEARED
			return r
	randomize()
	return Raid.fresh(randi())


func _build_number() -> String:
	return FileAccess.get_file_as_string(BUILD).strip_edges() if FileAccess.file_exists(BUILD) else "dev"


# --- Saving, and the web page round the game ----------------------------------------------------------------

func _keep_saved(delta: float) -> void:
	if not session.is_running() and _saved_version == session.orders.version:
		return
	_unsaved_ms += delta * 1000.0
	if _unsaved_ms >= Tuning.f("save", "every_ms"):
		_save()


func _save() -> void:
	_unsaved_ms = 0.0
	_saved_version = session.orders.version
	Store.set_setting(SAVE, raid.to_text())


func _on_web() -> void:
	if not OS.has_feature("web"):
		return
	_debug = JavaScriptBridge.eval("location.search.indexOf('debug') >= 0", true)
	if _debug and JavaScriptBridge.eval("location.search.indexOf('hurry') >= 0", true):
		_hurry = 5
	_on_hide = JavaScriptBridge.create_callback(func(_args: Array) -> void:
		Sounds.hold_breath(true)
		session.pause()
		_save())
	_on_show = JavaScriptBridge.create_callback(func(_args: Array) -> void: Sounds.hold_breath(false))
	(JavaScriptBridge.get_interface("window") as JavaScriptObject)["thresholdHidden"] = _on_hide
	(JavaScriptBridge.get_interface("window") as JavaScriptObject)["thresholdShown"] = _on_show
	Moves.calm = JavaScriptBridge.eval("matchMedia('(prefers-reduced-motion: reduce)').matches", true)
	JavaScriptBridge.eval("if (!window.askedHide) { window.askedHide = true; addEventListener('pagehide', () => window.thresholdHidden()); document.addEventListener('visibilitychange', () => { if (document.hidden) window.thresholdHidden(); else window.thresholdShown(); }); addEventListener('pageshow', () => window.thresholdShown()); }", true)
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
	for h in session.world.heroes:
		var at := cam.to_screen(Vector2(h.pos))
		var way := director.plan_shown(h.index).nodes.map(func(n: PathNode) -> Array:
			var q := cam.to_screen(Vector2(n.pos))
			return [roundi(q.x), roundi(q.y), n.auto])
		heroes.append({"x": at.x, "y": at.y, "health": h.health, "path": way, "waiting": h.is_waiting_for_signal(), "ready": h.ready.card if h.ready != null else "", "cards": h.cards.map(func(c: HeldCard) -> String: return c.card.id)})
	var doors: Array = []
	for d in session.map.doors:
		var at := cam.to_screen(Vector2(d.centre))
		doors.append({"x": at.x, "y": at.y, "open": session.world.door_open[d.id] == 1, "cracked": d.cracked, "locked": session.world.door_locked[d.id] == 1, "way": session.world.door_way[d.id]})
	var todo: Array = []
	for r in session.clear.size():
		if session.clear[r] == 0:
			var at := cam.to_screen(view._centres[r])
			todo.append([at.x, at.y])
	var eye := director.eye_spot()
	var eyes: Array = director.eyes().map(func(e: Dictionary) -> Array: return [e["at"].x, e["at"].y])
	var rings: Array = director.other_starts().map(func(k: int) -> Array:
		var q := cam.to_screen(Vector2(Raid.free_spot(session, director.hero, k)))
		return [q.x, q.y])
	var info := {"frame": Engine.get_process_frames(), "used": _used, "rings": rings, "eyes": eyes, "blind": director.blind().size(), "todo": todo, "eye": [eye.x, eye.y] if eye != Vector2.INF else [], "free": [hud.free.position.x, hud.free.position.y, hud.free.size.x, hud.free.size.y], "size": [session.map.size_mm().x, session.map.size_mm().y], "room": "gatehouse", "heroes": heroes, "at_door": doors, "state": session.state, "tick": session.world.tick, "picked": director.hero, "door": director.door, "guards": session.world.monsters_left(), "rooms": session.rooms_clear(), "wins": raid.wins, "text": hud._text, "buttons": _cover.places() if _is_covered() else hud.places(), "fps": Engine.get_frames_per_second(), "origin": [cam.to_screen(Vector2.ZERO).x, cam.to_screen(Vector2.ZERO).y], "ppm": cam.pt_per_m}
	JavaScriptBridge.eval("window.threshold = %s" % JSON.stringify(info), true)
