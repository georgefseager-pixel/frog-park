class_name PathNode
extends RefCounted
## One corner of a path. `wp` is null when nothing happens there.

var pos: Vector2i
var wp: Waypoint


static func at(p: Vector2i, w: Waypoint = null) -> PathNode:
	var n := PathNode.new()
	n.pos = p
	n.wp = w
	return n


func copy() -> PathNode:
	return PathNode.at(pos, wp.copy() if wp != null else null)
