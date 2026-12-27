class_name Orders
extends RefCounted
## Every change to a plan goes through here, so every change can be undone.

var world: World
var nav: Navigator
## Goes up whenever any plan changes.
var version: int = 0
var _undo: Array = []


func _init(w: World, n: Navigator) -> void:
	world = w
	nav = n


func can_undo() -> bool:
	return not _undo.is_empty()


## Puts the last change back. Returns the hero it belonged to, or -1.
func undo() -> int:
	if _undo.is_empty():
		return -1
	var step: Array = _undo.pop_back()
	var plans: Array = step[1]
	for n in plans.size():
		world.heroes[n].plan = plans[n]
		if step.size() > 2:
			world.heroes[n].ready = step[2][n]
	mind_walls(true)
	version += 1
	return step[0]


func _remember(hero: int) -> void:
	var plans: Array = []
	var ready: Array = []
	for h in world.heroes:
		plans.append(h.plan)
		ready.append(h.ready)
	_undo.append([hero, plans, ready])


## What somebody is saving for the right moment, or null. `alone` when it's a step of its
## own to undo, and not part of the plan that was just made for it.
func set_ready(hero: int, w: Waypoint, alone: bool = true) -> void:
	if alone:
		_remember(hero)
	world.heroes[hero].ready = w
	version += 1


## Thin walls that somebody plans to smash can be drawn through. Once time runs, only
## real holes count.
func mind_walls(planning: bool) -> void:
	for d in nav.map.doors:
		if (d.wall or d.cracked) and world.door_open[d.id] == 0:
			if planning and _is_marked(d.id):
				nav.plan_through(d)
			else:
				nav.set_door(d, false)


func _is_marked(door: int) -> bool:
	if nav.map.doors[door].cracked:
		return world.heroes.any(func(h: Hero) -> bool: return h.is_alive() and h.plan.crossing(nav.map.doors[door]) >= 0)
	for h in world.heroes:
		if h.is_alive():
			for n in h.plan.nodes:
				if n.wp != null and n.wp.act == Waypoint.SMASH and n.wp.door == door:
					return true
	return false


func forget() -> void:
	_undo.clear()


func plan_of(hero: int) -> Plan:
	return world.heroes[hero].plan


## Swaps in a finished stroke or a moved waypoint. Returns false if nothing changed.
func set_plan(hero: int, plan: Plan) -> bool:
	if plan.to_data() == plan_of(hero).to_data():
		return false
	_remember(hero)
	world.heroes[hero].plan = plan
	mind_walls(true)
	version += 1
	return true


## Several heroes at once, as a single step to undo.
func set_plans(plans: Dictionary[int, Plan]) -> bool:
	if plans.is_empty():
		return false
	_remember(plans.keys()[0])
	for n: int in plans:
		world.heroes[n].plan = plans[n]
	mind_walls(true)
	version += 1
	return true


## Adds a waypoint on the path near p. Returns its id, or an existing one if p is on top of it.
func add_waypoint(hero: int, p: Vector2i) -> int:
	var plan := plan_of(hero).copy()
	var spot := plan.nearest_on_path(p)
	var n: int = spot["node"]
	if n < 0:
		return -1
	var pos: Vector2i = spot["pos"]
	for d in nav.map.doors:
		if d.in_doorway(pos):
			pos = d.near_side(pos)
	for k: int in [n, n + 1]:
		if plan.nodes[k].pos == pos:
			if plan.nodes[k].wp == null:
				plan.nodes[k].wp = plan.new_waypoint()
				set_plan(hero, plan)
			return plan.nodes[k].wp.id
	var node := PathNode.at(pos, plan.new_waypoint())
	plan.nodes.insert(n + 1, node)
	nav.repair(plan.nodes, n, n + 2)
	set_plan(hero, plan)
	return node.wp.id


## Taking away the last waypoint takes the path back to the one before it.
func remove_waypoint(hero: int, id: int) -> bool:
	var plan := plan_of(hero).copy()
	var n := plan.index_of(id)
	if n <= 0:
		return false
	if n < plan.nodes.size() - 1:
		plan.nodes[n].wp = null
	else:
		plan.nodes.remove_at(n)
		while plan.nodes[-1].wp == null:
			plan.nodes.remove_at(plan.nodes.size() - 1)
	return set_plan(hero, plan)


func set_move(hero: int, id: int, move: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void: w.move = move)


func set_face(hero: int, id: int, face: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void: w.face = face)


func set_no_wait(hero: int, id: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void:
		w.wait = Waypoint.NO_WAIT
		w.wait_ms = 0)


func set_wait_ms(hero: int, id: int, ms: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void:
		w.wait = Waypoint.SECONDS
		w.wait_ms = ms)


func set_wait_signal(hero: int, id: int, sig: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void:
		w.wait = Waypoint.SIGNAL
		w.wait_ms = 0
		w.sig = sig)


func set_wait_clear(hero: int, id: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void:
		w.wait = Waypoint.CLEAR
		w.wait_ms = 0)


## Hold attacks until this signal, or FREE to attack on sight.
func set_hold(hero: int, id: int, sig: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void: w.hold = sig)


## Tells a hero what to do at a door. If their path doesn't go through it, they walk up to it.
## Returns the waypoint that carries the action, or -1.
func set_door_act(hero: int, door: int, act: int, act_ms: int = 0, act_sig: int = Waypoint.SUN) -> int:
	var d := nav.map.doors[door]
	var plan := plan_of(hero).copy()
	var n := plan.crossing(d)
	if n < 0:
		n = plan.nodes.size() - 1
		var tip := plan.nodes[n].pos
		if tip != d.front and tip != d.back:
			var side := Sweeps.near_point(nav, d, [tip])
			if plan.nodes[n].wp.is_plain() and n > 0:
				plan.nodes[n].wp = null
			for p in nav.route(tip, side):
				plan.nodes.append(PathNode.at(p))
			n = plan.nodes.size() - 1
	if plan.nodes[n].wp == null:
		plan.nodes[n].wp = plan.new_waypoint()
	var w := plan.nodes[n].wp
	w.act = act
	w.door = door if act != Waypoint.NO_ACT else -1
	w.act_ms = act_ms
	w.act_sig = act_sig
	set_plan(hero, plan)
	return w.id


## Uses an ability at a waypoint, aimed at a spot or a friend.
func set_cast(hero: int, id: int, card: String, at: Vector2i, friend: int = -1) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void:
		w.act = Waypoint.CAST
		w.door = -1
		w.card = card
		w.aim_at = at
		w.aim_hero = friend
		if Card.find(card).data.get("creeps", false):
			w.move = Waypoint.CREEP)


## How many more times they can plan to use this.
func uses_to_plan(hero: int, card: String) -> int:
	var held := world.heroes[hero].held(card)
	if held == null:
		return 0
	var left := held.uses_left
	for n in plan_of(hero).nodes:
		if n.wp != null and (n.wp.act == Waypoint.CAST and n.wp.card == card or n.wp.act == Waypoint.SMASH and card == "smash"):
			left -= 1
	return left


func clear_act(hero: int, id: int) -> bool:
	return _change(hero, id, func(w: Waypoint) -> void:
		w.act = Waypoint.NO_ACT
		w.card = ""
		w.aim_hero = -1
		w.door = -1)


func _change(hero: int, id: int, change: Callable) -> bool:
	var plan := plan_of(hero).copy()
	var n := plan.index_of(id)
	if n < 0:
		return false
	change.call(plan.nodes[n].wp)
	return set_plan(hero, plan)


## A copy of the plan with one waypoint moved. The path on either side bends to follow.
func with_moved(hero: int, id: int, to: Vector2i) -> Plan:
	var plan := plan_of(hero).copy()
	var at := plan.index_of(id)
	if at <= 0:
		return plan
	var nodes := plan.nodes
	var old := nodes[at].pos
	var target := nav.map.nearest_standing(to, old)
	var before := at - 1
	while nodes[before].wp == null:
		before -= 1
	var after := at
	if at < nodes.size() - 1:
		after = at + 1
		while nodes[after].wp == null:
			after += 1
	var shift := target - old
	nodes[at].pos = target
	if FloorMap.length(shift) <= Tuning.i("paths", "bend_limit_mm") and nav.map.is_clear(old, target):
		_bend(nodes, before, at, old, shift)
		_bend(nodes, after, at, old, shift)
	else:
		for n in range(after - 1, at, -1):
			nodes.remove_at(n)
		for n in range(at - 1, before, -1):
			nodes.remove_at(n)
	nav.repair(nodes, before, nodes.size() - 1)
	nav.drop_repeats(nodes, before)
	return plan


## Moves the corners between a fixed waypoint and the dragged one, most near the dragged end.
func _bend(nodes: Array[PathNode], fixed: int, at: int, old: Vector2i, shift: Vector2i) -> void:
	if fixed == at:
		return
	var step := 1 if fixed < at else -1
	var far: PackedInt32Array = [0]
	var last := nodes[fixed].pos
	var n := fixed + step
	while n != at + step:
		var here := old if n == at else nodes[n].pos
		far.append(far[-1] + FloorMap.length(here - last))
		last = here
		n += step
	if far[-1] == 0:
		return
	for k in range(1, far.size() - 1):
		var node := nodes[fixed + step * k]
		if nav.is_door_point(node.pos):
			continue
		var moved := node.pos + Vector2i(shift.x * far[k] / far[-1], shift.y * far[k] / far[-1])
		node.pos = nav.map.nearest_standing(moved, node.pos)
