extends TestCase
## Boxes, what is in them, who keeps what, and the Goblin King.


func _kill_squad(s: Session, squad: int) -> void:
	for m in s.world.monsters:
		if m.squad == squad and m.is_alive():
			s.world.hurt_monster(m, 99, m.pos, 0)


func test_every_fight_drops_a_box() -> void:
	var run := Run.fresh(5)
	var w := run.session.world
	same(w.boxes.size(), run.session.map.loot.size(), "one for each fight")
	for b in w.boxes:
		same(b["cards"].size(), 1, "one card in it")
		check(not b["dropped"], "not yet")
	_kill_squad(run.session, 0)
	run.session.world.step()
	check(w.boxes[0]["dropped"], "dropped")
	check(not w.boxes[1]["dropped"], "only that one")
	same(w.waiting_box(), 0, "waiting to be opened")


func test_nobody_opens_a_box_in_a_fight() -> void:
	var run := Run.fresh(5)
	var w := run.session.world
	_kill_squad(run.session, 0)
	w.step()
	for m in w.monsters:
		if m.is_alive():
			Brain.alarm(m, w.heroes[0].pos)
			break
	same(w.waiting_box(), -1, "later")


func test_closing_the_game_changes_nothing() -> void:
	var run := Run.fresh(5)
	_kill_squad(run.session, 0)
	run.session.world.step()
	var before := run.session.world.boxes.duplicate(true)
	var again := Run.from_text(run.to_text())
	same(again.session.world.boxes, before, "the same boxes")
	var card: String = before[0]["cards"][0]
	again.session.world.give_from_box(0, 2)
	check(again.session.world.heroes[2].held(card) != null, "the same card")
	var third := Run.from_text(again.to_text())
	same(third.session.world.waiting_box(), -1, "can't be opened twice")
	check(third.session.world.heroes[2].held(card) != null, "still there")


func test_same_seed_same_loot() -> void:
	same(FloorBuilder.build(2, 77, [])["loot"], FloorBuilder.build(2, 77, [])["loot"], "again")
	var kinds := {}
	for n in 40:
		for box: Array in FloorBuilder.build(1, n, [])["loot"]:
			for id: String in box:
				kinds[id] = true
	check(kinds.size() > 15, "%d different cards in 40 floors" % kinds.size())


func test_deeper_is_better() -> void:
	var odds := Tuning.list("loot", "odds")
	for n in odds.size():
		same(int(odds[n][0]) + int(odds[n][1]) + int(odds[n][2]), 100, "adds up")
		if n > 0:
			check(odds[n][2] > odds[n - 1][2] and odds[n][0] < odds[n - 1][0], "better further down")


func test_cards_go_down_with_you() -> void:
	var run := Run.fresh(5)
	var w := run.session.world
	w.heroes[0].give(Card.find("toad_hex"))
	w.heroes[0].held("toad_hex").uses_left = 0
	w.heroes[0].health = 1
	w.heroes[2].give(Card.find("glass_cannon"))
	w.heroes[3].give(Card.find("blink"))
	w.heroes[3].health = 0
	run.go_down()
	var now := run.session.world.heroes
	same(now[0].held("toad_hex").uses_left, 1, "refilled")
	same([now[0].health, now[0].armour], [now[0].max_health(), now[0].max_armour()], "healed")
	same(now[2].health, 2, "still glass")
	check(now[3].is_alive() and now[3].held("blink") == null, "what the dead had is gone")


func test_a_loose_chicken_is_saved() -> void:
	var run := Run.fresh(5)
	var w := run.session.world
	w.release_chicken(w.heroes[0].pos, 8000)
	w.step()
	var again := Run.from_text(run.to_text())
	same(again.session.world.chickens.size(), 1, "still loose")
	for n in 40:
		w.step()
		again.session.world.step()
	same(again.session.world.chickens[0].pos, w.chickens[0].pos, "and runs the same way")


func test_the_throne_room() -> void:
	for n in 12:
		var data := FloorBuilder.build(3, n, ["knight", "rogue", "wizard", "cleric"])
		var map := FloorMap.new(data)
		var kings := map.monsters.filter(func(m: Dictionary) -> bool: return m["kind"] == "king")
		same(kings.size(), 1, "one king")
		var room := map.room_of(kings[0]["pos"])
		var doors := map.doors.filter(func(d: DoorSpec) -> bool: return map.room_of(d.front) == room or map.room_of(d.back) == room)
		check(doors.size() >= 5, "%d doors" % doors.size())
		same(map.room_of(map.stairs), room, "sitting on the stairs")
		same(map.loot[-1].size(), 3, "three cards")


func test_nobody_gets_past_the_king() -> void:
	var run := Run.fresh(5)
	run.go_down()
	run.go_down()
	var w := run.session.world
	var king: Monster = null
	for m in w.monsters:
		if m.kind.boss:
			king = m
		else:
			m.health = 0
	for h in w.heroes:
		h.pos = run.session.map.stairs
	check(not w.can_go_down(), "not while he lives")
	king.health = 0
	check(w.can_go_down(), "but after")


func test_the_king_runs_out_of_goblins() -> void:
	var run := Run.fresh(5)
	run.go_down()
	run.go_down()
	var w := run.session.world
	var king: Monster = null
	for m in w.monsters:
		if m.kind.boss:
			king = m
	var before := w.monsters.size()
	# He never leaves his throne room, so somebody has to go to him.
	var bait := w.heroes[0]
	bait.pos = w.map.nearest_standing(king.pos + Vector2i(3000, 0), king.pos)
	bait.health = 100000
	bait.plan = Plan.standing(bait.pos)
	bait.plan.start().hold = Waypoint.SUN
	for n in 1600:
		if n % 20 == 0:
			Brain.alarm(king, w.heroes[0].pos)
		w.step()
		for m in w.monsters:
			if m != king and m.index >= before:
				m.health = 0
	check(w.monsters.size() > before, "he called some")
	check(w.monsters.size() - before <= king.kind.horde, "and that's all of them")
	for m in w.monsters:
		if m.index >= before:
			same(m.squad, king.squad, "with him, so no extra box")
			break
