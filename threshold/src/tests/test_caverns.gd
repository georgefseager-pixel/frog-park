extends TestCase
## The Fire Caverns and what lives in them, and the dragon.

const HALL: Array = ["##############################", "#............................#", "#............................#", "#.1..........................#", "#.2..........................#", "#............................#", "#............................#", "##############################"]


func _scene(monsters: Array, rows: Array = HALL, party: Array = ["knight", "wizard"]) -> Session:
	var s := Session.new(FloorMap.new({"heroes": party, "start_facing_deg": 0, "monsters": monsters, "rows": rows}))
	for hero in s.world.heroes:
		hero.plan.start().hold = Waypoint.SUN
	return s


func _steps(s: Session, ms: int) -> Array:
	var seen: Array = []
	for n in ms / 50:
		s.world.step()
		for e in s.world.events:
			seen.append(e["kind"])
	return seen


# --- Lava ----------------------------------------------------------------------------------

const RIVER: Array = ["####################", "#........LL........#", "#.1......LL........#", "#.2......LL........#", "#........LL........#", "#..................#", "####################"]


func test_lava_stops_feet_but_not_eyes() -> void:
	var s := _scene([["goblin", 15, 2, 0]], RIVER)
	var over := Vector2i(6250, 1250)
	check(not s.map.can_stand(Vector2i(4750, 1250)), "nobody stands in it")
	check(Sight.clear_line(s.map, s.world.blocks_way, s.world.heroes[0].pos, over), "but it can be seen and shot across")
	var way := s.nav.route(s.world.heroes[0].pos, over)
	check(way.size() > 1, "the way goes round")
	draw(s, 0, [over])
	var last := s.world.heroes[0].pos
	for p in s.orders.plan_of(0).nodes:
		check(s.map.misses_walls(last, p.pos, 190), "drawn round it too")
		last = p.pos


func test_pushed_into_lava() -> void:
	var s := _scene([["orc", 7, 2, 0]], RIVER)
	var orc := s.world.monsters[0]
	s.world.push(orc, Vector2i(1000, 0), 3000, 0)
	var seen := _steps(s, 1000)
	check(seen.has(World.SINGED), "in it goes")
	same(orc.health, orc.kind.health - Tuning.i("ground", "lava_damage"), "and gets burned")
	check(s.map.can_stand(orc.pos), "and climbs back out")


func test_lava_lights_oil_and_boils_water() -> void:
	var s := _scene([["goblin", 17, 5, 0]], RIVER)
	var g := s.world.ground
	var by := g.at(Vector2i(4250, 1250))
	g.place(s.world, by, Ground.OIL)
	_steps(s, 1500)
	same(g.surface[by], Ground.FIRE, "oil beside it burns")
	var on := g.at(Vector2i(4750, 1750))
	g.hit(s.world, [on], "water", g.new_chain(), -1, true)
	same(g.cloud[on], Ground.STEAM, "water boils")
	same(g.surface[on], Ground.BARE, "and doesn't put it out")


# --- Imps and golems --------------------------------------------------------------------------

func test_an_imp_sets_fire_to_the_floor() -> void:
	var s := _scene([["imp", 12, 4, 180]])
	var wizard := s.world.heroes[1]
	wizard.health = 50
	var g := s.world.ground
	var lit := false
	for n in 100:
		s.world.step()
		lit = lit or g.surface[g.at(wizard.pos)] == Ground.FIRE
	check(lit, "under the wizard")


func test_an_imp_goes_off_after_it_dies() -> void:
	var s := _scene([["imp", 12, 4, 180], ["goblin", 14, 4, 0]])
	var imp := s.world.monsters[0]
	s.world.hurt_monster(imp, 9, imp.pos, -1, "blade")
	same(s.world.ground.fuses(s.world).size(), 1, "it fizzes first")
	var soon := _steps(s, 800)
	check(not soon.has(World.EXPLOSION), "not yet")
	check(_steps(s, 200).has(World.EXPLOSION), "bang")
	check(not s.world.monsters[1].is_alive(), "and takes the goblin with it")
	same(s.world.monsters_left(), 0, "nobody left")


func test_golems_leak_and_dont_burn() -> void:
	var s := _scene([["golem", 14, 4, 0]])
	var golem := s.world.monsters[0]
	golem.stun_ms = 60000
	s.world.hurt_monster(golem, 1, golem.pos + Vector2i(-1000, 0), -1, "blade")
	var g := s.world.ground
	same(g.surface[g.at(golem.pos)], Ground.OIL, "oil everywhere")
	g.react(s.world, g.at(golem.pos), "fire", g.new_chain(), -1)
	_steps(s, 2000)
	same(golem.health, golem.kind.health - 1, "fire does nothing to it")


# --- The dragon --------------------------------------------------------------------------------

func test_breath_fills_a_cone_and_leaves_fire() -> void:
	var s := _scene([["dragon", 12, 3, 180]])
	var dragon := s.world.monsters[0]
	for hero in s.world.heroes:
		hero.health = 50
	s.world.heroes[1].plan.start().hold = Waypoint.SUN
	var started := -1
	for n in 200:
		s.world.step()
		if dragon.is_breathing and started < 0:
			started = n
		if started >= 0 and not dragon.is_breathing:
			same((n - started) * 50, Tuning.i("dragon", "windup_ms"), "there is time to move")
			break
	check(started >= 0, "it breathes")
	var knight := s.world.heroes[0]
	same(knight.health, 50, "a shield wall stops even that")
	var lit := s.world.ground.surface.count(Ground.FIRE)
	check(lit > 40, "%d half-metres burning" % lit)


func test_cover_stops_the_breath() -> void:
	var rows := HALL.duplicate()
	rows[3] = "#.1.......oo.................#"
	rows[4] = "#.2.......oo.................#"
	var s := _scene([["dragon", 18, 3, 180]], rows)
	var dragon := s.world.monsters[0]
	for hero in s.world.heroes:
		hero.health = 50
	dragon.windup_facing = 1800
	s.world.breathe(dragon)
	same([s.world.heroes[0].health, s.world.heroes[1].health], [50, 50], "safe behind the pillar")


func test_the_dragon_turns_slowly() -> void:
	var k := UnitKind.monster("dragon")
	check(k.turn_per_step * 20 < 900, "less than a quarter turn in a second")
	check(k.boss and k.flags.has("stays_home"), "and stays with its gold")


func test_the_last_floor() -> void:
	same(FloorBuilder.how_many(), 10, "ten floors")
	var data := FloorBuilder.build(10, 4, ["knight", "rogue", "wizard", "cleric"])
	var map := FloorMap.new(data)
	var it: Dictionary = map.monsters.filter(func(m: Dictionary) -> bool: return m["kind"] == "dragon")[0]
	same(map.room_of(it["pos"]), map.room_of(map.stairs), "it sleeps by its gold")
	same(map.area, "lair", "in its lair")
