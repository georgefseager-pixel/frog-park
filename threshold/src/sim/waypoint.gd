class_name Waypoint
extends RefCounted
## What a hero does from a point on their path. Anything left on SAME carries on as before.

enum { CREEP, WALK, RUN }
enum { NO_WAIT, SECONDS, SIGNAL, CLEAR }
enum { SUN, MOON, STAR }
enum { NO_ACT, LISTEN, PEEK, OPEN, KICK, BLAST, PICK, CAST, SMASH }

const SAME := -1
const ALONG := -2
const SIGNALS := 3
const FREE := -2
## Keep your eyes on a spot, wherever you walk.
const AT := -3

var id: int = 0
var move: int = SAME
## A direction in tenths of a degree, or ALONG, or AT, or SAME.
var face: int = SAME
var watch := Vector2i.ZERO
var wait: int = NO_WAIT
var wait_ms: int = 0
var sig: int = SUN
## Something to do here, after any wait.
var act: int = NO_ACT
var act_ms: int = 0
## The door an action is for, or -1.
var door: int = -1
## The signal that sets off a blast.
var act_sig: int = SUN
## The ability to use, where to aim it, and which friend it's for.
var card: String = ""
var aim_at := Vector2i.ZERO
var aim_hero: int = -1
## Hold attacks until this signal: a signal, FREE, or SAME.
var hold: int = SAME


func copy() -> Waypoint:
	var c := Waypoint.new()
	c.id = id
	c.move = move
	c.face = face
	c.watch = watch
	c.wait = wait
	c.wait_ms = wait_ms
	c.sig = sig
	c.act = act
	c.act_ms = act_ms
	c.door = door
	c.act_sig = act_sig
	c.card = card
	c.aim_at = aim_at
	c.aim_hero = aim_hero
	c.hold = hold
	return c


func is_plain() -> bool:
	return move == SAME and face == SAME and wait == NO_WAIT and act == NO_ACT and hold == SAME


func to_data() -> Array:
	return [id, move, face, wait, wait_ms, sig, act, act_ms, door, act_sig, hold, card, aim_at.x, aim_at.y, aim_hero, watch.x, watch.y]
