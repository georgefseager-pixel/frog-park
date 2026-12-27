extends TestCase


func test_speeds() -> void:
	for move in 3:
		var session := Session.new(training_map())
		session.orders.set_plan(0, _straight(session, 0, Vector2i(3000, 0)))
		session.orders.set_move(0, 0, move)
		var steps := run_out(session)
		var want := ceili(3000.0 / (Tuning.shared().speed_mm_s[move] * 0.05))
		check(absi(steps - want) <= 1, "speed %d took %d steps, wanted %d" % [move, steps, want])


func _straight(session: Session, hero: int, by: Vector2i) -> Plan:
	var plan := session.orders.plan_of(hero).copy()
	plan.nodes.append(PathNode.at(plan.nodes[0].pos + by, plan.new_waypoint()))
	return plan


func test_wait_seconds() -> void:
	var quick := Session.new(training_map())
	quick.orders.set_plan(0, _straight(quick, 0, Vector2i(2000, 0)))
	var slow := Session.new(training_map())
	slow.orders.set_plan(0, _straight(slow, 0, Vector2i(2000, 0)))
	slow.orders.set_wait_ms(0, 0, 2000)
	same(run_out(slow) - run_out(quick), 40, "two seconds is 40 steps")


func test_everyone_on_a_signal_moves_together() -> void:
	var session := Session.new(training_map())
	for hero in 4:
		session.orders.set_plan(hero, _straight(session, hero, Vector2i(500 + hero * 300, 0)))
		session.orders.set_wait_signal(hero, last_id(session, hero), Waypoint.SUN if hero < 3 else Waypoint.MOON)
	run_out(session)
	same(session.state, Session.WAITING, "stops when everyone is waiting")
	check(not session.go(), "Go does nothing until a signal is given")
	same(session.world.waiting_for(Waypoint.SUN), 3, "waiting for Sun")
	same(session.give_signal(Waypoint.STAR), 0, "nobody wants Star")
	same(session.give_signal(Waypoint.SUN), 3, "one tap releases all three")
	same(session.world.waiting_for(Waypoint.MOON), 1, "Moon is still waiting")


func test_facing() -> void:
	var session := Session.new(training_map())
	session.orders.set_plan(0, _straight(session, 0, Vector2i(3000, 0)))
	session.orders.set_face(0, 0, 900)
	session.go()
	for n in 15:
		session.step()
	same(session.world.heroes[0].facing, 900, "looks down while walking right")
	run_out(session)
	same(session.world.heroes[0].facing, 900, "and still does at the end")
	session.orders.set_plan(0, _straight(session, 0, Vector2i(-2000, 0)))
	run_out(session)
	same(session.world.heroes[0].facing, 1800, "a new path looks along itself")


func test_turning_takes_time() -> void:
	var session := Session.new(training_map())
	session.orders.set_face(1, 0, 900)
	var steps := run_out(session)
	same(steps, ceili(1800.0 / Tuning.shared().turn_per_step), "steps to turn right round")
	same(session.state, Session.FINISHED, "turning on the spot is a plan too")


func test_doors_open_on_the_way_through() -> void:
	var session := Session.new(training_map())
	var door := session.map.doors[session.map.doors.size() - 1]
	draw(session, 0, [door.back, door.front + Vector2i(0, -500)])
	session.go()
	var reached := -1
	var opened := -1
	for n in 400:
		session.step()
		if reached < 0 and session.world.heroes[0].pos == door.back:
			reached = n
		if opened < 0 and session.world.door_open[door.id] == 1:
			opened = n
	check(reached > 0, "gets to the door")
	check(absi(opened - reached - Tuning.shared().open_quietly_ms / 50) <= 1, "takes %d steps to open" % (opened - reached))
	same(session.state, Session.FINISHED, "finishes")
	check(session.world.heroes[0].pos.y < door.centre.y, "ends on the other side")


func test_two_pairs_through_two_doors_at_once() -> void:
	var session := Session.new(training_map())
	var south := _door_at(session.map, Vector2i(14, 38))
	var west := _door_at(session.map, Vector2i(5, 31))
	for hero in 4:
		var door := south if hero < 2 else west
		var out := door.back if door == south else door.front
		var into := door.front if door == south else door.back
		var side := Vector2i(600 if hero % 2 == 0 else -600, 0) if door == south else Vector2i(0, 600 if hero % 2 == 0 else -600)
		var wait_at := out + side
		session.orders.set_plan(hero, _routed(session, hero, wait_at))
		session.orders.set_wait_signal(hero, last_id(session, hero), Waypoint.SUN)
		draw(session, hero, [out, into, into + side * 2], true)
	run_out(session)
	same(session.state, Session.WAITING, "stacked up")
	same(session.world.waiting_for(Waypoint.SUN), 4, "all four waiting")
	session.give_signal(Waypoint.SUN)
	var ticks: Dictionary[int, int] = {}
	while session.is_running():
		session.step()
		for e in session.world.events:
			ticks[e["door"]] = session.world.tick
	check(ticks.has(south.id) and ticks.has(west.id), "both doors open: %s" % ticks)
	if ticks.size() == 2:
		check(absi(ticks[south.id] - ticks[west.id]) <= 1, "at the same moment: %s" % ticks)


func _routed(session: Session, hero: int, to: Vector2i) -> Plan:
	var plan := session.orders.plan_of(hero).copy()
	for p in session.nav.route(plan.nodes[0].pos, to):
		plan.nodes.append(PathNode.at(p))
	plan.nodes[-1].wp = plan.new_waypoint()
	return plan


func _door_at(map: FloorMap, cell: Vector2i) -> DoorSpec:
	return map.doors[map.door_at[cell.y * map.w + cell.x]]


func test_running_never_touches_walls_1() -> void:
	_run_near_walls(0, 30)


func test_running_never_touches_walls_2() -> void:
	_run_near_walls(30, 60)


func _run_near_walls(from: int, to: int) -> void:
	var map := training_map()
	for n in range(from, to):
		var session := Session.new(map)
		RandomPlans.new(5000 + n).fill(session)
		var last: Array[Vector2i] = []
		for hero in session.world.heroes:
			last.append(hero.pos)
		session.go()
		for k in 1500:
			if not session.is_running():
				var sig := session.world.next_signal()
				if sig < 0 or session.give_signal(sig) == 0:
					break
			session.step()
			for hero in session.world.heroes:
				if hero.pos != last[hero.index]:
					check(map.misses_walls(last[hero.index], hero.pos, 190), "run %d, hero %d at %s" % [n, hero.index, hero.pos])
					last[hero.index] = hero.pos
