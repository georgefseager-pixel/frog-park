extends TestCase


func test_a_good_plan_loses_nobody() -> void:
	for n in range(1, 9):
		var r := GoodPlans.play(n)
		check(r.won and r.lost == 0, "room %d: won %s, lost %d, %d monsters left after %.1f s" % [n, r.won, r.lost, r.left, r.seconds])


func test_running_in_loses_most_of_the_time() -> void:
	var bad := 0
	for n in range(1, 9):
		for move: int in [Waypoint.WALK, Waypoint.RUN]:
			var session := Play.room(n)
			Play.rush(session, move)
			var r := Play.out(session)
			bad += 0 if r.won and r.lost == 0 else 1
	check(bad >= 13, "only went wrong %d times in 16" % bad)


func test_every_sweep_makes_ordinary_paths() -> void:
	var made := 0
	for n in range(1, 9):
		for door in Play.room(n).map.doors.size():
			for kind in 5:
				for act: int in [Waypoint.KICK, Waypoint.BLAST]:
					var session := Play.room(n)
					var before: Array = []
					for hero in session.world.heroes:
						before.append(hero.plan.to_data())
					var plans := Sweeps.plans(session.world, door, kind, act)
					if plans.is_empty():
						check(kind == Sweeps.TWO_DOORS, "room %d, door %d, sweep %d makes something" % [n, door, kind])
						continue
					session.orders.set_plans(plans)
					for hero in session.world.heroes:
						made += 1
						same(path_problem(session.nav, hero.plan), "", "room %d, door %d, sweep %d, hero %d" % [n, door, kind, hero.index])
						check(hero.plan.nodes[-1].wp != null, "ends in a waypoint")
					_edit(session)
					session.orders.undo()
					for hero in session.world.heroes:
						same(hero.plan.to_data(), before[hero.index], "one undo takes the whole sweep away")
	check(made > 200, "made %d paths" % made)


## Every part can be changed like any drawn path.
func _edit(session: Session) -> void:
	var plan := session.orders.plan_of(0)
	if not plan.has_path():
		return
	var steps := 0
	var id := session.orders.add_waypoint(0, (plan.nodes[0].pos + plan.nodes[1].pos) / 2)
	check(id >= 0, "add a waypoint")
	steps += 1 if session.orders.plan_of(0).to_data() != plan.to_data() else 0
	steps += 1 if session.orders.set_move(0, id, Waypoint.CREEP) else 0
	var last := last_id(session, 0)
	var end := session.orders.plan_of(0).nodes[-1].pos
	steps += 1 if session.orders.set_plan(0, session.orders.with_moved(0, last, end + Vector2i(300, 200))) else 0
	same(path_problem(session.nav, session.orders.plan_of(0)), "", "still legal after moving the end")
	for k in steps:
		session.orders.undo()


func test_same_plan_same_result() -> void:
	for n in [2, 5, 8]:
		var a := GoodPlans.play(n)
		var b := GoodPlans.play(n)
		same([a.won, a.lost, a.hits, a.seconds], [b.won, b.lost, b.hits, b.seconds], "room %d" % n)


func test_stack_up_waits_either_side() -> void:
	var session := Play.room(1)
	session.orders.set_plans(Sweeps.plans(session.world, 0, Sweeps.STACK))
	run_out(session)
	same(session.state, Session.WAITING, "everyone waits for Sun")
	var left := 0
	for hero in session.world.heroes:
		left += 1 if hero.pos.x < session.map.doors[0].centre.x else 0
	same(left, 2, "two on each side")


func test_two_doors_go_together() -> void:
	var session := Play.room(2)
	session.orders.set_plans(Sweeps.plans(session.world, 0, Sweeps.TWO_DOORS))
	var preview := Preview.of(session.world)
	var ticks: PackedInt32Array = []
	for e in preview.events:
		if e["kind"] == Preview.DOOR and e["id"] != 2:
			ticks.append(e["tick"])
	same(ticks.size(), 2, "two doors open")
	check(ticks.size() == 2 and absi(ticks[0] - ticks[1]) <= 4, "within a fifth of a second: %s" % ticks)


## Rooms 9 to 16 are the ones with classes and magic. A plain way of playing wins each of them.
func test_magic_rooms_can_be_won() -> void:
	var ways: Array = [
		[Waypoint.KICK, Sweeps.SPLIT, false], [Waypoint.OPEN, Sweeps.SPLIT, false], [Waypoint.BLAST, Sweeps.HOLD, false], [Waypoint.BLAST, Sweeps.SPLIT, true],
		[Waypoint.KICK, Sweeps.SPLIT, true], [Waypoint.KICK, Sweeps.SPLIT, true], [Waypoint.KICK, Sweeps.SPLIT, false], [Waypoint.BLAST, Sweeps.SPLIT, false]]
	for n in ways.size():
		var bot := Bot.new(Play.room(n + 9))
		bot.opening = ways[n][0]
		bot.way_in = ways[n][1]
		bot.wizard_first = ways[n][2]
		var r := bot.play(2400)
		check(r.won and r.lost <= 2, "room %d: won %s, lost %d" % [n + 9, r.won, r.lost])


func test_running_into_magic_rooms_loses() -> void:
	for n in range(9, 17):
		var session := Play.room(n)
		Play.rush(session, Waypoint.RUN)
		var r := Play.out(session)
		check(not r.won or r.lost > 0, "room %d" % n)
