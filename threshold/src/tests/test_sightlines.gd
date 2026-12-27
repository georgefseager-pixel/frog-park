extends TestCase
## What people can see on a raid, where they look, and what it costs to look the wrong way.

const Rooms := preload("res://tests/test_raid.gd")


## A quiet place to try things: the two rooms with the door between them open.
static func hall(monsters: Array, heroes: Array = ["ranger"]) -> RaidSession:
	var s: RaidSession = Rooms.two_rooms(monsters, heroes)
	for d in s.map.doors:
		if d.sideways and not d.cracked:
			s.world.open_door(d, Waypoint.OPEN, -1, false)
	return s


static func put(s: RaidSession, n: int, cell: Vector2i, facing: int, way: Array = []) -> Hero:
	var hero := s.world.heroes[n]
	hero.pos = s.map.cell_centre(cell)
	hero.facing = facing
	hero.plan = Plan.standing(hero.pos)
	for c: Vector2i in way:
		hero.plan.nodes.append(PathNode.at(s.map.cell_centre(c)))
	if not way.is_empty():
		hero.plan.nodes[-1].wp = hero.plan.new_waypoint()
	s.has_begun = true
	return hero


static func still(s: RaidSession, facing: int) -> Monster:
	var m := s.world.monsters[0]
	m.facing = facing
	m.home_facing = facing
	return m


func test_they_keep_their_eyes_on_a_spot() -> void:
	var s := hall([])
	var hero := put(s, 0, Vector2i(5, 4), 0, [Vector2i(5, 9)])
	var spot := s.map.cell_centre(Vector2i(9, 7))
	hero.plan.start().face = Waypoint.AT
	hero.plan.start().watch = spot
	hero.facing = Angles.of(spot - hero.pos)
	var was := hero.facing
	s.go()
	for n in 40:
		s.world.step()
		check(absi(Angles.diff(hero.facing, Angles.of(spot - hero.pos))) <= 30, "always looking at the spot")
	check(absi(Angles.diff(hero.facing, was)) > 300, "which means turning as they walk")


func test_the_look_is_kept_when_plans_are_copied_and_compared() -> void:
	var plan := Plan.standing(Vector2i(1000, 1000))
	plan.nodes.append(PathNode.at(Vector2i(5000, 1000), plan.new_waypoint()))
	plan.start().face = Waypoint.AT
	plan.start().watch = Vector2i(3000, 4000)
	var other := plan.copy()
	same(other.watch_at(0), Vector2i(3000, 4000), "copied")
	same(other.to_data(), plan.to_data(), "and alike")
	other.start().watch.x += 100
	check(other.to_data() != plan.to_data(), "until one of them is moved")
	same(plan.looking_at(1, 0), Angles.of(Vector2i(-2000, 3000)), "the look lasts to the end of the way")


## The heart of it. Same place, same guard: only the way they look is different.
func test_looking_the_right_way_wins_the_fight() -> void:
	var health: Dictionary[String, int] = {}
	for look: String in ["right", "wrong"]:
		var s := hall([["archer", 17, 6, 180, 1]])
		var guard := still(s, 1800)
		var hero := put(s, 0, Vector2i(9, 3), 0, [Vector2i(9, 6)])
		hero.plan.start().face = Waypoint.AT
		hero.plan.start().watch = guard.pos if look == "right" else s.map.cell_centre(Vector2i(3, 6))
		hero.facing = Angles.of(hero.plan.start().watch - hero.pos)
		s.go()
		for n in 80:
			s.world.step()
		health[look] = hero.health
		if look == "right":
			check(not guard.is_alive(), "the guard goes down first")
	same(health["right"], 5, "not a scratch")
	check(health["wrong"] < 5, "looking away costs blood")


func test_nobody_shoots_at_what_only_a_friend_can_see() -> void:
	var s := hall([["archer", 17, 6, 0, 1]], ["ranger", "wizard"])
	still(s, 0)
	var walker := put(s, 0, Vector2i(9, 9), 1800, [Vector2i(4, 9), Vector2i(4, 4)])
	put(s, 1, Vector2i(9, 6), 0)
	s.world.heroes[1].rest_ms = 100000
	s.go()
	var most := 0
	for n in 20:
		s.world.step()
		most = maxi(most, absi(Angles.diff(walker.facing, Angles.of(walker.plan.nodes[1].pos - walker.pos if walker.plan.has_path() else Vector2i(-1, 0)))))
	check(s.world.monsters[0].in_view, "the Wizard can see them")
	check(most <= 900, "and the Ranger carries on looking where they walk")


func test_bows_stop_to_shoot_and_carry_on_after() -> void:
	var s := hall([["goblin", 17, 6, 0, 1]])
	var guard := still(s, 0)
	var hero := put(s, 0, Vector2i(9, 6), 0, [Vector2i(9, 9)])
	hero.plan.start().face = Waypoint.AT
	hero.plan.start().watch = guard.pos
	s.go()
	var stood := hero.pos
	while guard.is_alive() and s.world.tick < 100:
		s.world.step()
	check(not guard.is_alive(), "shot from where they stood")
	check(FloorMap.length(hero.pos - stood) <= 200, "without taking another step")
	for n in 60:
		s.world.step()
	same(hero.pos, s.map.cell_centre(Vector2i(9, 9)), "then the rest of the way")


func test_swinging_round_to_aim_takes_time() -> void:
	var ticks: Array[int] = []
	for off: int in [0, 400]:
		var s := hall([["goblin", 17, 6, 0, 1]])
		var guard := still(s, 0)
		put(s, 0, Vector2i(9, 6), posmod(off, Angles.FULL))
		s.go()
		while guard.is_alive() and s.world.tick < 200:
			s.world.step()
		ticks.append(s.world.tick)
	check(ticks[1] >= ticks[0] + 3, "aiming from the side takes longer: %s" % [ticks])


func test_a_view_that_breaks_starts_the_aim_again() -> void:
	var s := hall([["goblin", 17, 6, 0, 1]])
	var guard := still(s, 0)
	var hero := put(s, 0, Vector2i(9, 6), 0)
	hero.rest_ms = 100000
	s.go()
	for n in 4:
		s.world.step()
	check(hero.watched_ms[0] > 0, "lining up")
	guard.pos = s.map.cell_centre(Vector2i(17, 3))
	hero.facing = 1800
	s.world._update_views()
	same(hero.watched_ms[0], 0, "gone, and it all has to be done again")


func test_coming_from_behind_hurts_more() -> void:
	var left: Array[int] = []
	for facing: int in [1800, 0]:
		var s := hall([["orc", 17, 6, 0, 1]], ["rogue"])
		var orc := still(s, facing)
		var hero := put(s, 0, Vector2i(9, 6), 0)
		s.world._strike(hero, orc, hero.pos)
		left.append(orc.health)
	check(left[1] < left[0], "from behind %s" % [left])


func test_a_peek_shows_the_room_and_wakes_nobody() -> void:
	var s: RaidSession = Rooms.two_rooms([["goblin", 6, 5, 90, 1]], ["ranger"])
	var guard := still(s, 900)
	Rooms.send(s, {0: [Vector2i(3250, 6750), Vector2i(3250, 4250)]})
	Rooms.run(s)
	same(s.state, Session.WAITING, "waiting at the door")
	check(not guard.in_view, "nothing to see yet")
	var door := Breach.ready_doors(s.world)[0]
	Breach.start_peek(s.world, door)
	s.go()
	var saw := false
	while s.is_running() and s.world.tick < 400:
		s.step()
		saw = saw or guard.in_view
	check(saw, "there they are")
	same(s.state, Session.WAITING, "and still waiting at the door")
	check(s.notice["text"].begins_with("A goblin"), "with word of who it is: %s" % s.notice["text"])
	check(guard.state != Monster.ALERT, "nobody noticed")
	same(s.world.door_open[door], 0, "the door is shut")
	var marks := s.world.markers.filter(func(m: Dictionary) -> bool: return m["monster"] == 0 and not m["heard"])
	same(marks.size(), 1, "remembered")
	same(marks[0]["facing"], 900, "and which way they were looking")


func test_somebody_watching_the_door_is_ready_sooner() -> void:
	var stunned: Array[int] = []
	for facing: int in [900, 2700]:
		var s: RaidSession = Rooms.two_rooms([["goblin", 5, 5, 90, 1]], ["knight"])
		var guard := still(s, facing)
		Rooms.send(s, {0: [Vector2i(3250, 6750), Vector2i(3250, 4250)]})
		Rooms.run(s)
		s.breach(Breach.ready_doors(s.world))
		var most := 0
		for n in 60:
			s.world.step()
			most = maxi(most, guard.surprise_ms)
		stunned.append(most)
	check(stunned[0] < stunned[1], "watching %d ms, not watching %d ms" % stunned)


func test_the_map_says_where_nobody_will_look() -> void:
	var s: RaidSession = Rooms.two_rooms([], ["ranger", "wizard"])
	var plans: Array[Plan] = [s.world.heroes[0].plan.copy(), s.world.heroes[1].plan.copy()]
	same(Looks.blind_spots(s.world, plans).size(), 0, "nothing to say until somebody goes in")
	Rooms.send(s, {0: [Vector2i(3250, 6750), Vector2i(3250, 4750)]})
	for h in s.world.heroes:
		plans[h.index] = h.plan.copy()
	var end := plans[0].nodes[-1]
	end.wp.face = 2700
	var up := Looks.blind_spots(s.world, plans)
	check(up.size() > 0, "one pair of eyes can't see it all")
	var room := s.map.room_of(end.pos)
	for n in up:
		same(s.map.room_at[n], room, "only the room they're going into")
	Rooms.send(s, {0: [Vector2i(3250, 6750), Vector2i(3250, 4750)], 1: [Vector2i(3250, 6750), Vector2i(4250, 4750)]})
	for h in s.world.heroes:
		plans[h.index] = h.plan.copy()
	plans[0].nodes[-1].wp.face = 2700
	plans[1].nodes[-1].wp.face = 900
	check(Looks.blind_spots(s.world, plans).size() < up.size(), "a friend looking the other way covers more of it")


## Found by pressing things at random.
func test_a_bash_goes_on_when_they_step_out_of_sight() -> void:
	var s := hall([["goblin", 17, 6, 0, 1]], ["knight"])
	var guard := still(s, 0)
	var hero := put(s, 0, Vector2i(9, 6), 0)
	var card: HeldCard = null
	for held in hero.cards:
		if held.card.aim == "front":
			card = held
	check(card != null, "the Knight has something to do to whoever is in front")
	hero.ready = Waypoint.new()
	hero.ready.act = Waypoint.CAST
	hero.ready.card = card.card.id
	hero.ready.aim_at = hero.pos + Vector2i(1000, 0)
	hero.act_ms = 50
	guard.pos = s.map.cell_centre(Vector2i(4, 3))
	s.go()
	for n in 40:
		s.world.step()
	same(hero.ready, null, "it's finished, not stuck")


## Noise turns heads, and that's what the other door is for.
func test_guards_stay_put_and_watch_where_the_noise_came_from() -> void:
	var s: RaidSession = Rooms.two_rooms([["archer", 15, 4, 270, 1]], ["ranger"])
	var guard := still(s, 2700)
	var door: DoorSpec = null
	for d in s.map.doors:
		if not d.sideways and d.centre.x > 6000:
			door = d
	var was := guard.pos
	s.has_begun = true
	s.go()
	s.world.make_noise(door.back, 12000)
	for n in 60:
		s.world.step()
	same(guard.pos, was, "still at their post")
	check(guard.faces(door.centre, 60), "watching the door it came from")
	for n in Tuning.i("raid", "hold_ms") / 50 + 20:
		s.world.step()
	check(guard.is_calm(), "they calm down in the end")
	check(guard.faces(door.centre, 60), "but keep watching it")


func test_an_orc_does_not_leave_its_room() -> void:
	var s := hall([["orc", 15, 6, 180, 1]], ["ranger"])
	var orc := still(s, 1800)
	put(s, 0, Vector2i(5, 6), 0)
	s.world.heroes[0].rest_ms = 1000000
	s.go()
	for n in 100:
		s.world.step()
	check(orc.target == 0, "it has seen them")
	same(s.map.room_of(orc.pos), s.map.room_of(orc.home), "and waits for them to come")


## Every guard has a way in they aren't watching, and between them the doors are watched.
func test_every_post_has_a_blind_side() -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Raid.MAP))
	var s := Raid.fresh(1).session
	var half := Tuning.i("raid", "cone_deg") * 5
	for name: String in data["rooms"]:
		var watched := 0
		for spot: Array in data["rooms"][name]["spots"]:
			var p := s.map.cell_centre(Vector2i(int(spot[0]), int(spot[1])))
			var room := s.map.room_of(p)
			var free := 0
			for d in s.map.doors:
				if s.map.room_of(d.front) != room and s.map.room_of(d.back) != room:
					continue
				var inside := d.front if s.map.room_of(d.front) == room else d.back
				if Sight.clear_line(s.map, s.world.blocks_sight, p, inside) and absi(Angles.diff(int(spot[2]) * 10, Angles.of(inside - p))) <= half:
					watched += 1
				else:
					free += 1
			check(free > 0, "%s %s watches every way in" % [name, spot])
		check(watched > 0, "somebody in the %s watches a door" % name)


## Dragging a line about has to keep up with the finger.
func test_working_out_blind_spots_is_quick() -> void:
	var s := Raid.fresh(8).session
	RaidBot.new(s, true)._think()
	var plans: Array[Plan] = []
	for h in s.world.heroes:
		plans.append(h.plan.copy())
	var from := Time.get_ticks_usec()
	for n in 5:
		Looks.blind_spots(s.world, plans)
	var ms := (Time.get_ticks_usec() - from) / 5000.0
	check(ms < 60.0, "%.1f ms" % ms)


## Noise brings one of them through the door, and the rest wait for whatever follows.
func test_one_from_each_room_comes_to_look() -> void:
	var s: RaidSession = Rooms.two_rooms([["goblin", 15, 4, 270, 1], ["goblin", 17, 9, 270, 1], ["archer", 13, 9, 270, 1], ["orc", 17, 4, 270, 1]], ["ranger"])
	put(s, 0, Vector2i(3, 9), 900)
	var between: DoorSpec = null
	for d in s.map.doors:
		if d.sideways and not d.cracked:
			between = d
	s.go()
	s.world.make_noise(between.front if between.front.x < between.centre.x else between.back, 9000)
	var left := 0
	for n in Tuning.i("raid", "look_after_ms") / 50 + 10:
		s.world.step()
	for m in s.world.monsters:
		if m.hunting:
			left += 1
			same(m.kind.id, "goblin", "bows and big ones stay")
	same(left, 1, "one goes")
	for n in 140:
		s.world.step()
	same(s.world.door_open[between.id], 1, "and opens the door on the way")


func test_a_quiet_door_sends_nobody() -> void:
	var s: RaidSession = Rooms.two_rooms([["goblin", 13, 6, 0, 1]], ["ranger"])
	put(s, 0, Vector2i(3, 9), 900)
	s.go()
	s.world.make_noise(s.map.cell_centre(Vector2i(9, 6)), Tuning.i("doors", "open_noise_mm"))
	for n in 100:
		s.world.step()
	check(not s.world.monsters[0].hunting, "it may listen, but it doesn't come")


func test_whoever_is_coming_can_be_heard() -> void:
	var s: RaidSession = Rooms.two_rooms([["goblin", 13, 6, 0, 1]], ["ranger"])
	put(s, 0, Vector2i(8, 9), 900)
	var m := s.world.monsters[0]
	check(not Breach.hear_steps(s.world), "standing still is silent")
	m.hunting = true
	s.world.tick = 10
	check(Breach.hear_steps(s.world), "walking isn't")
	check(s.world.markers.any(func(k: Dictionary) -> bool: return k["heard"] and k["monster"] == 0), "and shows roughly where")


## A corridor is only dangerous if somebody can shoot down it.
func test_bows_reach_the_end_of_a_corridor() -> void:
	var s := hall([["archer", 15, 6, 180, 1]], ["ranger", "knight"])
	same(s.world.heroes[0].reach_mm(), 15000, "a Ranger's bow")
	same(s.world.monsters[0].reach_mm(), 12000, "a guard's bow")
	check(s.world.heroes[1].reach_mm() < 2000, "a sword is still a sword")
	same(s.world.heroes[0].copy().reach_mm(), 15000, "copies too")


# --- Using something at a spot nobody can see ------------------------------------------------------

static func aimer(s: RaidSession, n: int) -> Director:
	var d := Director.new()
	d.setup(s, MapCamera.new(s.map), null)
	d.cam.area = Rect2(0, 0, 390, 538)
	d.cam.jump_to(Vector2(s.map.size_mm()) / 2.0, 18.0)
	d.pick(n, -1)
	# They have to live long enough to be tested.
	s.world.heroes[n].health = 60
	return d


static func trick(s: RaidSession, n: int, id: String) -> Card:
	var h := s.world.heroes[n]
	h.cards.clear()
	h.deal([id])
	return Card.find(id)


## Runs until nobody has anything left to do, breaching whenever they're at a door. Says
## which spots things were used at.
static func play_out(s: RaidSession) -> Array[Dictionary]:
	var used: Array[Dictionary] = []
	for turn in 6:
		if Breach.ready_doors(s.world).is_empty():
			if not s.world.heroes.any(func(h: Hero) -> bool: return h.is_alive() and h.plan.has_path()) and turn > 0:
				break
			s.go()
		else:
			s.breach(Breach.ready_doors(s.world))
		for k in 900:
			if not s.is_running():
				break
			s.step()
			for e in s.world.events:
				if e["kind"] == World.CAST:
					used.append(e)
	return used


func test_frost_goes_into_a_room_nobody_can_see() -> void:
	var s: RaidSession = Rooms.two_rooms([["orc", 17, 9, 90, 1]], ["ranger", "knight"])
	put(s, 0, Vector2i(3, 9), 900)
	var card := trick(s, 0, "frost_arrow")
	var spot := s.map.cell_centre(Vector2i(16, 4))
	check(not Sight.clear_line(s.map, s.world.blocks_way, s.world.heroes[0].pos, spot), "it's out of sight to begin with")
	var d := aimer(s, 0)
	same(d.use(card), "", "pressed")
	check(d.power_words() != "", "it says to choose a spot, for as long as it takes")
	d.tap(d.cam.to_screen(Vector2(spot)))
	var h := s.world.heroes[0]
	check(h.ready != null and FloorMap.length(h.ready.aim_at - spot) < 60, "that's the spot")
	check(h.plan.has_path(), "and they have a way to where they can do it")
	check(s.orders.undo() >= 0, "one step to undo")
	check(h.ready == null and not h.plan.has_path(), "takes back both")
	d.use(card)
	d.tap(d.cam.to_screen(Vector2(spot)))
	var used := play_out(s)
	same(used.size(), 1, "it's used once")
	if not used.is_empty():
		check(FloorMap.length(used[0]["at"] - spot) < 120, "and lands where it was pointed")
	same(h.ready, null, "with nothing left over")


## A guard in the way used to stop them, and they died with it still in their hands.
func test_a_guard_by_the_door_does_not_stop_the_throw() -> void:
	var s: RaidSession = Rooms.two_rooms([["orc", 14, 9, 270, 1]], ["ranger"])
	put(s, 0, Vector2i(3, 9), 900)
	var card := trick(s, 0, "frost_arrow")
	var spot := s.map.cell_centre(Vector2i(17, 3))
	var d := aimer(s, 0)
	d.use(card)
	d.tap(d.cam.to_screen(Vector2(spot)))
	var used := play_out(s)
	same(used.size(), 1, "it's used")
	if not used.is_empty():
		check(FloorMap.length(used[0]["at"] - spot) < 120, "where it was pointed")


func test_a_line_that_gets_there_is_left_alone() -> void:
	var s: RaidSession = Rooms.two_rooms([["orc", 17, 9, 90, 1]], ["ranger"])
	put(s, 0, Vector2i(3, 9), 900)
	var card := trick(s, 0, "frost_arrow")
	var d := aimer(s, 0)
	d.send(0, s.map.cell_centre(Vector2i(16, 9)))
	var was := s.world.heroes[0].plan.to_data()
	d.use(card)
	d.tap(d.cam.to_screen(Vector2(s.map.cell_centre(Vector2i(16, 4)))))
	same(s.world.heroes[0].plan.to_data(), was, "their own line does")
	same(d.casts_shown()[0]["blocked"], false, "and the map shows it working")
	# Drawn somewhere else afterwards, it says so instead of quietly never happening.
	d.send(0, s.map.cell_centre(Vector2i(4, 4)))
	d.update(0.0)
	same(d.casts_shown()[0]["blocked"], true, "a line that never gets there shows it")
	check(d.power_words().contains("never"), "in words as well")


func test_moving_the_target_moves_the_way_made_for_it() -> void:
	var s: RaidSession = Rooms.two_rooms([["orc", 17, 9, 90, 1]], ["ranger"])
	put(s, 0, Vector2i(3, 9), 900)
	var card := trick(s, 0, "frost_arrow")
	var d := aimer(s, 0)
	d.use(card)
	d.tap(d.cam.to_screen(Vector2(s.map.cell_centre(Vector2i(16, 4)))))
	check(s.world.heroes[0].plan.has_path(), "a way through the door")
	var at := d.target_spot()
	var to := d.cam.to_screen(Vector2(s.map.cell_centre(Vector2i(5, 9))))
	check(d.drag_start(at, at.lerp(to, 0.2)), "the target can be picked up")
	d.drag(to)
	d.drag_end()
	check(not s.world.heroes[0].plan.has_path(), "in plain sight there's no need to go anywhere")
	same(d.casting, "", "and nothing is left being pointed")
	check(FloorMap.length(s.world.heroes[0].ready.aim_at - s.map.cell_centre(Vector2i(5, 9))) < 60, "the target moved")


## Choosing a spot mustn't stop the map from moving.
func test_the_map_still_moves_while_choosing_a_spot() -> void:
	var s: RaidSession = Rooms.two_rooms([["orc", 17, 9, 90, 1]], ["ranger"])
	put(s, 0, Vector2i(3, 9), 900)
	var d := aimer(s, 0)
	d.use(trick(s, 0, "frost_arrow"))
	check(not d.drag_start(Vector2(200, 200), Vector2(200, 220)), "a drag isn't a throw")
	same(d.casting, "frost_arrow", "and it's still waiting for a tap")


## Things that go off all round somebody are only any good where the guards are.
func test_a_nova_goes_off_where_you_say() -> void:
	var s: RaidSession = Rooms.two_rooms([["orc", 17, 9, 90, 1]], ["wizard"])
	put(s, 0, Vector2i(3, 9), 900)
	var card := trick(s, 0, "frost_nova")
	var spot := s.map.cell_centre(Vector2i(15, 6))
	var d := aimer(s, 0)
	d.use(card)
	d.tap(d.cam.to_screen(Vector2(spot)))
	var used := play_out(s)
	same(used.size(), 1, "it's used once")
	if not used.is_empty():
		check(FloorMap.length(used[0]["at"] - spot) <= Tuning.i("raid", "use_here_mm") + 60, "in the other room")


## Every ability anybody can find, pointed at a room nobody can see.
func test_every_ability_can_be_sent_into_the_dark() -> void:
	for id: String in Card.all():
		var c := Card.find(id)
		if not c.is_ability() or not c.aim in ["spot", "line", "place", "self"]:
			continue
		var s: RaidSession = Rooms.two_rooms([["orc", 17, 9, 90, 1]], ["ranger"])
		put(s, 0, Vector2i(3, 9), 900)
		trick(s, 0, id)
		var d := aimer(s, 0)
		d.use(c)
		d.tap(d.cam.to_screen(Vector2(s.map.cell_centre(Vector2i(15, 5)))))
		same(play_out(s).size(), 1, "%s is used" % id)


func test_picking_a_door_keeps_the_powers_in_reach() -> void:
	check(Tuning.i("raid_touch", "row_most") >= 5, "three ways to open a door, a peek, and a power")
