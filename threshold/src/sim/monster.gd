class_name Monster
extends Unit

enum { UNAWARE, SUSPICIOUS, ALERT, SEARCHING }

var state: int = UNAWARE
var home: Vector2i
var home_facing: int
## While this runs they can't react to anything.
var surprise_ms: int = 0
## Time left before they act on a hero in view.
var react_ms: int = 0
## Hero they are after, or -1.
var target: int = -1
var windup_ms: int = -1
## Which way a big swing will land.
var windup_facing: int = 0
var goal: Vector2i
var way: Array[Vector2i] = []
var think_ms: int = 0
var pause_ms: int = 0
var peek_ms: int = 0
var has_called: bool = false
## Which fight they belong to.
var squad: int = 0
## How long they have been drumming.
var drum_ms: int = 0
## Going round the long way to come up behind them.
var flanking: bool = false
## For the king: how many he has called, and how long until the next.
var called: int = 0
var call_ms: int = 0
var opening: int = -1
## Where they are sliding to on ice, or (-1, -1).
var slide_to := Vector2i(-1, -1)
## Can the party see them, and have they ever?
var in_view: bool = false
var was_seen: bool = false


func is_calm() -> bool:
	return state == UNAWARE
