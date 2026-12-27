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
var _walls := Node2D.new()
var _doors := Node2D.new()
var _paths := PathLayer.new()
var _heroes := Node2D.new()

var _seen_image: Image
var _seen_texture: ImageTexture
var _seen_count := -1
var _stone: ImageTexture
var _swing: PackedFloat32Array
var _swing_side: PackedInt32Array
var _was_pos: PackedVector2Array
var _was_facing: PackedInt32Array
var _blend := 1.0
var _light_key: Array = []
var _glow_key: Array = []


func setup(s: Session, camera: MapCamera, p: Planner, f: Font) -> void:
	session = s
	cam = camera
	planner = p
	font = f
	_stone = _make_stone()
	_light.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
	_swing.resize(session.map.doors.size())
	_swing_side.resize(session.map.doors.size())
	_seen_image = Image.create(session.map.w, session.map.h, false, Image.FORMAT_LA8)
	_seen_texture = ImageTexture.create_from_image(_seen_image)
	_floor.draw.connect(_draw_floor)
	_seen.draw.connect(_draw_seen)
	_light.draw.connect(_draw_light)
	_glow.draw.connect(_draw_glow)
	_walls.draw.connect(_draw_walls)
	_doors.draw.connect(_draw_doors)
	_heroes.draw.connect(_draw_heroes)
	_paths.setup(self)
	for layer: Node2D in [_floor, _seen, _light, _glow, _walls, _doors, _paths, _heroes]:
		add_child(layer)
	remember()


## Called before each step of the rules, so movement can be smoothed in between.
func remember() -> void:
	_was_pos.clear()
	_was_facing.clear()
	for hero in session.world.heroes:
		_was_pos.append(Vector2(hero.pos))
		_was_facing.append(hero.facing)


func hero_pos(n: int) -> Vector2:
	return _was_pos[n].lerp(Vector2(session.world.heroes[n].pos), _blend)


func hero_facing_deg(n: int) -> float:
	var from := _was_facing[n]
	return (from + Angles.diff(from, session.world.heroes[n].facing) * _blend) / 10.0


func hero_radius_pt() -> float:
	return maxf(Tuning.f("view", "hero_radius_mm") * cam.pt_per_m / 1000.0, Tuning.f("view", "hero_min_radius_pt"))


func update(delta: float, blend: float) -> void:
	_blend = blend
	get_viewport().canvas_transform = cam.canvas()
	_update_doors(delta)
	_update_seen()
	_update_light()
	_update_glow()
	_paths.update()
	_heroes.queue_redraw()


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


func _update_light() -> void:
	var key: Array = [session.world.door_open.count(1)]
	for hero in session.world.heroes:
		key.append(Vector2i(hero_pos(hero.index)))
		key.append(roundi(hero_facing_deg(hero.index) * 10.0))
	if key != _light_key:
		_light_key = key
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
			_floor.draw_rect(Rect2(from * cell, y * cell, (x - from) * cell, cell), Palette.PLAN_FLOOR)
	for y in map.h:
		for x in map.w:
			if map.solid[y * map.w + x] == 1:
				continue
			if x % 2 == 0:
				_floor.draw_line(Vector2(x, y) * cell, Vector2(x, y + 1) * cell, Palette.PLAN_LINE, 2.0)
			if y % 2 == 0:
				_floor.draw_line(Vector2(x, y) * cell, Vector2(x + 1, y) * cell, Palette.PLAN_LINE, 2.0)


func _draw_seen() -> void:
	var size := Vector2(session.map.size_mm()) * CM
	_seen.draw_texture_rect(_seen_texture, Rect2(Vector2.ZERO, size), false, Palette.SEEN)


func _draw_light() -> void:
	for hero in session.world.heroes:
		_draw_sight(_light, session.world.blocks_sight, hero_pos(hero.index), hero_facing_deg(hero.index), Color.WHITE, 0.45, _stone)


## Sight cones for ghosts and for the waypoint being edited.
func _draw_glow() -> void:
	for g in planner.glows():
		_draw_sight(_glow, g["blocks"], g["pos"], g["facing"], g["color"], 0.12, null)


## A fan from the eye outwards, fading with distance.
func _draw_sight(on: Node2D, blocks: PackedByteArray, eye: Vector2, facing: float, color: Color, rim: float, texture: Texture2D) -> void:
	var shape := Sight.outline(session.map, blocks, eye, facing)
	var far := float(Tuning.shared().range_mm)
	var over := Tuning.f("view", "wall_overlap_mm")
	var points := PackedVector2Array()
	var colors := PackedColorArray()
	var uvs := PackedVector2Array()
	var tiles := FloorMap.CELL * 2.0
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


func _draw_walls() -> void:
	var map := session.map
	var cell := FloorMap.CELL * CM
	for y in map.h:
		for x in map.w:
			if map.solid[y * map.w + x] == 0 or not _next_to_floor(x, y):
				continue
			_walls.draw_rect(Rect2(x * cell, y * cell, cell, cell), Palette.WALL)
	for y in map.h:
		for x in map.w:
			if map.solid[y * map.w + x] == 0:
				continue
			if y + 1 < map.h and map.solid[(y + 1) * map.w + x] == 0:
				_walls.draw_rect(Rect2(x * cell, (y + 0.62) * cell, cell, cell * 0.38), Palette.WALL_SIDE)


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
		_doors.draw_line(c - along * half, c + along * half, Color(Palette.WOOD_DARK, 0.5), FloorMap.CELL * CM)
		var swing := _swing[d.id]
		var turn := swing * PI * 0.47 * _swing_side[d.id] * (1.0 if not d.sideways else -1.0)
		for side: float in [-1.0, 1.0]:
			var hinge := c + along * half * side
			var leaf := (-along * side).rotated(-turn * side) * (half - 2.0)
			_doors.draw_line(hinge, hinge + leaf, Palette.WOOD_DARK, 20.0)
			_doors.draw_line(hinge, hinge + leaf, Palette.WOOD, 12.0)
			_doors.draw_circle(hinge + leaf * 0.8, 5.0, Palette.PAUSE)
			_doors.draw_rect(Rect2(hinge - Vector2(8, 8), Vector2(16, 16)), Palette.WALL_SIDE)
		var ms := session.world.door_ms[d.id]
		if ms > 0 and swing == 0.0:
			_doors.draw_arc(c, 34.0, -PI / 2.0, -PI / 2.0 + TAU * ms / Tuning.shared().open_quietly_ms, 32, Palette.PAPER, 9.0)


func _draw_heroes() -> void:
	for hero in session.world.heroes:
		var faded := planner.hero >= 0 and planner.hero != hero.index and not session.is_running()
		draw_hero(_heroes, hero.index, hero_pos(hero.index), hero_facing_deg(hero.index), 0.75 if faded else 1.0, planner.hero == hero.index)
		if hero.is_waiting_for_signal():
			var at := hero_pos(hero.index) * CM + Vector2(0, -hero_radius_pt() - 13.0) / cam.scale()
			var sig := hero.plan.start().sig
			_heroes.draw_circle(at, 10.0 / cam.scale(), Palette.INK)
			Icons.signal_icon(_heroes, sig, at, 7.5 / cam.scale(), Palette.SIGNALS[sig])
	for g in planner.ghosts():
		draw_hero(_heroes, g["hero"], g["pos"], g["facing"], 0.55, false)


func draw_hero(on: Node2D, n: int, mm: Vector2, facing_deg: float, alpha: float, picked: bool) -> void:
	var r := hero_radius_pt() / cam.scale()
	var c := mm * CM
	var color := Palette.hero(n)
	var ahead := Vector2.from_angle(deg_to_rad(facing_deg))
	var side := ahead.orthogonal()
	if picked:
		on.draw_circle(c, r * 1.5, Color(Palette.PAPER, 0.35))
	on.draw_circle(c + Vector2(0, r * 0.18), r * 1.08, Color(Palette.INK, 0.35 * alpha))
	on.draw_colored_polygon(PackedVector2Array([c + ahead * r * 1.6, c + side * r * 0.62 + ahead * r * 0.7, c - side * r * 0.62 + ahead * r * 0.7]), Color(Palette.INK, alpha))
	on.draw_circle(c, r * 1.12, Color(Palette.INK, alpha))
	on.draw_circle(c, r * 0.96, Color(color, alpha))
	on.draw_colored_polygon(Icons.hero_shape(n, c, r * 0.55), Color(Palette.PAPER, alpha))


func _make_stone() -> ImageTexture:
	var size := 128
	var half := size / 2
	var image := Image.create(size, size, true, Image.FORMAT_RGB8)
	for y in size:
		for x in size:
			var c := Palette.STONE_A if (x / half + y / half) % 2 == 0 else Palette.STONE_B
			if x % half < 2 or y % half < 2:
				c = Palette.GROUT
			image.set_pixel(x, y, c)
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)
