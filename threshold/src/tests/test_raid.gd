extends TestCase
## Taking a building: lining up, going in together, and what people do by themselves.


## Two rooms side by side above a yard, with a door each, a door between them and a window.
static func two_rooms(monsters: Array = [], heroes: Array = ["knight", "rogue", "ranger", "wizard"]) -> RaidSession:
	var rows := [
		"######################",
		"#,,,,,,,,,,,,,,,,,,,,#",
		"#,##################,#",
		"#,#........#.......#,#",
		"#,#........#.......#,#",
		"#,#........+.......#,#",
		"#,#........+.......W,#",
		"#,#........#.......W,#",
		"#,#........#.......#,#",
		"#,%........#.......#,#",
		"#,%........#.......#,#",
		"#,####++######++####,#",
		"#,,,,,,,,,,,,,,,,,,,,#",
		"#,,,,,,,,,,,,,,,,,,,,#",
		"#,,,,,,,,,,,,,,,,,,,,#",
		"#,,,,,,,,,,,,,,,,,,,,#",
		"######################"]
	return RaidSession.new(FloorMap.new({"rows": rows, "raid": true, "depth": 1, "start_facing_deg": 270, "heroes": heroes, "starts": [[5, 14], [7, 14], [13, 14], [15, 14]].slice(0, heroes.size()), "flags": [["Front", 6, 14, 270], ["Side", 20, 6, 180]], "monsters": monsters, "loot": [["blink"]]}))


static func send(s: RaidSession, plans: Dictionary) -> void:
	var all: Array[Plan] = []
	for h in s.world.heroes:
		all.append(h.plan.copy())
	var nav := Navigator.for_drawing(s.map)
	for n: int in plans:
		all[n].nodes.resize(1)
		var stroke := Stroke.new(nav, all[n])
		var from := stroke.tip()
		for p: Vector2i in plans[n]:
			for k in range(1, 21):
				stroke.add(from + (p - from) * k / 20)
			from = p
		all[n] = stroke.finish()
	Breach.arrange(s.world, all)
	var changed: Dictionary[int, Plan] = {}
	for n in all.size():
		changed[n] = all[n]
	s.orders.set_plans(changed)


static func run(s: RaidSession, most: int = 1200) -> int:
	var n := 0
	s.go()
	while s.is_running() and n < most:
		s.step()
		n += 1
	return n


func test_the_gatehouse_is_sound() -> void:
	for k in 40:
		var s := Raid.fresh(k).session
		same(s.map.flags.size(), 4, "ways in")
		same(s.rooms(), 7, "rooms")
		check(s.world.monsters.size() >= Tuning.i("raid", "guards"), "enough guards")
		check(s.map.can_stand(s.map.treasure), "the treasure is on the floor")
		for m in s.world.monsters:
			check(s.map.can_stand(m.pos), "raid %d: a %s stands in something at %s" % [k, m.kind.id, m.pos / 500])
			check(s.map.yard[s.world.ground.at(m.pos)] == 0, "nobody is on guard outside")
			for p in m.beat:
				check(s.map.can_stand(p) and not s.nav.route(m.pos, p).is_empty(), "walks lead somewhere")
		for f in s.map.flags:
			check(s.map.can_stand(f["pos"]), "flag %s" % f["name"])
			for n in 4:
				Raid.place(s, n, s.map.flags.find(f))
			for a in 4:
				check(s.map.room_of(s.world.heroes[a].pos) == s.outside(), "everybody fits at the %s" % f["name"])
				for b in a:
					check(FloorMap.length(s.world.heroes[a].pos - s.world.heroes[b].pos) >= 900, "nobody shares a spot")


func test_every_room_can_be_reached_two_ways() -> void:
	var s := Raid.fresh(1).session
	for r in s.clear.size():
		var ways := 0
		for d in s.map.doors:
			if s.map.room_of(d.front) == r or s.map.room_of(d.back) == r:
				ways += 1
		for w in s.map.window_rects:
			for side: Vector2i in [Vector2i(-250, 250), Vector2i(250, -250), w.size + Vector2i(250, -250), w.size + Vector2i(-250, 250)]:
				if s.map.room_of(w.position + side) == r:
					ways += 1
					break
		check(ways >= 2, "room %d has %d ways in" % [r, ways])


## The whole point of the place.
func test_the_first_breach_can_come_from_two_sides() -> void:
	var s := Raid.fresh(1).session
	var ways: Dictionary[int, Array] = {}
	for d in s.map.doors:
		for p: Array in [[d.front, d.back], [d.back, d.front]]:
			if s.map.room_of(p[0]) == s.outside():
				var into := s.map.room_of(p[1])
				ways[into] = ways.get(into, []) + [d]
	check(ways.values().any(func(doors: Array) -> bool: return doors.size() > 1 and doors[0].sideways != doors[1].sideways), "one room has doors on two sides of the building")
	check(ways.size() >= 3, "and there are other ways in")


## Swipes to anywhere, the way people draw when they aren't thinking about walls.
func test_a_line_never_wanders_off_at_a_wall() -> void:
	var s := Raid.fresh(1).session
	var nav := Navigator.for_drawing(s.map)
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var strays := 0
	for k in 300:
		var from := s.map.cell_centre(Vector2i(rng.randi_range(1, s.map.w - 2), rng.randi_range(1, s.map.h - 2)))
		var to := from + Vector2i(Vector2.from_angle(rng.randf() * TAU) * rng.randf_range(2000, 7000))
		if not s.map.can_stand(from):
			continue
		var stroke := Stroke.new(nav, Plan.standing(from))
		for j in 41:
			stroke.add(from + (to - from) * j / 40)
		var plan := stroke.finish()
		var worst := 0
		for n in range(1, plan.nodes.size()):
			for j in 11:
				var p := plan.nodes[n - 1].pos + (plan.nodes[n].pos - plan.nodes[n - 1].pos) * j / 10
				worst = maxi(worst, FloorMap.length(Plan.closest_on_line(from, to, p) - p))
		# Going round the outside corner of the building is the longest way it may take.
		check(worst <= 2700, "from %s to %s it strayed %d mm" % [from, to, worst])
		strays += 1 if worst > 1500 else 0
		check(plan.length() <= FloorMap.length(to - from) * 2 + 1500, "from %s to %s took %d mm" % [from, to, plan.length()])
	check(strays <= 9, "%d of about 250 strayed more than 1.5 m" % strays)


func test_they_stop_at_the_door_and_wait() -> void:
	var s := two_rooms([["goblin", 5, 4, 270, 1]])
	send(s, {0: [Vector2i(3500, 6200), Vector2i(3500, 4000)], 1: [Vector2i(3500, 6200), Vector2i(3500, 4500)]})
	run(s)
	same(s.state, Session.WAITING, "state")
	same(Breach.ready_doors(s.world).size(), 1, "one door ready")
	same(Breach.waiting_at(s.world, Breach.ready_doors(s.world)[0]).size(), 2, "both beside it")
	check(s.world.heroes[0].pos != s.world.heroes[1].pos, "side by side, not on top of each other")
	same(s.world.door_open.count(1), 0, "door still shut")
	check(s.world.markers.size() == 1 and s.world.markers[0]["heard"], "they heard somebody inside")


func test_both_doors_go_at_once() -> void:
	for way: int in [Waypoint.KICK, Waypoint.OPEN, Waypoint.BLAST]:
		var s := two_rooms([["goblin", 9, 4, 270, 1], ["goblin", 17, 4, 270, 2]])
		var right := s.map.doors.filter(func(d: DoorSpec) -> bool: return d.centre.x > 6000 and not d.sideways)[0] as DoorSpec
		s.world.door_way[right.id] = way
		send(s, {0: [Vector2i(3500, 6200), Vector2i(3500, 4000)], 2: [Vector2i(7500, 6200), Vector2i(7500, 4000)]})
		run(s)
		same(s.state, Session.WAITING, "in place, way %d" % way)
		same(Breach.ready_doors(s.world).size(), 2, "two doors")
		s.breach(Breach.ready_doors(s.world))
		var opened: Array[int] = []
		while s.is_running() and opened.size() < 2 and s.world.tick < 2000:
			s.step()
			for e in s.world.events:
				if e["kind"] == World.DOOR_OPENED:
					opened.append(s.world.tick)
		same(opened.size(), 2, "both opened, way %d" % way)
		if opened.size() == 2:
			check(absi(opened[0] - opened[1]) <= 2, "at the same moment, way %d: %s" % [way, opened])


func test_one_door_can_go_by_itself() -> void:
	var s := two_rooms([["goblin", 9, 4, 90, 1]])
	send(s, {0: [Vector2i(3500, 6200), Vector2i(3500, 4000)], 2: [Vector2i(7500, 6200), Vector2i(7500, 4000)]})
	run(s)
	var doors := Breach.ready_doors(s.world)
	s.breach([doors[1]] as Array[int])
	for k in 60:
		s.step()
	same(s.world.door_open[doors[0]], 0, "the other door is still shut")
	same(s.world.door_open[doors[1]], 1, "this one isn't")
	same(Breach.waiting_at(s.world, doors[0]).size(), 1, "and somebody still waits there")


func test_only_powder_gets_through_a_cracked_wall() -> void:
	var s := two_rooms([["goblin", 9, 4, 90, 1]])
	var crack := s.map.doors.filter(func(d: DoorSpec) -> bool: return d.cracked)[0] as DoorSpec
	Raid.place(s, 0, 0)
	send(s, {0: [Vector2i(750, 6200), Vector2i(750, 5000), Vector2i(3000, 5000)]})
	check(s.world.heroes[0].plan.crossing(crack) >= 0, "drawn through it")
	same(Breach.choices(s.world, crack, [0] as Array[int]), [Waypoint.BLAST] as Array[int], "choices")
	var kegs := s.world.kegs
	run(s)
	same(s.world.door_charge[crack.id], Breach.sig_of(crack.id), "charge is set")
	same(s.world.kegs, kegs - 1, "one keg used")
	s.breach([crack.id] as Array[int])
	for k in 60:
		s.step()
	same(s.world.door_open[crack.id], 1, "a hole")
	check(s.map.room_of(s.world.heroes[0].pos) != s.outside(), "and through it")


func test_a_lock_is_picked_first() -> void:
	var s := two_rooms([["goblin", 9, 4, 90, 1]])
	var left := s.map.doors.filter(func(d: DoorSpec) -> bool: return d.centre.x < 6000 and not d.sideways)[0] as DoorSpec
	s.world.door_locked[left.id] = 1
	s.world.door_way[left.id] = Waypoint.PICK
	send(s, {0: [Vector2i(3500, 6200), Vector2i(3500, 4000)], 1: [Vector2i(3500, 6200), Vector2i(3500, 4500)]})
	run(s)
	same(s.world.door_locked[left.id], 0, "the lock is done")
	same(s.world.door_open[left.id], 0, "but the door is shut")
	same(Breach.waiting_at(s.world, left.id).size(), 2, "everybody is waiting")
	s.breach([left.id] as Array[int])
	for k in 60:
		s.step()
	same(s.world.door_open[left.id], 1, "open now")


func test_nobody_starts_the_fight_early() -> void:
	# The ranger can see in through the window. She waits for the others.
	var s := two_rooms([["orc", 15, 5, 180, 1]])
	Raid.place(s, 2, 1)
	send(s, {0: [Vector2i(3500, 6200), Vector2i(3500, 4000)]})
	var health := s.world.monsters[0].health
	var guard := 0
	while s.state != Session.WAITING and guard < 5:
		run(s)
		guard += 1
	check(s.world.monsters[0].in_view, "she sees it")
	same(s.world.monsters[0].health, health, "but hasn't shot")
	s.breach(Breach.ready_doors(s.world))
	for k in 40:
		if s.is_running():
			s.step()
	check(s.world.monsters[0].health < health, "now she has")


func test_swords_run_at_whoever_is_close() -> void:
	var s := two_rooms([["goblin", 6, 5, 90, 1]], ["knight"])
	send(s, {0: [Vector2i(3500, 6200), Vector2i(3500, 5000)]})
	run(s)
	s.breach(Breach.ready_doors(s.world))
	var guard := 0
	while not s.is_over() and guard < 20:
		if not s.is_running():
			s.go()
		for k in 60:
			s.step()
		guard += 1
	same(s.state, Session.CLEARED, "goblin dead, though the path stopped short of it")


func test_changing_your_mind_changes_the_line_up() -> void:
	var s := two_rooms([["goblin", 9, 4, 90, 1]])
	var into := [Vector2i(3500, 6200), Vector2i(3500, 4000)]
	send(s, {0: into, 1: into})
	run(s)
	same(s.state, Session.WAITING, "waiting")
	send(s, {0: [Vector2i(7500, 6200), Vector2i(7500, 4000)]})
	same(path_problem(s.nav, s.world.heroes[0].plan), "", "a path that can be walked")
	run(s)
	same(Breach.ready_doors(s.world).size(), 2, "one at each door now")
	for h in s.world.heroes:
		for n in h.plan.nodes:
			check(n.auto < 0 or n.auto < s.map.doors.size(), "tidy")


func test_arranging_twice_changes_nothing() -> void:
	var s := Raid.fresh(3).session
	send(s, {0: [Vector2i(7500, 19500), Vector2i(7500, 16000), Vector2i(7000, 13200), Vector2i(7000, 11000)], 1: [Vector2i(7500, 19500), Vector2i(7000, 16500), Vector2i(4500, 16500)], 2: [Vector2i(7500, 19500), Vector2i(8500, 16000)]})
	for round in 3:
		var places: Array = []
		var all: Array[Plan] = []
		for h in s.world.heroes:
			same(path_problem(s.nav, h.plan), "", "legal %d" % round)
			places.append(h.plan.nodes.map(func(n: PathNode) -> Vector2i: return n.pos))
			all.append(h.plan.copy())
		Breach.arrange(s.world, all)
		for n in all.size():
			same(all[n].nodes.map(func(q: PathNode) -> Vector2i: return q.pos).size(), places[n].size(), "hero %d has as many corners as before, round %d" % [n, round])


func test_saving_in_the_middle() -> void:
	var r := Raid.fresh(5)
	send(r.session, {0: [Vector2i(7500, 19500), Vector2i(7500, 16000)], 3: [Vector2i(7500, 19500), Vector2i(8000, 16000)]})
	r.session.go()
	for k in 40:
		r.session.step()
	r.session.pause()
	var other := Raid.from_text(r.to_text())
	check(other.session is RaidSession, "the right kind of game")
	for one: Raid in [r, other]:
		run(one.session)
		one.session.breach(Breach.ready_doors(one.session.world))
		for k in 100:
			one.session.step()
	for n in 4:
		same(other.session.world.heroes[n].pos, r.session.world.heroes[n].pos, "hero %d" % n)
	same(other.session.world.monsters.map(func(m: Monster) -> int: return m.health), r.session.world.monsters.map(func(m: Monster) -> int: return m.health), "guards")


func test_lines_go_where_the_finger_goes() -> void:
	var s := Raid.fresh(1).session
	var nav := Navigator.for_drawing(s.map)
	var rng := RandomNumberGenerator.new()
	rng.seed = 4
	for k in 60:
		var stroke := Stroke.new(nav, Plan.standing(s.world.heroes[k % 4].pos))
		var p := Vector2(stroke.tip())
		var way := rng.randf() * TAU
		var worst := 0
		for n in 200:
			way += rng.randf_range(-0.5, 0.5)
			var to := p + Vector2.from_angle(way) * 90.0
			if not s.map.can_stand(Vector2i(to)) or not s.map.is_clear(Vector2i(p), Vector2i(to)):
				way += 2.0
				continue
			p = to
			stroke.add(Vector2i(p))
			worst = maxi(worst, FloorMap.length(stroke.tip() - Vector2i(p)))
		check(worst < 250, "stroke %d strayed %d mm from the finger" % [k, worst])
		same(path_problem(s.nav, stroke.finish()), "", "stroke %d can be walked" % k)


func test_a_line_uses_the_door_you_drew_through() -> void:
	var s := two_rooms()
	var nav := Navigator.for_drawing(s.map)
	for d in s.map.doors:
		for side: Vector2i in [d.front, d.back]:
			var other := d.back if side == d.front else d.front
			if not s.map.can_stand(side) or not s.map.can_stand(other):
				continue
			for off in [-600, 0, 600]:
				var along := Vector2i(0, off) if d.sideways else Vector2i(off, 0)
				var stroke := Stroke.new(nav, Plan.standing(side))
				var from := side + along
				var to := other + along + (other - side)
				for k in 21:
					stroke.add(from + (to - from) * k / 20)
				var plan := stroke.finish()
				check(plan.crossing(d) >= 0, "door %d, %d mm to one side" % [d.id, off])
				same(s.map.room_of(plan.nodes[-1].pos), s.map.room_of(other), "door %d ends inside, %d, from %s to %s, at %s" % [d.id, off, from, to, plan.nodes[-1].pos])
