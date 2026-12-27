extends TestCase
## What lives below the Goblin Warren, and thin walls.

const PARTY: Array = ["knight", "rogue", "wizard", "cleric"]


## One long room with everybody on the left. Nobody attacks unless a test asks them to.
func _room(monsters: Array, rows: Array = [], party: Array = PARTY) -> Session:
	if rows.is_empty():
		rows = ["####################", "#..................#", "#.1................#", "#.2................#", "#.3................#", "#.4................#", "#..................#", "#..................#", "####################"]
	var s := Session.new(FloorMap.new({"heroes": party, "start_facing_deg": 0, "monsters": monsters, "rows": rows}))
	for hero in s.world.heroes:
		hero.plan.start().hold = Waypoint.SUN
	return s


func _steps(s: Session, ms: int) -> void:
	for n in ms / Tuning.shared().step_ms:
		s.world.step()


# --- Skeletons -----------------------------------------------------------------------------

func test_skeletons_get_up_again() -> void:
	var s := _room([["skeleton", 16, 4, 0]])
	var m := s.world.monsters[0]
	s.world.hurt_monster(m, 9, m.pos, 0, "blade")
	check(not m.is_alive() and not m.is_gone(), "in bits, but not gone")
	same(s.world.monsters_left(), 1, "still counts")
	_steps(s, m.kind.rises_ms - 50)
	check(not m.is_alive(), "not yet")
	_steps(s, 100)
	same(m.health, m.kind.health, "up again, as good as new")
	check(m.state != Monster.UNAWARE, "and wide awake")


func test_a_heavy_blow_ends_a_skeleton() -> void:
	var s := _room([["skeleton", 16, 4, 0]])
	s.world.hurt_monster(s.world.monsters[0], 9, s.world.monsters[0].pos, 3, "blunt")
	check(s.world.monsters[0].is_gone(), "a mace")
	same(UnitKind.hero("cleric").blunt, true, "the cleric has one")


func test_fire_and_explosions_end_a_skeleton() -> void:
	var s := _room([["skeleton", 16, 4, 0], ["skeleton", 13, 6, 0], ["skeleton", 10, 2, 0]])
	for m in s.world.monsters:
		s.world.hurt_monster(m, 9, m.pos, 0, "blade")
	s.world.explosion(s.world.monsters[0].pos, 1, 0)
	check(s.world.monsters[0].is_gone(), "blown up")
	s.world.ground.place(s.world, s.world.ground.at(s.world.monsters[1].pos), Ground.FIRE)
	_steps(s, 50)
	check(s.world.monsters[1].is_gone(), "burned")
	check(not s.world.monsters[2].is_gone(), "but not the third")


func test_walking_over_bones_smashes_them() -> void:
	var s := _room([["skeleton", 12, 4, 0]])
	var m := s.world.monsters[0]
	s.world.hurt_monster(m, 9, m.pos, 0, "blade")
	_steps(s, 100)
	check(not m.is_gone(), "nobody near")
	s.world.move_to(s.world.heroes[0], m.pos + Vector2i(500, 0))
	_steps(s, 50)
	check(m.is_gone(), "crunch")


func test_the_box_waits_for_the_bones() -> void:
	var map := {"heroes": PARTY, "start_facing_deg": 0, "monsters": [["skeleton", 12, 4, 0, 0]], "loot": [["blink"]], "rows": ["####################", "#.1................#", "#.2................#", "#.3................#", "#.4................#", "#..................#", "####################"]}
	var s := Session.new(FloorMap.new(map))
	var m := s.world.monsters[0]
	s.world.hurt_monster(m, 9, m.pos, 0, "blade")
	check(not s.world.boxes[0]["dropped"], "not while it can get up")
	s.world.finish(m, 0)
	check(s.world.boxes[0]["dropped"], "now")


# --- Ghosts ------------------------------------------------------------------------------------

const WALLED: Array = ["####################", "#.........#........#", "#.1.......#........#", "#.2.......#........#", "#.3.......#........#", "#.4.......#........#", "#.........#........#", "####################"]


func test_ghosts_go_through_walls() -> void:
	var s := _room([["ghost", 15, 3, 0]], WALLED)
	var m := s.world.monsters[0]
	var room := s.map.room_of(m.pos)
	Brain.hear(s.world, m, s.world.heroes[1].pos)
	_steps(s, 6000)
	check(s.map.room_of(m.pos) != room, "it's on the other side")
	var before := 0
	for hero in s.world.heroes:
		before += hero.health + hero.armour
	_steps(s, 4000)
	var after := 0
	for hero in s.world.heroes:
		after += hero.health + hero.armour
	check(after < before, "and hitting people")


func test_goblins_do_not() -> void:
	var s := _room([["goblin", 15, 3, 0]], WALLED)
	Brain.hear(s.world, s.world.monsters[0], s.world.heroes[1].pos)
	_steps(s, 6000)
	check(s.map.room_of(s.world.monsters[0].pos) != s.map.room_of(s.world.heroes[1].pos), "stuck on its own side")


func test_ghosts_do_not_touch_the_floor() -> void:
	var s := _room([["ghost", 15, 3, 0], ["goblin", 12, 3, 0]])
	for m in s.world.monsters:
		s.world.ground.place(s.world, s.world.ground.at(m.pos), Ground.WATER)
	_steps(s, 50)
	same(s.world.monsters[0].wet_ms, 0, "dry")
	check(s.world.monsters[1].wet_ms > 0, "the goblin is wet")


func test_holy_water_hurts_the_undead() -> void:
	var s := _room([["ghost", 8, 3, 0], ["goblin", 8, 4, 0]])
	var cleric := s.world.heroes[3]
	Powers.cast(s.world, cleric, cleric.held("holy_water"), s.world.monsters[0].pos, null)
	same(s.world.monsters[0].health, 1, "ghost")
	same(s.world.monsters[1].health, 3, "goblin")


# --- Slimes ---------------------------------------------------------------------------------------

func test_slimes_split_when_cut() -> void:
	var s := _room([["slime", 15, 3, 0]])
	var m := s.world.monsters[0]
	s.world.hurt_monster(m, 2, m.pos + Vector2i(-900, 0), 0, "blade")
	same(s.world.monsters.size(), 2, "two of them")
	same([m.health, s.world.monsters[1].health], [2, 2], "sharing what was left")
	s.world.hurt_monster(m, 1, m.pos + Vector2i(-900, 0), 3, "blunt")
	same(s.world.monsters.size(), 2, "a mace doesn't cut")
	s.world.hurt_monster(s.world.monsters[1], 1, m.pos, 2, "shot")
	same(s.world.monsters.size(), 2, "nor does an arrow")


func test_slimes_leave_poison() -> void:
	var s := _room([["slime", 15, 3, 180]])
	Brain.alarm(s.world.monsters[0], s.world.heroes[1].pos)
	_steps(s, 2500)
	var count := 0
	for n in s.world.ground.surface.size():
		count += 1 if s.world.ground.surface[n] == Ground.POISON else 0
	check(count >= 3, "a trail of %d" % count)
	same(s.world.monsters[0].poison_ms, 0, "which doesn't bother it")


# --- Mimics ------------------------------------------------------------------------------------------

func test_mimics_wait() -> void:
	var s := _room([["mimic", 12, 3, 180, 0, "box"]])
	var m := s.world.monsters[0]
	s.world.make_noise(m.pos, 9000)
	_steps(s, 2000)
	same(m.disguise, "box", "noise doesn't fool it")
	check(not m.in_view and not s.world.is_fighting(), "it looks like a box")
	s.world.heroes[1].plan.start().hold = Waypoint.SAME
	s.world.heroes[1].kind = UnitKind.hero("bow")
	_steps(s, 1000)
	same(m.health, m.kind.health, "nobody shoots at boxes")
	s.world.move_to(s.world.heroes[0], m.pos + Vector2i(-1200, 0))
	_steps(s, 50)
	same(m.disguise, "", "now it isn't")
	same(m.state, Monster.ALERT, "teeth")


func test_a_fireball_wakes_a_mimic() -> void:
	var s := _room([["mimic", 12, 3, 180, 0, "door"]])
	s.world.hurt(s.world.monsters[0], 1, {"kind": "fire"})
	same(s.world.monsters[0].disguise, "", "ow")


# --- Ogres and thin walls ----------------------------------------------------------------------------

const CRACKED: Array = ["####################", "#.........#........#", "#.1.......%........#", "#.2.......%........#", "#.3.......#........#", "#.4.......#........#", "#.........#........#", "####################"]


func test_ogres_walk_through_thin_walls() -> void:
	var s := _room([["ogre", 15, 3, 180]], CRACKED)
	var d := s.map.doors[0]
	check(d.wall, "it's a wall")
	check(s.nav.route(s.world.heroes[0].pos, s.world.monsters[0].pos).is_empty(), "no way round")
	Brain.hear(s.world, s.world.monsters[0], s.world.heroes[1].pos)
	_steps(s, 9000)
	same(s.world.door_open[0], 1, "there's a hole")
	same(s.world.door_gone[0], 1, "for good")
	check(not s.nav.route(s.world.heroes[0].pos, Vector2i(7500, 1500)).is_empty(), "anybody can use it now")


func test_nobody_else_gets_through() -> void:
	var s := _room([["goblin", 15, 3, 180]], CRACKED)
	Brain.hear(s.world, s.world.monsters[0], s.world.heroes[1].pos)
	_steps(s, 5000)
	same(s.world.door_open[0], 0, "still a wall")
	for act: int in [Waypoint.OPEN, Waypoint.KICK, Waypoint.PEEK, Waypoint.BLAST, Waypoint.PICK, Waypoint.SMASH]:
		check(not s.world.can_do(s.world.heroes[0], s.map.doors[0], act), "the knight can't do %d" % act)
	check(s.world.can_do(s.world.heroes[0], s.map.doors[0], Waypoint.LISTEN), "but he can listen")
	check(Sound.spread(s.map, s.world.door_open, s.world.heroes[0].pos, 9000).size() < 9 * 6 + 1, "sound doesn't get through")


# --- The Skeleton King -----------------------------------------------------------------------------------

func _throne() -> Session:
	return _room([["bone_king", 15, 4, 0, 0], ["bone_pile", 8, 1, 90, 0], ["bone_pile", 8, 7, 90, 0]])


func test_the_king_rises_while_a_pile_stands() -> void:
	var s := _throne()
	var king := s.world.monsters[0]
	s.world.hurt(king, 99, {"kind": "blast"})
	check(not king.is_gone(), "even blown up")
	check(s.world.boss_is_alive(), "nobody gets past him")
	_steps(s, king.kind.rises_ms + 50)
	check(king.is_alive(), "up again")
	for n in [1, 2]:
		s.world.hurt(s.world.monsters[n], 99, {"kind": "blow"})
		check(s.world.monsters[n].is_gone(), "a broken pile stays broken")
	s.world.hurt(king, 99, {"kind": "blow", "weapon": "blade"})
	check(king.is_gone(), "now he's done")


func test_piles_make_skeletons_while_he_is_awake() -> void:
	var s := _throne()
	_steps(s, 3000)
	same(s.world.monsters.size(), 3, "nothing while he sleeps")
	s.world.hurt(s.world.monsters[1], 1, {"kind": "blow"})
	same(s.world.monsters[0].state, Monster.ALERT, "hurting a pile wakes him")
	for hero in s.world.heroes:
		hero.health = 1000
	_steps(s, 20000)
	var made := 0
	for m in s.world.monsters:
		made += 1 if m.made_by >= 0 else 0
	same(made, 2 * UnitKind.monster("bone_pile").horde, "as many as each pile keeps")
	for n in [1, 2]:
		s.world.hurt(s.world.monsters[n], 99, {"kind": "blow"})
	s.world.hurt(s.world.monsters[0], 99, {"kind": "blow"})
	same(s.world.monsters_left(), 0, "they all fall apart with him")


func test_a_crypt_can_be_saved() -> void:
	var s := _throne()
	s.world.hurt(s.world.monsters[0], 99, {"kind": "blow"})
	_steps(s, 500)
	var again := Saver.session_from_data(Saver.from_text(Saver.to_text(Saver.session_to_data(s))))
	for k in 200:
		s.world.step()
		again.world.step()
	same(var_to_str(Saver.fields(again.world)), var_to_str(Saver.fields(s.world)), "plays on the same")
