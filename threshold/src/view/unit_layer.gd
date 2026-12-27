class_name UnitLayer
extends Node2D
## Heroes, monsters, and what the party remembers of monsters it can't see.

const CM := MapCamera.CM

var _view: WorldView


func setup(view: WorldView) -> void:
	_view = view


func _draw() -> void:
	var world := _view.session.world
	var pt := 1.0 / _view.cam.scale()
	for hero in world.heroes:
		if not hero.is_alive():
			_draw_grave(Vector2(hero.pos) * CM, Palette.hero(hero.index), pt)
	for mark in world.markers:
		_draw_marker(mark, pt)
	for m in world.monsters:
		if m.is_alive() and m.in_view:
			_draw_warning(m, pt)
	for f in world.ground.fuses(world):
		var at := Vector2(f["pos"]) * CM
		var wide := Tuning.i("ground", "blast_mm") * CM
		draw_circle(at, wide, Color(Palette.DANGER, 0.22 + 0.12 * sin(float(f["ms"]) * 0.03)))
		draw_arc(at, wide, 0.0, TAU, 48, Palette.DANGER, 3.0 * pt)
		draw_circle(at, (6.0 + 4.0 * absf(sin(float(f["ms"]) * 0.02))) * pt, Palette.PAUSE)
	for m in world.monsters:
		if m.disguise != "":
			if world.seen[world.ground.at(m.pos)] == 1:
				MonsterArt.disguise(self, m, _view.monster_pos(m.index) * CM, pt)
		elif m.in_view and m.bones_ms > 0:
			MonsterArt.bones(self, m, _view.monster_pos(m.index) * CM, maxf(m.kind.size_mm * CM, Tuning.f("view", "hero_min_radius_pt") * pt), Palette.MONSTERS[m.kind.id], pt)
		elif m.in_view and m.is_alive():
			_draw_monster(m, pt)
	var planner := _view.planner
	for hero in world.heroes:
		if not hero.is_alive():
			continue
		var faded := planner.hero >= 0 and planner.hero != hero.index and not _view.session.is_running()
		var moves := _view.moves
		var at := _view.hero_pos(hero.index) + moves.shove(hero.index) * pt / CM
		draw_hero(hero.index, at, _view.hero_facing_deg(hero.index), 0.45 if hero.hidden_ms > 0 else (0.75 if faded else 1.0), planner.hero == hero.index, moves.lift(hero.index) * pt)
		if moves.flash(hero.index) > 0.0:
			draw_circle(at * CM, _view.hero_radius_pt() * pt * 1.1, Color(Palette.DANGER, 0.75 * moves.flash(hero.index)))
		# On a raid the panel shows everybody's health, so the map only marks who's hurt.
		if not world.monsters.is_empty() and (not world.map.raid or hero.health < hero.max_health()):
			_draw_pips(at * CM + Vector2(0, _view.hero_radius_pt() + 7.0) * pt, hero.health, hero.max_health(), pt, hero.armour)
		_draw_conditions(hero, at * CM, _view.hero_radius_pt() * pt, pt)
		var door := hero.held("a_door")
		if door != null and door.uses_left > 0:
			var ahead := Vector2.from_angle(deg_to_rad(_view.hero_facing_deg(hero.index)))
			var hold := at * CM + ahead * (_view.hero_radius_pt() + 9.0) * pt
			var wide := ahead.orthogonal() * (_view.hero_radius_pt() + 3.0) * pt
			draw_line(hold - wide * 1.12, hold + wide * 1.12, Palette.INK, 10.0 * pt)
			draw_line(hold - wide, hold + wide, Palette.WOOD, 6.5 * pt)
		if world.is_watching(hero) and not world.monsters.is_empty():
			draw_dashed_line(at * CM, Vector2(world.watch_end(hero)) * CM, Color(Palette.POWERS["eye"], 0.8), 3.0 * pt, 10.0 * pt)
		if world.has_wall_up(hero):
			var way := deg_to_rad(_view.hero_facing_deg(hero.index))
			var half := deg_to_rad(Tuning.f("powers", "wall_half_deg"))
			var reach := (_view.hero_radius_pt() + 7.0) * pt
			draw_arc(at * CM, reach, way - half, way + half, 24, Palette.INK, 7.0 * pt)
			draw_arc(at * CM, reach, way - half + 0.06, way + half - 0.06, 24, Palette.STEEL, 4.0 * pt)
		var sig := hero.waiting_sig()
		if sig >= 0 and sig < Waypoint.SIGNALS:
			_draw_badge(at, sig, pt)
		var here := hero.plan.start()
		if here.act != Waypoint.NO_ACT:
			var c := at * CM + Vector2(_view.hero_radius_pt() + 9.0, -_view.hero_radius_pt() - 5.0) * pt
			draw_circle(c, 10.0 * pt, Palette.INK)
			Icons.draw_named(self, Card.find(here.card).icon if here.act == Waypoint.CAST else Icons.act_icon(here.act), c, 6.0 * pt, Palette.PAPER)
			if hero.act_ms > 0:
				draw_arc(at * CM, (_view.hero_radius_pt() + 7.0) * pt, -PI / 2.0, -PI / 2.0 + TAU * hero.act_ms / World.act_time(here), 32, Palette.PAPER, 4.0 * pt)
	for bird in world.chickens:
		var spot := Vector2(bird.pos) * CM
		Icons.draw_named(self, &"chicken", spot, 13.0 * pt, Palette.INK)
		Icons.draw_named(self, &"chicken", spot, 11.0 * pt, Palette.PAPER)
	for g in planner.ghosts():
		draw_hero(g["hero"], g["pos"], g["facing"], 0.55, false)


func _draw_badge(at: Vector2, sig: int, pt: float) -> void:
	var c := at * CM + Vector2(0, -_view.hero_radius_pt() - 13.0) * pt
	draw_circle(c, 10.0 * pt, Palette.INK)
	Icons.signal_icon(self, sig, c, 7.5 * pt, Palette.SIGNALS[sig])


func draw_hero(n: int, mm: Vector2, facing_deg: float, alpha: float, picked: bool, lift: float = 0.0) -> void:
	var r := _view.hero_radius_pt() / _view.cam.scale()
	var c := mm * CM
	if picked:
		draw_circle(c, r * 1.5, Color(Palette.PAPER, 0.35))
	draw_circle(c + Vector2(0, r * 0.18), r * 1.08, Color(Palette.INK, 0.35 * alpha))
	c.y -= lift
	_draw_nose(c, r, facing_deg, Color(Palette.INK, alpha))
	draw_circle(c, r * 1.12, Color(Palette.INK, alpha))
	draw_circle(c, r * 0.96, Color(Palette.hero(n), alpha))
	draw_colored_polygon(Icons.hero_mark(n, c, r * 0.55), Color(Palette.PAPER, alpha))


func _draw_nose(c: Vector2, r: float, facing_deg: float, color: Color) -> void:
	var ahead := Vector2.from_angle(deg_to_rad(facing_deg))
	var side := ahead.orthogonal()
	draw_colored_polygon(PackedVector2Array([c + ahead * r * 1.6, c + side * r * 0.62 + ahead * r * 0.7, c - side * r * 0.62 + ahead * r * 0.7]), color)


## Little badges for whatever is the matter with somebody.
func _draw_conditions(u: Unit, c: Vector2, r: float, pt: float) -> void:
	var icons: Array = []
	if u.frozen_ms > 0:
		draw_circle(c, r * 1.35, Color(Palette.POWERS["frost"], 0.6))
		draw_arc(c, r * 1.35, 0.0, TAU, 6, Palette.PAPER, 3.0 * pt)
		icons.append(&"frost")
	elif u.slow_ms > 0:
		icons.append(&"frost")
	if u.burning_ms > 0:
		icons.append(&"fire")
	if u.poison_ms > 0:
		icons.append(&"poison")
	if u.wet_ms > 0:
		icons.append(&"water")
	elif u.oily_ms > 0:
		icons.append(&"oil")
	if u.stun_ms > 0 and u is Hero:
		icons.append(&"bolt")
	for k in icons.size():
		var at := c + Vector2(r + 9.0 * pt, r - (4.0 + 15.0 * k) * pt)
		draw_circle(at, 7.5 * pt, Palette.INK)
		Icons.draw_named(self, icons[k], at, 5.0 * pt, Palette.POWERS[String(icons[k])])


func _draw_pips(c: Vector2, now: int, most: int, pt: float, armour: int = 0) -> void:
	var size := Tuning.f("view", "pip_pt") * pt
	# Too many to count, so it's one long bar.
	if most > 30:
		var long := Tuning.f("view", "boss_bar_pt") * pt
		draw_rect(Rect2(c - Vector2(long / 2.0 + size * 0.5, size * 0.9), Vector2(long + size, size * 1.8)), Color(Palette.INK, 0.85))
		draw_rect(Rect2(c - Vector2(long / 2.0, size * 0.5), Vector2(long, size)), Palette.EMPTY)
		draw_rect(Rect2(c - Vector2(long / 2.0, size * 0.5), Vector2(long * now / most, size)), Palette.HEALTH)
		return
	most += armour
	var gap := minf(size * 1.25, Tuning.f("view", "pips_wide_pt") * pt / maxi(most - 1, 1))
	var wide := gap * (most - 1)
	draw_rect(Rect2(c - Vector2(wide / 2.0 + size * 0.9, size * 0.9), Vector2(wide + size * 1.8, size * 1.8)), Color(Palette.INK, 0.85))
	for k in most:
		draw_rect(Rect2(c + Vector2(k * gap - wide / 2.0 - size / 2.0, -size / 2.0), Vector2(minf(size, gap * 0.8), size)), Palette.STEEL if k >= most - armour else (Palette.HEALTH if k < now else Palette.EMPTY))


func _draw_monster(m: Monster, pt: float) -> void:
	var who := Moves.MONSTERS + m.index
	var c := _view.monster_pos(m.index) * CM + _view.moves.shove(who) * pt
	var facing := _view.monster_facing_deg(m.index)
	var r := maxf(m.kind.size_mm * CM, Tuning.f("view", "hero_min_radius_pt") * pt)
	var color: Color = Palette.MONSTERS[m.kind.id]
	var ahead := Vector2.from_angle(deg_to_rad(facing))
	var side := ahead.orthogonal()
	draw_circle(c + Vector2(0, r * 0.18), r * 1.08, Color(Palette.INK, 0.35))
	c.y -= _view.moves.lift(who) * pt
	if _view.moves.flash(who) > 0.0:
		draw_circle(c, r * (1.15 + 0.5 * _view.moves.flash(who)), Color(Palette.PAPER, 0.8 * _view.moves.flash(who)))
	if m.toad_ms > 0:
		Icons.draw_named(self, &"toad", c, r * 1.15, Palette.INK)
		Icons.draw_named(self, &"toad", c, r, Palette.POWERS["toad"])
		_draw_pips(c + Vector2(0, r + 8.0 * pt), m.health, m.kind.health, pt)
		return
	var known := MonsterArt.draw(self, m, c, r, ahead, side, color)
	if m.kind.id == "wolf":
		_draw_wolf(c, r, ahead, side, color)
	if known or m.kind.id == "wolf":
		_draw_pips(c + Vector2(0, r + 8.0 * pt), m.health, m.kind.health, pt)
		_draw_conditions(m, c, r, pt)
		if not m.has_flag("still"):
			_draw_mood(m, c + Vector2(0, -r - 13.0 * pt), pt)
		return
	# Ears stick out sideways, so a goblin's outline is nothing like a hero's.
	for s: float in [-1.0, 1.0]:
		draw_colored_polygon(PackedVector2Array([c + side * s * r * 1.75 - ahead * r * 0.25, c + side * s * r * 0.6 + ahead * r * 0.6, c + side * s * r * 0.6 - ahead * r * 0.55]), Palette.INK)
		draw_colored_polygon(PackedVector2Array([c + side * s * r * 1.45 - ahead * r * 0.15, c + side * s * r * 0.6 + ahead * r * 0.4, c + side * s * r * 0.6 - ahead * r * 0.35]), color)
	draw_circle(c, r * 1.1, Palette.INK)
	draw_circle(c, r * 0.94, color)
	for s: float in [-1.0, 1.0]:
		draw_circle(c + ahead * r * 0.45 + side * s * r * 0.36, r * 0.2, Palette.PAPER)
		draw_circle(c + ahead * r * 0.52 + side * s * r * 0.36, r * 0.1, Palette.INK)
	if m.kind.boss:
		MonsterArt.crown(self, c, r, ahead, side)
	if m.kind.shield_half > 0:
		var half := Angles.radians(m.kind.shield_half)
		var a := deg_to_rad(facing)
		draw_arc(c, r * 1.35, a - half, a + half, 24, Palette.INK, r * 0.42)
		draw_arc(c, r * 1.35, a - half + 0.05, a + half - 0.05, 24, Color("c9ced8") if not m.stun_ms > 0 and m.surprise_ms <= 0 else Color("6d7282"), r * 0.26)
	elif m.kind.drum_ms > 0:
		var drum := c + ahead * r * 0.95
		draw_circle(drum, r * 0.72, Palette.INK)
		draw_circle(drum, r * 0.6, Palette.DANGER)
		draw_circle(drum, r * 0.42, Palette.PAPER)
		if m.drum_ms > 0:
			var beat := absf(sin(m.drum_ms * 0.02)) * r * 0.5
			for s: float in [-1.0, 1.0]:
				draw_line(c + side * s * r * 0.9, drum + side * s * (r * 0.2 + beat * 0.4), Palette.WOOD, r * 0.18)
			draw_arc(c, r * 1.9, -PI / 2.0, -PI / 2.0 + TAU * m.drum_ms / m.kind.drum_ms, 32, Palette.INK, 8.0 * pt)
			draw_arc(c, r * 1.9, -PI / 2.0, -PI / 2.0 + TAU * m.drum_ms / m.kind.drum_ms, 32, Palette.DANGER, 5.0 * pt)
	elif m.kind.ranged:
		var bow := c + ahead * r * 0.9
		draw_arc(bow - ahead * r * 0.6, r * 0.95, ahead.angle() - 1.0, ahead.angle() + 1.0, 14, Palette.INK, r * 0.3)
		draw_arc(bow - ahead * r * 0.6, r * 0.95, ahead.angle() - 0.95, ahead.angle() + 0.95, 14, Palette.WOOD, r * 0.16)
	_draw_pips(c + Vector2(0, r + 8.0 * pt), m.health, m.kind.health, pt)
	_draw_conditions(m, c, r, pt)
	_draw_mood(m, c + Vector2(0, -r - 13.0 * pt), pt)


## Long body, pointed snout and a tail, so it's no goblin even at a glance.
func _draw_wolf(c: Vector2, r: float, ahead: Vector2, side: Vector2, color: Color) -> void:
	for pass_n in 2:
		var ink := pass_n == 0
		var grow := r * (0.16 if ink else 0.0)
		var paint := Palette.INK if ink else color
		draw_line(c - ahead * r * 0.9, c - ahead * r * 2.0 + side * r * 0.35, paint, r * 0.4 + grow)
		draw_circle(c - ahead * r * 0.7, r * 0.72 + grow, paint)
		draw_circle(c, r * 0.8 + grow, paint)
		draw_circle(c + ahead * r * 0.75, r * 0.62 + grow, paint)
		for s: float in [-1.0, 1.0]:
			draw_colored_polygon(PackedVector2Array([c + ahead * (r * 0.1 - grow) + side * s * (r * 0.75 + grow), c + ahead * (r * 0.85 + grow) + side * s * (r * 0.35 + grow), c + ahead * r * 0.6 + side * s * r * 0.1]), paint)
		draw_colored_polygon(PackedVector2Array([c + ahead * (r * 1.75 + grow), c + ahead * r * 0.8 + side * (r * 0.42 + grow), c + ahead * r * 0.8 - side * (r * 0.42 + grow)]), paint)
	draw_circle(c + ahead * r * 1.68, r * 0.14, Palette.INK)
	for s: float in [-1.0, 1.0]:
		draw_circle(c + ahead * r * 0.85 + side * s * r * 0.3, r * 0.13, Palette.PAUSE)


## What they are thinking: nothing, "what was that?", "there!", or looking about.
func _draw_mood(m: Monster, c: Vector2, pt: float) -> void:
	var words := ""
	var color := Palette.PAPER
	if m.stun_ms > 0:
		words = "*"
		color = Palette.PAUSE
	elif m.surprise_ms > 0:
		words = "?!"
		color = Palette.PAUSE
	elif m.state == Monster.SUSPICIOUS:
		words = "?"
	elif m.state == Monster.ALERT:
		words = "!"
		color = Palette.DANGER
	elif m.state == Monster.SEARCHING:
		words = "..."
	else:
		words = "z"
		color = Palette.SIGNALS[Waypoint.MOON]
	draw_circle(c, 9.0 * pt, Palette.INK)
	draw_set_transform(c, 0.0, Vector2.ONE * pt)
	Icons.text(self, _view.font, Vector2.ZERO, words, 14, color)
	draw_set_transform(Vector2.ZERO)


## Attacks on their way, drawn on the floor before they land.
func _draw_warning(m: Monster, pt: float) -> void:
	if m.windup_ms < 0:
		return
	var c := _view.monster_pos(m.index) * CM
	var done := 1.0 - float(m.windup_ms) / maxi(m.kind.windup_ms, 1)
	if m.is_breathing:
		_draw_breath(m, pt)
	elif m.kind.big:
		var reach := m.kind.reach_mm * 1.25 * CM
		var points := PackedVector2Array([c])
		for k in 17:
			points.append(c + Vector2.from_angle(Angles.radians(m.windup_facing + m.kind.sweep_half * (k - 8) / 8)) * reach)
		draw_colored_polygon(points, Color(Palette.DANGER, 0.25 + 0.35 * done))
		points.append(c)
		draw_polyline(points, Palette.DANGER, 3.0 * pt)
	elif m.kind.ranged and m.target >= 0:
		draw_line(c, _view.hero_pos(m.target) * CM, Color(Palette.DANGER, 0.25 + 0.6 * done), (1.5 + 2.0 * done) * pt)


## Where the fire will go. Behind something solid is safe, and it shows.
func _draw_breath(m: Monster, pt: float) -> void:
	var world := _view.session.world
	var done := 1.0 - float(m.windup_ms) / Tuning.i("dragon", "windup_ms")
	var points := PackedVector2Array([Vector2(m.pos) * CM])
	var half := Tuning.i("dragon", "half_deg") * 10
	for k in 61:
		var way := Vector2.from_angle(Angles.radians(m.windup_facing + half * (k - 30) / 30))
		points.append((Vector2(m.pos) + way * Sight._cast(world.map, world.blocks_way, Vector2(m.pos), way, float(Tuning.i("dragon", "reach_mm")))) * CM)
	draw_colored_polygon(points, Color(Palette.DANGER, 0.2 + 0.4 * done))
	points.append(points[0])
	draw_polyline(points, Palette.DANGER, 3.0 * pt)


func _draw_marker(mark: Dictionary, pt: float) -> void:
	if _view.session.map.raid and not mark["heard"]:
		# Somebody saw them there, and which way they were looking.
		var at := Vector2(mark["pos"]) * CM
		var way := Vector2.from_angle(Angles.radians(mark["facing"]))
		var r := 9.0 * pt
		draw_colored_polygon(PackedVector2Array([at + way * r * 1.9, at + way.orthogonal() * r, at - way.orthogonal() * r]), Palette.INK)
		draw_circle(at, r * 1.15, Palette.INK)
		draw_circle(at, r * 0.9, Color(Palette.MONSTERS[mark["kind"]], 0.65))
		return
	var fade := clampf(float(mark["ms"]) / Tuning.i("brain", "marker_ms"), 0.0, 1.0)
	var c := Vector2(mark["pos"]) * CM
	var color: Color = Palette.NOISE if mark["heard"] else Palette.MONSTERS[mark["kind"]]
	if mark["heard"]:
		draw_circle(c, 50.0, Color(color, 0.18 * fade))
	draw_circle(c, 12.0 * pt, Color(Palette.INK, 0.7 * fade))
	draw_arc(c, 12.0 * pt, 0.0, TAU, 24, Color(color, fade), 2.0 * pt)
	draw_set_transform(c, 0.0, Vector2.ONE * pt)
	Icons.text(self, _view.font, Vector2.ZERO, "?", 15, Color(color, fade))
	draw_set_transform(Vector2.ZERO)


func _draw_grave(c: Vector2, color: Color, pt: float) -> void:
	var r := _view.hero_radius_pt() * pt
	draw_circle(c, r * 1.1, Color(Palette.INK, 0.5))
	draw_colored_polygon(Icons.hero_shape(3, c, r * 0.8), color.darkened(0.45))
