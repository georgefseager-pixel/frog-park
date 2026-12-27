class_name RaidView
extends WorldView
## A building standing in a yard, with windows, a treasure chest and a tick on every room
## that's safe.

const GRASS := Color("5fae5a")
const GRASS_B := Color("57a353")
const GRASS_FAR := Color("39704a")
const GLASS := Color("8fdcff")
## Pixels of floor picture for each half metre.
const PX := 20

var _marks := Node2D.new()
var _watched := Node2D.new()
var _dark := Node2D.new()
var _shots := Node2D.new()
var _watch_shapes: Dictionary[int, PackedVector2Array] = {}
var _watch_keys: Dictionary[int, Array] = {}
var _watch_blocks := PackedByteArray()
var _watch_look: Array = []
var _dark_cells := PackedInt32Array()
var _ticked: Dictionary[int, float] = {}
var _centres: Dictionary[int, Vector2] = {}
## A fingertip showing how a line is drawn, whether it's wanted, and how long it's been at it.
var _shows := false
var _showing := 0.0


func _init() -> void:
	_paths = RaidPaths.new()


func setup(s: Session, camera: MapCamera, p: Planner, f: Font) -> void:
	super(s, camera, p, f)
	_find_centres()
	_marks.draw.connect(_draw_marks)
	add_child(_marks)
	move_child(_marks, _paths.get_index())
	_dark.draw.connect(_draw_dark)
	add_child(_dark)
	move_child(_dark, _walls.get_index())
	_watched.draw.connect(_draw_watched)
	add_child(_watched)
	move_child(_watched, _walls.get_index())
	_shots.draw.connect(_draw_shots)
	add_child(_shots)


## Shows how it's done, over and over, until somebody touches the map.
func show_how(now: bool) -> void:
	_shows = true
	_showing = 0.0 if now else -Tuning.f("raid", "show_how_after_ms") / 1000.0


func stop_showing() -> void:
	_shows = false


func hero_radius_pt() -> float:
	return maxf(super(), Tuning.f("raid_touch", "hero_radius_pt"))


func update(delta: float, blend: float) -> void:
	super(delta, blend)
	for r in _ticked:
		_ticked[r] += delta
	for r: int in (session as RaidSession).clear.size():
		if (session as RaidSession).clear[r] == 1 and not _ticked.has(r) and r != (session as RaidSession).outside():
			_ticked[r] = 10.0 if session.world.tick == 0 else 0.0
	_showing += delta
	_marks.queue_redraw()
	_shots.queue_redraw()
	_update_watched()
	var cells := (planner as Director).blind()
	if cells != _dark_cells:
		_dark_cells = cells
		_dark.queue_redraw()


## What the guards you know about are looking at. While you plan, doors you're going to open
## count as open, so you can see who has their eye on the way in.
func _update_watched() -> void:
	var w := session.world
	var look: Array = [w.door_open.count(1), w.sight_version, session.is_running(), -1 if session.is_running() else session.orders.version]
	if look != _watch_look:
		_watch_look = look
		_watch_blocks = w.blocks_sight if session.is_running() else (planner as Director).blocks_then()
		_watch_keys.clear()
	var want: Dictionary[int, Array] = {}
	for m in w.monsters:
		if m.is_alive() and m.in_view and m.disguise == "":
			want[m.index] = [Vector2i(monster_pos(m.index)), m.facing, m.state == Monster.ALERT, true]
	for mark in w.markers:
		if not mark["heard"]:
			want[mark["monster"]] = [mark["pos"], mark["facing"], false, false]
	for n: int in _watch_keys.keys():
		if not want.has(n):
			_watch_keys.erase(n)
			_watch_shapes.erase(n)
			_watched.queue_redraw()
	var left := Tuning.i("view", "outlines_a_frame")
	for n in want:
		if _watch_keys.get(n, []) == want[n] or left == 0:
			continue
		left -= 1
		_watch_keys[n] = want[n]
		_watch_shapes[n] = Sight.outline(session.map, _watch_blocks, Vector2(want[n][0]), want[n][1] / 10.0, -1, 0)
		_watched.queue_redraw()


func _draw_watched() -> void:
	var pt := 1.0 / cam.scale()
	for n in _watch_keys:
		var alert: bool = _watch_keys[n][2]
		var sure: bool = _watch_keys[n][3]
		var color := Palette.DANGER if alert else Palette.PAUSE
		_paint_sight(_watched, _watch_shapes[n], Color(color, 0.5 if sure else 0.32), 0.3, null)
		var line := PackedVector2Array()
		for p in _watch_shapes[n]:
			line.append(p * CM)
		line.append(line[0])
		_watched.draw_polyline(line, Color(color, 0.75 if sure else 0.45), 1.5 * pt)


## Red stripes where nobody will be looking.
func _draw_dark() -> void:
	var cell := FloorMap.CELL * CM
	for n in _dark_cells:
		var at := Vector2(n % session.map.w, n / session.map.w) * cell
		_dark.draw_rect(Rect2(at, Vector2(cell, cell)), Color(Palette.DANGER, 0.12))
		_dark.draw_line(at + Vector2(0, cell), at + Vector2(cell, 0), Color(Palette.DANGER, 0.42), 4.0)
		_dark.draw_line(at + Vector2(0, cell * 0.5), at + Vector2(cell * 0.5, 0), Color(Palette.DANGER, 0.42), 4.0)
		_dark.draw_line(at + Vector2(cell * 0.5, cell), at + Vector2(cell, cell * 0.5), Color(Palette.DANGER, 0.42), 4.0)


## Who's lining up a shot at whom. The line reaches its target when the shot comes.
func _draw_shots() -> void:
	var w := session.world
	var pt := 1.0 / cam.scale()
	for m in w.monsters:
		if not m.is_alive() or not m.in_view or m.target < 0 or not w.heroes[m.target].is_alive() or not m.kind.ranged:
			continue
		var windup := maxf(m.kind.windup_ms * Tuning.i("raid", "guard_windup_pct") / 100.0, 1.0)
		var done := 0.35 + 0.65 * (1.0 - m.windup_ms / windup) if m.windup_ms >= 0 else 0.35 * clampf(1.0 - float(m.react_ms) / Tuning.i("raid", "guard_react_ms"), 0.0, 1.0)
		_draw_shot(monster_pos(m.index) * CM, hero_pos(m.target) * CM, done, Palette.DANGER, pt)
	for hero in w.heroes:
		if hero.is_alive() and hero.is_ranged() and hero.target >= 0 and w.monsters[hero.target].is_alive() and hero.rest_ms <= 0:
			var done := clampf(float(hero.watched_ms[hero.target]) / Tuning.shared().hero_react_ms, 0.0, 1.0)
			_draw_shot(hero_pos(hero.index) * CM, monster_pos(hero.target) * CM, done, Palette.hero(hero.index), pt)


func _draw_shot(from: Vector2, to: Vector2, done: float, color: Color, pt: float) -> void:
	_shots.draw_line(from, to, Color(color, 0.35), 1.5 * pt)
	_shots.draw_line(from, from.lerp(to, done), Color(color, 0.95), 3.0 * pt)


## The most open spot near the middle of each room.
func _find_centres() -> void:
	var map := session.map
	var sums: Dictionary[int, Vector2] = {}
	var count: Dictionary[int, int] = {}
	for n in map.room_at.size():
		var r := map.room_at[n]
		if r >= 0:
			sums[r] = sums.get(r, Vector2.ZERO) + Vector2(n % map.w, n / map.w)
			count[r] = count.get(r, 0) + 1
	for r in sums:
		_centres[r] = (sums[r] / count[r] + Vector2(0.5, 0.5)) * FloorMap.CELL


func _is_yard(x: int, y: int) -> bool:
	return session.map.yard[y * session.map.w + x] == 1


## One picture of the whole floor, so grass is grass and stone is stone wherever somebody looks.
func _make_stone() -> ImageTexture:
	var map := session.map
	var image := Image.create(map.w * PX, map.h * PX, false, Image.FORMAT_RGB8)
	for y in map.h:
		for x in map.w:
			var at := Rect2i(x * PX, y * PX, PX, PX)
			if _is_yard(x, y):
				image.fill_rect(at, GRASS if (x / 2 + y / 2) % 2 == 0 else GRASS_B)
				if (x * 7 + y * 13) % 5 == 0:
					image.fill_rect(Rect2i(at.position + Vector2i(6, 7), Vector2i(2, 5)), GRASS_FAR.lightened(0.2))
					image.fill_rect(Rect2i(at.position + Vector2i(10, 5), Vector2i(2, 7)), GRASS_FAR.lightened(0.2))
				continue
			image.fill_rect(at, _tones["a"] if (x + y) % 2 == 0 else _tones["b"])
			image.fill_rect(Rect2i(at.position, Vector2i(PX, 1)), _tones["grout"])
			image.fill_rect(Rect2i(at.position, Vector2i(1, PX)), _tones["grout"])
	return ImageTexture.create_from_image(image)


func _tile_mm() -> Vector2:
	return Vector2(session.map.size_mm())


func _draw_floor() -> void:
	super()
	var cell := FloorMap.CELL * CM
	for y in session.map.h:
		for x in session.map.w:
			if _is_yard(x, y):
				_floor.draw_rect(Rect2(x * cell, y * cell, cell + 0.5, cell + 0.5), GRASS_FAR)


## Places they've been but can't see now are the same floor in shadow, not grey fog.
func _draw_seen() -> void:
	super()
	var cell := FloorMap.CELL * CM
	for y in session.map.h:
		for x in session.map.w:
			if _is_yard(x, y):
				_seen.draw_rect(Rect2(x * cell, y * cell, cell + 0.5, cell + 0.5), GRASS_FAR)


func _draw_walls() -> void:
	var map := session.map
	var cell := FloorMap.CELL * CM
	for y in map.h:
		for x in map.w:
			var n := y * map.w + x
			if map.window[n] == 1:
				_draw_glass(Vector2(x, y) * cell, cell, x > 0 and map.window[n - 1] == 1 or map.window[n + 1] == 1)
				continue
			if map.solid[n] == 0:
				continue
			var c: String = map.source["rows"][y][x]
			if x == 0 or y == 0 or x == map.w - 1 or y == map.h - 1:
				_walls.draw_rect(Rect2(x * cell, y * cell, cell + 0.5, cell + 0.5), GRASS_FAR.darkened(0.25))
			elif c == "o":
				_walls.draw_rect(Rect2(x * cell, y * cell, cell + 0.5, cell + 0.5), Palette.WOOD.lightened(0.12))
			else:
				_walls.draw_rect(Rect2(x * cell, y * cell, cell + 0.5, cell + 0.5), _tones["wall"])
	for y in map.h - 1:
		for x in map.w:
			var n := y * map.w + x
			if map.solid[n] == 1 and map.solid[n + map.w] == 0 and y > 0:
				var c: String = map.source["rows"][y][x]
				_walls.draw_rect(Rect2(x * cell, (y + 0.62) * cell, cell + 0.5, cell * 0.38), Palette.WOOD_DARK if c == "o" else _tones["side"])


func _draw_doors() -> void:
	super()
	for d in session.map.doors:
		if d.cracked:
			var along := Vector2.DOWN if d.sideways else Vector2.RIGHT
			var c := Vector2(d.centre) * CM
			_draw_thin_wall(d, c, along, Vector2.RIGHT if d.sideways else Vector2.DOWN, (d.rect.size.y if d.sideways else d.rect.size.x) / 2.0 * CM)
			if session.world.door_charge[d.id] >= 0 and session.world.door_open[d.id] == 0:
				_draw_keg(c)


func _draw_keg(c: Vector2) -> void:
	_doors.draw_circle(c, 24.0, Palette.INK)
	Icons.draw_named(_doors, &"blast", c, 17.0, Palette.DANGER)


func _draw_glass(at: Vector2, cell: float, lies_flat: bool) -> void:
	_walls.draw_rect(Rect2(at, Vector2(cell, cell) + Vector2(0.5, 0.5)), _tones["side"])
	var pane := Rect2(at + Vector2(0, cell * 0.3), Vector2(cell, cell * 0.4)) if lies_flat else Rect2(at + Vector2(cell * 0.3, 0), Vector2(cell * 0.4, cell))
	_walls.draw_rect(pane, GLASS)
	_walls.draw_rect(Rect2(pane.position, pane.size * (Vector2(1, 0.3) if lies_flat else Vector2(0.3, 1))), Palette.PAPER)


## The treasure, the ticks, and arrows through doors.
func _draw_marks() -> void:
	var pt := 1.0 / cam.scale()
	var raid := session as RaidSession
	var box := session.world.boxes[0]
	if box["opened"] < box["cards"].size():
		var c := Vector2(session.map.treasure) * CM
		var hop := absf(sin(Time.get_ticks_msec() * 0.005)) * 4.0 * pt if session.state == Session.CLEARED else 0.0
		_marks.draw_circle(c, 19.0 * pt, Color(Palette.PAUSE, 0.3))
		LootScreen.draw_box(_marks, c - Vector2(0, hop), 11.0 * pt, 0.0)
	for r in _ticked:
		var age: float = _ticked[r]
		var grow := 1.0 + 0.8 * maxf(0.0, 1.0 - age * 3.0)
		var c := _centres[r] * CM
		_marks.draw_circle(c, 13.0 * grow * pt, Color(Palette.GO, 0.85 if age < 1.5 else 0.4))
		Icons.draw_named(_marks, &"clear", c, 8.0 * grow * pt, Color(Palette.PAPER, 1.0 if age < 1.5 else 0.75))
	var held := (planner as Director).held
	if held >= 0:
		_marks.draw_circle(hero_pos(held) * CM, 27.0 * pt, Color(Palette.hero(held), 0.45))
		_marks.draw_arc(hero_pos(held) * CM, 27.0 * pt, 0.0, TAU, 40, Palette.PAPER, 2.5 * pt)
	for k in (planner as Director).other_starts():
		_draw_start(Vector2(Raid.free_spot(session, planner.hero, k)) * CM, pt)
	if _shows and _showing >= 0.0 and planner.hero < 0:
		_draw_showing(pt)
	var ways := (planner as Director).ways_on()
	for d in ways:
		_draw_arrow(d, ways[d], pt, Palette.hero(planner.hero))
	if session.is_running():
		# What's still to be used, until it has been.
		for h in session.world.heroes:
			if h.is_alive() and Throws.is_pointed(h):
				var icon := Card.find(h.ready.card).icon
				var c := Vector2(h.ready.aim_at) * CM
				var color: Color = Palette.POWERS.get(String(icon), Palette.PAPER)
				_marks.draw_arc(c, 12.0 * pt, 0.0, TAU, 28, Color(color, 0.8), 2.5 * pt)
				Icons.draw_named(_marks, icon, c, 7.0 * pt, Color(color, 0.9))
	if not session.is_running() and not session.is_over():
		for door in Breach.ready_doors(session.world):
			_draw_ready(session.map.doors[door], pt)
	if raid.state == Session.PAUSED and raid.notice.has("pos"):
		var c := Vector2(raid.notice["pos"]) * CM
		var wave := fmod(Time.get_ticks_msec() * 0.001, 1.0)
		_marks.draw_arc(c, (16.0 + 22.0 * wave) * pt, 0.0, TAU, 36, Color(Palette.DANGER, 1.0 - wave), 3.0 * pt)


## Somewhere else whoever is picked could begin.
func _draw_start(c: Vector2, pt: float) -> void:
	var color := Palette.hero(planner.hero)
	var r := (14.0 + 2.0 * sin(Time.get_ticks_msec() * 0.005)) * pt
	_marks.draw_circle(c, r, Color(Palette.INK, 0.45))
	for k in 8:
		_marks.draw_arc(c, r, k * TAU / 8.0, (k + 0.6) * TAU / 8.0, 6, color, 3.5 * pt)
	_marks.draw_colored_polygon(Icons.hero_mark(planner.hero, c, 7.0 * pt), color)


## A white fingertip slides from the first of the team, through the door beside them.
func _draw_showing(pt: float) -> void:
	var from := session.world.heroes[0].pos
	var d: DoorSpec = null
	for other in session.map.doors:
		if d == null or FloorMap.length(other.centre - from) < FloorMap.length(d.centre - from):
			d = other
	var into := Vector2(Sweeps._unit(d.far_side(from) - d.near_side(from)))
	var way: Array[Vector2] = [Vector2(from) * CM, Vector2(d.centre) * CM - into * 90.0, Vector2(d.centre) * CM + into * 230.0]
	var part := fmod(_showing, 2.6) / 1.5
	var fade := clampf((2.6 - fmod(_showing, 2.6)) / 0.5, 0.0, 1.0)
	var long := way[0].distance_to(way[1]) + way[1].distance_to(way[2])
	var along := long * smoothstep(0.0, 1.0, minf(part, 1.0))
	var at := way[0]
	var dots := int(along / (11.0 * pt))
	for k in dots + 1:
		var gone := minf(k * 11.0 * pt, along) if k < dots else along
		at = way[0].move_toward(way[1], gone) if gone < way[0].distance_to(way[1]) else way[1].move_toward(way[2], gone - way[0].distance_to(way[1]))
		if k < dots:
			_marks.draw_circle(at, 2.6 * pt, Color(Palette.PAPER, 0.85 * fade))
	_marks.draw_circle(at, 17.0 * pt, Color(Palette.PAPER, 0.35 * fade))
	_marks.draw_circle(at, 11.0 * pt, Color(Palette.PAPER, 0.9 * fade))


## An arrow through a door with people ready to go in.
func _draw_ready(d: DoorSpec, pt: float) -> void:
	_draw_arrow(d, session.world.heroes[Breach.waiting_at(session.world, d.id)[0]].pos, pt, Palette.PAUSE)


## An arrow in through a door, for somebody on this side of it.
func _draw_arrow(d: DoorSpec, from: Vector2i, pt: float, fill: Color) -> void:
	var out := Vector2(Sweeps._unit(d.far_side(from) - d.near_side(from)))
	var side := out.orthogonal()
	var beat := 0.5 + 0.5 * sin(Time.get_ticks_msec() * 0.008)
	var c := Vector2(d.centre) * CM + out * (22.0 + 7.0 * beat) * pt
	var s := Tuning.f("raid_touch", "arrow_pt") * pt
	for ink in 2:
		var r := s * (1.3 if ink == 0 else 1.0)
		var color := Palette.INK if ink == 0 else fill
		_marks.draw_colored_polygon(PackedVector2Array([c + out * r, c + side * r * 0.85 - out * r * 0.05, c - side * r * 0.85 - out * r * 0.05]), color)
		_marks.draw_line(c - out * r * 0.9, c, color, r * 0.7)
