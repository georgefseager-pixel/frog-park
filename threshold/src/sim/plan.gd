class_name Plan
extends RefCounted
## One hero's orders. The first node is always where they are now, and the first and
## last nodes always carry a waypoint. The first waypoint has id 0 and nothing left on SAME.

var nodes: Array[PathNode] = []
var next_id: int = 1


static func standing(p: Vector2i) -> Plan:
	var plan := Plan.new()
	var w := Waypoint.new()
	w.move = Waypoint.WALK
	w.face = Waypoint.ALONG
	w.hold = Waypoint.FREE
	plan.nodes.append(PathNode.at(p, w))
	return plan


func copy() -> Plan:
	var c := Plan.new()
	c.next_id = next_id
	for n in nodes:
		c.nodes.append(n.copy())
	return c


func start() -> Waypoint:
	return nodes[0].wp


## Forgets the rest of the path and stands where they are.
func cut_short() -> void:
	while nodes.size() > 1:
		nodes.remove_at(1)
	start().move = Waypoint.WALK


func new_waypoint() -> Waypoint:
	var w := Waypoint.new()
	w.id = next_id
	next_id += 1
	return w


func has_path() -> bool:
	return nodes.size() > 1


func index_of(id: int) -> int:
	for n in nodes.size():
		if nodes[n].wp != null and nodes[n].wp.id == id:
			return n
	return -1


func move_at(index: int) -> int:
	for n in range(index, -1, -1):
		if nodes[n].wp != null and nodes[n].wp.move != Waypoint.SAME:
			return nodes[n].wp.move
	return Waypoint.WALK


func face_at(index: int) -> int:
	for n in range(index, -1, -1):
		if nodes[n].wp != null and nodes[n].wp.face != Waypoint.SAME:
			return nodes[n].wp.face
	return Waypoint.ALONG


func hold_at(index: int) -> int:
	for n in range(index, -1, -1):
		if nodes[n].wp != null and nodes[n].wp.hold != Waypoint.SAME:
			return nodes[n].wp.hold
	return Waypoint.FREE


## The spot they're keeping their eyes on at a node. Only means something when face_at is AT.
func watch_at(index: int) -> Vector2i:
	for n in range(index, -1, -1):
		if nodes[n].wp != null and nodes[n].wp.face != Waypoint.SAME:
			return nodes[n].wp.watch
	return Vector2i.ZERO


## Which way they will be looking at a node, given which way they look now.
func looking_at(index: int, now: int) -> int:
	return looking_from(index, nodes[index].pos, now)


## The same from any spot between this node and the next.
func looking_from(index: int, from: Vector2i, now: int) -> int:
	var face := face_at(index)
	if face == Waypoint.AT:
		var spot := watch_at(index)
		return Angles.of(spot - from) if spot != from else now
	if face >= 0:
		return face
	if index + 1 < nodes.size():
		return Angles.of(nodes[index + 1].pos - nodes[index].pos)
	if index > 0:
		return Angles.of(nodes[index].pos - nodes[index - 1].pos)
	return now


func length() -> int:
	var total := 0
	for n in range(1, nodes.size()):
		total += FloorMap.length(nodes[n].pos - nodes[n - 1].pos)
	return total


## Will this signal matter to them, now or later?
func waits_for(sig: int) -> bool:
	for n in nodes:
		if n.wp == null:
			continue
		if n.wp.wait == Waypoint.SIGNAL and n.wp.sig == sig:
			return true
		if n.wp.act == Waypoint.BLAST and n.wp.act_sig == sig:
			return true
	return false


## The node where they step up to a doorway they will go through, or -1.
func crossing(d: DoorSpec) -> int:
	for n in range(1, nodes.size()):
		if d.is_crossing(nodes[n - 1].pos, nodes[n].pos):
			return n - 1
	return -1


## The nearest spot on the path to p: {node, pos, gap}, where node is the corner before it.
func nearest_on_path(p: Vector2i, from_node: int = 0) -> Dictionary:
	var best := {"node": -1, "pos": p, "gap": 1 << 30}
	for n in range(from_node, nodes.size() - 1):
		var q := closest_on_line(nodes[n].pos, nodes[n + 1].pos, p)
		var gap := FloorMap.length(q - p)
		if gap < best["gap"]:
			best = {"node": n, "pos": q, "gap": gap}
	return best


static func closest_on_line(a: Vector2i, b: Vector2i, p: Vector2i) -> Vector2i:
	var dx := b.x - a.x
	var dy := b.y - a.y
	var len2 := dx * dx + dy * dy
	if len2 == 0:
		return a
	var t := clampi((p.x - a.x) * dx + (p.y - a.y) * dy, 0, len2)
	return Vector2i(a.x + dx * t / len2, a.y + dy * t / len2)


## Plain values, for comparing two plans.
func to_data() -> Array:
	var out: Array = []
	for n in nodes:
		out.append([n.pos.x, n.pos.y, n.wp.to_data() if n.wp != null else []])
	return out
