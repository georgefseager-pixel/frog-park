extends Node
## Joins the rules, the drawing and the touch screen together.

const BUILD := "res://data/build.txt"

## The run being played, and the practice room if we're in one instead. Both outlive a restart.
static var run: Run
static var room := ""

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
## The box or hero sheet that is covering everything, if any.
var _cover: Cover
var _speech := Speech.new()
var _guide := Guide.new()
## They've been told what bones do.
static var _knows_bones := false
## The session's state last time we looked.
var _state_was := -1
## People who died just now and haven't had their moment yet.
var _to_mourn: Array[Dictionary] = []
var _screen := Vector2.ZERO
## Which plan the save on disk has in it, and what has happened since.
var _saved_version := -1
var _unsaved_ms := 0.0
var _on_hide: JavaScriptObject
var _on_show: JavaScriptObject


func _ready() -> void:
	Sounds.start(get_tree().root)
	var font := FontVariation.new()
	font.base_font = ThemeDB.fallback_font
	font.variation_embolden = 0.55
	if run == null:
		run = Run.from_text(Store.read())
	if run == null:
		run = _new_run()
	session = run.session if room == "" else Session.new(FloorMap.load_file(room))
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
	_speech.font = font
	under.add_child(_speech)
	Palette.set_party(session.world.heroes)
	add_child(loupe)
	loupe.setup(get_viewport().world_2d)
	_guide.setup(session, planner, hud, cam)
	add_child(_guide)
	_connect()
	_fit_screen()
	_on_web()
	hud.update(_screen, _safe)
	cam.area = hud.free
	_first_look()
	if not session.notice.is_empty():
		hud.say(session.notice["text"], 5.0)
	elif room == "" and session.world.tick > 0:
		hud.say("Welcome back. Everything is where you left it.", 4.0)
	elif session.map.depth > 1 and session.world.tick == 0:
		hud.say("Floor %d: %s." % [session.map.depth, FloorBuilder.spec(session.map.depth)["area"]], 5.0)
	elif not _is_guided():
		hud.say("Drag from a hero to draw a path, or tap a door.", 6.0)
	_save()
	if room == "" and (not run.camp.is_empty() or not run.has_met):
		_show_camp()


## Small rooms fit on the screen. Big ones start with the party.
func _first_look() -> void:
	if session.map.depth == 0 and session.world.monsters.size() > 0 and cam.fit_scale() >= Tuning.f("camera", "fit_at_least"):
		cam.jump_to(cam.middle(), cam.fit_scale())
		return
	var start := Vector2.ZERO
	for hero in session.world.heroes:
		start += Vector2(hero.pos) / session.world.heroes.size()
	cam.jump_to(start + Vector2(0, -cam.area.size.y * Tuning.f("camera", "start_drop") * 1000.0 / cam.pt_per_m))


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
	hud.again_pressed.connect(func() -> void:
		if room == "":
			_start_again()
		else:
			_play(room))
	hud.down_pressed.connect(_go_down)
	hud.box_pressed.connect(func() -> void: _open_box(session.world.waiting_box()))
	hud.sheet_pressed.connect(func() -> void:
		if planner.hero >= 0:
			_show_sheet(planner.hero))
	hud.rooms_pressed.connect(_on_rooms)
	hud.next_pressed.connect(func() -> void:
		var all := RoomList.paths()
		_play(all[(all.find(room) + 1) % all.size()]))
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
		var most := 4
		while _clock >= step and session.is_running() and most > 0:
			_clock -= step
			most -= 1
			view.remember()
			session.step()
			view.happened()
			_people_react()
			_check_won()
			if not session.is_running():
				_on_stopped()
				if room == "":
					_speak(run.chatter.stacked(session))
				_save()
		_clock = minf(_clock, step)
	_keep_saved(delta)
	planner.update(delta)
	hud.update(_screen, _safe)
	cam.area = hud.free
	cam.update(delta)
	view.update(delta, clampf(_clock / step, 0.0, 1.0))
	_speech.update(delta, view, cam, hud.free)
	_guide.update(delta, not _is_guided() or _is_covered())
	_set_mood()
	loupe.look(planner.wants_loupe(), planner.focus_mm(), planner.finger(), cam, _screen)
	if _debug:
		_report()


## Only the first floor of a run explains itself.
func _is_guided() -> bool:
	return room == "" and session.map.depth == 1 and Guide.is_on()


func _is_covered() -> bool:
	return is_instance_valid(_cover) and not _cover.is_queued_for_deletion()


## Picks the music, and marks the end of a floor or a run.
func _set_mood() -> void:
	var mood := "fight" if session.world.is_fighting() else "explore"
	if session.state == Session.LOST or _is_covered() and _cover is Farewell:
		mood = "silence"
	elif _is_covered() and _cover is CampScreen:
		mood = "camp"
	Sounds.mood(mood, session.map.area)
	if session.state != _state_was:
		if _state_was >= 0:
			Sounds.hear({Session.WON: "win", Session.LOST: "lose", Session.CLEARED: "level"}.get(session.state, ""))
		_state_was = session.state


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
		Sounds.hear("pause")
		session.pause()
		_save()
		return
	planner.scrub = 0.0
	planner.clear()
	hud.hush()
	if session.go():
		Sounds.hear("go")
		_clock = 0.0
		view.remember()


func _on_rooms() -> void:
	session.pause()
	var list := RoomList.new()
	add_child(list)
	list.setup(hud.font, _screen, _build_number(), "Back to floor %d" % run.depth if not run.session.is_over() else "")
	list.chosen.connect(_play)
	list.new_run.connect(_start_again)


## An empty path means the run.
func _play(path: String) -> void:
	_save()
	room = path
	get_tree().reload_current_scene()


func _new_run() -> Run:
	# The browser test asks for the same floor every time.
	if OS.has_feature("web"):
		var asked := str(JavaScriptBridge.eval("(/debug.*seed=(\\d+)/.exec(location.search) || ['', ''])[1]", true))
		if asked.is_valid_int():
			return Run.fresh(asked.to_int())
	randomize()
	var seed_number := randi()
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_number
	return Run.fresh(seed_number, People.classes(rng))


func _start_again() -> void:
	Store.clear()
	run = _new_run()
	room = ""
	get_tree().reload_current_scene()


func _go_down() -> void:
	if not session.world.can_go_down():
		return
	if run.is_last():
		session.state = Session.WON
		session.orders.version += 1
		_save()
		return
	run.make_camp()
	_save()
	_show_camp()


## The dragon is the end of it, whoever else is still about.
func _check_won() -> void:
	if room == "" and run.is_last() and session.state != Session.LOST and not session.world.boss_is_alive():
		session.state = Session.WON
		session.orders.version += 1


## Round the fire, or meeting for the first time.
func _show_camp() -> void:
	var camp := CampScreen.new()
	_cover = camp
	add_child(camp)
	camp.setup(run, hud.font, _screen, _safe)
	camp.changed.connect(func() -> void:
		Sounds.hear("card")
		_save())
	camp.sheet_wanted.connect(func(n: int) -> void:
		var sheet := _show_sheet(n)
		sheet.closed.connect(func() -> void:
			_cover = camp
			camp.refresh()))
	camp.finished.connect(func() -> void:
		if not run.has_met:
			run.has_met = true
			_save()
			return
		run.go_down()
		_save()
		get_tree().reload_current_scene())


## Lines, and what happens when somebody dies. A death is saved at once.
func _people_react() -> void:
	if room != "":
		return
	for e in session.world.events:
		if e["kind"] == World.FELL and not _knows_bones and session.world.monsters[e["monster"]].kind.piles == "":
			_knows_bones = true
			hud.explain("bones")
		if e["kind"] == World.HERO_DIED:
			_to_mourn.append(run.mourn(session.world.heroes[e["hero"]], e["by"]))
			_save()
	var lines := run.chatter.listen(session)
	if _to_mourn.is_empty():
		_speak(lines)
		return
	var them: Dictionary = _to_mourn.pop_front()
	var goodbye := Farewell.new()
	add_child(goodbye)
	_cover = goodbye
	var last: Dictionary = lines[-1] if not lines.is_empty() else {}
	goodbye.setup(them, session.world.heroes[last["hero"]] if not last.is_empty() else null, last.get("text", ""), hud.font, _screen, _safe)
	_to_mourn.clear()


func _speak(lines: Array[Dictionary]) -> void:
	for line in lines:
		_speech.say(session.world.heroes[line["hero"]], line["text"])


func _open_box(n: int) -> void:
	if n < 0 or session.is_running() or session.world.is_fighting():
		return
	hud.hush()
	planner.clear()
	Sounds.hear("box")
	var screen := LootScreen.new()
	_cover = screen
	add_child(screen)
	screen.setup(session.world, n, hud.font, _screen, _safe)
	screen.handed.connect(func(hero: int, card: Card) -> void:
		Sounds.hear("card")
		_speak(run.chatter.pulled(session.world, hero, card)))
	screen.finished.connect(func(words: String) -> void:
		hud.say(words, 3.0)
		session.orders.version += 1
		_save())


## That was no box.
func _poke(m: Monster) -> void:
	var closest: Hero = null
	for hero in session.world.heroes:
		if hero.is_alive() and (closest == null or FloorMap.length(hero.pos - m.pos) < FloorMap.length(closest.pos - m.pos)):
			closest = hero
	var was := m.disguise
	session.world.events.clear()
	session.world.spring(m)
	Brain.alarm(m, closest.pos)
	view.happened()
	session.orders.version += 1
	hud.say("It's a mimic! It was only pretending to be a %s." % was, 4.0)


func _show_sheet(n: int) -> HeroSheet:
	var sheet := HeroSheet.new()
	_cover = sheet
	add_child(sheet)
	sheet.setup(session.world, n, hud.font, _screen, _safe)
	sheet.changed_looks.connect(_save)
	sheet.closed.connect(func() -> void:
		session.orders.version += 1
		_save())
	return sheet


# --- Saving --------------------------------------------------------------------------

## After every change to a plan, and every so often while time is running.
func _keep_saved(delta: float) -> void:
	if room != "":
		return
	if not session.is_running() and _saved_version == session.orders.version:
		return
	_unsaved_ms += delta * 1000.0
	if _unsaved_ms >= Tuning.f("save", "every_ms"):
		_save()


func _save() -> void:
	if room != "":
		return
	_unsaved_ms = 0.0
	_saved_version = session.orders.version
	if session.state == Session.LOST or session.state == Session.WON:
		Store.clear()
	else:
		Store.write(run.to_text())


## The page is being hidden or closed.
func _on_page_hidden(_args: Array) -> void:
	Sounds.hold_breath(true)
	session.pause()
	_save()


func _on_stopped() -> void:
	if session.is_over():
		hud.hush()
	elif not session.notice.is_empty():
		hud.say(session.notice["text"], 5.0)
		_reveal_at(Vector2(session.notice["pos"]))
	elif session.state == Session.WAITING:
		hud.say("Everyone is ready. Tap a signal to send them.")
	elif session.world.any_in_view():
		hud.say("Plan finished. Draw a new one, or press Hold here to let them fight on.", 4.0)
	else:
		hud.say("Plan finished.", 1.6)


func _on_signal(sig: int) -> void:
	var was := session.is_running()
	session.world.events.clear()
	var count := session.give_signal(sig)
	view.happened()
	if count > 0 and not was and session.is_running():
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
	if planner.door >= 0 and not session.is_running():
		planner.pick_for_door(n)
		return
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
		Sounds.hear("pause")
		session.pause()
		_save()
		return
	planner.tap(p)
	if planner.tapped_box >= 0:
		_open_box(planner.tapped_box)
		planner.tapped_box = -1
	if planner.tapped_mimic >= 0:
		_poke(session.world.monsters[planner.tapped_mimic])
		planner.tapped_mimic = -1
	if planner.went_to_stairs:
		planner.went_to_stairs = false
		hud.say("Everybody to the stairs. Press Go.")
	_reveal()


func _on_drag_began(from: Vector2, now: Vector2) -> void:
	hud.hush()
	if session.is_running() or not planner.drag_start(from, now):
		_whole_map = false
		cam.pan(now - from)


func _on_hold(p: Vector2) -> void:
	for m in session.world.monsters:
		if m.is_alive() and m.in_view and cam.to_screen(Vector2(m.pos)).distance_to(p) < Tuning.f("touch", "hit_radius_pt"):
			hud.explain("monster_" + m.kind.id)
			return
	var at := planner.what_is_at(p)
	var topic: String = ["", "handle", "waypoint", "end", "hero", "path", "door", "aim", "stairs", "box"][at["kind"]]
	if topic == "":
		var c := session.map.cell_of(Vector2i(cam.to_mm(p)))
		if session.map.inside(c) and session.map.lava[c.y * session.map.w + c.x] == 1:
			hud.explain("lava")
			return
		if not session.map.inside(c) or session.map.solid[c.y * session.map.w + c.x] == 1:
			topic = "wall"
		else:
			var n := c.y * session.map.w + c.x
			var g := session.world.ground
			topic = "seen" if session.world.seen[n] == 1 else "unseen"
			if topic == "seen" and g.surface[n] > 0:
				topic = Ground.SURFACES[g.surface[n]] + "_floor"
			if topic != "unseen" and g.cloud[n] > 0:
				topic = Ground.CLOUDS[g.cloud[n]] + "_cloud"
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
	if _debug and session.world.tick == 0 and JavaScriptBridge.eval("location.search.indexOf('box') >= 0", true):
		session.world.boxes[0]["dropped"] = true
		session.world.boxes[0]["pos"] = session.world.heroes[0].pos
	# The browser test asks for a room by number.
	var asked := str(JavaScriptBridge.eval("(/room=(\\d+)/.exec(location.search) && !window.askedRoom && (window.askedRoom = true)) ? /room=(\\d+)/.exec(location.search)[1] : ''", true))
	if asked.is_valid_int() and asked.to_int() < RoomList.paths().size():
		_play.call_deferred(RoomList.paths()[asked.to_int()])
	_on_hide = JavaScriptBridge.create_callback(_on_page_hidden)
	(JavaScriptBridge.get_interface("window") as JavaScriptObject)["thresholdHidden"] = _on_hide
	_on_show = JavaScriptBridge.create_callback(func(_args: Array) -> void: Sounds.hold_breath(false))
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
	for hero in session.world.heroes:
		var at := cam.to_screen(Vector2(hero.pos))
		var plan := planner.plan_shown(hero.index)
		var way: Array = []
		for n in plan.nodes:
			var q := cam.to_screen(Vector2(n.pos))
			way.append([roundi(q.x), roundi(q.y), n.wp != null, n.wp.wait if n.wp != null else 0])
		heroes.append({"x": at.x, "y": at.y, "mm": [hero.pos.x, hero.pos.y], "path": way, "health": hero.health, "cards": hero.cards.map(func(h: HeldCard) -> String: return h.card.id)})
	var buttons: Dictionary = hud.places()
	if is_instance_valid(_cover) and not _cover.is_queued_for_deletion():
		buttons = _cover.places()
	var monsters: Array = []
	for m in session.world.monsters:
		monsters.append([m.is_alive(), m.in_view, m.pos.x, m.pos.y])
	var doors: Array = []
	for d in session.map.doors:
		doors.append([d.centre.x, d.centre.y])
	var info := {"heroes": heroes, "monsters": monsters, "at_door": doors, "door": planner.door, "room": session.map.title, "depth": session.map.depth, "stairs": [session.map.stairs.x, session.map.stairs.y], "state": session.state, "tick": session.world.tick, "picked": [planner.hero, planner.waypoint], "buttons": buttons, "doors": Array(session.world.door_open), "plan": planner.preview.events if planner.preview != null else [], "fps": Engine.get_frames_per_second(), "origin": [cam.to_screen(Vector2.ZERO).x, cam.to_screen(Vector2.ZERO).y], "ppm": cam.pt_per_m}
	JavaScriptBridge.eval("window.threshold = %s" % JSON.stringify(info), true)
