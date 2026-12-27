extends TestCase

const ROWS: Array = [
	"####################",
	"#..................#",
	"#..................#",
	"#..................#",
	"#..................#",
	"#..................#",
	"#1.................#",
	"#..................#",
	"#..................#",
	"#..................#",
	"#..................#",
	"##########++########",
	"#..................#",
	"####################",
]

## What the table in section 9 of the design says each square turns into, on the floor and
## in the air. "-" means it stays as it was.
const TABLE: Dictionary = {
	"water": {"fire": ["", "steam"], "frost": ["ice", ""], "lightning": "charged", "water": "-", "wind": "-"},
	"oil": {"fire": "burns", "frost": "-", "lightning": "burns", "water": "spreads", "wind": "-"},
	"ice": {"fire": ["water", ""], "frost": "longer", "lightning": "-", "water": "spreads", "wind": "-"},
	"fire": {"fire": "longer", "frost": ["", ""], "lightning": "-", "water": ["", "steam"], "wind": "fanned"},
	"poison": {"fire": "explodes", "frost": "-", "lightning": "-", "water": ["", ""], "wind": ["", "gas"]},
	"gas": {"fire": "explodes", "frost": ["poison", ""], "lightning": "explodes", "water": ["", ""], "wind": "pushed"},
	"steam": {"fire": "-", "frost": ["water", ""], "lightning": "charged", "water": "-", "wind": "pushed"},
	"smoke": {"fire": "-", "frost": "-", "lightning": "-", "water": ["", ""], "wind": "pushed"},
}


func _world() -> World:
	var map := FloorMap.new({"rows": ROWS, "start_facing_deg": 0, "heroes": ["wizard"]})
	return World.fresh(map, Navigator.new(map))


func _put(w: World, cells: PackedInt32Array, what: String) -> void:
	for cell in cells:
		if Ground.SURFACES.has(what):
			w.ground.place(w, cell, Ground.SURFACES.find(what))
		else:
			w.ground.place_cloud(w, cell, Ground.CLOUDS.find(what))


func _is(w: World, cell: int, what: String) -> bool:
	return w.ground.surface[cell] == Ground.SURFACES.find(what) if Ground.SURFACES.has(what) else w.ground.cloud[cell] == Ground.CLOUDS.find(what)


func _count(w: World, what: String) -> int:
	return w.ground.surface.count(Ground.SURFACES.find(what)) if Ground.SURFACES.has(what) else w.ground.cloud.count(Ground.CLOUDS.find(what))


func _wait(w: World, ms: int) -> Array[Dictionary]:
	var all: Array[Dictionary] = []
	for n in ms / 50:
		w.step()
		all.append_array(w.events)
	return all


func test_every_square_of_the_reaction_table() -> void:
	var squares := 0
	for what: String in TABLE:
		for element: String in TABLE[what]:
			squares += 1
			var want: Variant = TABLE[what][element]
			var name := "%s, then %s" % [what, element]
			var w := _world()
			var cell := 5 * 20 + 9
			_put(w, [cell], what)
			var before := [w.ground.surface[cell], w.ground.surface_ms[cell], w.ground.cloud[cell]]
			w.ground.hit(w, [cell], element, 1, -1, false, w.ground.centre(cell) - Vector2i(2000, 0))
			if want is Array:
				same([Ground.SURFACES[w.ground.surface[cell]], Ground.CLOUDS[w.ground.cloud[cell]]], want, name)
				continue
			match want:
				"-":
					same([w.ground.surface[cell], w.ground.surface_ms[cell], w.ground.cloud[cell]], before, name + " does nothing")
				"charged":
					same(w.ground.charge_ms[cell], 3000, name + " is electrified for 3 s")
				"longer":
					check(w.ground.surface_ms[cell] > before[1] * 3 / 2 and _is(w, cell, what), name + " lasts longer")
				"burns":
					check(_is(w, cell, "fire"), name + " burns")
				"spreads":
					same(_count(w, what), 13, name + " spreads a metre")
				"fanned":
					_wait(w, 600)
					check(_is(w, cell + 4, "fire") and not _is(w, cell + 5, "fire") and not _is(w, cell - 1, "fire"), name + " spreads 2 m downwind")
				"explodes":
					check(w.events.any(func(e: Dictionary) -> bool: return e["kind"] == World.EXPLOSION), name + " explodes")
					check(not _is(w, cell, what) and _count(w, "smoke") > 20, name + " leaves smoke")
				"pushed":
					_wait(w, 500)
					check(_is(w, cell + 6, what) and _count(w, what) == 1, name + " is blown 3 m")
	same(squares, 40, "squares tested")


func test_how_long_things_last() -> void:
	for t: Array in [["ice", 12000], ["fire", 6000], ["poison", 15000], ["gas", 10000], ["steam", 6000], ["smoke", 8000]]:
		var w := _world()
		_put(w, [110], t[0])
		_wait(w, t[1] - 200)
		same(_count(w, t[0]), 1, "%s is still there" % t[0])
		_wait(w, 400)
		same(_count(w, t[0]), 0, "%s has gone" % t[0])
	var w := _world()
	_put(w, [110], "water")
	_put(w, [130], "oil")
	_wait(w, 30000)
	same(_count(w, "water") + _count(w, "oil"), 2, "water and oil stay")


func test_oil_burns_a_step_at_a_time() -> void:
	var w := _world()
	var line: PackedInt32Array = range(5 * 20 + 2, 5 * 20 + 14)
	_put(w, line, "oil")
	w.ground.hit(w, [line[0]], "fire", 1, -1)
	_wait(w, 500)
	var some := _count(w, "fire")
	check(some > 1 and some < 8, "part of the way after half a second: %d" % some)
	_wait(w, 1700)
	same(_count(w, "fire"), 12, "all of it in the end")


func test_lightning_runs_through_all_the_water() -> void:
	var w := _world()
	_put(w, range(5 * 20 + 1, 5 * 20 + 12), "water")
	_put(w, [8 * 20 + 3], "water")
	w.heroes[0].pos = w.ground.centre(5 * 20 + 11)
	w.ground.hit(w, [5 * 20 + 1], "lightning", 1, -1)
	_wait(w, 600)
	check(w.ground.charge_ms[5 * 20 + 11] > 0, "gets to the far end")
	same(w.ground.charge_ms[8 * 20 + 3], 0, "but not to a puddle that doesn't touch")
	check(w.heroes[0].stun_ms > 1200, "stuns for a second and a half")
	_wait(w, 1600)
	same(w.heroes[0].stun_ms, 0, "once only")


func test_explosion() -> void:
	var w := _world()
	w.heroes[0].pos = Vector2i(5000, 3000)
	var health := w.heroes[0].health
	_put(w, [w.ground.at(Vector2i(4000, 3000))], "gas")
	w.ground.hit(w, [w.ground.at(Vector2i(4000, 3000))], "fire", 1, -1)
	same(w.heroes[0].health, health - 3, "3 damage within 2 m")
	w = _world()
	w.heroes[0].pos = Vector2i(5000, 3000)
	_put(w, w.ground.cells_near(w, Vector2i(4000, 3000), 2500), "gas")
	w.ground.hit(w, [w.ground.at(Vector2i(2500, 3000))], "fire", 1, -1)
	var bangs := 0
	for e in _wait(w, 3000):
		bangs += 1 if e["kind"] == World.EXPLOSION else 0
	check(bangs >= 2 and bangs < 20, "a big cloud goes off in a few bangs: %d" % bangs)
	same(w.heroes[0].health, health - 3, "but one chain only hurts somebody once")
	same(_count(w, "gas"), 0, "and uses up all the gas")


func test_gas_blown_into_a_fire() -> void:
	var w := _world()
	_put(w, [5 * 20 + 12], "fire")
	_put(w, [5 * 20 + 8], "gas")
	w.ground.hit(w, [5 * 20 + 8], "wind", 1, -1, false, w.ground.centre(5 * 20 + 6))
	check(_wait(w, 800).any(func(e: Dictionary) -> bool: return e["kind"] == World.EXPLOSION), "goes bang")


func test_fire_burns_doors_down() -> void:
	var w := _world()
	_put(w, [10 * 20 + 10], "fire")
	w.ground.surface_ms[10 * 20 + 10] = 20000
	_wait(w, 3900)
	same(w.door_open[0], 0, "still shut")
	_wait(w, 300)
	same(w.door_gone[0], 1, "burned through after 4 s")


func test_steam_and_smoke_block_sight() -> void:
	var w := _world()
	var a := Vector2i(1500, 3000)
	var b := Vector2i(7500, 3000)
	check(w.can_see(a, 0, b), "clear")
	for cloud: String in ["steam", "smoke", "gas"]:
		w = _world()
		_put(w, w.ground.cells_near(w, Vector2i(4000, 3000), 1200), cloud)
		same(w.can_see(a, 0, b), cloud == "gas", cloud)
		same(w.can_see(Vector2i(4000, 3000), 0, Vector2i(4900, 3000)), true, "still see your own hand in %s" % cloud)
	check(w.can_see(a, 0, b, true), "some people see through")


func test_shut_doors_and_walls_keep_things_out() -> void:
	var w := _world()
	var cells := w.ground.cells_near(w, Vector2i(5000, 5200), 2000)
	check(not cells.has(12 * 20 + 10), "not through a shut door")
	w.open_door(w.map.doors[0], Waypoint.OPEN, 0, false)
	check(w.ground.cells_near(w, Vector2i(5000, 5200), 2000).has(12 * 20 + 10), "but through an open one")


## Fills the room with a random mess, hits it with random elements, and waits for it to stop.
func test_chain_reactions_always_end() -> void:
	var rng := RandomNumberGenerator.new()
	for seed_number in 30:
		rng.seed = seed_number
		var w := _world()
		w.heroes[0].health = 100000
		var open: PackedInt32Array = []
		for cell in w.ground.surface.size():
			if w.blocks_way[cell] == 0:
				open.append(cell)
				if rng.randf() < 0.7:
					w.ground.place(w, cell, rng.randi_range(1, 5))
				if rng.randf() < 0.4:
					w.ground.place_cloud(w, cell, rng.randi_range(1, 3))
		var bangs := 0
		for k in 8:
			var p := w.ground.centre(open[rng.randi() % open.size()])
			w.ground.hit(w, w.ground.cells_near(w, p, 2000), ["fire", "frost", "lightning", "water", "wind"][rng.randi() % 5], w.ground.new_chain(), 0, rng.randf() < 0.5, p)
			for e in _wait(w, 300):
				bangs += 1 if e["kind"] == World.EXPLOSION else 0
		var ticks := 0
		while not w.ground.is_empty() and ticks < 900:
			w.step()
			ticks += 1
			for e in w.events:
				bangs += 1 if e["kind"] == World.EXPLOSION else 0
		check(ticks < 900 and bangs < 250, "mess %d settles: %d steps, %d bangs" % [seed_number, ticks, bangs])
