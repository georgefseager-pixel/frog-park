class_name PathBrush
extends RefCounted
## Turns a finger moving over the map into a legal path, one touch sample at a time.
## Open floor is followed freely. Where the finger crosses a wall, the path finds the way
## round, through the middle of a doorway. Going back over the line rubs it out.

var plan: Plan
var _nav: Navigator
var _map: FloorMap
## Nodes before this one were there when the stroke began.
var _first_new: int
var _last_sample: Vector2i
## A long way round, shown but not kept until the finger settles on the far side.
var _detour: Array[Vector2i] = []
var _beyond: Array[Vector2i] = []
## Where the last kept way round began, in case the finger comes back.
var _left_at: int = -1


func _init(nav: Navigator, base: Plan) -> void:
	_nav = nav
	_map = nav.map
	plan = base.copy()
	_first_new = plan.nodes.size() - 1
	_last_sample = tip()


## A stroke that starts again from the hero.
static func fresh(nav: Navigator, base: Plan) -> PathBrush:
	var p := base.copy()
	p.nodes.resize(1)
	return PathBrush.new(nav, p)


func tip() -> Vector2i:
	return plan.nodes[-1].pos


## Where the drawn line ends right now, including a way round that isn't settled yet.
func shown_tip() -> Vector2i:
	if not _beyond.is_empty():
		return _beyond[-1]
	return tip()


func add(finger: Vector2i) -> void:
	var from := shown_tip()
	var p := _map.nearest_standing(finger, from)
	if FloorMap.length(p - _last_sample) < Tuning.i("paths", "sample_mm"):
		return
	if _beyond.is_empty() and _rub_out(p):
		_last_sample = p
		return
	_last_sample = p
	if _map.is_clear(tip(), p):
		_detour.clear()
		_beyond.clear()
		_append(p)
		return
	if not _beyond.is_empty() and _map.is_clear(_beyond[-1], p):
		_beyond.append(p)
		if Navigator.length_of(_beyond[0], _beyond) >= Tuning.i("paths", "commit_run_mm"):
			_keep_detour()
		return
	_go_round(p)


## Lifts the finger. Gives back the finished plan.
func finish() -> Plan:
	if not _beyond.is_empty():
		_keep_detour()
	_nav.tidy(plan.nodes, mini(_first_new, plan.nodes.size() - 1))
	if plan.nodes[-1].wp == null:
		plan.nodes[-1].wp = plan.new_waypoint()
	return plan


## The plan as it should be drawn while the finger is still down.
func shown() -> Plan:
	if _beyond.is_empty():
		return plan
	var p := plan.copy()
	for q in _detour:
		p.nodes.append(PathNode.at(q))
	for q in _beyond:
		p.nodes.append(PathNode.at(q))
	return p


func _append(p: Vector2i) -> void:
	if p == tip():
		return
	_clear_plain_tip()
	plan.nodes.append(PathNode.at(p))


## The old end of the path stops being a waypoint once you draw on, unless it does something.
func _clear_plain_tip() -> void:
	if plan.nodes.size() > 1 and plan.nodes[-1].wp != null and plan.nodes[-1].wp.is_plain():
		plan.nodes[-1].wp = null


func _keep_detour() -> void:
	_left_at = plan.nodes.size() - 1
	for q in _detour:
		_append(q)
	for q in _beyond:
		_append(q)
	_detour.clear()
	_beyond.clear()


func _go_round(p: Vector2i) -> void:
	_detour.clear()
	_beyond.clear()
	_undo_pointless_detour(p)
	var way := _nav.route(tip(), p)
	if way.is_empty():
		return
	var direct := FloorMap.length(p - tip())
	var limit := int(direct * Tuning.f("paths", "detour_ratio")) + Tuning.i("paths", "detour_slack_mm")
	_beyond.append(way.pop_back())
	_detour = way
	if Navigator.length_of(tip(), way) + FloorMap.length(p - (way[-1] if not way.is_empty() else tip())) <= limit:
		_keep_detour()


## The finger slipped through a wall and came back. Forget the trip.
func _undo_pointless_detour(p: Vector2i) -> void:
	if _left_at < 0 or _left_at >= plan.nodes.size() - 1:
		return
	var walked := 0
	for n in range(_left_at + 1, plan.nodes.size()):
		if plan.nodes[n].wp != null:
			return
		walked += FloorMap.length(plan.nodes[n].pos - plan.nodes[n - 1].pos)
	walked += FloorMap.length(p - tip())
	var from := plan.nodes[_left_at].pos
	var way := _nav.route(from, p)
	if way.is_empty():
		return
	if Navigator.length_of(from, way) < int(walked * Tuning.f("paths", "shortcut_ratio")):
		plan.nodes.resize(_left_at + 1)
		_left_at = -1


## Moving back along the line shortens it, but never past a waypoint that does something.
func _rub_out(p: Vector2i) -> bool:
	var move := p - _last_sample
	var reach := Tuning.i("paths", "rub_out_reach_mm")
	var back := 0
	var best_gap := reach
	var best_node := -1
	var best_pos := Vector2i.ZERO
	var n := plan.nodes.size() - 2
	while n >= 0 and back < Tuning.i("paths", "rub_out_back_mm"):
		var ahead := plan.nodes[n + 1].wp
		if ahead != null and not ahead.is_plain():
			break
		var a := plan.nodes[n].pos
		var b := plan.nodes[n + 1].pos
		var q := Plan.closest_on_line(a, b, p)
		var gap := FloorMap.length(q - p)
		var along := (b.x - a.x) * move.x + (b.y - a.y) * move.y
		var backwards := along < 0 and 4 * along * along > (b - a).length_squared() * move.length_squared()
		if gap < best_gap and backwards and back + FloorMap.length(b - q) >= Tuning.i("paths", "rub_out_min_mm"):
			best_gap = gap
			best_node = n
			best_pos = q
		back += FloorMap.length(b - a)
		n -= 1
	if best_node < 0:
		return false
	for d in _map.doors:
		if d.in_doorway(best_pos) and d.is_crossing(plan.nodes[best_node].pos, plan.nodes[best_node + 1].pos):
			best_pos = plan.nodes[best_node].pos
	plan.nodes.resize(best_node + 1)
	if best_pos != plan.nodes[-1].pos:
		plan.nodes.append(PathNode.at(best_pos))
	_first_new = mini(_first_new, plan.nodes.size() - 1)
	_left_at = -1
	return true
