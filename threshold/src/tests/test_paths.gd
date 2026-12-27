extends TestCase


func test_map_loads() -> void:
	var map := training_map()
	same(map.starts.size(), 4, "heroes")
	same(map.doors.size(), 12, "doors")
	for d in map.doors:
		check(map.can_stand(d.front) and map.can_stand(d.back), "door %d has room on both sides" % d.id)
	var wall := 0
	for r in map.wall_rects:
		wall += r.get_area() / (FloorMap.CELL * FloorMap.CELL)
	same(wall, map.solid.count(1), "wall cells covered by rectangles")


func test_everywhere_can_be_reached() -> void:
	var map := training_map()
	var nav := Navigator.new(map)
	for y in map.h:
		for x in map.w:
			if map.is_open_floor(Vector2i(x, y)):
				check(not nav.route(map.starts[0], map.cell_centre(Vector2i(x, y))).is_empty(), "no way to %d, %d" % [x, y])


func test_routes_are_legal() -> void:
	var map := training_map()
	var nav := Navigator.new(map)
	var random := RandomPlans.new(7)
	for n in 400:
		var a := map.nearest_standing(random.point(map), map.starts[0])
		var b := map.nearest_standing(random.point(map), map.starts[1])
		var last := a
		for p in nav.route(a, b):
			check(nav.is_legal(last, p), "%s to %s on the way from %s to %s" % [last, p, a, b])
			last = p
		same(last, b, "route ends where it should")


func test_the_way_round_avoids_shut_doors() -> void:
	var map := training_map()
	var nav := Navigator.new(map)
	var a := map.cell_centre(Vector2i(2, 41))
	var b := map.cell_centre(Vector2i(3, 16))
	nav.set_door(map.doors[map.door_at[31 * map.w + 5]], true)
	var last := a
	for p in nav.route(map.cell_centre(Vector2i(14, 40)), b):
		for d in map.doors:
			check(not d.is_crossing(last, p), "goes round by the corridor, not through door %d" % d.id)
		last = p


func test_drawing_through_a_door_uses_the_middle() -> void:
	var session := Session.new(training_map())
	var door := session.map.doors[session.map.doors.size() - 1]
	draw(session, 0, [door.back + Vector2i(-420, 300), door.front + Vector2i(-420, -800)])
	var plan := session.orders.plan_of(0)
	var found := false
	for n in range(1, plan.nodes.size()):
		found = found or (plan.nodes[n - 1].pos == door.back and plan.nodes[n].pos == door.front)
	check(found, "goes straight through the doorway: %s" % [plan.to_data()])


func test_touching_a_wall_and_coming_back_leaves_no_detour() -> void:
	var session := Session.new(training_map())
	var from := session.world.heroes[0].pos
	draw(session, 0, [from + Vector2i(0, -1200), from + Vector2i(600, -2400), from + Vector2i(1500, -1000)])
	check(session.orders.plan_of(0).length() < 6000, "path is %d mm" % session.orders.plan_of(0).length())


func test_going_back_over_the_line_rubs_it_out() -> void:
	var session := Session.new(training_map())
	var from := session.world.heroes[2].pos
	draw(session, 2, [from + Vector2i(4000, 0), from + Vector2i(1500, 60)])
	var plan := session.orders.plan_of(2)
	check(absi(plan.length() - 1500) < 200, "path is %d mm" % plan.length())
	draw(session, 2, [from], true)
	check(plan.length() > session.orders.plan_of(2).length(), "drawing back from the end shortens it")
	check(session.orders.plan_of(2).length() < 300, "back to nearly nothing")


func test_rubbing_out_stops_at_a_waypoint_that_does_something() -> void:
	var session := Session.new(training_map())
	var from := session.world.heroes[2].pos
	draw(session, 2, [from + Vector2i(4000, 0)])
	session.orders.set_wait_signal(2, last_id(session, 2), Waypoint.SUN)
	draw(session, 2, [from + Vector2i(1000, 0)], true)
	check(session.orders.plan_of(2).length() > 6500, "walks there, waits, and walks back")


func test_a_loop_is_not_rubbed_out() -> void:
	var session := Session.new(training_map())
	var c := session.world.heroes[0].pos
	draw(session, 0, [c + Vector2i(2500, 0), c + Vector2i(2500, 1500), c + Vector2i(1200, 1500), c + Vector2i(1200, -500)])
	check(session.orders.plan_of(0).length() > 6500, "path is %d mm" % session.orders.plan_of(0).length())


func test_drawing_on_keeps_a_waypoint_that_does_something() -> void:
	var session := Session.new(training_map())
	var c := session.world.heroes[0].pos
	draw(session, 0, [c + Vector2i(1500, 0)])
	draw(session, 0, [c + Vector2i(1500, 1200)], true)
	var count := 0
	for n in session.orders.plan_of(0).nodes:
		count += 1 if n.wp != null else 0
	same(count, 2, "waypoints when the old end did nothing")
	session.orders.set_wait_signal(0, last_id(session, 0), Waypoint.SUN)
	draw(session, 0, [c + Vector2i(0, 1200)], true)
	count = 0
	for n in session.orders.plan_of(0).nodes:
		count += 1 if n.wp != null else 0
	same(count, 3, "waypoints when the old end waits for Sun")


func test_random_plans_never_touch_walls() -> void:
	var map := training_map()
	for n in 150:
		var random := RandomPlans.new(1000 + n)
		var session := Session.new(map)
		random.fill(session)
		for hero in session.world.heroes:
			same(path_problem(session.nav, hero.plan), "", "plan %d, hero %d" % [n, hero.index])
			check(hero.plan.nodes[0].wp != null and hero.plan.nodes[-1].wp != null, "both ends have a waypoint")


func test_moving_a_waypoint_keeps_the_shape() -> void:
	var session := Session.new(training_map())
	var c := session.world.heroes[0].pos
	draw(session, 0, [c + Vector2i(1500, 900), c + Vector2i(3000, 0)])
	var before := session.orders.plan_of(0).nodes.size()
	var moved := session.orders.with_moved(0, last_id(session, 0), c + Vector2i(3300, 400))
	same(moved.nodes[-1].pos, c + Vector2i(3300, 400), "end")
	check(absi(moved.nodes.size() - before) <= 2, "still about the same corners")
	check(moved.length() > 3400, "still bends")


## A door off a corridor one step wide.
func test_every_door_can_be_reached() -> void:
	for room in range(1, 17):
		var s := Play.room(room)
		for d in s.map.doors:
			for side: Vector2i in [d.front, d.back]:
				check(s.map.can_stand(side) and not s.nav.route(s.world.heroes[0].pos, side).is_empty(), "room %d, door %d" % [room, d.id])
