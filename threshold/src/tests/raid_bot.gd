class_name RaidBot
extends RefCounted
## Takes the gatehouse the way a person might: two pairs, two doors at a time, always in
## together. Or, to see what planning is worth, one crowd through whatever door is next.

var session: RaidSession
var in_pairs: bool
var breaches := 0
var nav: Navigator


func _init(s: RaidSession, pairs: bool) -> void:
	session = s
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
			session.breach(Breach.ready_doors(session.world))
			breaches += 1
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
	for team: Array in teams():
		if team.is_empty() or team.any(func(n: int) -> bool: return session.world.heroes[n].plan.has_path()):
			continue
		var pick := _next_door(session.world.heroes[team[0]].pos, team, taken, goal)
		if pick.is_empty():
			continue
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
			var end := Stroke.inside(session.map, d, near, k)
			plan.nodes.append(PathNode.at(end, plan.new_waypoint()))
			plans[hero.index] = plan
	Breach.arrange(session.world, plans)
	var changed: Dictionary[int, Plan] = {}
	for n in plans.size():
		changed[n] = plans[n]
	session.orders.set_plans(changed)


## [door, the side to stand on, the room it leads to] for the best room nobody has cleared.
## For pairs that's one with a second door the other pair can get to.
func _next_door(from: Vector2i, team: Array, taken: Array[int], goal: int) -> Array:
	var best: Array = []
	var least := 1 << 40
	for d in session.map.doors:
		if d.id in taken or d.cracked or session.world.door_open[d.id] == 1 and not in_pairs:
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
