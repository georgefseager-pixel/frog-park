class_name WorldView
extends Node2D
## Draws the floor, fog, walls, doors and heroes. It reads the rules and never changes them.

const CM := MapCamera.CM

var session: Session
var cam: MapCamera
var planner: Planner
var font: Font

var _floor := Node2D.new()
var _seen := Node2D.new()
var _light := Node2D.new()
var _glow := Node2D.new()
var _sound := Node2D.new()
var _walls := Node2D.new()
var _doors := Node2D.new()
var _paths := PathLayer.new()
var _surfaces := GroundLayer.new()
var _boxes := Node2D.new()
var _stairs := Node2D.new()
var _clouds := GroundLayer.new()
var _aims := AimLayer.new()
var _ground_image: Image
var _ground_texture: ImageTexture
var _ground_key: Array = []
var _units := UnitLayer.new()
var effects := Effects.new()
var moves := Moves.new()

var _seen_image: Image
var _seen_texture: ImageTexture
var _seen_count := -1
var _stone: ImageTexture
## The colours of this part of the dungeon.
var _tones: Dictionary
var _swing: PackedFloat32Array
var _swing_side: PackedInt32Array
var _was_pos: PackedVector2Array
var _was_facing: PackedInt32Array
var _monster_was: PackedVector2Array
var _monster_facing_was: PackedInt32Array
var _blend := 1.0
## What each hero can see: a key saying where they were, and the outline.
var _light_keys: Array = []
var _light_shapes: Array = []
var _light_next := 0
var _door_key: Array = []
var _glow_key: Array = []


func setup(s: Session, camera: MapCamera, p: Planner, f: Font) -> void:
	session = s
	cam = camera
	planner = p
	font = f
	_tones = Palette.AREAS[session.map.area]
	_stone = _make_stone()
	_light.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
	_swing.resize(session.map.doors.size())
	_swing_side.resize(session.map.doors.size())
	_seen_image = Image.create(session.map.w, session.map.h, false, Image.FORMAT_LA8)
	_seen_texture = ImageTexture.create_from_image(_seen_image)
	_floor.draw.connect(_draw_floor)
	_stairs.draw.connect(_draw_stairs)
	_boxes.draw.connect(_draw_boxes)
	_seen.draw.connect(_draw_seen)
	_light.draw.connect(_draw_light)
	_glow.draw.connect(_draw_glow)
	_walls.draw.connect(_draw_walls)
	_doors.draw.connect(_draw_doors)
	_units.setup(self)
	effects.cam = camera
	effects.font = f
	planner.sound_changed = func() -> void: _sound.queue_redraw()
	_sound.draw.connect(_draw_sound)
	_paths.setup(self)
	_aims.setup(self)
	_surfaces.setup(self, false)
	_clouds.setup(self, true)
	_ground_image = Image.create(session.map.w, session.map.h, false, Image.FORMAT_RGBA8)
	_ground_texture = ImageTexture.create_from_image(_ground_image)
	_surfaces.show_cells(_ground_texture)
	_clouds.show_cells(_ground_texture)
	for layer: Node2D in [_floor, _seen, _light, _stairs, _surfaces, _glow, _sound, _aims, _walls, _doors, _boxes, _paths, _units, _clouds, effects]:
		add_child(layer)
	remember()


## Called before each step of the rules, so movement can be smoothed in between.
func remember() -> void:
	_was_pos.clear()
	_was_facing.clear()
	for hero in session.world.heroes:
		_was_pos.append(Vector2(hero.pos))
		_was_facing.append(hero.facing)
	_monster_was.clear()
	_monster_facing_was.clear()
	for m in session.world.monsters:
		_monster_was.append(Vector2(m.pos))
		_monster_facing_was.append(m.facing)


## Shows and sounds everything that happened in the last step.
func happened() -> void:
	var events := session.world.events
	effects.add(events, session.world)
	moves.add(events, session.world, cam)
	Sounds.listen(events, session.world)


func hero_pos(n: int) -> Vector2:
	return _was_pos[n].lerp(Vector2(session.world.heroes[n].pos), _blend)


func hero_facing_deg(n: int) -> float:
	var from := _was_facing[n]
	return (from + Angles.diff(from, session.world.heroes[n].facing) * _blend) / 10.0


func monster_pos(n: int) -> Vector2:
	if n >= _monster_was.size():
		return Vector2(session.world.monsters[n].pos)
	return _monster_was[n].lerp(Vector2(session.world.monsters[n].pos), _blend)


func monster_facing_deg(n: int) -> float:
	if n >= _monster_facing_was.size():
		return session.world.monsters[n].facing / 10.0
	var from := _monster_facing_was[n]
	return (from + Angles.diff(from, session.world.monsters[n].facing) * _blend) / 10.0


func hero_radius_pt() -> float:
	return maxf(Tuning.f("view", "hero_radius_mm") * cam.pt_per_m / 1000.0, Tuning.f("view", "hero_min_radius_pt"))


func update(delta: float, blend: float) -> void:
	_blend = blend
	moves.update(delta, self)
	get_viewport().canvas_transform = cam.canvas()
	_update_doors(delta)
	_update_seen()
	_update_light()
	_update_glow()
	_update_ground()
	_aims.update()
	_paths.update()
	_units.queue_redraw()
	_boxes.queue_redraw()


func _update_doors(delta: float) -> void:
	var moving := false
	for d in session.map.doors:
		var want := 1.0 if session.world.door_open[d.id] == 1 else 0.0
		if _swing[d.id] != want:
			if _swing[d.id] == 0.0:
				_swing_side[d.id] = _opener_side(d)
			_swing[d.id] = move_toward(_swing[d.id], want, delta * Tuning.f("view", "door_swing_per_s"))
			moving = true
		moving = moving or session.world.door_ms[d.id] > 0
	var key: Array = [planner.door, session.world.door_charge, session.world.door_locked, session.world.ground.door_burn_ms]
	if key != _door_key:
		_door_key = key.duplicate(true)
		moving = true
	if moving:
		_doors.queue_redraw()


## Doors swing away from whoever opened them.
func _opener_side(d: DoorSpec) -> int:
	var best := 1 << 30
	var side := 1
	for hero in session.world.heroes:
		var gap := (hero.pos - d.centre).length_squared()
		if gap < best:
			best = gap
			side = 1 if d.near_side(hero.pos) == d.front else -1
	return side


func _update_seen() -> void:
	var world := session.world
	var count := world.seen.count(1)
	if count == _seen_count:
		return
	_seen_count = count
	for y in session.map.h:
		for x in session.map.w:
			_seen_image.set_pixel(x, y, Color(1, 1, 1, world.seen[y * session.map.w + x]))
	_seen_texture.update(_seen_image)
	_seen.queue_redraw()


## Only floor the party has looked at shows what's on it.
func _update_ground() -> void:
	var world := session.world
	var key: Array = [world.ground.version, _seen_count]
	if key == _ground_key:
		return
	_ground_key = key
	var g := world.ground
	var bytes := PackedByteArray()
	bytes.resize(g.surface.size() * 4)
	for n in g.surface.size():
		if world.seen[n] == 1 and (g.surface[n] > 0 or g.cloud[n] > 0):
			bytes[n * 4] = g.surface[n] * 32
			bytes[n * 4 + 1] = g.cloud[n] * 32
			bytes[n * 4 + 2] = 255 if g.charge_ms[n] > 0 else 0
			bytes[n * 4 + 3] = 255
	for n in session.map.lava.size():
		if session.map.lava[n] == 1:
			bytes[n * 4] = 6 * 32
			bytes[n * 4 + 3] = 255
	_ground_image.set_data(session.map.w, session.map.h, false, Image.FORMAT_RGBA8, bytes)
	_ground_texture.update(_ground_image)


func _update_light() -> void:
	var world := session.world
	var count := world.heroes.size()
	if _light_keys.size() != count:
		_light_keys.resize(count)
		_light_shapes.resize(count)
	var doors := world.door_open.count(1)
	# Working out an outline is slow, so only a couple are done each frame, taking turns.
	var left := Tuning.i("view", "outlines_a_frame")
	for k in count:
		var hero := world.heroes[(_light_next + k) % count]
		var key: Array = [doors, world.sight_version, hero.peeking if hero.is_alive() else -2, Vector2i(hero_pos(hero.index)), roundi(hero_facing_deg(hero.index) * 10.0)]
		if key == _light_keys[hero.index]:
			continue
		if left == 0:
			_light_next = hero.index
			break
		left -= 1
		_light_keys[hero.index] = key
		var shapes: Array = []
		if hero.is_alive():
			shapes.append(Sight.outline(session.map, world.eyes_of(hero), hero_pos(hero.index), hero_facing_deg(hero.index)))
			if hero.peeking >= 0:
				var eye := world.peek_eye(hero)
				shapes.append(Sight.outline(session.map, world.blocks_sight, Vector2(eye[0]), eye[1] / 10.0, Tuning.shared().peek_half, 0))
		_light_shapes[hero.index] = shapes
		_light.queue_redraw()


func _update_glow() -> void:
	var key := planner.glow_key()
	if key != _glow_key:
		_glow_key = key
		_glow.queue_redraw()


func _draw_floor() -> void:
	var map := session.map
	var cell := FloorMap.CELL * CM
	for y in map.h:
		var x := 0
		while x < map.w:
			if map.solid[y * map.w + x] == 1:
				x += 1
				continue
			var from := x
			while x < map.w and map.solid[y * map.w + x] == 0:
				x += 1
			_floor.draw_rect(Rect2(from * cell, y * cell, (x - from) * cell, cell), _tones["plan"])
	for y in map.h:
		for x in map.w:
			if map.solid[y * map.w + x] == 1:
				continue
			if x % 2 == 0:
				_floor.draw_line(Vector2(x, y) * cell, Vector2(x, y + 1) * cell, _tones["line"], 2.0)
			if y % 2 == 0:
				_floor.draw_line(Vector2(x, y) * cell, Vector2(x + 1, y) * cell, _tones["line"], 2.0)


func _draw_boxes() -> void:
	var pt := 1.0 / cam.scale()
	for b in session.world.boxes:
		if b["dropped"] and b["opened"] < b["cards"].size():
			var c := Vector2(b["pos"]) * CM
			var hop := absf(sin(Time.get_ticks_msec() * 0.005)) * 4.0 * pt
			_boxes.draw_circle(c, 20.0 * pt, Color(Palette.PAUSE, 0.25))
			LootScreen.draw_box(_boxes, c - Vector2(0, hop), 13.0 * pt, 0.0)


## A hole in the floor with steps going down into it.
func _draw_stairs() -> void:
	if session.map.stairs.x < 0:
		return
	var c := Vector2(session.map.stairs) * CM
	if session.map.area == "lair":
		_draw_hoard(c)
		return
	_stairs.draw_rect(Rect2(c - Vector2(62, 62), Vector2(124, 124)), Palette.INK)
	for k in 5:
		_stairs.draw_rect(Rect2(c + Vector2(-54, -54 + k * 22), Vector2(108, 18)), Palette.STEEL.darkened(0.08 + k * 0.2))


## What it has all been for.
func _draw_hoard(c: Vector2) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	_stairs.draw_circle(c, 92.0, Palette.INK)
	_stairs.draw_circle(c, 86.0, Palette.PAUSE.darkened(0.35))
	for k in 70:
		var p := c + Vector2.from_angle(rng.randf() * TAU) * 78.0 * sqrt(rng.randf())
		_stairs.draw_circle(p, 9.0, Palette.PAUSE.darkened(0.5))
		_stairs.draw_circle(p - Vector2(0, 1.5), 7.5, Palette.PAUSE.lightened(rng.randf() * 0.4))
	for k in 5:
		_stairs.draw_colored_polygon(Icons.star(c + Vector2.from_angle(k * 1.3) * 52.0, 13.0, 4, 0.55), [Palette.DANGER, Color("59d8ff"), Color("7dff8a")][k % 3])


func _draw_seen() -> void:
	var size := Vector2(session.map.size_mm()) * CM
	_seen.draw_texture_rect(_seen_texture, Rect2(Vector2.ZERO, size), false, Palette.SEEN)


func _draw_light() -> void:
	for shapes: Variant in _light_shapes:
		if shapes != null:
			for shape: PackedVector2Array in shapes:
				_paint_sight(_light, shape, Color.WHITE, 0.45, _stone)


## Sight cones for ghosts and for the waypoint being edited.
func _draw_glow() -> void:
	for g in planner.glows():
		_paint_sight(_glow, Sight.outline(session.map, g["blocks"], g["pos"], g["facing"]), g["color"], 0.12, null)


## A fan from the eye outwards, fading with distance. The first point is the eye.
func _paint_sight(on: Node2D, shape: PackedVector2Array, color: Color, rim: float, texture: Texture2D) -> void:
	var eye := shape[0]
	var far := float(Tuning.shared().range_mm)
	var over := Tuning.f("view", "wall_overlap_mm")
	var points := PackedVector2Array()
	var colors := PackedColorArray()
	var uvs := PackedVector2Array()
	var tiles := _tile_mm()
	for p in shape:
		var gap := p - eye
		var dist := gap.length()
		var q := p + gap.normalized() * (over if dist < far - 1.0 else 0.0)
		points.append(q * CM)
		var c := color
		c.a *= lerpf(1.0, rim, dist / far)
		colors.append(c)
		uvs.append(q / tiles)
	var indices := PackedInt32Array()
	for n in range(1, shape.size()):
		indices.append_array([0, n, n + 1 if n + 1 < shape.size() else 1])
	var rid := texture.get_rid() if texture != null else RID()
	RenderingServer.canvas_item_add_triangle_array(on.get_canvas_item(), indices, points, colors, uvs, PackedInt32Array(), PackedFloat32Array(), rid)


## How much floor one copy of the stone picture covers.
func _tile_mm() -> Vector2:
	return Vector2.ONE * FloorMap.CELL * 2.0


func _draw_walls() -> void:
	var map := session.map
	var cell := FloorMap.CELL * CM
	for y in map.h:
		for x in map.w:
			if map.solid[y * map.w + x] == 0 or not _next_to_floor(x, y):
				continue
			_walls.draw_rect(Rect2(x * cell, y * cell, cell, cell), _tones["wall"])
	for y in map.h:
		for x in map.w:
			if map.solid[y * map.w + x] == 0:
				continue
			if y + 1 < map.h and map.solid[(y + 1) * map.w + x] == 0:
				_walls.draw_rect(Rect2(x * cell, (y + 0.62) * cell, cell, cell * 0.38), _tones["side"])


func _next_to_floor(x: int, y: int) -> bool:
	var map := session.map
	for dy in range(-1, 2):
		for dx in range(-1, 2):
			var c := Vector2i(x + dx, y + dy)
			if map.inside(c) and map.solid[c.y * map.w + c.x] == 0:
				return true
	return false


func _draw_doors() -> void:
	for d in session.map.doors:
		var along := Vector2.DOWN if d.sideways else Vector2.RIGHT
		var out := Vector2.RIGHT if d.sideways else Vector2.DOWN
		var half := (d.rect.size.y if d.sideways else d.rect.size.x) / 2.0 * CM
		var c := Vector2(d.centre) * CM
		if d.cracked:
			continue
		if d.wall:
			_draw_thin_wall(d, c, along, out, half)
			continue
		_doors.draw_line(c - along * half, c + along * half, Color(Palette.WOOD_DARK, 0.5), FloorMap.CELL * CM)
		if session.world.door_gone[d.id] == 1:
			for k in 5:
				_doors.draw_circle(c + along * (k - 2) * half * 0.42 + out * (18.0 if k % 2 == 0 else -14.0), 7.0 - k % 3, Palette.WOOD_DARK)
			continue
		var swing := _swing[d.id]
		var turn := swing * PI * 0.47 * _swing_side[d.id] * (1.0 if not d.sideways else -1.0)
		for side: float in [-1.0, 1.0]:
			var hinge := c + along * half * side
			var leaf := (-along * side).rotated(-turn * side) * (half - 2.0)
			_doors.draw_line(hinge, hinge + leaf, Palette.WALL_SIDE.darkened(0.4) if d.iron else Palette.WOOD_DARK, 20.0)
			_doors.draw_line(hinge, hinge + leaf, Palette.STEEL if d.iron else Palette.WOOD, 12.0)
			_doors.draw_circle(hinge + leaf * 0.8, 5.0, Palette.PAUSE)
			_doors.draw_rect(Rect2(hinge - Vector2(8, 8), Vector2(16, 16)), Palette.WALL_SIDE)
		if planner.door == d.id:
			_doors.draw_arc(c, 62.0, 0.0, TAU, 40, Palette.PAPER, 6.0)
		var charge := session.world.door_charge[d.id]
		if charge >= 0:
			_doors.draw_circle(c, 24.0, Palette.INK)
			if charge < Waypoint.SIGNALS:
				Icons.signal_icon(_doors, charge, c, 19.0, Palette.SIGNALS[charge])
			else:
				Icons.draw_named(_doors, &"blast", c, 17.0, Palette.DANGER)
		if session.world.door_locked[d.id] == 1 and charge < 0:
			_doors.draw_circle(c, 21.0, Palette.INK)
			Icons.draw_named(_doors, &"lock", c, 12.0, Palette.PAUSE)
		var burnt := session.world.ground.door_burn_ms[d.id]
		if burnt > 0 and swing == 0.0:
			_doors.draw_arc(c, 34.0, -PI / 2.0, -PI / 2.0 + TAU * burnt / Tuning.i("ground", "door_burn_ms"), 32, Palette.POWERS["fire"], 9.0)
		var ms := session.world.door_ms[d.id]
		if ms > 0 and swing == 0.0:
			_doors.draw_arc(c, 34.0, -PI / 2.0, -PI / 2.0 + TAU * ms / session.world.open_time(d.id), 32, Palette.PAPER, 9.0)


## Cracks where a wall could be broken, and rubble where it has been.
func _draw_thin_wall(d: DoorSpec, c: Vector2, along: Vector2, out: Vector2, half: float) -> void:
	if session.world.door_open[d.id] == 1:
		for k in 7:
			_doors.draw_circle(c + along * (k - 3) * half * 0.3 + out * (20.0 if k % 2 == 0 else -17.0), 10.0 - k % 3 * 2.0, _tones["side"] if k % 3 == 0 else _tones["wall"])
		return
	var box := Rect2(Vector2(d.rect.position) * CM, Vector2(d.rect.size) * CM)
	_doors.draw_rect(box, _tones["wall"])
	if not d.sideways:
		_doors.draw_rect(Rect2(box.position + Vector2(0, box.size.y * 0.62), box.size * Vector2(1, 0.38)), _tones["side"])
	for s: float in [-1.0, 1.0]:
		var from := c + along * s * half * 0.12
		var points := PackedVector2Array([from])
		for k in 4:
			points.append(from + along * s * half * 0.2 * (k + 1) + out * (11.0 if k % 2 == 0 else -9.0) * s)
		_doors.draw_polyline(points, Palette.INK, 4.0)
		_doors.draw_line(points[1], points[1] + out * s * 14.0 + along * 8.0, Palette.INK, 3.0)
		_doors.draw_line(points[3], points[3] - out * s * 13.0, Palette.INK, 3.0)
	if planner.door == d.id:
		_doors.draw_arc(c, 62.0, 0.0, TAU, 40, Palette.PAPER, 6.0)
	var ms := session.world.door_ms[d.id]
	if ms > 0:
		_doors.draw_arc(c, 34.0, -PI / 2.0, -PI / 2.0 + TAU * ms / Tuning.shared().monster_open_ms, 32, Palette.DANGER, 9.0)


## How far the sound of what is picked will carry.
func _draw_sound() -> void:
	var noise := planner.noise_shown()
	if noise.is_empty():
		return
	var cell := FloorMap.CELL * CM
	var radius: int = noise["radius"]
	var reached := Sound.spread(session.map, session.world.door_open, noise["pos"], radius)
	for n: int in reached:
		_sound.draw_rect(Rect2((n % session.map.w) * cell, (n / session.map.w) * cell, cell, cell), Color(Palette.NOISE, 0.10 + 0.16 * reached[n] / radius))


func _make_stone() -> ImageTexture:
	var size := 128
	var half := size / 2
	var image := Image.create(size, size, true, Image.FORMAT_RGB8)
	for y in size:
		for x in size:
			var c: Color = _tones["a"] if (x / half + y / half) % 2 == 0 else _tones["b"]
			if x % half < 2 or y % half < 2:
				c = _tones["grout"]
			image.set_pixel(x, y, c)
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)
