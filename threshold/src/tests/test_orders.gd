extends TestCase


func _snapshot(session: Session) -> Array:
	var out: Array = []
	for hero in session.world.heroes:
		out.append(hero.plan.to_data())
	return out


func test_every_step_can_be_undone() -> void:
	var map := training_map()
	for n in 40:
		var session := Session.new(map)
		var random := RandomPlans.new(300 + n)
		var history: Array = [_snapshot(session)]
		for k in 25:
			random.change(session)
			var now := _snapshot(session)
			if now != history[-1]:
				history.append(now)
		while history.size() > 1:
			history.pop_back()
			check(session.orders.can_undo(), "run %d: something to undo" % n)
			session.orders.undo()
			same(_snapshot(session), history[-1], "run %d: back to step %d" % [n, history.size()])
		check(not session.orders.can_undo(), "run %d: nothing left" % n)


func test_go_ends_undo() -> void:
	var session := Session.new(training_map())
	draw(session, 0, [session.world.heroes[0].pos + Vector2i(1500, 0)])
	check(session.orders.can_undo(), "can undo before Go")
	session.go()
	check(not session.orders.can_undo(), "can't after")


func test_settings_carry_on_until_changed() -> void:
	var session := Session.new(training_map())
	var c := session.world.heroes[0].pos
	draw(session, 0, [c + Vector2i(3500, 0)])
	var orders := session.orders
	var id := orders.add_waypoint(0, c + Vector2i(1700, 0))
	orders.set_move(0, 0, Waypoint.RUN)
	same(orders.plan_of(0).move_at(1), Waypoint.RUN, "run carries through")
	orders.set_move(0, id, Waypoint.CREEP)
	same(orders.plan_of(0).move_at(0), Waypoint.RUN, "first part")
	same(orders.plan_of(0).move_at(2), Waypoint.CREEP, "second part")


func test_removing() -> void:
	var session := Session.new(training_map())
	var c := session.world.heroes[0].pos
	draw(session, 0, [c + Vector2i(3500, 0)])
	var id := session.orders.add_waypoint(0, c + Vector2i(1700, 0))
	same(session.orders.plan_of(0).nodes.size(), 3, "corners with the waypoint")
	session.orders.remove_waypoint(0, last_id(session, 0))
	same(last_id(session, 0), id, "removing the end goes back to the one before")
	check(not session.orders.remove_waypoint(0, 0), "can't remove where the hero stands")
	session.orders.remove_waypoint(0, id)
	check(not session.orders.plan_of(0).has_path(), "no path left")
