class_name Sweeps
extends RefCounted
## Ready-made plans for getting through a door. They are ordinary paths, so every part
## of them can be changed afterwards.

enum { STACK, SPLIT, CROSS, HOLD, TWO_DOORS }

const SIGNAL := Waypoint.SUN


## Plans for everyone still standing. Empty if it can't be done here.
## `act` is how the first one opens the door. `open_deg` is how far they look to the side
## as they come through, or -1 for the usual.
static func plans(world: World, door: int, kind: int, act: int = Waypoint.KICK, bows_first: bool = false, open_deg: int = -1) -> Dictionary[int, Plan]:
	var out: Dictionary[int, Plan] = {}
	var wide := (open_deg if open_deg >= 0 else Tuning.i("sweep", "open_face_deg")) * 10
	var map := world.map
	var nav := world.nav
	var d := map.doors[door]
	var team := _team(world, bows_first)
	if d.wall and world.door_open[door] == 0:
		# Whoever makes the hole goes first.
		team = team.filter(func(n: int) -> bool: return world.can_do(world.heroes[n], d, Waypoint.SMASH)).slice(0, 1) + team.filter(func(n: int) -> bool: return not world.can_do(world.heroes[n], d, Waypoint.SMASH))
		if team.is_empty() or not world.can_do(world.heroes[team[0]], d, Waypoint.SMASH):
			return out
	if team.is_empty():
		return out
	var places: Array[Vector2i] = []
	for n in team:
		places.append(world.heroes[n].pos)
	var near := near_point(nav, d, places)
	if kind == TWO_DOORS:
		var other := _other_door(world, d, near, team)
		if other == null or team.size() < 2:
			return out
		var first: Array[int] = []
		var second: Array[int] = []
		for k in team.size():
			(first if k % 2 == 0 else second).append(team[k])
		var room := map.room_of(d.far_side(near))
		var other_near := other.back if map.room_of(other.front) == room else other.front
		_breach(world, d, near, first, SPLIT, act, wide, out)
		_breach(world, other, other_near, second, SPLIT, act, wide, out)
		return out
	_breach(world, d, near, team, kind, act, wide, out)
	return out


## Everybody walks to the stairs.
static func to_stairs(world: World) -> Dictionary[int, Plan]:
	var out: Dictionary[int, Plan] = {}
	var team := _team(world, false)
	for k in team.size():
		var spot := world.map.nearest_standing(world.map.stairs + Vector2i((k % 2) * 900 - 450, (k / 2) * 900 - 450), world.map.stairs)
		var plan := Plan.standing(world.heroes[team[k]].pos)
		plan.next_id = world.heroes[team[k]].plan.next_id
		for p in world.nav.route(plan.nodes[0].pos, spot):
			if p != plan.nodes[-1].pos:
				plan.nodes.append(PathNode.at(p))
		if plan.nodes.size() > 1:
			plan.nodes[-1].wp = plan.new_waypoint()
		out[team[k]] = plan
	return out


## Swords first, so they are nearest the door.
static func _team(world: World, bows_first: bool) -> Array[int]:
	var out: Array[int] = []
	for hero in world.heroes:
		if hero.is_alive():
			out.append(hero.index)
	out.sort_custom(func(a: int, b: int) -> bool:
		var ka := world.heroes[a].kind
		var kb := world.heroes[b].kind
		if ka.ranged != kb.ranged:
			return ka.ranged == bows_first
		return a < b if ka.line == kb.line else ka.line < kb.line)
	return out


## The way of opening this door that is closest to what was asked for.
static func way_in(world: World, hero: int, d: DoorSpec, act: int) -> int:
	var h := world.heroes[hero]
	if d.wall:
		return Waypoint.SMASH
	if act >= Waypoint.OPEN and world.can_do(h, d, act):
		return act
	if world.can_do(h, d, Waypoint.PICK) and act == Waypoint.OPEN:
		return Waypoint.PICK
	return Waypoint.KICK if world.can_do(h, d, Waypoint.KICK) else Waypoint.BLAST


## The side of a door that is quicker to walk to.
static func near_point(nav: Navigator, d: DoorSpec, from: Array[Vector2i]) -> Vector2i:
	var front := 0
	var back := 0
	for p in from:
		front += walk_cost(nav, p, d.front)
		back += walk_cost(nav, p, d.back)
	return d.front if front <= back else d.back


## Length of the walk, counting shut doors as a long way.
static func walk_cost(nav: Navigator, from: Vector2i, to: Vector2i) -> int:
	var way := nav.route(from, to)
	if way.is_empty() and from != to:
		return 1 << 30
	var total := Navigator.length_of(from, way)
	var last := from
	for p in way:
		for d in nav.map.doors:
			if d.is_crossing(last, p):
				total += int(nav.door_cost(d)) * FloorMap.CELL
		last = p
	return total


static func _other_door(world: World, d: DoorSpec, near: Vector2i, team: Array[int]) -> DoorSpec:
	var map := world.map
	var room := map.room_of(d.far_side(near))
	var best: DoorSpec = null
	var best_cost := 1 << 40
	for o in map.doors:
		if o == d or world.door_open[o.id] == 1 or o.wall:
			continue
		var in_front := map.room_of(o.front) == room
		if in_front == (map.room_of(o.back) == room):
			continue
		var cost := walk_cost(world.nav, world.heroes[team[0]].pos, o.back if in_front else o.front)
		if cost < best_cost:
			best_cost = cost
			best = o
	return best


static func _breach(world: World, d: DoorSpec, near: Vector2i, team: Array[int], kind: int, act: int, wide: int, out: Dictionary[int, Plan]) -> void:
	var map := world.map
	var spots := _stack_spots(map, d, near, team.size())
	var face_in := Angles.of(d.centre - near)
	for k in team.size():
		var hero := world.heroes[team[k]]
		var plan := Plan.standing(hero.pos)
		if kind == HOLD and k > 0:
			_go(world, plan, _hold_spot(map, d, near, k))
			_end(plan).face = _face(plan, d.far_side(near))
			out[hero.index] = plan
			continue
		var opener := k == 0 and world.door_open[d.id] == 0
		if opener:
			act = way_in(world, hero.index, d, act)
		if opener and act == Waypoint.BLAST and kind != STACK:
			_go(world, plan, near)
			_do(_end(plan), d, act)
		_go(world, plan, spots[k])
		var ready := _end(plan)
		ready.face = _face(plan, d.centre) if spots[k] != near else face_in
		ready.wait = Waypoint.SIGNAL
		ready.sig = SIGNAL
		out[hero.index] = plan
		if kind == STACK:
			continue
		_go(world, plan, near)
		var step_up := _end(plan)
		step_up.face = face_in
		if opener and act != Waypoint.BLAST:
			_do(step_up, d, act)
		if kind == HOLD:
			_go(world, plan, _hold_spot(map, d, near, 0))
			_end(plan).face = _face(plan, d.far_side(near))
			continue
		var far := d.far_side(near)
		plan.nodes.append(PathNode.at(far))
		# Even ones stacked on one side of the door, odd ones on the other.
		var side := -1 if k % 2 == 0 else 1
		if kind == CROSS:
			side = -side
		var inward := _unit(far - d.centre)
		var across := Vector2i(-inward.y, inward.x)
		var turn := wide * side
		var through := _end(plan)
		through.face = posmod(face_in + turn, Angles.FULL)
		var goal := _peel_spot(map, d, far, inward, across * side, k / 2)
		if goal != far:
			_go(world, plan, goal)
			_end(plan).face = posmod(face_in - turn / 3, Angles.FULL)


static func _do(w: Waypoint, d: DoorSpec, act: int) -> void:
	w.act = act
	w.door = d.id
	w.act_sig = SIGNAL


static func _unit(v: Vector2i) -> Vector2i:
	return Vector2i(signi(v.x), signi(v.y))


static func _go(world: World, plan: Plan, to: Vector2i) -> void:
	for p in world.nav.route(plan.nodes[-1].pos, to):
		if p != plan.nodes[-1].pos:
			plan.nodes.append(PathNode.at(p))


static func _end(plan: Plan) -> Waypoint:
	if plan.nodes[-1].wp == null:
		plan.nodes[-1].wp = plan.new_waypoint()
	return plan.nodes[-1].wp


static func _face(plan: Plan, to: Vector2i) -> int:
	return Angles.of(to - plan.nodes[-1].pos)


## Places either side of the door, nearest first, alternating.
static func _stack_spots(map: FloorMap, d: DoorSpec, near: Vector2i, count: int) -> Array[Vector2i]:
	var out: Array[Vector2i] = []
	var outward := _unit(near - d.centre)
	var across := Vector2i(outward.y, -outward.x)
	var base := d.centre + outward * (FloorMap.CELL / 2 + Tuning.i("sweep", "off_wall_mm"))
	for k in count:
		var reach := Tuning.i("sweep", "side_mm") + (k / 2) * Tuning.i("sweep", "file_mm")
		var side := -1 if k % 2 == 0 else 1
		# Seen from outside, left of the door is the same left as in _peel_spot.
		var p := base - across * side * reach
		if not map.can_stand(p) or not map.is_clear(near, p) or p in out:
			p = near
			while (p == near or p in out) and map.can_stand(p + outward * Tuning.i("sweep", "file_mm")):
				p += outward * Tuning.i("sweep", "file_mm")
		out.append(p)
	return out


static func _peel_spot(map: FloorMap, d: DoorSpec, far: Vector2i, inward: Vector2i, along: Vector2i, rank: int) -> Vector2i:
	var reaches := Tuning.list("sweep", "peel_mm")
	var depths := Tuning.list("sweep", "peel_depth_mm")
	# The first through goes furthest, to leave room for the next.
	var pick := maxi(reaches.size() - 1 - rank, 0)
	var reach := int(reaches[pick])
	var deep := FloorMap.CELL / 2 + int(depths[pick])
	while reach > 0:
		var p := d.centre + inward * deep + along * reach
		if map.can_stand(p) and map.is_clear(far, p):
			return p
		reach -= FloorMap.CELL / 2
	return far


static func _hold_spot(map: FloorMap, d: DoorSpec, near: Vector2i, k: int) -> Vector2i:
	var outward := _unit(near - d.centre)
	var across := Vector2i(outward.y, -outward.x)
	var backs := Tuning.list("sweep", "hold_back_mm")
	var back := int(backs[mini(k / 2, backs.size() - 1)])
	var side := -1 if k % 2 == 0 else 1
	while back > 0:
		var p := near + outward * back + across * side * Tuning.i("sweep", "hold_side_mm") / (1 + k / 2)
		if map.can_stand(p) and map.is_clear(near, p):
			return p
		back -= FloorMap.CELL / 2
	return near
