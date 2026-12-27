class_name DoorSpec
extends RefCounted
## Where a door is. Whether it is open belongs to World.

var id: int
var cells: Rect2i
## The doorway itself, in millimetres.
var rect: Rect2i
var centre: Vector2i
## True when you walk through it left to right, false when up and down.
var sideways: bool
## Iron doors can't be kicked in or burned.
var iron: bool
var locked: bool
## A cracked stretch of wall. Only a Barbarian or an ogre gets through, and they leave a hole.
var wall: bool
## A cracked wall round a building. Only powder gets through, but anybody can carry it.
var cracked: bool
## Where a hero stands on either side. Every path through goes straight from one to the other.
var front: Vector2i
var back: Vector2i


## Which of the two standing points is on the same side as p.
func near_side(p: Vector2i) -> Vector2i:
	if sideways:
		return front if p.x < centre.x else back
	return front if p.y < centre.y else back


func far_side(p: Vector2i) -> Vector2i:
	return back if near_side(p) == front else front


func is_crossing(a: Vector2i, b: Vector2i) -> bool:
	return (a == front and b == back) or (a == back and b == front)


## True when p is between the two standing points, so a hero there is in the doorway.
func in_doorway(p: Vector2i) -> bool:
	if sideways:
		return p.x > front.x and p.x < back.x and p.y >= rect.position.y and p.y <= rect.end.y
	return p.y > front.y and p.y < back.y and p.x >= rect.position.x and p.x <= rect.end.x
