extends SceneTree
## Plays the raid, screens and all, by touching things at random, and complains if anything goes wrong.
## godot --headless --fixed-fps 30 --path . --script tests/raid_monkey.gd -- <seed> <moves>
## The same seed does the same things. With SAY=1 it prints every one of them.

var rng := RandomNumberGenerator.new()
var moves := 0
var last := ""
var done: Dictionary = {}
var wrong := 0
var where := Rect2()


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	rng.seed = args[0].to_int()
	var shell: Script = load("res://raid_main.gd")
	var r := Raid.fresh(args[0].to_int())
	shell.set("raid", r)
	_soften(r)
	change_scene_to_file("res://raid.tscn")
	await process_frame
	root.size = Vector2i(390, 664) if args[0].to_int() % 3 != 0 else Vector2i(750, 342)
	await process_frame
	await process_frame
	if current_scene._screen != Vector2(root.size) or root.size.x < 300:
		_complain("the pretend screen is %s" % current_scene._screen)
	while moves < args[1].to_int():
		if current_scene != null and current_scene.is_node_ready():
			_move()
			moves += 1
		for n in rng.randi_range(1, 24):
			await process_frame
	var again := Raid.from_text(current_scene.raid.to_text())
	if again == null or again.to_text() != current_scene.raid.to_text():
		_complain("the save doesn't come back the same")
	print("monkey %s: %d moves, %d raids won, %d wrong, %s" % [args[0], moves, current_scene.raid.wins, wrong, done])
	quit(1 if wrong > 0 else 0)


## Half the games have feeble guards, so the chest and the next raid get pressed too.
func _soften(r: Raid) -> void:
	if rng.seed % 2 == 0 and r.session.world.tick == 0:
		for m in r.session.world.monsters:
			m.health = 1
			m.armour = 0


func _move() -> void:
	var main := current_scene
	_soften(main.raid)
	_check(main)
	var cover: Node = main._cover if main._is_covered() else null
	if cover == null and rng.randf() < 0.6:
		_touch_map(main)
		return
	var buttons: Array = (cover if cover != null else main.hud).find_children("*", "Button", true, false).filter(func(b: Button) -> bool: return b.is_visible_in_tree() and not b.disabled)
	if buttons.is_empty():
		return
	var b: Button = buttons[rng.randi() % buttons.size()]
	# The big button is what people press most.
	if cover == null and not main.hud._main.disabled and rng.randf() < 0.4:
		b = main.hud._main
	if b is PadButton and (b as PadButton).label in ["New team, new guards", "Sure? Tap again", "Start this raid again"] and rng.randf() < 0.8:
		return
	_note("press " + str(b.name) + " " + (str((b as PadButton).label) if b is PadButton else ""), "press")
	b.pressed.emit()


func _touch_map(main: Node) -> void:
	var p := Vector2(rng.randf() * root.size.x, rng.randf() * root.size.y)
	var from := p
	var live: Array = main.session.world.heroes.filter(func(h: Hero) -> bool: return h.is_alive())
	var x := rng.randf()
	if live.size() > 0 and x < 0.5:
		from = main.cam.to_screen(Vector2(live[rng.randi() % live.size()].pos))
	elif x < 0.65 and main.director.eye_spot() != Vector2.INF:
		from = main.director.eye_spot()
	elif x < 0.85:
		var doors: Array = main.session.map.doors
		from = main.cam.to_screen(Vector2(doors[rng.randi() % doors.size()].centre))
	x = rng.randf()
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
	elif x < 0.55:
		_note("pinch", "pinch")
		main.touch.pinched.emit(p, rng.randf_range(0.6, 1.6), Vector2(rng.randf_range(-20, 20), 0))
	else:
		_note("tap", "tap")
		main.touch.tapped.emit(from)


func _note(what: String, kind: String) -> void:
	last = what
	done[kind] = done.get(kind, 0) + 1
	if OS.has_environment("SAY"):
		print("%d %s" % [moves, what])


func _complain(what: String) -> void:
	wrong += 1
	if wrong < 6:
		print("WRONG after move %d (%s): %s" % [moves, last, what])


func _check(main: Node) -> void:
	var map: FloorMap = main.session.map
	for h: Hero in main.session.world.heroes:
		if h.is_alive() and not map.can_stand(h.pos):
			var c := map.cell_of(h.pos)
			if map.solid[c.y * map.w + c.x] == 1:
				_complain("%s is in a wall at %s" % [h.called(), h.pos])
			elif main.session.nav.route(h.pos, map.nearest_standing(h.pos, h.pos)).is_empty() and map.nearest_standing(h.pos, h.pos) != h.pos:
				_complain("%s is stuck against a wall at %s" % [h.called(), h.pos])
		if h.is_alive() and h.plan.nodes.is_empty():
			_complain("%s has an empty plan" % h.called())
	if main.session.state == Session.CLEARED and main.session.world.monsters_left() > 0:
		_complain("won with somebody left")
	# Nothing to press may be off the screen or under another button.
	var boxes: Array[Rect2] = []
	for b: Button in main.hud.find_children("*", "Button", true, false):
		if b.is_visible_in_tree():
			var r := b.get_global_rect()
			if not Rect2(Vector2.ZERO, main._screen).grow(1.0).encloses(r):
				_complain("%s is off the screen: %s" % [(b as PadButton).label, r])
			boxes.append(r)
	for a in boxes.size():
		for c in a:
			if boxes[a].size.x > 4.0 and boxes[c].size.x > 4.0 and boxes[a].grow(-1.0).intersects(boxes[c].grow(-1.0)) and not main.hud._panel.visible:
				_complain("two buttons on top of each other")
