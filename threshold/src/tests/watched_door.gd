extends SceneTree
## Is it worth going in where nobody is looking? Two people go into the hall by the front gate or
## by the side door, and the results are sorted by how many guards had their eye on that door.
## watched_door.gd -- <first seed> <how many>


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var sums: Dictionary[int, Array] = {}
	for k in range(args[0].to_int(), args[0].to_int() + args[1].to_int()):
		for flag: int in [0, 1]:
			var s := Raid.fresh(k).session
			var w := s.world
			var door: DoorSpec = null
			for d in s.map.doors:
				if (s.map.room_of(d.front) == s.outside() or s.map.room_of(d.back) == s.outside()) and not d.cracked and w.door_locked[d.id] == 0 and d.sideways == (flag == 1):
					door = d
			var near := door.near_side(s.map.flags[flag]["pos"])
			var inside := door.far_side(near)
			for n in 4:
				Raid.place(s, n, flag)
				if n in [1, 3]:
					w.heroes[n].health = 0
			var plans: Array[Plan] = []
			for h in w.heroes:
				var plan := Plan.standing(h.pos)
				if h.is_alive():
					for p in s.nav.route(h.pos, near):
						plan.nodes.append(PathNode.at(p))
					plan.nodes.append(PathNode.at(inside))
					plan.nodes.append(PathNode.at(Stroke.inside(s.map, door, near, 0 if h.index == 0 else 1), plan.new_waypoint()))
				plans.append(plan)
			Breach.arrange(w, plans)
			var changed: Dictionary[int, Plan] = {}
			for n in 4:
				changed[n] = plans[n]
			s.orders.set_plans(changed)
			s.go()
			while s.is_running():
				s.step()
			var room := s.map.room_of(inside)
			var eyes := 0
			for m in w.monsters:
				if m.is_alive() and s.map.room_of(m.pos) == room and Sight.clear_line(s.map, w.blocks_way, m.pos, inside) and m.faces(inside, Tuning.i("raid", "cone_deg") * 5):
					eyes += 1
			s.breach(Breach.ready_doors(w))
			var left := 160
			while left > 0 and not s.is_over():
				if not s.is_running():
					s.go()
				s.step()
				left -= 1
			var sum: Array = sums.get(eyes, [0, 0, 0])
			sums[eyes] = [sum[0] + 1, sum[1] + s.hits_taken, sum[2] + 2 - w.heroes_left()]
	for eyes: int in range(5):
		if sums.has(eyes):
			print("%d watching: %d tries, %.2f hits, %.2f dead of 2" % [eyes, sums[eyes][0], sums[eyes][1] / float(sums[eyes][0]), sums[eyes][2] / float(sums[eyes][0])])
	quit()
