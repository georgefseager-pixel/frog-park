extends TestCase
## The 24 loot cards, one at a time and then the combinations worth looking forward to.

const ROWS: Array = [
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


func _scene(heroes: Array, monsters: Array = [], facing: int = 0, rows: Array = ROWS) -> Session:
	rows = rows.duplicate()
	var kinds: Array = []
	for n in heroes.size():
		var row: String = rows[heroes[n][2]]
		rows[heroes[n][2]] = row.substr(0, heroes[n][1]) + str(n + 1) + row.substr(heroes[n][1] + 1)
		kinds.append(heroes[n][0])
	return Session.new(FloorMap.new({"rows": rows, "start_facing_deg": facing, "heroes": kinds, "monsters": monsters}))


func _give(h: Hero, cards: Array) -> void:
	for id: String in cards:
		h.give(Card.find(id))


func _steps(s: Session, ms: int) -> Array[Dictionary]:
	var all: Array[Dictionary] = []
	for n in ms / 50:
		s.world.step()
		all.append_array(s.world.events)
	return all


func _use(s: Session, hero: int, card: String, at: Vector2i = Vector2i.ZERO) -> Array[Dictionary]:
	s.orders.set_cast(hero, 0, card, at)
	# Nobody fights while a card is being tried, so only the card counts.
	for h in s.world.heroes:
		h.plan.start().hold = Waypoint.STAR
	return _steps(s, Card.find(card).cast_ms + 50)


func _mm(x: int, y: int) -> Vector2i:
	return Vector2i(x * 500 + 250, y * 500 + 250)


func _paint(s: Session, kind: int, x0: int, y0: int, x1: int, y1: int) -> void:
	for y in range(y0, y1 + 1):
		for x in range(x0, x1 + 1):
			s.world.ground.place(s.world, y * s.map.w + x, kind, 0, -1, 600000)


func test_there_are_24() -> void:
	var count := Card.loot("common").size() + Card.loot("rare").size() + Card.loot("epic").size()
	same(count, 24, "cards")
	for id in Card.all():
		check(Card.find(id).text != "" and Card.find(id).icon != &"", "%s has words and a picture" % id)


func test_blink() -> void:
	var s := _scene([["wizard", 5, 3]])
	_give(s.world.heroes[0], ["blink"])
	_use(s, 0, "blink", _mm(20, 3))
	same(s.world.heroes[0].pos, _mm(13, 3), "4 m and no more")
	_give(s.world.heroes[0], ["blink"])
	s.world.heroes[0].plan = Plan.standing(s.world.heroes[0].pos)
	_use(s, 0, "blink", _mm(13, 10))
	check(s.map.room_of(s.world.heroes[0].pos) == s.map.room_of(_mm(5, 3)), "not through a wall")


func test_trade_places() -> void:
	var s := _scene([["wizard", 5, 3], ["knight", 5, 6]], [["archer", 15, 3, 0]])
	_give(s.world.heroes[0], ["trade_places", "trade_places"])
	_use(s, 0, "trade_places", _mm(15, 3))
	same([s.world.heroes[0].pos, s.world.monsters[0].pos], [_mm(15, 3), _mm(5, 3)], "with an enemy")
	s.world.heroes[1].facing = 0
	s.world.monsters[0].health = 0
	_use(s, 0, "trade_places", _mm(5, 6))
	same(s.world.heroes[1].pos, _mm(15, 3), "with a friend")


func test_chain_lightning() -> void:
	var s := _scene([["wizard", 3, 3]], [["orc", 10, 3, 0], ["orc", 14, 3, 0], ["orc", 18, 3, 0], ["orc", 22, 3, 0], ["orc", 26, 3, 0]])
	_give(s.world.heroes[0], ["chain_lightning"])
	_use(s, 0, "chain_lightning", _mm(10, 3))
	same(s.world.monsters.map(func(m: Monster) -> int: return m.kind.health - m.health), [1, 1, 1, 1, 0], "one and three more")
	s = _scene([["wizard", 3, 3]], [["orc", 10, 3, 0], ["orc", 14, 3, 0], ["orc", 18, 3, 0], ["orc", 22, 3, 0], ["orc", 26, 3, 0]])
	_give(s.world.heroes[0], ["chain_lightning"])
	Conditions.wet(s.world.monsters[1])
	_use(s, 0, "chain_lightning", _mm(10, 3))
	same(s.world.monsters[4].kind.health - s.world.monsters[4].health, 1, "a wet one is free")


func test_grease_bomb() -> void:
	var s := _scene([["rogue", 3, 3]])
	_give(s.world.heroes[0], ["grease_bomb"])
	_use(s, 0, "grease_bomb", _mm(12, 3))
	check(s.world.ground.surface.count(Ground.OIL) >= 25, "a big puddle")


func test_frost_nova() -> void:
	var s := _scene([["wizard", 10, 3]], [["orc", 13, 3, 0], ["orc", 8, 3, 0]])
	_give(s.world.heroes[0], ["frost_nova"])
	Conditions.wet(s.world.monsters[0])
	_use(s, 0, "frost_nova")
	check(s.world.monsters[0].frozen_ms > 0, "wet freezes")
	check(s.world.monsters[1].slow_ms > 0 and s.world.monsters[1].frozen_ms == 0, "dry slows down")
	check(s.world.heroes[0].slow_ms == 0, "but not the caster")


func test_whirlwind() -> void:
	var s := _scene([["knight", 10, 3], ["rogue", 12, 3]], [["goblin", 7, 3, 180]])
	_give(s.world.heroes[0], ["whirlwind"])
	_use(s, 0, "whirlwind")
	_steps(s, 400)
	check(s.world.monsters[0].pos.x < _mm(3, 3).x, "goblin thrown back")
	check(s.world.heroes[1].pos.x > _mm(16, 3).x, "and so is a friend")


func test_toad_hex() -> void:
	var s := _scene([["wizard", 5, 3]], [["orc", 9, 3, 180]])
	_give(s.world.heroes[0], ["toad_hex"])
	_use(s, 0, "toad_hex", _mm(9, 3))
	var before := s.world.heroes[0].health
	_steps(s, 3500)
	same(s.world.heroes[0].health, before, "toads don't hit people")
	check(s.world.monsters[0].toad_ms > 0, "still a toad")
	_steps(s, 500)
	same(s.world.monsters[0].toad_ms, 0, "and then it isn't")


func test_emergency_chicken() -> void:
	var s := _scene([["cleric", 5, 3]], [["goblin", 16, 3, 180], ["orc", 26, 5, 0]])
	_give(s.world.heroes[0], ["emergency_chicken"])
	Brain.alarm(s.world.monsters[0], s.world.heroes[0].pos)
	_use(s, 0, "emergency_chicken", _mm(16, 5))
	same(s.world.chickens.size(), 1, "a chicken")
	var hurt := false
	for n in 60:
		s.world.step()
		hurt = hurt or s.world.heroes[0].health < 6
	check(not hurt, "nobody bothers the cleric")
	check(FloorMap.length(s.world.monsters[0].pos - _mm(16, 3)) > 500 and s.world.monsters[0].target < 0, "the goblin went after it")
	_steps(s, 8000)
	same(s.world.chickens.size(), 0, "it doesn't last")


func test_hot_feet() -> void:
	var s := _scene([["rogue", 3, 3]])
	_give(s.world.heroes[0], ["hot_feet"])
	draw(s, 0, [_mm(20, 3)])
	s.orders.set_move(0, 0, Waypoint.WALK)
	_steps(s, 1000)
	same(s.world.ground.surface.count(Ground.FIRE), 0, "walking doesn't")
	s.orders.set_move(0, 0, Waypoint.RUN)
	_steps(s, 1000)
	check(s.world.ground.surface.count(Ground.FIRE) >= 6, "running does")
	same(s.world.heroes[0].health, 5, "it's behind them")


func test_fireproof() -> void:
	var s := _scene([["rogue", 3, 3], ["rogue", 3, 5]])
	_give(s.world.heroes[0], ["fireproof", "fireproof"])
	s.world.heroes[0].health = 3
	_paint(s, Ground.FIRE, 1, 1, 6, 6)
	_steps(s, 2100)
	same(s.world.heroes[0].health, 4, "two copies heal")
	check(s.world.heroes[1].health < 5, "it's real fire")


func test_leaky_flask() -> void:
	var s := _scene([["rogue", 5, 3]])
	_give(s.world.heroes[0], ["leaky_flask"])
	s.world.hurt_hero(s.world.heroes[0], 1, "a test", _mm(8, 3))
	check(s.world.ground.surface.count(Ground.OIL) >= 5, "oil")


func test_lightning_rod() -> void:
	var s := _scene([["wizard", 3, 3], ["knight", 10, 3]], [["orc", 14, 5, 0]])
	_give(s.world.heroes[1], ["lightning_rod"])
	_use(s, 0, "lightning_bolt", _mm(12, 3))
	same([s.world.heroes[1].health, s.world.heroes[1].armour, s.world.heroes[1].stun_ms], [8, 3, 0], "no harm done")
	same(s.world.monsters[0].health, 3, "the orc got it")


func test_poison_drinker() -> void:
	var s := _scene([["rogue", 3, 3]])
	_give(s.world.heroes[0], ["poison_drinker"])
	s.world.heroes[0].health = 1
	Conditions.poison(s.world, s.world.heroes[0], 6000)
	_steps(s, 6000)
	same(s.world.heroes[0].health, 4, "three sips")


func test_shatter() -> void:
	var s := _scene([["rogue", 5, 3]], [["orc", 7, 3, 0]])
	_give(s.world.heroes[0], ["shatter"])
	s.world.monsters[0].frozen_ms = 3000
	_steps(s, 500)
	check(not s.world.monsters[0].is_alive(), "in pieces")
	check(s.world.ground.surface.count(Ground.ICE) > 0, "ice")


func test_fog_eyes() -> void:
	var s := _scene([["wizard", 3, 3], ["wizard", 3, 5]], [["orc", 12, 4, 0]])
	for y in range(1, 7):
		for x in range(6, 10):
			s.world.ground.place_cloud(s.world, y * s.map.w + x, Ground.SMOKE)
	s.world.step()
	check(not s.world.monsters[0].in_view, "smoke hides it")
	_give(s.world.heroes[1], ["fog_eyes"])
	s.world.step()
	check(s.world.monsters[0].in_view, "not from everybody")


func _at_the_door(cards: Array, monsters: Array = []) -> Session:
	var s := _scene([["knight", 14, 6]], monsters, 90)
	_give(s.world.heroes[0], cards)
	s.world.heroes[0].pos = s.map.doors[0].front
	s.world.heroes[0].plan = Plan.standing(s.map.doors[0].front)
	return s


func test_heavy_boots() -> void:
	var s := _at_the_door(["heavy_boots"], [["orc", 14, 10, 90]])
	var was := s.world.monsters[0].pos
	s.orders.set_door_act(0, 0, Waypoint.KICK)
	_steps(s, 900)
	check(s.world.monsters[0].pos.y > was.y, "blown back")


func test_spellkick() -> void:
	var s := _at_the_door(["grease_bomb", "spellkick"])
	s.world.heroes[0].last_spell = "grease_bomb"
	s.orders.set_door_act(0, 0, Waypoint.KICK)
	_steps(s, 500)
	check(s.world.ground.surface.count(Ground.OIL) >= 15, "through the door")
	same(s.world.heroes[0].held("grease_bomb").uses_left, 1, "for free")
	same(s.world.heroes[0].held("spellkick").uses_left, 0, "once")


func test_echo() -> void:
	var s := _scene([["wizard", 3, 3]], [["orc", 14, 3, 0]])
	_give(s.world.heroes[0], ["echo"])
	s.orders.set_hold(0, 0, Waypoint.STAR)
	s.orders.set_wait_signal(0, 0, Waypoint.SUN)
	s.orders.set_cast(0, 0, "lightning_bolt", _mm(14, 3))
	_steps(s, 300)
	same(s.world.monsters[0].health, 5, "waiting")
	s.world.give_signal(Waypoint.SUN)
	var events := _steps(s, 1500)
	same(events.filter(func(e: Dictionary) -> bool: return e["kind"] == World.CAST).size(), 2, "twice")
	# Without a signal it's only once.
	s = _scene([["wizard", 3, 3]], [["orc", 14, 3, 0]])
	_give(s.world.heroes[0], ["echo"])
	s.orders.set_cast(0, 0, "lightning_bolt", _mm(14, 3))
	events = _steps(s, 1500)
	same(events.filter(func(e: Dictionary) -> bool: return e["kind"] == World.CAST).size(), 1, "once")


func test_patient_shot() -> void:
	for wait: int in [0, 1100, 9000]:
		var s := _scene([["wizard", 3, 3]], [["orc", 14, 3, 0]])
		_give(s.world.heroes[0], ["patient_shot"])
		s.world.heroes[0].still_ms = wait
		same(s.world.blow_damage(s.world.heroes[0], s.world.monsters[0]), 1 + mini(wait / 1000, 3), "after %d" % wait)


func test_bigger_boom() -> void:
	var s := _scene([["wizard", 3, 3]], [["orc", 14, 3, 0], ["orc", 19, 3, 0]])
	_give(s.world.heroes[0], ["bigger_boom"])
	var hits := _use(s, 0, "fireball", _mm(14, 3)).filter(func(e: Dictionary) -> bool: return e["kind"] == World.HIT and e["amount"] == 4)
	same(hits.size(), 2, "4 damage, 3 m")


func test_glass_cannon() -> void:
	var s := _scene([["wizard", 3, 3]], [["orc", 14, 3, 0]])
	_give(s.world.heroes[0], ["glass_cannon"])
	same(s.world.heroes[0].health, 2, "fragile")
	_use(s, 0, "fireball", _mm(14, 3))
	check(not s.world.monsters[0].is_alive(), "6 damage")


func test_bouncing_bow() -> void:
	var rows := ROWS.duplicate()
	for y in [3, 4, 5, 6]:
		rows[y] = "#..............#.............#"
	var s := _scene([["knight", 11, 5], ["rogue", 14, 1]], [["archer", 19, 5, 0]], 0, rows)
	s.world.step()
	_give(s.world.heroes[0], ["bouncing_bow"])
	s.world.monsters[0].in_view = true
	var off := Bounce.find(s.map, s.world.blocks_way, s.world.heroes[0].pos, s.world.monsters[0].pos, 9000)
	check(off != Bounce.NONE, "a way round")
	s.world.tick = 0
	s.world._shoot_round_corners(s.world.heroes[0])
	same(s.world.monsters[0].health, 0, "got it")


func test_soggy_cloak() -> void:
	var s := _scene([["rogue", 3, 3]])
	_give(s.world.heroes[0], ["soggy_cloak"])
	_steps(s, 9000)
	check(s.world.heroes[0].wet_ms > 0, "always wet")
	_give(s.world.heroes[0], ["soggy_cloak"])
	same(s.world.heroes[0].armour, 1, "a second one is padded")


func test_a_door() -> void:
	var s := _scene([["rogue", 3, 3]])
	var h := s.world.heroes[0]
	_give(h, ["a_door"])
	for n in 3:
		s.world.hurt_hero(h, 2, "a test", _mm(6, 3))
	same(h.health, 5, "three hits")
	s.world.hurt_hero(h, 2, "a test", _mm(6, 3))
	same(h.health, 3, "then it's firewood")
	h.refill("fight")
	s.world.hurt_hero(h, 1, "a test", _mm(1, 3))
	same(h.health, 2, "nothing from behind")


# --- Limits ---------------------------------------------------------------------------------

func test_bar_holds_four() -> void:
	var s := _scene([["wizard", 3, 3]])
	var h := s.world.heroes[0]
	_give(h, ["blink", "toad_hex", "whirlwind"])
	same(h.bar().size(), 4, "on the bar")
	check(h.held("whirlwind").is_spare, "the fifth waits")


func test_gear_replaces_gear() -> void:
	var h := _scene([["wizard", 3, 3]]).world.heroes[0]
	h.give(Card.find("soggy_cloak"))
	h.give(Card.find("bouncing_bow"))
	same(h.give(Card.find("a_door")).id, "soggy_cloak", "worn things swap")
	check(h.held("bouncing_bow") != null, "the bow stays")


func test_duplicates() -> void:
	var h := _scene([["wizard", 3, 3]]).world.heroes[0]
	h.give(Card.find("blink"))
	h.give(Card.find("blink"))
	same([h.held("blink").copies, h.held("blink").uses_left], [2, 2], "two uses")
	same(h.cards.filter(func(c: HeldCard) -> bool: return c.card.id == "blink").size(), 1, "one card")


# --- Section 10's combinations ----------------------------------------------------------------

func test_combo_leaky_fireproof_hot_feet() -> void:
	var s := _scene([["rogue", 3, 3]], [["orc", 14, 5, 0]])
	var h := s.world.heroes[0]
	_give(h, ["leaky_flask", "fireproof", "hot_feet"])
	draw(s, 0, [_mm(20, 3)])
	s.orders.set_move(0, 0, Waypoint.RUN)
	_steps(s, 500)
	s.world.hurt_hero(h, 1, "a test", _mm(20, 3))
	_steps(s, 1000)
	check(s.world.ground.surface.count(Ground.FIRE) > 10, "spilled, lit")
	same(h.health, 4, "and doesn't mind")


func test_combo_soggy_rod_wizard() -> void:
	var s := _scene([["wizard", 3, 3], ["knight", 10, 3]], [["orc", 14, 5, 0]])
	_give(s.world.heroes[1], ["soggy_cloak", "lightning_rod"])
	_steps(s, 100)
	_use(s, 0, "lightning_bolt", _mm(12, 3))
	same(s.world.heroes[1].health, 8, "the knight is fine")
	same(s.world.monsters[0].health, 1, "a wet rod hits twice as hard")


func test_combo_spellkick_echo_fireball() -> void:
	var s := _at_the_door(["fireball", "spellkick", "echo"], [["orc", 14, 11, 90]])
	s.world.heroes[0].last_spell = "fireball"
	s.orders.set_wait_signal(0, 0, Waypoint.SUN)
	s.orders.set_door_act(0, 0, Waypoint.KICK)
	s.world.give_signal(Waypoint.SUN)
	var events := _steps(s, 2000)
	same(events.filter(func(e: Dictionary) -> bool: return e["kind"] == World.CAST and e["card"] == "fireball").size(), 2, "one kick, two fireballs")
	same(s.world.heroes[0].held("fireball").uses_left, 1, "both free")


func test_combo_boots_drinker_puddle() -> void:
	var s := _at_the_door(["heavy_boots", "poison_drinker"])
	var h := s.world.heroes[0]
	h.health = 3
	_paint(s, Ground.POISON, 12, 8, 17, 10)
	s.orders.set_door_act(0, 0, Waypoint.KICK)
	_steps(s, 600)
	check(s.world.ground.cloud.count(Ground.GAS) > 6, "a room full of gas")
	draw(s, 0, [_mm(14, 9)])
	_steps(s, 6000)
	check(h.health > 3, "then he strolls in and heals")


func test_combo_soggy_enemies_nova_shatter() -> void:
	var s := _scene([["wizard", 10, 3]], [["orc", 13, 3, 0], ["orc", 10, 5, 0]])
	_give(s.world.heroes[0], ["frost_nova", "shatter"])
	for m in s.world.monsters:
		Conditions.wet(m)
	_use(s, 0, "frost_nova")
	s.world.heroes[0].plan.start().hold = Waypoint.FREE
	_steps(s, 2500)
	same(s.world.monsters_left(), 0, "freeze the room, then break it")


func test_combo_glass_fog_steam() -> void:
	var s := _scene([["wizard", 5, 3]], [["archer", 14, 3, 180]])
	_give(s.world.heroes[0], ["glass_cannon", "fog_eyes"])
	for y in range(1, 7):
		for x in range(8, 11):
			s.world.ground.place_cloud(s.world, y * s.map.w + x, Ground.STEAM)
	_steps(s, 700)
	same(s.world.monsters[0].is_alive(), false, "killed from nowhere")
	same(s.world.heroes[0].health, 2, "never touched")


func test_the_king_goes_round_behind() -> void:
	var rows: Array = [
		"##############################",
		"#.........#.........#........#",
		"#.........#.........#........#",
		"#.........+.........+........#",
		"#.........+.........+........#",
		"#.........#.........#........#",
		"#.........#.........#........#",
		"####++###########++#####++####",
		"#............................#",
		"#............................#",
		"#............................#",
		"##############################"]
	var s := _scene([["knight", 4, 3], ["cleric", 4, 5]], [["king", 15, 2, 90]], 0, rows)
	for d in s.map.doors:
		if d.centre.y > _mm(0, 6).y or d.centre.x < _mm(12, 0).x:
			s.world.open_door(d, Waypoint.OPEN, 0, false)
	Brain.alarm(s.world.monsters[0], s.world.heroes[0].pos)
	var most_south := 0
	for n in 200:
		s.world.step()
		for m in s.world.monsters.slice(1):
			most_south = maxi(most_south, m.pos.y)
	check(s.world.monsters.size() > 1, "he called")
	check(most_south > _mm(0, 7).y, "they went the long way round")
	var shut := _scene([["knight", 4, 3], ["cleric", 4, 5]], [["king", 15, 2, 90]], 0, rows)
	same(Flank.route(shut.world, _mm(15, 2), _mm(4, 3)).size(), 0, "with every door shut there's no way round")
