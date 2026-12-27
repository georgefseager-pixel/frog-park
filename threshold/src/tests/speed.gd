extends SceneTree
## How long each frame takes to work out, in milliseconds, while somebody draws, moves the map,
## thinks and fights. A phone is about four times slower than this, and has 16 ms for each.
## godot --headless --fixed-fps 60 --path . --script tests/speed.gd

var main: Node


func _initialize() -> void:
	var shell: Script = load("res://raid_main.gd")
	shell.set("raid", Raid.fresh(8))
	change_scene_to_file("res://raid.tscn")
	await process_frame
	root.size = Vector2i(390, 664)
	for n in 200:
		await process_frame
	main = current_scene
	await _time("doing nothing", 60, func(_n: int) -> void: pass)
	await _time("moving the map", 60, func(n: int) -> void: main.cam.pan(Vector2(0, 4 if n < 30 else -4)))
	var knight: Vector2 = main.cam.to_screen(Vector2(main.session.world.heroes[0].pos))
	main.touch.drag_began.emit(knight, knight + Vector2(5, -8))
	await _time("drawing a line", 120, func(n: int) -> void:
		var p := knight + Vector2(minf(n, 40), -n * 2.2)
		main.touch.dragged.emit(p, Vector2(0, -2)))
	main.touch.drag_ended.emit()
	await _time("somebody picked", 60, func(_n: int) -> void: pass)
	var eye: Vector2 = main.director.eye_spot()
	main.touch.drag_began.emit(eye, eye + Vector2(8, 0))
	await _time("turning an eye", 60, func(n: int) -> void: main.touch.dragged.emit(eye + Vector2(8 + n, n), Vector2(1, 1)))
	main.touch.drag_ended.emit()
	for n in 4:
		main.director.send_in(n, main.session.map.doors.filter(func(d: DoorSpec) -> bool: return main.director.start_of(d) == (0 if n in [0, 3] else 1))[0])
	main._on_main()
	await _time("walking up", 40, func(_n: int) -> void: pass)
	for n in 200:
		await process_frame
	main._on_main()
	await _time("a breach", 200, func(_n: int) -> void: pass)
	quit()


func _time(what: String, frames: int, each: Callable) -> void:
	var all: Array[float] = []
	for n in frames:
		var from := Time.get_ticks_usec()
		each.call(n)
		await process_frame
		all.append((Time.get_ticks_usec() - from) / 1000.0)
	all.sort()
	var sum := 0.0
	for ms in all:
		sum += ms
	print("%-16s usual %5.1f  slow %5.1f  worst %5.1f" % [what, all[all.size() / 2], all[all.size() * 95 / 100], all[-1]])
