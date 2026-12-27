class_name RaidBot
extends RefCounted
## Takes the gatehouse the way a person might: two pairs, two doors at a time, always in
## together. Or, to see what planning is worth, one crowd through whatever door is next.
## When it's careful it peeks first, and says who watches what.

var session: RaidSession
var in_pairs: bool
var careful := false
var breaches := 0
var nav: Navigator


func _init(s: RaidSession, pairs: bool, is_careful: bool = false) -> void:
	session = s
	careful = is_careful
	in_pairs = pairs
	nav = Navigator.for_drawing(s.map)
	if pairs:
		for n: int in [1, 2]:
			Raid.place(s, n, 1)


func play(most_ticks: int = 5000) -> void:
	var idle := 0
	while not session.is_over() and session.world.tick < most_ticks and idle < 30:
		var before := session.world.tick
		if session.state == Session.WAITING:
			if careful:
				_peek()
				_share_out()
			# Sharing out who watches what can leave somebody a step from their place.
			if session.breach(Breach.ready_doors(session.world)) > 0:
				breaches += 1
			else:
				session.go()
		else:
			_think()
			session.go()
		while session.is_running() and session.world.tick < most_ticks:
			session.step()
		idle = idle + 1 if session.world.tick - before < 5 else 0


func teams() -> Array:
	var alive := session.world.heroes.filter(func(h: Hero) -> bool: return h.is_alive()).map(func(h: Hero) -> int: return h.index)
	if not in_pairs or alive.size() < 3:
		return [alive]
	return [[0, 3].filter(func(n: int) -> bool: return n in alive), [1, 2].filter(func(n: int) -> bool: return n in alive)]


func _think() -> void:
	if session.world.is_fighting() and session.world.any_in_view() and (session.world.tick - session.fought_at) * 0.05 < 4.0:
		return
	var plans: Array[Plan] = []
	for h in session.world.heroes:
		plans.append(h.plan.copy())
	# Everybody goes for the same room if they can, from different sides.
	var taken: Array[int] = []
	var goal := -1
	var first: Array = []
	for team: Array in teams():
		if team.is_empty() or team.any(func(n: int) -> bool: return session.world.heroes[n].plan.has_path()):
			continue
		var pick := _next_door(session.world.heroes[team[0]].pos, team, taken, goal)
		# Nobody goes off alone: if there's no second way into that room, they share the door.
		if goal >= 0 and first != [] and (pick.is_empty() or pick[2] != goal):
			pick = first
		if pick.is_empty():
			continue
		if first.is_empty():
			first = pick
		taken.append(pick[0].id)
		goal = pick[2]
		for k in team.size():
			var hero := session.world.heroes[team[k]]
			var plan := Plan.standing(hero.pos)
			plan.next_id = hero.plan.next_id
			var d: DoorSpec = pick[0]
			var near: Vector2i = pick[1]
			for p in session.nav.route(hero.pos, near):
				plan.nodes.append(PathNode.at(p))
			if plan.nodes[-1].pos != near:
				plan.nodes.append(PathNode.at(near))
			plan.nodes.append(PathNode.at(d.back if near == d.front else d.front))
			var end := Stroke.inside(session.map, d, near, k + (2 if pick == first and team != teams()[0] else 0))
			if session.world.door_open[d.id] == 1:
				# They've been in already. Go and look in the corner they missed.
				end = _dark_corner(pick[2], end)
				if session.nav.route(hero.pos, end).is_empty():
					continue
				plan = Plan.standing(hero.pos)
				plan.next_id = hero.plan.next_id
				for p in session.nav.route(hero.pos, end):
					plan.nodes.append(PathNode.at(p))
				plan.nodes[-1].wp = plan.new_waypoint()
				plans[hero.index] = plan
				continue
			plan.nodes.append(PathNode.at(end, plan.new_waypoint()))
			plans[hero.index] = plan
			if careful:
				var shut := PackedByteArray()
				shut.resize(session.map.doors.size())
				for t: int in taken + [d.id]:
					shut[t] = 1
				var blocks := session.world.blocks_sight.duplicate()
				Looks.open_up(session.map, d, blocks)
				plan.nodes[-1].wp.face = Looks.widest(session.map, blocks, end, Looks.covered(session.world, plans, shut, hero.index))
	Breach.arrange(session.world, plans)
	var changed: Dictionary[int, Plan] = {}
	for n in plans.size():
		changed[n] = plans[n]
	session.orders.set_plans(changed)


func _peek() -> void:
	for d in Breach.ready_doors(session.world):
		if session.world.door_open[d] == 0:
			Breach.start_peek(session.world, d)
			session.go()
			var most := 60
			while session.is_running() and most > 0:
				session.step()
				most -= 1


## Everybody going in watches somebody different, from the doorway on.
func _share_out() -> void:
	var world := session.world
	var plans: Array[Plan] = []
	for h in world.heroes:
		plans.append(h.plan.copy())
	var taken: Dictionary[int, int] = {}
	for h in world.heroes:
		if not h.is_alive():
			continue
		var plan := plans[h.index]
		for d in session.map.doors:
			var at := plan.crossing(d)
			if at < 0 or world.door_open[d.id] == 1 or at + 2 >= plan.nodes.size():
				continue
			var inside := plan.nodes[at + 1].pos
			var best: Dictionary = {}
			var least := 1 << 30
			for mark in world.markers:
				if not mark["heard"] and session.map.room_of(mark["pos"]) == session.map.room_of(inside):
					var gap: int = FloorMap.length(mark["pos"] - inside) + 6000 * taken.get(mark["monster"], 0)
					if gap < least:
						least = gap
						best = mark
			if best.is_empty():
				continue
			taken[best["monster"]] = taken.get(best["monster"], 0) + 1
			if plan.nodes[at + 1].wp == null:
				plan.nodes[at + 1].wp = plan.new_waypoint()
			plan.nodes[at + 1].wp.face = Waypoint.AT
			plan.nodes[at + 1].wp.watch = best["pos"]
	Breach.arrange(world, plans)
	var changed: Dictionary[int, Plan] = {}
	for n in plans.size():
		changed[n] = plans[n]
	session.orders.set_plans(changed)


func _dark_corner(room: int, otherwise: Vector2i) -> Vector2i:
	var map := session.map
	for n in map.room_at.size():
		var p := Vector2i(n % map.w, n / map.w) * FloorMap.CELL + Vector2i.ONE * FloorMap.CELL / 2
		if map.room_at[n] == room and session.world.seen[n] == 0:
			return map.nearest_standing(p, otherwise)
	return otherwise


## [door, the side to stand on, the room it leads to] for the best room nobody has cleared.
## For pairs that's one with a second door the other pair can get to.
func _next_door(from: Vector2i, team: Array, taken: Array[int], goal: int) -> Array:
	var best: Array = []
	var least := 1 << 40
	for d in session.map.doors:
		if d.id in taken or d.cracked:
			continue
		if session.world.door_locked[d.id] == 1 and not team.any(func(n: int) -> bool: return session.world.heroes[n].picks_locks()):
			continue
		for near: Vector2i in [d.front, d.back]:
			var into := session.map.room_of(d.back if near == d.front else d.front)
			var here := session.map.room_of(near)
			if session.clear[into] == 1 and not _has_enemy(into) or session.clear[here] == 0 and here != session.map.room_of(from):
				continue
			var cost := Sweeps.walk_cost(session.nav, from, near)
			if in_pairs:
				if goal >= 0:
					cost += 0 if into == goal else 40000
				elif _other_way_in(d, into):
					cost -= 15000
			if cost < least:
				least = cost
				best = [d, near, into]
	return best


func _other_way_in(not_this: DoorSpec, room: int) -> bool:
	for d in session.map.doors:
		if d == not_this or d.cracked or session.world.door_locked[d.id] == 1:
			continue
		for near: Vector2i in [d.front, d.back]:
			if session.map.room_of(d.back if near == d.front else d.front) == room and session.clear[session.map.room_of(near)] == 1:
				return true
	return false


func _has_enemy(room: int) -> bool:
	return session.world.monsters.any(func(m: Monster) -> bool: return m.is_alive() and m.was_seen and session.map.room_of(m.pos) == room)
