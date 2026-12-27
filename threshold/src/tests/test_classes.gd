extends TestCase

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


func _scene(heroes: Array, monsters: Array = [], facing: int = 0, more: Dictionary = {}) -> Session:
	var rows := ROWS.duplicate()
	var kinds: Array = []
	for n in heroes.size():
		var row: String = rows[heroes[n][2]]
		rows[heroes[n][2]] = row.substr(0, heroes[n][1]) + str(n + 1) + row.substr(heroes[n][1] + 1)
		kinds.append(heroes[n][0])
	if more.get("iron", false):
		rows[7] = (rows[7] as String).replace("+", "=")
	var data := {"rows": rows, "start_facing_deg": facing, "heroes": kinds, "monsters": monsters}
	data.merge(more)
	return Session.new(FloorMap.new(data))


func _steps(s: Session, ms: int) -> Array[Dictionary]:
	var all: Array[Dictionary] = []
	for n in ms / 50:
		s.world.step()
		all.append_array(s.world.events)
	return all


func _happened(events: Array[Dictionary], kind: String) -> bool:
	return events.any(func(e: Dictionary) -> bool: return e["kind"] == kind)


func test_shield_wall() -> void:
	var s := _scene([["knight", 5, 3]], [["archer", 15, 3, 180]])
	var knight := s.world.heroes[0]
	_steps(s, 4000)
	same(knight.health, 8, "arrows bounce off")
	same(knight.armour, 3, "without touching his armour")
	s.world.hurt_hero(knight, 2, "a test", knight.pos + Vector2i(-1000, 0))
	same(knight.health, 6, "not from behind")
	draw(s, 0, [knight.pos + Vector2i(3000, 0)])
	s.world.step()
	s.world.hurt_hero(knight, 2, "a test", knight.pos + Vector2i(1000, 0))
	same([knight.health, knight.armour], [6, 1], "walking, his armour takes it")


func test_shield_wall_covers_the_people_behind() -> void:
	var s := _scene([["knight", 6, 3], ["wizard", 4, 3]], [["archer", 16, 3, 180]])
	s.world.heroes[0].plan.start().hold = Waypoint.SUN
	s.world.heroes[1].plan.start().hold = Waypoint.SUN
	s.world.monsters[0].target = 1
	same(s.world.who_gets_hit(s.world.monsters[0].pos, s.world.heroes[1]), s.world.heroes[0], "the knight is in the way")
	same(s.world.who_gets_hit(s.world.monsters[0].pos + Vector2i(0, -40000), s.world.heroes[1]), s.world.heroes[1], "but only from in front")


func test_armour_comes_back_after_a_fight() -> void:
	var s := _scene([["cleric", 5, 3]], [["goblin", 7, 3, 180]])
	var cleric := s.world.heroes[0]
	Brain.alarm(s.world.monsters[0], cleric.pos)
	_steps(s, 50)
	s.world.hurt_hero(cleric, 1, "a test", cleric.pos + Vector2i(1000, 0))
	same([cleric.armour, cleric.health], [0, 6], "armour first")
	cleric.held("holy_water").uses_left = 0
	cleric.held("heal").uses_left = 1
	s.world.hurt_monster(s.world.monsters[0], 9, cleric.pos, 0)
	check(_happened(_steps(s, 100), World.FIGHT_OVER), "the fight ends")
	same([cleric.armour, cleric.held("holy_water").uses_left, cleric.held("heal").uses_left], [1, 1, 1], "armour and fight abilities come back, floor ones don't")


func test_shield_bash() -> void:
	var s := _scene([["knight", 5, 3]], [["orc", 8, 3, 180]])
	s.world.heroes[0].plan.start().hold = Waypoint.SUN
	var from := s.world.monsters[0].pos.x
	s.orders.set_cast(0, 0, "shield_bash", s.world.heroes[0].pos + Vector2i(1000, 0))
	_steps(s, 600)
	check(absi(s.world.monsters[0].pos.x - from - 3000) < 250, "back 3 m: %d" % (s.world.monsters[0].pos.x - from))
	check(s.world.monsters[0].stun_ms > 0, "and dazed")
	same(s.world.heroes[0].held("shield_bash").uses_left, 0, "used up")


func test_backstab() -> void:
	var s := _scene([["rogue", 5, 3]], [["orc", 7, 3, 0]])
	var orc := s.world.monsters[0]
	same(s.world.blow_damage(s.world.heroes[0], orc), 4, "hasn't noticed")
	Brain.alarm(orc, orc.pos + Vector2i(1000, 0))
	same(s.world.blow_damage(s.world.heroes[0], orc), 4, "from behind")
	orc.facing = 1800
	same(s.world.blow_damage(s.world.heroes[0], orc), 2, "face to face")


func test_sneak() -> void:
	for sneaks: bool in [false, true]:
		var s := _scene([["rogue", 5, 3]], [["goblin", 12, 3, 0]])
		s.world.heroes[0].plan.start().hold = Waypoint.SUN
		s.world.heroes[0].plan.start().move = Waypoint.CREEP
		s.world.heroes[0].pos.x += 1500
		s.world.heroes[0].plan.nodes[0].pos = s.world.heroes[0].pos
		if sneaks:
			s.orders.set_cast(0, 0, "sneak", Vector2i.ZERO)
		_steps(s, 200)
		s.world.monsters[0].facing = 1800
		s.world.monsters[0].home_facing = 1800
		_steps(s, 1000)
		same(s.world.monsters[0].state == Monster.ALERT, not sneaks, "sneaking %s" % sneaks)


func test_oil_and_fireball() -> void:
	var s := _scene([["rogue", 5, 3], ["wizard", 5, 5]], [["goblin", 16, 3, 0], ["goblin", 17, 4, 0], ["orc", 16, 5, 0]])
	for hero in s.world.heroes:
		hero.plan.start().hold = Waypoint.STAR
	var at := Vector2i(8300, 2000)
	s.orders.set_cast(0, 0, "oil_flask", at)
	s.world.heroes[1].plan.start().wait = Waypoint.SIGNAL
	s.orders.set_cast(1, 0, "fireball", at)
	_steps(s, 1000)
	check(s.world.ground.surface.count(Ground.OIL) >= 10, "a puddle")
	check(s.world.monsters[0].oily_ms > 0, "with an oily goblin in it")
	s.world.give_signal(Waypoint.SUN)
	_steps(s, 3000)
	same(s.world.monsters_left(), 0, "nothing left of them")
	check(s.world.ground.surface.count(Ground.FIRE) > 20, "everything's alight")


func test_your_own_fireball_doesnt_care() -> void:
	var s := _scene([["wizard", 5, 3], ["rogue", 12, 3]])
	s.orders.set_cast(0, 0, "fireball", s.world.heroes[1].pos)
	var events := _steps(s, 3500)
	check(not s.world.heroes[1].is_alive() or s.world.heroes[1].health <= 2, "hurts the rogue")
	check(events.any(func(e: Dictionary) -> bool: return e["kind"] == World.HIT and e.get("hero", -1) == 1), "says so")


func test_fireball_stops_at_a_shut_door() -> void:
	var s := _scene([["wizard", 14, 11]], [], 270)
	var lands := Powers.landing(s.world, s.world.heroes[0].pos, Vector2i(7250, 1500), 9000)
	check(lands.y > 4000, "goes off on this side: %s" % lands)
	s.world.open_door(s.map.doors[0], Waypoint.OPEN, 0, false)
	same(Powers.landing(s.world, s.world.heroes[0].pos, Vector2i(7250, 1500), 9000), Vector2i(7250, 1500), "or sails through")


func test_lightning_bolt() -> void:
	var s := _scene([["wizard", 5, 3]], [["goblin", 9, 3, 0], ["goblin", 13, 3, 0], ["goblin", 13, 6, 0]])
	s.world.heroes[0].plan.start().hold = Waypoint.STAR
	s.orders.set_cast(0, 0, "lightning_bolt", Vector2i(6000, s.world.heroes[0].pos.y))
	_steps(s, 500)
	same(s.world.monsters.map(func(m: Monster) -> bool: return m.stun_ms > 0), [true, true, false], "everyone in the line")


func test_water_then_lightning() -> void:
	var s := _scene([["cleric", 5, 5], ["wizard", 5, 3]], [["goblin", 14, 3, 0], ["goblin", 15, 4, 0]])
	for hero in s.world.heroes:
		hero.plan.start().hold = Waypoint.STAR
	s.world.heroes[1].plan.start().wait = Waypoint.SECONDS
	s.world.heroes[1].plan.start().wait_ms = 600
	s.orders.set_cast(0, 0, "holy_water", Vector2i(7400, 1900))
	s.orders.set_cast(1, 0, "lightning_bolt", Vector2i(7400, 1750))
	_steps(s, 1200)
	check(s.world.monsters.all(func(m: Monster) -> bool: return m.stun_ms > 700), "both stunned for longer")


func test_heal() -> void:
	var s := _scene([["cleric", 5, 3], ["wizard", 8, 3]])
	s.world.heroes[1].health = 2
	s.orders.set_cast(0, 0, "heal", Vector2i.ZERO, 1)
	_steps(s, 700)
	same(s.world.heroes[1].health, 4, "3 back, but no more than they started with")
	same(s.world.heroes[0].held("heal").uses_left, 3, "one used")
	s.world.heroes[1].pos = Vector2i(13500, 5000)
	s.orders.set_cast(0, 0, "heal", Vector2i.ZERO, 1)
	check(_happened(_steps(s, 700), World.FAILED), "too far")
	same(s.world.heroes[0].held("heal").uses_left, 3, "so not used up")


func test_holy_water_hurts_the_undead() -> void:
	var s := _scene([["cleric", 5, 3]], [["goblin", 12, 3, 0]])
	s.world.heroes[0].plan.start().hold = Waypoint.STAR
	s.orders.set_cast(0, 0, "holy_water", s.world.monsters[0].pos)
	_steps(s, 500)
	same(s.world.monsters[0].health, 3, "goblins only get wet")
	check(s.world.monsters[0].wet_ms > 0, "wet")


func test_locks() -> void:
	var s := _scene([["knight", 14, 9], ["rogue", 12, 9]], [], 270, {"locked": [0]})
	draw(s, 0, [Vector2i(7500, 4000), Vector2i(7500, 2000)])
	run_out(s)
	same(s.world.door_open[0], 0, "a knight can't walk through")
	check(s.world.heroes[0].pos.y > 4000 and not s.world.heroes[0].plan.has_path(), "and gives up there")
	s.world.heroes[0].pos.x += 3000
	s.world.heroes[0].plan = Plan.standing(s.world.heroes[0].pos)
	s.orders.set_door_act(1, 0, Waypoint.PICK)
	var before := s.world.tick
	run_out(s)
	same(s.world.door_open[0], 1, "a rogue can pick it")
	check(s.world.tick - before >= 80, "in 4 s or more")


func test_iron_doors_cant_be_kicked() -> void:
	var s := _scene([["knight", 14, 9]], [], 270, {"iron": true})
	s.orders.set_door_act(0, 0, Waypoint.KICK)
	run_out(s)
	same(s.world.door_open[0], 0, "still shut")
	s.orders.set_door_act(0, 0, Waypoint.BLAST)
	run_out(s)
	s.give_signal(Waypoint.SUN)
	same(s.world.door_gone[0], 1, "but it can be blown up")


func test_planning_counts_uses() -> void:
	var s := _scene([["wizard", 5, 3]])
	draw(s, 0, [Vector2i(6000, 1750)])
	s.orders.set_cast(0, 0, "fireball", Vector2i(9000, 1750))
	same(s.orders.uses_to_plan(0, "fireball"), 0, "the only one is planned")
	s.orders.undo()
	same(s.orders.uses_to_plan(0, "fireball"), 1, "undo gives it back")


func test_preview_shows_casting() -> void:
	var s := _scene([["wizard", 5, 3]])
	draw(s, 0, [Vector2i(5000, 1750)])
	s.orders.set_cast(0, last_id(s, 0), "fireball", Vector2i(9000, 1750))
	var p := Preview.of(s.world)
	var casts := p.events.filter(func(e: Dictionary) -> bool: return e["kind"] == Preview.CAST)
	same(casts.size(), 1, "one spell")
	same(s.world.ground.surface.count(Ground.FIRE), 0, "nothing really burns")
	_steps(s, 2000)
	same(s.world.heroes[0].held("fireball").uses_left, 0, "until it's run")
