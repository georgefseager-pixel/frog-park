extends TestCase
## The preview has to match what really happens, whatever the plan and however often you pause.


func test_first_70_plans() -> void:
	_compare(0, 70)


func test_next_70_plans() -> void:
	_compare(70, 140)


func test_last_60_plans() -> void:
	_compare(140, 200)


func _compare(from: int, to: int) -> void:
	var map := training_map()
	var moved := 0
	for n in range(from, to):
		var session := Session.new(map)
		var random := RandomPlans.new(n)
		random.fill(session)
		# Every third plan is made partway through another one.
		if n % 3 == 0:
			session.go()
			for k in random.rng.randi_range(5, 200):
				session.step()
			session.pause()
			for k in 4:
				random.change(session)
		var preview := Preview.of(session.world)
		moved += 1 if preview.ticks > 0 else 0
		_play(session, preview, random.rng, n)
	check(moved > (to - from) * 9 / 10, "most plans do something")


func _play(session: Session, preview: Preview, rng: RandomNumberGenerator, n: int) -> void:
	var signals: Dictionary[int, Array] = {}
	var doors: Dictionary[int, int] = {}
	for e in preview.events:
		if e["kind"] == Preview.SIGNAL:
			signals.get_or_add(e["tick"], []).append(e["id"])
		else:
			doors[e["id"]] = e["tick"]
	session.go()
	for tick in preview.ticks + 1:
		for sig: int in signals.get(tick, []):
			check(session.give_signal(sig) > 0, "plan %d: somebody wants the signal" % n)
		for hero in session.world.heroes:
			if Vector2(hero.pos) != preview.positions[hero.index][tick] or hero.facing != preview.facings[hero.index][tick]:
				check(false, "plan %d, step %d: hero %d is at %s, preview said %s" % [n, tick, hero.index, hero.pos, preview.positions[hero.index][tick]])
				return
		if tick == preview.ticks:
			break
		if rng.randf() < 0.03:
			session.pause()
		if not session.is_running():
			session.go()
		session.step()
		for e in session.world.events:
			same(doors.get(e["door"], -1), tick + 1, "plan %d: door %d opens on time" % [n, e["door"]])
	check(session.world.is_settled(), "plan %d: both finish together" % n)


func test_preview_changes_nothing() -> void:
	var session := Session.new(training_map())
	RandomPlans.new(77).fill(session)
	var before: Array = []
	for hero in session.world.heroes:
		before.append([hero.pos, hero.facing, hero.plan.to_data()])
	Preview.of(session.world)
	for hero in session.world.heroes:
		same([hero.pos, hero.facing, hero.plan.to_data()], before[hero.index], "hero %d" % hero.index)
	same(session.world.door_open.count(1), 0, "doors still shut")


func test_signal_waits_for_everyone() -> void:
	var session := Session.new(training_map())
	var a := session.world.heroes[0].pos
	var b := session.world.heroes[1].pos
	draw(session, 0, [a + Vector2i(0, 1500)])
	draw(session, 1, [b + Vector2i(1000, 0)])
	session.orders.set_move(1, 0, Waypoint.CREEP)
	for hero in 2:
		session.orders.set_wait_signal(hero, last_id(session, hero), Waypoint.MOON)
	var preview := Preview.of(session.world)
	same(preview.events.size(), 1, "one signal")
	same(preview.events[0]["tick"], preview.ticks, "given when the slower one arrives")


## One person is stuck behind a door that goes on Sun, and another is still walking to where
## they'll wait for Sun. Giving the signal used to go round for ever.
func test_stuck_behind_a_charge() -> void:
	var s := Session.new(FloorMap.new({"start_facing_deg": 0, "heroes": ["knight", "rogue"], "rows": [
		"####################", "#.........2#.......#", "#.......1..+.......#", "#..........+.......#", "#..........#.......#", "####################"]}))
	s.world.door_charge[0] = Waypoint.SUN
	for at: Vector2i in [s.map.doors[0].front, s.map.doors[0].back]:
		s.world.heroes[0].plan.nodes.append(PathNode.at(at))
	var there := Waypoint.new()
	there.wait = Waypoint.SIGNAL
	there.sig = Waypoint.SUN
	s.world.heroes[1].plan.nodes.append(PathNode.at(Vector2i(750, 2250), there))
	var p := Preview.of(s.world)
	same(p.events.filter(func(e: Dictionary) -> bool: return e["kind"] == Preview.SIGNAL).size(), 1, "the signal is given once")
	check(p.positions[0][-1].x > s.map.doors[0].centre.x, "and then they go through")
