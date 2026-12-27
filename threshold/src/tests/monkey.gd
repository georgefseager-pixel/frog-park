extends SceneTree
## Plays the whole game, screens and all, by pressing things at random, and complains if anything goes wrong.
## godot --headless --fixed-fps 30 --path . --script tests/monkey.gd -- <seed> <moves> [a saved run]
## The same seed does the same things. With SAY=1 it prints every one of them.

var rng := RandomNumberGenerator.new()
var moves := 0
var deepest := 0
var last := ""
var done: Dictionary = {}


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	rng.seed = args[0].to_int()
	root.size = Vector2i(390, 664) if args[0].to_int() % 2 == 0 else Vector2i(750, 342)
	var shell: Script = load("res://main.gd")
	var run: Run = null
	if args.size() > 2:
		run = Run.from_text(FileAccess.get_file_as_string(args[2]).strip_edges())
	var party := RandomNumberGenerator.new()
	party.seed = rng.seed
	shell.set("run", run if run != null else Run.fresh(args[0].to_int(), People.classes(party)))
	change_scene_to_file("res://main.tscn")
	await process_frame
	await process_frame
	while moves < args[1].to_int():
		if current_scene != null and current_scene.is_node_ready():
			_move()
			moves += 1
		for n in rng.randi_range(1, 24):
			await process_frame
	print("monkey %s: %d moves, deepest floor %d, %s" % [args[0], moves, deepest, done])
	quit()


func _move() -> void:
	var main := current_scene
	var cover: Node = main._cover if is_instance_valid(main._cover) and not main._cover.is_queued_for_deletion() else null
	for child in main.get_children():
		if child is RoomList and not child.is_queued_for_deletion():
			cover = child
	deepest = maxi(deepest, main.session.map.depth)
	_check(main)
	var x := rng.randf()
	if cover == null and x < 0.45:
		_touch_map(main)
		return
	var buttons: Array = (cover if cover != null else main.hud).find_children("*", "Button", true, false).filter(func(b: Button) -> bool: return b.is_visible_in_tree() and not b.disabled)
	# Practice rooms and starting again are fine now and then, but not all the time.
	if buttons.is_empty():
		return
	var b: Button = buttons[rng.randi() % buttons.size()]
	if b is PadButton and (b as PadButton).label in ["New run", "Sure? Tap again", "Rooms"] and rng.randf() < 0.9:
		return
	if cover is RoomList and rng.randf() < 0.7:
		cover.queue_free()
		return
	_note("press " + str(b.name) + " " + (str((b as PadButton).label) if b is PadButton else ""), "press")
	b.pressed.emit()


func _touch_map(main: Node) -> void:
	var p := Vector2(rng.randf() * root.size.x, rng.randf() * root.size.y)
	var from := p
	var live: Array = main.session.world.heroes.filter(func(h: Hero) -> bool: return h.is_alive())
	if live.size() > 0 and rng.randf() < 0.7:
		from = main.cam.to_screen(Vector2(live[rng.randi() % live.size()].pos))
	var x := rng.randf()
	if x < 0.5:
		_note("drag", "drag")
		main.touch.drag_began.emit(from, from.lerp(p, 0.1))
		var was := from.lerp(p, 0.1)
		for leg in rng.randi_range(1, 4):
			var to := p + Vector2(rng.randf_range(-150, 150), rng.randf_range(-150, 150)) * leg
			for k in 8:
				var now := was.lerp(to, 0.3)
				main.touch.dragged.emit(now, now - was)
				was = now
		if rng.randf() < 0.9:
			main.touch.drag_ended.emit()
		else:
			main.touch.drag_dropped.emit()
	elif x < 0.6:
		_note("hold", "hold")
		main.touch.held.emit(p)
		main.touch.hold_over.emit()
	elif x < 0.65:
		_note("pinch", "pinch")
		main.touch.pinched.emit(p, rng.randf_range(0.6, 1.6), Vector2(rng.randf_range(-20, 20), 0))
	elif x < 0.85 and main.session.map.doors.size() > 0:
		_note("door", "door")
		var d: DoorSpec = main.session.map.doors[rng.randi() % main.session.map.doors.size()]
		main.touch.tapped.emit(main.cam.to_screen(Vector2(d.centre)))
	else:
		_note("tap", "tap")
		main.touch.tapped.emit(from if rng.randf() < 0.3 else p)


func _note(what: String, kind: String) -> void:
	last = what
	if OS.get_environment("SAY") != "":
		print(moves, " ", what, " floor ", current_scene.session.map.depth, " tick ", current_scene.session.world.tick, " ", current_scene.session.map.title)
	done[kind] = done.get(kind, 0) + 1


## Things that must always be true, whatever anybody presses.
func _check(main: Node) -> void:
	var w: World = main.session.world
	# Recruits have nowhere to stand until the next floor.
	if not main.run.camp.is_empty():
		return
	for h in w.heroes:
		if h.is_alive():
			var c := w.map.cell_of(h.pos)
			_must(w.map.inside(c) and w.map.solid[c.y * w.map.w + c.x] == 0, "%s is in a wall" % h.kind.id)
			_must(h.health <= h.max_health(), "%s has too much health" % h.kind.id)
			_must(h.plan.nodes.size() > 0, "%s has no plan at all" % h.kind.id)
	for m in w.monsters:
		if m.is_alive():
			_must(w.map.inside(w.map.cell_of(m.pos)), "%s has left the map" % m.kind.id)


func _must(ok: bool, what: String) -> void:
	if not ok:
		print("WRONG after '%s', move %d: %s" % [last, moves, what])
