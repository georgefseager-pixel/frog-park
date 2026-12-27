extends TestCase

## A hall 12 m long and 4 m wide with a door in the middle wall of a second room.
const HALL: Array = [
	"##############################",
	"#............................#",
	"#............................#",
	"#............................#",
	"#............................#",
	"#............................#",
	"#............................#",
	"##############++##############",
	"#............................#",
	"#............................#",
	"#............................#",
	"#............................#",
	"##############################",
]


## heroes: [kind, x, y] and monsters: [kind, x, y, facing], all in cells.
func _scene(heroes: Array, monsters: Array, facing: int = 0) -> Session:
	var rows := HALL.duplicate()
	var kinds: Array = []
	for n in heroes.size():
		var row: String = rows[heroes[n][2]]
		rows[heroes[n][2]] = row.substr(0, heroes[n][1]) + str(n + 1) + row.substr(heroes[n][1] + 1)
		kinds.append(heroes[n][0])
	return Session.new(FloorMap.new({"rows": rows, "start_facing_deg": facing, "heroes": kinds, "monsters": monsters}))


## Steps the rules without the automatic pauses until something of this kind happens.
## Returns the time in milliseconds, or -1.
func _until(session: Session, kind: String, field: String = "", limit: int = 400) -> int:
	for n in limit:
		session.world.step()
		for e in session.world.events:
			if e["kind"] == kind and (field == "" or e.has(field)):
				return session.world.tick * 50
	return -1


func test_hero_reaction() -> void:
	var session := _scene([["bow", 3, 3]], [["goblin", 13, 3, 0]])
	same(_until(session, World.HIT, "monster"), 300, "already facing")
	session = _scene([["bow", 3, 3]], [["goblin", 6, 3, 0]], 180)
	var late := _until(session, World.HIT, "monster")
	check(late >= 300 and late <= 400, "close enough to notice without looking: %d" % late)
	session = _scene([["bow", 3, 3]], [["goblin", 13, 3, 0]], 180)
	session.world.monsters[0].stun_ms = 100000
	session.orders.set_face(0, 0, 0)
	late = _until(session, World.HIT, "monster")
	check(late > 450 and late < 700, "has to turn first: %d" % late)


func test_monster_reaction_and_surprise() -> void:
	var react := {}
	for how: String in ["alert", "unaware", "suspicious"]:
		var session := _scene([["sword", 10, 3]], [["archer", 20, 3, 180]])
		var m := session.world.monsters[0]
		if how == "alert":
			Brain.alarm(m, session.world.heroes[0].pos)
		elif how == "suspicious":
			Brain.hear(session.world, m, session.world.heroes[0].pos)
		react[how] = _until(session, World.HIT, "hero")
	var draw := UnitKind.monster("archer").windup_ms
	check(absi(react["alert"] - 500 - draw) <= 50, "alert: half a second, then the draw: %d" % react["alert"])
	same(react["unaware"] - react["alert"], 600, "surprise")
	same(react["suspicious"], react["alert"], "no surprise when they were expecting trouble")


func test_blast_surprises_for_longer() -> void:
	var hit := {}
	for act: int in [Waypoint.KICK, Waypoint.BLAST]:
		var session := _scene([["sword", 14, 9]], [["archer", 14, 1, 90]], 270)
		session.world.open_door(session.map.doors[0], act, 0, false)
		var began := session.world.tick * 50
		hit[act] = _until(session, World.HIT, "hero") - began
	same(hit[Waypoint.BLAST] - hit[Waypoint.KICK], 400, "a second instead of 0.6 s")


func test_two_archers_kill_a_wizard_in_one_volley() -> void:
	var session := _scene([["bow", 3, 3]], [["archer", 15, 2, 180], ["archer", 15, 5, 180]], 180)
	for m in session.world.monsters:
		Brain.alarm(m, session.world.heroes[0].pos)
	var first := _until(session, World.HIT, "hero")
	check(not session.world.heroes[0].is_alive(), "dead at %d ms, health %d" % [first, session.world.heroes[0].health])


func test_shield() -> void:
	var session := _scene([["sword", 5, 3]], [["orc", 10, 3, 180]])
	var orc := session.world.monsters[0]
	session.world.hurt_monster(orc, 2, orc.pos + Vector2i(-1000, 0), 0)
	same(orc.health, orc.kind.health, "blocked from the front")
	session.world.hurt_monster(orc, 2, orc.pos + Vector2i(1000, 0), 0)
	same(orc.health, orc.kind.health - 2, "not from behind")
	orc.stun_ms = 500
	session.world.hurt_monster(orc, 2, orc.pos + Vector2i(-1000, 0), 0)
	same(orc.health, orc.kind.health - 4, "or while stunned")


func test_big_swing_is_shown_first_and_hits_everyone_in_it() -> void:
	var session := _scene([["sword", 10, 3], ["sword", 10, 4], ["bow", 20, 3]], [["orc", 12, 3, 180], ["goblin", 13, 5, 0]])
	Brain.alarm(session.world.monsters[0], session.world.heroes[0].pos)
	session.world.monsters[1].stun_ms = 100000
	var shown := _until(session, World.BIG_ATTACK)
	var landed := _until(session, World.HIT, "hero")
	same(landed - shown, UnitKind.monster("orc").windup_ms, "time to get out of the way")
	check(session.world.heroes[0].health < 6 and session.world.heroes[1].health < 6, "both swords are hit")
	same(session.world.heroes[2].health, 4, "the bow behind it isn't")


func test_noise() -> void:
	var session := _scene([["bow", 14, 9]], [])
	var map := session.map
	var shut := Sound.spread(map, session.world.door_open, session.world.heroes[0].pos, 8000)
	session.world.door_open[0] = 1
	var open := Sound.spread(map, session.world.door_open, session.world.heroes[0].pos, 8000)
	var inside := 5 * map.w + 14
	check(shut[inside] > 0 and open[inside] > shut[inside] * 3 / 2, "a shut door muffles it: %d and %d" % [shut[inside], open[inside]])
	var far := 1 * map.w + 1
	check(not shut.has(far), "doesn't get to the far corner")
	var straight := Sound.spread(map, session.world.door_open, map.cell_centre(Vector2i(2, 9)), 3000)
	check(not straight.has(5 * map.w + 2), "walls stop it even when it's close")


func test_monsters_come_to_look() -> void:
	var session := _scene([["bow", 14, 11]], [["goblin", 14, 2, 270]], 90)
	session.world.make_noise(session.world.heroes[0].pos, 20000)
	same(session.world.monsters[0].state, Monster.SUSPICIOUS, "hears something")
	var from := session.world.monsters[0].pos
	for n in 60:
		session.world.step()
	check(session.world.monsters[0].pos.y > from.y + 1500, "goes to see")


func test_alerted_monsters_call_others() -> void:
	var session := _scene([["bow", 3, 3]], [["goblin", 14, 3, 180], ["goblin", 20, 5, 0]], 180)
	session.world.heroes[0].stun_ms = 100000
	_until(session, World.HIT, "hero", 60)
	same(session.world.monsters[1].state, Monster.ALERT, "the one looking away knows too")


func test_kick() -> void:
	var session := _scene([["sword", 14, 9]], [["goblin", 14, 5, 90], ["goblin", 14, 1, 90], ["goblin", 2, 5, 90]], 270)
	session.orders.set_door_act(0, 0, Waypoint.KICK)
	session.go()
	var opened := _until(session, World.DOOR_OPENED)
	check(opened > 0, "opens")
	check(session.world.monsters[0].stun_ms > 800, "right behind it: stunned")
	same(session.world.monsters[1].stun_ms, 0, "further back: not stunned")
	check(session.world.monsters[1].surprise_ms > 500, "but surprised")
	check(session.world.monsters[2].state != Monster.UNAWARE, "everyone hears it")


func test_blast_needs_its_signal() -> void:
	var session := _scene([["sword", 14, 9]], [["goblin", 14, 5, 90]], 270)
	session.orders.set_door_act(0, 0, Waypoint.BLAST, 0, Waypoint.MOON)
	run_out(session)
	same(session.world.door_open[0], 0, "still shut")
	same(session.world.waiting_for(Waypoint.MOON), 1, "Moon is ready")
	same(session.world.waiting_for(Waypoint.SUN), 0, "Sun isn't")
	session.give_signal(Waypoint.MOON)
	same(session.world.door_gone[0], 1, "the door is gone")
	same(session.world.monsters[0].health, 1, "two damage just behind it")


func test_quiet_door_wakes_nobody() -> void:
	var session := _scene([["sword", 14, 9]], [["goblin", 14, 1, 270]], 270)
	session.orders.set_door_act(0, 0, Waypoint.OPEN)
	_until(session, World.DOOR_OPENED)
	same(session.world.monsters[0].state, Monster.UNAWARE, "facing the other way, hears nothing")


func test_listen() -> void:
	var session := _scene([["sword", 14, 9]], [["goblin", 15, 3, 270], ["goblin", 1, 1, 0]], 270)
	session.orders.set_door_act(0, 0, Waypoint.LISTEN)
	var began := _until(session, World.HEARD)
	check(began >= 2000, "takes two seconds: %d" % began)
	same(session.world.markers.size(), 1, "only the one within 5 m")
	check(FloorMap.length(session.world.markers[0]["pos"] - session.world.monsters[0].pos) < 800, "roughly right")
	check(not session.world.monsters[0].in_view, "but not seen")


func test_peek() -> void:
	for look: Array in [[400, false], [800, true]]:
		var session := _scene([["sword", 14, 9]], [["goblin", 14, 2, 90], ["goblin", 1, 6, 0]], 270)
		session.orders.set_door_act(0, 0, Waypoint.PEEK, look[0])
		var seen := _until(session, World.SEEN)
		check(seen > 0, "sees the one straight ahead")
		for n in 25:
			session.world.step()
		check(not session.world.monsters[1].was_seen, "but not the one in the corner")
		same(session.world.monsters[0].state != Monster.UNAWARE, look[1], "noticed after %d ms" % look[0])
		same(session.world.door_open[0], 0, "the door is shut again")


func test_hold_attack_until_a_signal() -> void:
	var session := _scene([["bow", 3, 3]], [["goblin", 13, 3, 0]])
	session.orders.set_hold(0, 0, Waypoint.STAR)
	session.world.heroes[0].plan.start().hold = Waypoint.STAR
	same(_until(session, World.HIT, "monster", 40), -1, "holds")
	same(session.world.waiting_for(Waypoint.STAR), 1, "ready for Star")
	session.world.give_signal(Waypoint.STAR)
	check(_until(session, World.HIT, "monster", 10) > 0, "attacks")


func test_wait_until_clear() -> void:
	var session := _scene([["bow", 3, 3], ["sword", 3, 5]], [["goblin", 15, 3, 0]])
	draw(session, 1, [session.world.heroes[1].pos + Vector2i(0, 600)])
	session.orders.set_wait_clear(1, 0)
	session.world.step()
	session.world.step()
	var at := session.world.heroes[1].pos
	while session.world.monsters[0].is_alive():
		session.world.step()
		same(session.world.heroes[1].pos, at, "stays put while there's a goblin in view")
	for n in 5:
		session.world.step()
	check(session.world.heroes[1].pos != at, "then goes")


func test_no_attacks_while_running() -> void:
	var session := _scene([["bow", 3, 3]], [["goblin", 13, 5, 0]])
	draw(session, 0, [session.world.heroes[0].pos + Vector2i(4000, 0)])
	session.orders.set_move(0, 0, Waypoint.RUN)
	var hit := _until(session, World.HIT, "monster")
	check(hit >= 850, "only once they stop: %d" % hit)


func test_creeping_up() -> void:
	for move: int in [Waypoint.WALK, Waypoint.CREEP]:
		var session := _scene([["sword", 3, 3]], [["goblin", 17, 3, 180]])
		session.world.heroes[0].plan.start().move = move
		session.world.step()
		same(session.world.monsters[0].state == Monster.ALERT, move == Waypoint.WALK, "seen at 7 m")


func test_pauses() -> void:
	var session := _scene([["sword", 3, 3]], [["goblin", 13, 3, 180]])
	session.world.monsters[0].was_seen = false
	draw(session, 0, [session.world.heroes[0].pos + Vector2i(2000, 0)])
	session.go()
	session.step()
	same(session.state, Session.PAUSED, "a new monster")
	check(session.notice["text"].contains("goblin"), "says what: %s" % session.notice)
	for n in 200:
		if not session.is_running():
			session.go()
		session.step()
		if not session.is_running() and session.notice.has("text"):
			break
	check(session.notice.get("text", "").contains("hit"), "a hit: %s" % session.notice)


func test_says_what_killed_them() -> void:
	var session := _scene([["bow", 3, 3], ["bow", 28, 11]], [["archer", 15, 2, 180], ["archer", 15, 5, 180]], 180)
	for n in 400:
		if not session.is_running() and not session.go():
			break
		session.step()
		if not session.world.heroes[0].is_alive():
			break
	same(session.notice.get("text", ""), "Bow was killed by a goblin archer.", "one line")


func test_preview_gives_nothing_away() -> void:
	var session := _scene([["bow", 3, 3]], [["goblin", 13, 3, 180]])
	draw(session, 0, [session.world.heroes[0].pos + Vector2i(3000, 0)])
	same(session.world.copy_for_preview().monsters.size(), 0, "no monsters in it")


func test_last_seen_marker_fades() -> void:
	var session := _scene([["bow", 3, 3]], [["goblin", 13, 3, 0]])
	session.world.heroes[0].plan.start().hold = Waypoint.SUN
	session.world.step()
	check(session.world.monsters[0].in_view, "in view")
	session.world.heroes[0].facing = 1800
	session.world.step()
	same(session.world.markers.size(), 1, "leaves a marker")
	for n in 125:
		session.world.step()
	same(session.world.markers.size(), 0, "which fades")


## Watching a sleeping goblin for ever isn't a plan.
func test_holding_stops_when_nobody_is_fighting() -> void:
	var s := Session.new(FloorMap.new({"heroes": ["sword"], "start_facing_deg": 0, "monsters": [["goblin", 14, 2, 0]], "rows": [
		"####################", "#..................#", "#.1................#", "#..................#", "####################"]}))
	run_out(s, 400)
	same(s.is_running(), false, "stopped by itself")
