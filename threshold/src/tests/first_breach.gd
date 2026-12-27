extends SceneTree
## What happens to somebody who does just what the hints say: two through the front, two through
## the side, breach. Or, with "crowd", all four through the front.
## first_breach.gd -- <first seed> <how many> [crowd] [wide|wall]
## With "wide" they look where they can see most of the room, with "wall" at the nearest wall.


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var died: Dictionary = {}
	var by: Dictionary = {}
	var deaths := 0
	var bad := 0
	var hurt := 0
	var killed := 0
	var guards := 0
	for k in range(args[0].to_int(), args[0].to_int() + args[1].to_int()):
		var r := Raid.fresh(k)
		var bot := RaidBot.new(r.session, not "crowd" in args)
		var w := r.session.world
		if "crowd" in args:
			_all_through_the_front(r.session)
		else:
			bot._think()
		_look(r.session, args)
		r.session.go()
		var before := w.monsters_left()
		var end := 400
		while not r.session.is_over() and end > 0:
			if r.session.state == Session.WAITING:
				if bot.breaches > 0:
					break
				r.session.breach(Breach.ready_doors(w))
				bot.breaches = 1
			elif not r.session.is_running():
				if bot.breaches > 0 and not w.is_fighting():
					break
				r.session.go()
			r.session.step()
			if bot.breaches > 0:
				end -= 1
			for e in w.events:
				if e["kind"] == World.HERO_DIED:
					var who := w.heroes[e["hero"]].kind.id
					died[who] = died.get(who, 0) + 1
					by[e["by"]] = by.get(e["by"], 0) + 1
					if OS.has_environment("SAY"):
						print("  seed %d: %s killed by %s, %.1f s after going in" % [k, who, e["by"], (400 - end) * 0.05])
		var lost := 4 - w.heroes_left()
		deaths += lost
		bad += 1 if lost > 0 else 0
		hurt += r.session.hits_taken
		killed += before - w.monsters_left()
	var n := args[1].to_float()
	print(" ".join(args.slice(2)) + " " + ("crowd: " if "crowd" in args else "pairs: ") + "%d first breaches: %.0f%% lost somebody, %.2f dead, %.1f hits taken, %.1f guards beaten. Died: %s, by %s" % [n, bad * 100.0 / n, deaths / n, hurt / n, killed / n, died, by])
	quit()


## What somebody would do after a peek: from the doorway on, everybody watches a different guard.
func _look_at_them(s: RaidSession) -> void:
	var taken := {}
	for h in s.world.heroes:
		for d in s.map.doors:
			var at := h.plan.crossing(d)
			if at < 0 or at + 1 >= h.plan.nodes.size():
				continue
			var inside := d.far_side(h.pos)
			var best: Monster = null
			var least := 1 << 30
			for m in s.world.monsters:
				if m.is_alive() and s.map.room_of(m.pos) == s.map.room_of(inside):
					var gap: int = FloorMap.length(m.pos - inside) + 6000 * taken.get(m.index, 0)
					if gap < least:
						least = gap
						best = m
			if best == null:
				continue
			taken[best.index] = taken.get(best.index, 0) + 1
			for n in range(at + 1, h.plan.nodes.size()):
				if h.plan.nodes[n].wp == null:
					h.plan.nodes[n].wp = h.plan.new_waypoint()
				h.plan.nodes[n].wp.face = Waypoint.AT
				h.plan.nodes[n].wp.watch = best.pos


func _look(s: RaidSession, args: PackedStringArray) -> void:
	if "known" in args:
		_look_at_them(s)
		return
	if not ("wide" in args or "wall" in args):
		return
	var blocks := s.world.blocks_sight.duplicate()
	for d in s.map.doors:
		if not Breach.going_through(s.world, d).is_empty():
			Looks.open_up(s.map, d, blocks)
	for h in s.world.heroes:
		var end: PathNode = h.plan.nodes[-1]
		var a := Looks.widest(s.map, blocks, end.pos)
		if "wall" in args:
			a = posmod(a + Angles.FULL / 2, Angles.FULL)
		end.wp.face = a
		# From the doorway on.
		for d in s.map.doors:
			var at := h.plan.crossing(d)
			if at >= 0 and at + 1 < h.plan.nodes.size() - 1:
				if h.plan.nodes[at + 1].wp == null:
					h.plan.nodes[at + 1].wp = h.plan.new_waypoint()
				h.plan.nodes[at + 1].wp.face = Waypoint.AT
				h.plan.nodes[at + 1].wp.watch = end.pos + Vector2i(Vector2.from_angle(Angles.radians(a)) * 3000.0)


func _all_through_the_front(s: RaidSession) -> void:
	var gate: DoorSpec = null
	for d in s.map.doors:
		if gate == null or d.centre.y > gate.centre.y:
			gate = d
	var near := gate.near_side(s.world.heroes[0].pos)
	var plans: Array[Plan] = []
	for h in s.world.heroes:
		var plan := Plan.standing(h.pos)
		plan.nodes.append(PathNode.at(near))
		plan.nodes.append(PathNode.at(gate.back if near == gate.front else gate.front))
		plan.nodes.append(PathNode.at(Stroke.inside(s.map, gate, near, h.index), plan.new_waypoint()))
		plans.append(plan)
	Breach.arrange(s.world, plans)
	for h in s.world.heroes:
		h.plan = plans[h.index]
