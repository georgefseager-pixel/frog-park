extends TestCase
## Generated floors, and what lives on them.

const PARTY: Array = ["knight", "rogue", "wizard", "cleric"]


func test_pieces_are_whole() -> void:
	same(Piece.all().size() >= 20, true, "twenty rooms")
	for piece in Piece.all():
		var open: Array[Vector2i] = []
		for y in piece.rows.size():
			for x in piece.rows[y].length():
				if not piece.rows[y][x] in ["#", "o"]:
					open.append(Vector2i(x, y))
		var reached: Array[Vector2i] = [open[0]]
		var n := 0
		while n < reached.size():
			for step: Vector2i in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
				if open.has(reached[n] + step) and not reached.has(reached[n] + step):
					reached.append(reached[n] + step)
			n += 1
		same(reached.size(), open.size(), "%s is in one part" % piece.name)
		same(piece.turned(1).turned(3).rows, piece.rows, "%s turns all the way round" % piece.name)


func test_same_seed_same_floor() -> void:
	same(FloorBuilder.build(2, 77, PARTY), FloorBuilder.build(2, 77, PARTY), "floor")
	check(FloorBuilder.build(2, 77, PARTY) != FloorBuilder.build(2, 78, PARTY), "another seed is another floor")


func _many(from: int, to: int) -> void:
	for n in range(from, to):
		var depth := 1 + n % FloorBuilder.how_many()
		var data := FloorBuilder.build(depth, n * 7919, PARTY)
		var wrong := FloorRules.problems(data) if not data.is_empty() else PackedStringArray(["nothing"])
		check(wrong.is_empty(), "seed %d: %s" % [n * 7919, ", ".join(wrong)])


## Two thousand floors, in eight parts.
func test_floors_follow_the_rules_a() -> void:
	_many(0, 250)


func test_floors_follow_the_rules_b() -> void:
	_many(250, 500)


func test_floors_follow_the_rules_c() -> void:
	_many(500, 750)


func test_floors_follow_the_rules_d() -> void:
	_many(750, 1000)


func test_floors_follow_the_rules_e() -> void:
	_many(1000, 1250)


func test_floors_follow_the_rules_f() -> void:
	_many(1250, 1500)


func test_floors_follow_the_rules_g() -> void:
	_many(1500, 1750)


func test_floors_follow_the_rules_h() -> void:
	_many(1750, 2000)


## The checker has to be able to say no.
func test_the_checker_notices() -> void:
	var data := FloorBuilder.build(1, 5, PARTY)
	var shut := data.duplicate(true)
	shut["locked"] = range(FloorMap.new(data).doors.size())
	check(not FloorRules.problems(shut).is_empty(), "every door locked")
	var empty := data.duplicate(true)
	empty["monsters"] = []
	check(not FloorRules.problems(empty).is_empty(), "no fights")


func test_first_floor_starts_quietly() -> void:
	for n in 60:
		var s := Session.new(FloorMap.new(FloorBuilder.build(1 + n % FloorBuilder.how_many(), n, PARTY)))
		check(not s.world.any_in_view(), "seed %d: nothing in view at the start" % n)
		s.world.step()
		check(not s.world.is_fighting(), "seed %d: nobody has noticed" % n)


func _two_rooms(monsters: Array) -> Session:
	return Session.new(FloorMap.new({"heroes": PARTY, "start_facing_deg": 0, "monsters": monsters, "rows": [
		"##############################", "#.........#.........#........#", "#.1.......#.........#........#", "#.2.......+.........+........#",
		"#.3.......+.........+........#", "#.4.......#.........#........#", "#.........#.........#........#", "##############################"]}))


func test_a_drummer_wakes_the_floor() -> void:
	var s := _two_rooms([["drummer", 13, 3, 180], ["goblin", 27, 2, 90]])
	Brain.alarm(s.world.monsters[0], s.world.heroes[0].pos)
	var steps := UnitKind.monster("drummer").drum_ms / Tuning.shared().step_ms
	for n in steps - 1:
		s.world.step()
	same(s.world.monsters[1].state, Monster.UNAWARE, "not yet")
	s.world.step()
	same(s.world.monsters[1].state, Monster.ALERT, "now")


func test_hitting_a_drummer_stops_it() -> void:
	var s := _two_rooms([["drummer", 13, 3, 180], ["goblin", 27, 2, 90]])
	var m := s.world.monsters[0]
	Brain.alarm(m, s.world.heroes[0].pos)
	for n in 60:
		if n % 30 == 29:
			s.world.hurt_monster(m, 0, s.world.heroes[0].pos, 0)
		s.world.step()
	same(s.world.monsters[1].state, Monster.UNAWARE, "nobody woke")


func test_wolves_hear_twice_as_far() -> void:
	var s := _two_rooms([["goblin", 15, 2, 0], ["wolf", 15, 5, 0]])
	# Through a shut door, so half of it is lost.
	s.world.make_noise(s.world.heroes[1].pos, 6000)
	same(s.world.monsters[0].state, Monster.UNAWARE, "goblin")
	same(s.world.monsters[1].state, Monster.SUSPICIOUS, "wolf")


func test_a_kick_next_door_brings_visitors() -> void:
	var s := _two_rooms([["goblin", 24, 2, 90]])
	s.world.open_door(s.map.doors[0], Waypoint.KICK, 0, false)
	same(s.world.monsters[0].state, Monster.SUSPICIOUS, "heard it")
	for n in 120:
		s.world.step()
	check(s.map.room_of(s.world.monsters[0].pos) != s.map.room_of(s.map.cell_centre(Vector2i(24, 2))), "came to look")


func test_going_down() -> void:
	var run := Run.fresh(3)
	same(run.session.map.depth, 1, "first floor")
	check(not run.session.world.can_go_down(), "not from the start")
	for hero in run.session.world.heroes:
		hero.pos = run.session.map.stairs
	check(run.session.world.can_go_down(), "from the stairs")
	Brain.alarm(run.session.world.monsters[0], Vector2i.ZERO)
	check(not run.session.world.can_go_down(), "not in a fight")
	run.go_down()
	same(run.session.map.depth, 2, "second floor")


func test_floors_are_not_won_by_killing() -> void:
	var run := Run.fresh(3)
	for m in run.session.world.monsters:
		m.health = 0
	run.session.orders.set_plan(0, run.session.orders.with_moved(0, 0, Vector2i.ZERO))
	Sweeps.plans(run.session.world, 0, Sweeps.STACK, Waypoint.OPEN)
	run.session.orders.set_plans(Sweeps.plans(run.session.world, 0, Sweeps.STACK, Waypoint.OPEN))
	run.session.go()
	run.session.step()
	check(not run.session.is_over(), "still on the floor")
