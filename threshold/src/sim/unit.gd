class_name Unit
extends RefCounted
## What heroes and monsters have in common.

var index: int
var kind: UnitKind
var pos: Vector2i
var facing: int
var health: int
var stun_ms: int = 0
## Until the next attack can start.
var rest_ms: int = 0


func is_alive() -> bool:
	return health > 0


func copy_unit(c: Unit) -> void:
	c.index = index
	c.kind = kind
	c.pos = pos
	c.facing = facing
	c.health = health
	c.stun_ms = stun_ms
	c.rest_ms = rest_ms


## Is that spot within this many tenths of a degree of straight ahead?
func faces(p: Vector2i, within: int) -> bool:
	return p == pos or absi(Angles.diff(facing, Angles.of(p - pos))) <= within
