class_name Waypoint
extends RefCounted
## What a hero does from a point on their path. Anything left on SAME carries on as before.

enum { CREEP, WALK, RUN }
enum { NO_WAIT, SECONDS, SIGNAL }
enum { SUN, MOON, STAR }

const SAME := -1
const ALONG := -2
const SIGNALS := 3

var id: int = 0
var move: int = SAME
## A direction in tenths of a degree, or ALONG, or SAME.
var face: int = SAME
var wait: int = NO_WAIT
var wait_ms: int = 0
var sig: int = SUN


func copy() -> Waypoint:
	var c := Waypoint.new()
	c.id = id
	c.move = move
	c.face = face
	c.wait = wait
	c.wait_ms = wait_ms
	c.sig = sig
	return c


func is_plain() -> bool:
	return move == SAME and face == SAME and wait == NO_WAIT


func to_data() -> Array:
	return [id, move, face, wait, wait_ms, sig]
