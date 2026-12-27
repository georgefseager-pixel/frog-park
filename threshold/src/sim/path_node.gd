class_name PathNode
extends RefCounted
## One corner of a path. `wp` is null when nothing happens there.

var pos: Vector2i
var wp: Waypoint
## Put there for lining up at this door, not drawn by anybody. Or -1.
var auto: int = -1
## Drawn, but its waypoint was only lent for this door. Or -1.
var lent: int = -1


static func at(p: Vector2i, w: Waypoint = null) -> PathNode:
	var n := PathNode.new()
	n.pos = p
	n.wp = w
	return n


func copy() -> PathNode:
	var n := PathNode.at(pos, wp.copy() if wp != null else null)
	n.auto = auto
	n.lent = lent
	return n
