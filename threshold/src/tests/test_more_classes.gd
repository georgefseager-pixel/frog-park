extends TestCase
## Barbarian, Ranger, Druid and Bard.

const HALL: Array = ["##############################", "#............................#", "#............................#", "#............................#", "#............................#", "#............................#", "#............................#", "##############################"]


func _scene(heroes: Array, monsters: Array = [], rows: Array = HALL) -> Session:
	var out := rows.duplicate()
	var kinds: Array = []
	for n in heroes.size():
		var row: String = out[heroes[n][2]]
		out[heroes[n][2]] = row.substr(0, heroes[n][1]) + str(n + 1) + row.substr(heroes[n][1] + 1)
		kinds.append(heroes[n][0])
	var s := Session.new(FloorMap.new({"rows": out, "start_facing_deg": 0, "heroes": kinds, "monsters": monsters}))
	for hero in s.world.heroes:
		hero.plan.start().hold = Waypoint.SUN
	return s


func _steps(s: Session, ms: int) -> void:
	for n in ms / 50:
		s.world.step()


func _cast(s: Session, hero: int, card: String, at: Vector2i) -> void:
	var c := Card.find(card)
	check(s.orders.set_cast(hero, 0, card, at), card + " can be planned")
	_steps(s, c.cast_ms + 50)


func test_smash_opens_a_thin_wall_twice_a_floor() -> void:
	var rows: Array = ["####################", "#........#.........#", "#........%.........#", "#........%.........#", "#........#.........#", "####################"]
	var s := _scene([["barbarian", 3, 2], ["knight", 3, 3]], [], rows)
	var wall := s.map.doors[0]
	check(s.world.can_do(s.world.heroes[0], wall, Waypoint.SMASH), "the barbarian can")
	check(not s.world.can_do(s.world.heroes[1], wall, Waypoint.SMASH), "the knight can't")
	same(s.orders.uses_to_plan(0, "smash"), 2, "twice a floor")
	s.orders.set_door_act(0, wall.id, Waypoint.SMASH)
	same(s.orders.uses_to_plan(0, "smash"), 1, "planning one leaves one")
	s.world.heroes[0].plan.start().hold = -1
	_steps(s, 6000)
	same(s.world.door_open[wall.id], 1, "a hole")
	same(s.world.heroes[0].held("smash").uses_left, 1, "one left")


func test_roar_turns_everybody_round() -> void:
	var s := _scene([["barbarian", 10, 3], ["wizard", 3, 3]], [["orc", 15, 3, 0], ["goblin", 27, 3, 0]])
	_cast(s, 0, "roar", s.world.heroes[0].pos)
	var orc := s.world.monsters[0]
	check(orc.taunt_ms > 0 and orc.taunted_by == 0, "the orc is after him")
	check(absi(Angles.diff(orc.facing, 1800)) < 450, "and faces him")
	same(s.world.monsters[1].taunt_ms, 0, "the goblin is too far off")
	orc.target = 1
	s.world.step()
	same(orc.target, 0, "nobody else will do")


func test_barbarians_are_loud() -> void:
	var s := _scene([["barbarian", 2, 2], ["knight", 2, 4]], [["goblin", 27, 6, 0]])
	draw(s, 0, [Vector2i(5000, 1250)])
	draw(s, 1, [Vector2i(5000, 2250)])
	var far := {0: 0, 1: 0}
	for n in 40:
		s.world.step()
		for e in s.world.events:
			if e["kind"] == World.NOISE:
				var who := 0 if FloorMap.length(e["pos"] - s.world.heroes[0].pos) < FloorMap.length(e["pos"] - s.world.heroes[1].pos) else 1
				far[who] = maxi(far[who], e["radius"])
	same(far[0], far[1] * 2, "twice as loud")


func test_overwatch_shoots_the_first_to_cross() -> void:
	var s := _scene([["ranger", 2, 3]], [["wolf", 27, 1, 90]])
	var ranger := s.world.heroes[0]
	var wolf := s.world.monsters[0]
	ranger.plan.start().hold = -1
	check(not s.world.is_watching(ranger), "not at first")
	wolf.stun_ms = 60000
	ranger.rest_ms = 1000
	_steps(s, 1050)
	check(s.world.is_watching(ranger), "after a second")
	wolf.health = 9
	ranger.rest_ms = 0
	var before := wolf.health
	wolf.pos = Vector2i(7250, 1750)
	s.world.step()
	same(wolf.health, before - ranger.damage() * 2, "at once, and twice as hard")
	check(not s.world.is_watching(ranger) or ranger.rest_ms > 0, "then he has to draw again")


func test_overwatch_needs_a_clear_line() -> void:
	var s := _scene([["ranger", 2, 3]], [["orc", 14, 3, 180]])
	s.world.monsters[0].stun_ms = 0
	s.world.heroes[0].still_ms = 2000
	s.world.heroes[0].plan.start().hold = -1
	var orc := s.world.monsters[0]
	orc.health = 5
	orc.surprise_ms = 0
	s.world.step()
	same(orc.health, 5, "a shield is still a shield")


func test_frost_arrow_leaves_ice() -> void:
	var s := _scene([["ranger", 2, 3]], [["goblin", 14, 3, 0]])
	var at := s.world.monsters[0].pos
	_cast(s, 0, "frost_arrow", at)
	same(s.world.ground.surface[s.world.ground.at(at)], Ground.ICE, "ice where it landed")
	check(s.world.monsters[0].slow_ms > 0 or s.world.monsters[0].frozen_ms > 0, "and a cold goblin")


func test_spores_and_gust() -> void:
	var s := _scene([["druid", 2, 3]], [["goblin", 9, 3, 0]])
	var m := s.world.monsters[0]
	m.stun_ms = 60000
	_cast(s, 0, "spores", m.pos)
	same(s.world.ground.cloud[s.world.ground.at(m.pos)], Ground.GAS, "gas")
	var before := m.pos
	var old := s.world.ground.at(m.pos)
	s.orders.clear_act(0, 0)
	_cast(s, 0, "gust", m.pos)
	_steps(s, 1000)
	check(m.pos.x > before.x + 2000, "blown along: %d" % (m.pos.x - before.x))
	check(s.world.ground.cloud[old] != Ground.GAS, "and the gas with it")


func test_lure_is_heard_there_not_here() -> void:
	var rows: Array = ["####################", "#........#.........#", "#........#.........#", "#........#.........#", "#........+.........#", "####################"]
	var s := _scene([["bard", 2, 2]], [["goblin", 15, 1, 0]], rows)
	var there := Vector2i(6250, 1750)
	_cast(s, 0, "lure", there)
	var m := s.world.monsters[0]
	check(m.state != Monster.UNAWARE, "it heard")
	check(FloorMap.length(m.goal - there) < 1500, "and thinks somebody is there: %s" % m.goal)


func test_power_chord_stuns_friends_too() -> void:
	var s := _scene([["bard", 6, 3], ["knight", 8, 3], ["wizard", 20, 3]], [["goblin", 9, 4, 0]])
	_cast(s, 0, "power_chord", s.world.heroes[0].pos)
	check(s.world.monsters[0].stun_ms > 0, "the goblin")
	check(s.world.heroes[1].stun_ms > 0, "the knight")
	same(s.world.heroes[2].stun_ms, 0, "not the wizard, over there")
	same(s.world.heroes[0].stun_ms, 0, "and not the bard")


func test_eight_classes() -> void:
	for id: String in Tuning.list("floors", "classes"):
		var kind := UnitKind.hero(id)
		same(kind.upgrades.size(), 4, id + " has four levels")
		for pair: Array in kind.upgrades:
			for card: String in pair:
				same(Card.find(card).type, "upgrade", card)
		check(kind.cards.size() == 2, id + " starts with two abilities")
	var rng := RandomNumberGenerator.new()
	for n in 200:
		rng.seed = n
		var four := People.classes(rng)
		same(four.size(), 4, "four")
		check(four[0] in Tuning.list("floors", "front_line"), "somebody goes first")
		var seen := {}
		for k: String in four:
			seen[k] = true
		same(seen.size(), 4, "all different")
