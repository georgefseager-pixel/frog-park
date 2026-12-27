extends TestCase

const ROWS: Array = [
	"####################",
	"#..................#",
	"#..................#",
	"#..................#",
	"#..................#",
	"#1.................#",
	"#..................#",
	"#..................#",
	"####################",
]


func _scene(hero: String = "rogue", monsters: Array = []) -> Session:
	return Session.new(FloorMap.new({"rows": ROWS, "start_facing_deg": 0, "heroes": [hero], "monsters": monsters}))


func _fill(w: World, what: int, from_x: int = 1, to_x: int = 19) -> void:
	for y in range(1, 8):
		for x in range(from_x, to_x):
			w.ground.place(w, y * 20 + x, what)


func _steps(w: World, ms: int) -> void:
	for n in ms / 50:
		w.step()


func test_fire_hurts_once_a_second() -> void:
	var w := _scene().world
	_fill(w, Ground.FIRE)
	_steps(w, 100)
	same(w.heroes[0].health, 4, "at once")
	_steps(w, 1000)
	same(w.heroes[0].health, 3, "and again a second later")
	same(w.heroes[0].burning_ms, 0, "but they aren't on fire themselves")


func test_oily_people_catch_fire() -> void:
	var w := _scene().world
	var hero := w.heroes[0]
	hero.oily_ms = 5000
	w.ground.place(w, w.ground.at(hero.pos), Ground.FIRE)
	w.step()
	check(hero.burning_ms > 0, "on fire")
	w.ground.surface[w.ground.at(hero.pos)] = Ground.BARE
	_steps(w, 5000)
	check(hero.health <= 2 and hero.health >= 1, "burns for 3 s after leaving: %d" % hero.health)


func test_wet_people_dont_burn() -> void:
	var w := _scene().world
	_fill(w, Ground.WATER, 1, 5)
	_steps(w, 100)
	check(w.heroes[0].wet_ms > 0, "wet")
	w.heroes[0].oily_ms = 5000
	_fill(w, Ground.BARE)
	_fill(w, Ground.FIRE)
	_steps(w, 500)
	same(w.heroes[0].health, 5, "fire can't touch them")
	_steps(w, 1500)
	check(w.heroes[0].health < 5, "until they dry out")


func test_oil_is_slow() -> void:
	var far := {}
	for what: int in [Ground.BARE, Ground.OIL]:
		var s := _scene()
		_fill(s.world, what)
		draw(s, 0, [Vector2i(8000, 2750)])
		var from := s.world.heroes[0].pos.x
		_steps(s.world, 1000)
		far[what] = s.world.heroes[0].pos.x - from
	check(absi(far[Ground.OIL] * 2 - far[Ground.BARE]) < 120, "half speed: %s" % far)


func test_ice_slides() -> void:
	var s := _scene("wizard", [["goblin", 17, 5, 0]])
	_fill(s.world, Ground.ICE)
	draw(s, 0, [Vector2i(6500, 2750)])
	_steps(s.world, 500)
	check(s.world.heroes[0].pos.x > 3300, "fast: %d" % s.world.heroes[0].pos.x)
	same(s.world.monsters[0].health, 3, "and no attacking on the way")


func test_poison_puddle() -> void:
	var w := _scene().world
	w.ground.place(w, w.ground.at(w.heroes[0].pos), Ground.POISON)
	w.step()
	w.ground.surface[w.ground.at(w.heroes[0].pos)] = Ground.BARE
	_steps(w, 8000)
	same(w.heroes[0].health, 2, "1 damage every 2 s for 6 s")


func test_gas_only_works_while_you_are_in_it() -> void:
	var w := _scene().world
	var cell := w.ground.at(w.heroes[0].pos)
	w.ground.place_cloud(w, cell, Ground.GAS)
	_steps(w, 4200)
	same(w.heroes[0].health, 3, "every 2 s")
	w.ground._clear_cloud(w, cell)
	_steps(w, 4000)
	same(w.heroes[0].health, 3, "stops outside")


func test_frost() -> void:
	var w := _scene().world
	var hero := w.heroes[0]
	Conditions.chill(w, hero)
	check(hero.slow_ms == 3000 and hero.frozen_ms == 0, "dry: slowed")
	Conditions.chill(w, hero)
	same(hero.frozen_ms, 3000, "again: frozen")
	_steps(w, 3000)
	Conditions.wet(hero)
	Conditions.chill(w, hero)
	same(hero.frozen_ms, 3000, "wet: frozen straight away")
	check(hero.is_helpless(), "can't do anything")


func test_lightning_stuns_wet_people_twice_as_long() -> void:
	var w := _scene().world
	Conditions.hit_by(w, w.heroes[0], "lightning", Vector2i.ZERO, 1)
	var dry := w.heroes[0].stun_ms
	w.heroes[0].stun_ms = 0
	Conditions.wet(w.heroes[0])
	Conditions.hit_by(w, w.heroes[0], "lightning", Vector2i.ZERO, 2)
	same(w.heroes[0].stun_ms, dry * 2, "twice")


func test_monsters_keep_out_of_fire() -> void:
	var s := _scene("wizard", [["goblin", 15, 5, 180]])
	for y in range(1, 8):
		s.world.ground.place(s.world, y * 20 + 9, Ground.FIRE)
		s.world.ground.surface_ms[y * 20 + 9] = 60000
	s.world.heroes[0].plan.start().hold = Waypoint.SUN
	_steps(s.world, 4000)
	check(s.world.monsters[0].pos.x >= 5000, "waits on the far side: %d" % s.world.monsters[0].pos.x)
	same(s.world.monsters[0].health, 3, "unhurt")


func test_being_pushed_keeps_the_plan() -> void:
	var s := _scene()
	draw(s, 0, [Vector2i(7000, 2750)])
	s.world.push(s.world.heroes[0], Vector2i(1, 1), 3000, 0)
	_steps(s.world, 500)
	check(s.world.heroes[0].pos.y > 3000, "moved")
	same(path_problem(s.nav, s.world.heroes[0].plan), "", "path is still good")
	run_out(s)
	same(s.world.heroes[0].pos, Vector2i(7000, 2750), "gets there anyway")


func test_the_preview_knows_about_oil() -> void:
	var s := _scene()
	_fill(s.world, Ground.OIL)
	s.world.look()
	draw(s, 0, [Vector2i(5000, 2750)])
	var p := Preview.of(s.world)
	run_out(s)
	check(absi(s.world.tick - p.ticks) <= 1, "takes as long as it said: %d, %d" % [s.world.tick, p.ticks])
