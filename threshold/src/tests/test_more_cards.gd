extends TestCase
## The second lot of cards.

const HALL: Array = ["##############################", "#............................#", "#............................#", "#............................#", "#............................#", "#............................#", "#............................#", "##############################"]


func _scene(heroes: Array, monsters: Array = [], cards: Array = [], rows: Array = HALL) -> Session:
	var out := rows.duplicate()
	var kinds: Array = []
	for n in heroes.size():
		var row: String = out[heroes[n][2]]
		out[heroes[n][2]] = row.substr(0, heroes[n][1]) + str(n + 1) + row.substr(heroes[n][1] + 1)
		kinds.append(heroes[n][0])
	var s := Session.new(FloorMap.new({"rows": out, "start_facing_deg": 0, "heroes": kinds, "monsters": monsters}))
	for hero in s.world.heroes:
		hero.plan.start().hold = Waypoint.SUN
	for m in s.world.monsters:
		m.stun_ms = 600000
	for id: String in cards:
		s.world.heroes[0].give(Card.find(id))
	return s


func _steps(s: Session, ms: int) -> void:
	for n in ms / 50:
		s.world.step()


func _cast(s: Session, card: String, at: Vector2i, friend: int = -1) -> void:
	check(s.orders.set_cast(0, 0, card, at, friend), card + " can be planned")
	_steps(s, Card.find(card).cast_ms + 50)


func _hit(s: Session, m: int = 0) -> int:
	var it := s.world.monsters[m]
	it.health = 90
	s.world._strike(s.world.heroes[0], it, s.world.heroes[0].pos)
	return 90 - it.health


func test_there_are_seventy() -> void:
	var count := 0
	for rarity: String in ["common", "rare", "epic"]:
		count += Card.loot(rarity).size()
		for c in Card.loot(rarity):
			check(c.more != "", c.name + " says what another copy does")
			check(c.text.length() < 90, c.name + " is short")
	same(count, 70, "seventy cards to find")


func test_magnet_pulls() -> void:
	var s := _scene([["knight", 3, 3]], [["goblin", 14, 3, 0], ["goblin", 10, 5, 0]], ["magnet"])
	var to := Vector2i(6250, 1750)
	var before := FloorMap.length(s.world.monsters[1].pos - to)
	_cast(s, "magnet", to)
	_steps(s, 1000)
	check(FloorMap.length(s.world.monsters[0].pos - to) < 400, "all the way in")
	check(FloorMap.length(s.world.monsters[1].pos - to) < before - 900, "from both sides")


func test_rain_smoke_and_ice() -> void:
	var s := _scene([["knight", 3, 3]], [["goblin", 14, 3, 0]], ["rain_cloud", "smoke_bomb", "ice_slick", "wall_of_fire"])
	var g := s.world.ground
	var spot := Vector2i(5250, 1750)
	_cast(s, "rain_cloud", spot)
	same(g.surface[g.at(spot)], Ground.WATER, "rain")
	_cast(s, "smoke_bomb", spot + Vector2i(0, 1000))
	same(g.cloud[g.at(spot)], Ground.SMOKE, "smoke")
	_cast(s, "ice_slick", spot)
	same(g.surface[g.at(spot)], Ground.ICE, "ice")
	_cast(s, "wall_of_fire", s.world.heroes[0].pos + Vector2i(0, 5000))
	check(g.surface.count(Ground.FIRE) >= 2, "fire")


func test_rally_and_blood_pact() -> void:
	var s := _scene([["knight", 3, 3], ["wizard", 5, 3], ["rogue", 25, 3]], [], ["rally", "blood_pact"])
	s.world.monsters.clear()
	_cast(s, "rally", s.world.heroes[0].pos)
	same([s.world.heroes[0].armour, s.world.heroes[1].armour, s.world.heroes[2].armour], [5, 2, 0], "2 armour for those close by")
	s.world.heroes[1].health = 1
	s.world.heroes[0].armour = 0
	_cast(s, "blood_pact", s.world.heroes[1].pos, 1)
	same([s.world.heroes[0].health, s.world.heroes[1].health], [7, s.world.heroes[1].max_health()], "health changes hands")


func test_fresh_start_gives_uses_back() -> void:
	var s := _scene([["knight", 3, 3]], [], ["fresh_start"])
	var bash := s.world.heroes[0].held("shield_bash")
	bash.uses_left = 0
	_cast(s, "fresh_start", s.world.heroes[0].pos)
	same([bash.uses_left, s.world.heroes[0].held("fresh_start").uses_left], [1, 0], "everything but itself")


func test_extra_damage() -> void:
	var plain := _hit(_scene([["knight", 3, 3]], [["goblin", 5, 3, 180]]))
	for pair: Array in [["cheap_shot", 2], ["lone_wolf", 2], ["wet_work", 0], ["giant_slayer", 0], ["grave_digger", 0], ["last_stand", 0]]:
		same(_hit(_scene([["knight", 3, 3]], [["goblin", 5, 3, 180]], [pair[0]])), plain + int(pair[1]), pair[0])
	same(_hit(_scene([["knight", 3, 3]], [["golem", 5, 3, 180]], ["giant_slayer"])), plain + 2, "a golem is big")
	same(_hit(_scene([["knight", 3, 3]], [["skeleton", 5, 3, 180]], ["grave_digger", "grave_digger"])), plain + 4, "two shovels")
	same(_hit(_scene([["knight", 3, 3]], [["goblin", 5, 3, 180]], ["ambusher"])), plain + 3, "it hadn't noticed")
	same(_hit(_scene([["knight", 3, 3], ["rogue", 4, 4]], [["goblin", 5, 3, 180]], ["lone_wolf"])), plain, "not alone")
	var s := _scene([["knight", 3, 3]], [["goblin", 5, 3, 180]], ["last_stand", "wet_work"])
	s.world.heroes[0].health = 2
	s.world.monsters[0].wet_ms = 5000
	same(_hit(s), plain + 5, "both at once")


func test_fangs_and_first_aid() -> void:
	var s := _scene([["knight", 3, 3]], [["goblin", 5, 3, 180]], ["fangs", "first_aid"])
	var knight := s.world.heroes[0]
	knight.health = 2
	s.world.hurt_monster(s.world.monsters[0], 9, knight.pos, 0, "blade")
	same(knight.health, 3, "a kill heals")
	s.world.in_fight = true
	_steps(s, 100)
	same(knight.health, 4, "and so does the end of a fight")


func test_spikes_ring_and_ink() -> void:
	var s := _scene([["rogue", 3, 3], ["wizard", 4, 5]], [["goblin", 5, 3, 180], ["goblin", 26, 3, 180]], ["spiky_armour", "ring_of_regret", "ink_cloud", "now_you_see_me"])
	var knight := s.world.heroes[0]
	var goblin := s.world.monsters[0]
	goblin.health = 20
	s.world.heroes[1].health = 20
	s.world.hurt_hero(knight, 1, "a goblin", goblin.pos)
	same(goblin.health, 17, "spikes and the ring")
	same(s.world.heroes[1].health, 18, "the ring doesn't care who")
	same(s.world.ground.cloud[s.world.ground.at(knight.pos)], Ground.SMOKE, "ink")
	check(knight.hidden_ms > 0, "gone")
	s.world.hurt_hero(knight, 1, "an archer", s.world.monsters[1].pos)
	same(s.world.monsters[1].health, 3, "spikes don't reach an archer")


func test_hits_that_do_more() -> void:
	var s := _scene([["knight", 3, 3]], [["goblin", 5, 3, 180]], ["frostbite", "greasy_grip"])
	var m := s.world.monsters[0]
	_hit(s)
	check(m.slow_ms > 0, "chilled")
	_hit(s)
	check(m.frozen_ms > 0, "then frozen")
	same(s.world.ground.surface[s.world.ground.at(m.pos)], Ground.OIL, "in oil")
	s = _scene([["knight", 3, 3]], [["goblin", 5, 3, 180]], ["live_wire", "windy_swing"])
	m = s.world.monsters[0]
	m.stun_ms = 0
	var before := m.pos.x
	m.wet_ms = 5000
	_hit(s)
	check(m.stun_ms > 0, "shocked")
	_steps(s, 500)
	check(m.pos.x > before + 700, "and knocked back")


func test_corpse_bomb_and_explosive_entry() -> void:
	var s := _scene([["knight", 3, 3]], [["goblin", 12, 3, 180], ["goblin", 14, 3, 180]], ["corpse_bomb"])
	s.world.hurt_monster(s.world.monsters[0], 9, s.world.heroes[0].pos, 0, "blade")
	_steps(s, 1100)
	check(not s.world.monsters[1].is_alive(), "it took its friend along")
	var rows: Array = ["####################", "#........#.........#", "#........+.........#", "#........+.........#", "#........#.........#", "####################"]
	s = _scene([["knight", 3, 2]], [["goblin", 14, 2, 0]], ["explosive_entry"], rows)
	s.orders.set_door_act(0, 0, Waypoint.KICK)
	s.world.heroes[0].plan.start().hold = -1
	_steps(s, 4000)
	check(not s.world.monsters[0].is_alive(), "bang goes the goblin")
	same(s.world.heroes[0].health, 8, "and the knight is fine")


func test_gear() -> void:
	var s := _scene([["wizard", 3, 3]], [["skeleton", 5, 3, 180]], ["war_hammer"])
	same([s.world.heroes[0].weapon_kind(), s.world.heroes[0].damage(), s.world.heroes[0].is_ranged()], ["blunt", 3, false], "a wizard with a hammer")
	s.world.heroes[0].give(Card.find("turtle_shell"))
	same([s.world.heroes[0].max_armour(), s.world.heroes[0].stat("speed_pct")], [3, -10], "in a shell")
	s = _scene([["knight", 3, 3]], [["goblin", 5, 3, 180]], ["frying_pan", "gas_mask"])
	s.world.monsters[0].stun_ms = 0
	_hit(s)
	check(s.world.monsters[0].stun_ms >= 500, "bonk")
	var spot := s.world.ground.at(s.world.heroes[0].pos)
	s.world.ground.place_cloud(s.world, spot, Ground.GAS)
	_steps(s, 3000)
	same(s.world.heroes[0].health, 8, "breathing easily")


func test_soft_shoes_and_locks() -> void:
	var s := _scene([["knight", 3, 3]], [], ["soft_shoes", "open_sesame"])
	same(s.world.heroes[0].step_noise_mm(Waypoint.RUN) * 2, Tuning.shared().step_noise_mm[Waypoint.RUN], "half as loud")
	check(s.world.heroes[0].picks_locks(), "and good with locks")


func test_bosses_shake_things_off() -> void:
	var s := _scene([["knight", 3, 3]], [["dragon", 20, 3, 180], ["goblin", 26, 3, 180]])
	for m in s.world.monsters:
		m.stun_ms = 1500
	_steps(s, 600)
	same(s.world.monsters[0].stun_ms, 0, "the dragon is over it")
	check(s.world.monsters[1].stun_ms > 0, "the goblin isn't")
