extends SceneTree
## Does it matter where people look? A Ranger steps out in front of an open doorway with an archer in the
## next room, over and over, looking different ways. duel.gd


static func play(look: String, guard_looks: String, column: int) -> Array:
	var out := [0, 0, 0, 0]
	for gx: int in [13, 15, 17]:
		for gy: int in [3, 5, 7, 9]:
			var s: RaidSession = load("res://tests/test_raid.gd").two_rooms([["archer", gx, gy, 180, 1]], ["ranger"])
			var w := s.world
			var door: DoorSpec = null
			for d in s.map.doors:
				if d.sideways and not d.cracked:
					door = d
			w.open_door(door, Waypoint.OPEN, -1, false)
			var hero := w.heroes[0]
			var guard := w.monsters[0]
			hero.pos = Vector2i(column * 500, 1750)
			var plan := Plan.standing(hero.pos)
			plan.nodes.append(PathNode.at(Vector2i(column * 500, 3000), plan.new_waypoint()))
			if look != "ahead":
				plan.start().face = Waypoint.AT
				plan.start().watch = guard.pos if look == "at them" else (door.centre if look == "doorway" else Vector2i(1750, 3500) if column > 5 else Vector2i(1750, 5000))
			hero.plan = plan
			hero.facing = plan.looking_at(0, 900)
			guard.facing = posmod(Angles.of(door.centre - guard.pos) + {"door": 0, "aside": 900, "away": 1800}[guard_looks], Angles.FULL)
			guard.home_facing = guard.facing
			s.has_begun = true
			s.go()
			for t in 160:
				w.step()
				if not guard.is_alive() or not hero.is_alive():
					break
			out[0] += 1
			out[1] += 0 if guard.is_alive() else 1
			out[2] += 0 if hero.is_alive() else 1
			out[3] += hero.max_health() - hero.health
	return out


func _init() -> void:
	for column: int in [9, 4]:
		print("%s the doorway" % ("close to" if column == 9 else "well back from"))
		for guard: String in ["door", "aside", "away"]:
			for look: String in ["at them", "doorway", "ahead", "elsewhere"]:
				var r := play(look, guard, column)
				print("  guard faces %-6s Ranger looks %-10s beat them %2d of %d, killed %d times, %.1f health lost" % [guard, look, r[1], r[0], r[2], r[3] / float(r[0])])
	quit()
