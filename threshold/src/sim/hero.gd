class_name Hero
extends RefCounted

var index: int
var pos: Vector2i
var facing: int
var plan: Plan
## The door being opened this step, or -1.
var opening: int = -1


func copy() -> Hero:
	var c := Hero.new()
	c.index = index
	c.pos = pos
	c.facing = facing
	c.plan = plan.copy()
	c.opening = opening
	return c


func is_waiting_for_signal() -> bool:
	return plan.start().wait == Waypoint.SIGNAL


func has_finished() -> bool:
	if plan.has_path() or plan.start().wait != Waypoint.NO_WAIT:
		return false
	return plan.start().face < 0 or plan.start().face == facing
