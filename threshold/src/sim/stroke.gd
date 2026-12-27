class_name Stroke
extends RefCounted
## A line drawn with a finger, turned into a path as it's drawn. It goes exactly where the
## finger goes. At a wall it slides along, and it goes through whichever door the finger
## went through or very near. It never rubs itself out and never wanders off by itself.

var plan: Plan
var _nav: Navigator
var _map: FloorMap
var _last: Vector2i
## Where the finger was when the line last reached it.
var _left_at: Vector2i
## Nodes up to here were there before this stroke.
var _first: int


## Draws on from the end of `base`. Cut the plan short first to draw from somewhere else.
func _init(drawing_nav: Navigator, base: Plan) -> void:
	_nav = drawing_nav
	_map = _nav.map
	plan = base.copy()
	if plan.nodes.size() > 1:
		plan.nodes[-1].wp = null
	_first = plan.nodes.size() - 1
	_last = tip()
	_left_at = _last


func tip() -> Vector2i:
	return plan.nodes[-1].pos


func add(finger: Vector2i) -> void:
	if FloorMap.length(finger - _last) < Tuning.i("stroke", "sample_mm"):
		return
	_last = finger
	var p := _map.nearest_standing(finger, tip())
	if p == tip():
		return
	if _map.is_clear(tip(), p):
		_append(p)
		if FloorMap.length(p - finger) < Tuning.i("stroke", "sample_mm") * 3:
			_left_at = finger
		return
	var way := _nav.route(tip(), p)
	if _is_what_was_drawn(way, p):
		if way.size() > 1:
			_drop_spur(way[0])
		for q in way:
			_append(q)
		_left_at = finger
		_undo_slip()
		return
	_slide(finger)


## Is this way round what the finger meant? Past a table, yes. Through a door the finger was
## nowhere near, never: better to stop at the wall, where anybody can see what happened.
func _is_what_was_drawn(way: Array[Vector2i], p: Vector2i) -> bool:
	if way.is_empty():
		return false
	var from := tip()
	if Navigator.length_of(from, way) > FloorMap.length(p - from) * Tuning.f("stroke", "round_ratio") + Tuning.i("stroke", "round_slack_mm"):
		return false
	var at := from
	for q in way:
		for d in _map.doors:
			if d.is_crossing(at, q) and FloorMap.length(Plan.closest_on_line(_left_at, _last, d.centre) - d.centre) > Tuning.i("stroke", "door_reach_mm"):
				return false
		at = q
	return true


## Lifts the finger. If it ended up past a wall, the line stops at the wall.
func finish() -> Plan:
	var d := _door_under(_last)
	if d != null:
		_step_through(d)
	_nav.tidy(plan.nodes, mini(_first, plan.nodes.size() - 1))
	if plan.nodes.size() > 1 and plan.nodes[-1].wp == null:
		plan.nodes[-1].wp = plan.new_waypoint()
	return plan


func _append(p: Vector2i) -> void:
	if p != tip():
		plan.nodes.append(PathNode.at(p))


## A finger feels along a wall for the door. The path needn't.
func _drop_spur(corner: Vector2i) -> void:
	var nodes := plan.nodes
	while nodes.size() - 1 > _first and FloorMap.length(tip() - corner) < Tuning.i("stroke", "spur_mm") and not _nav.is_door_point(tip()) and _map.is_clear(nodes[-2].pos, corner):
		nodes.remove_at(nodes.size() - 1)


## As close to the finger as the line can get without going through anything.
func _slide(finger: Vector2i) -> void:
	var here := tip()
	for part: Vector2i in [finger, Vector2i(finger.x, here.y), Vector2i(here.x, finger.y)]:
		var gap := part - here
		var long := FloorMap.length(gap)
		var step := Tuning.i("stroke", "slide_step_mm")
		var best := here
		var far := step
		while far <= long:
			var p := here + gap * far / long
			if not _map.can_stand(p) or not _map.is_clear(here, p):
				break
			best = p
			far += step
		if FloorMap.length(best - finger) > Tuning.i("stroke", "slide_within_mm"):
			continue
		if FloorMap.length(best - here) >= step * 2:
			_append(best)
			return


## In through a door and straight out again was only the finger slipping over a wall.
func _undo_slip() -> void:
	var nodes := plan.nodes
	for d in _map.doors:
		var into := -1
		var out := -1
		for n in range(_first + 1, nodes.size()):
			if d.is_crossing(nodes[n - 1].pos, nodes[n].pos):
				if into < 0:
					into = n
				else:
					out = n
		if out < 0:
			continue
		var inside := 0
		for n in range(into + 1, out):
			inside += FloorMap.length(nodes[n].pos - nodes[n - 1].pos)
		if inside < Tuning.i("stroke", "slip_mm"):
			var end := tip()
			nodes.resize(into)
			if _map.is_clear(tip(), end):
				_append(end)
			return


## The door the finger is resting on.
func _door_under(p: Vector2i) -> DoorSpec:
	for d in _map.doors:
		var room := Tuning.i("stroke", "on_door_mm")
		if d.rect.grow_individual(room if d.sideways else room / 3, room / 3 if d.sideways else room, room if d.sideways else room / 3, room / 3 if d.sideways else room).has_point(p):
			return d
	return null


## Ending on a door means going in, just far enough to be out of the doorway.
func _step_through(d: DoorSpec) -> void:
	var near := d.near_side(tip())
	if tip() == d.far_side(tip()):
		return
	var way := _nav.route(tip(), near) if tip() != near else ([] as Array[Vector2i])
	if way.is_empty() and tip() != near or Navigator.length_of(tip(), way) > Tuning.i("stroke", "round_slack_mm"):
		return
	for q in way:
		_append(q)
	var far := d.back if near == d.front else d.front
	_append(far)
	var on := far + (far - near) * Tuning.i("stroke", "step_in_mm") / maxi(FloorMap.length(far - near), 1)
	if _map.can_stand(on) and _map.is_clear(far, on):
		_append(on)


## A sensible place to end up just inside a door: left, right, then further left and right.
static func inside(map: FloorMap, d: DoorSpec, near: Vector2i, rank: int) -> Vector2i:
	var far := d.back if near == d.front else d.front
	var inward := Sweeps._unit(far - d.centre)
	var across := Vector2i(-inward.y, inward.x)
	return Sweeps._peel_spot(map, d, far, inward, across * (-1 if rank % 2 == 0 else 1), 0 if rank < 2 else 1)
