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
## Raids only. Standing guard: what they've turned to watch, the noise that made them, and how
## much longer they'll expect something from there. Hunting means they've left it, to chase or to look.
var watching := Vector2i.ZERO
var watch_for := Vector2i(-1, -1)
var hold_ms: int = 0
var hunting: bool = false
## They'll go and see what the noise was when this runs out, or -1.
var look_in_ms: int = -1
## Blows their shield has taken since it was last knocked aside.
var battered: int = 0
## The places they walk between while nothing is wrong, and how long until the next.
var beat: Array[Vector2i] = []
var beat_at: int = 0
var beat_ms: int = 0
## Which fight they belong to.
var squad: int = 0
## How long they have been drumming.
var drum_ms: int = 0
## Whose roar they can't ignore, and for how long.
var taunted_by: int = -1
var taunt_ms: int = 0
## Going round the long way to come up behind them.
var flanking: bool = false
## For the king: how many he has called, and how long until the next.
var called: int = 0
var call_ms: int = 0
var opening: int = -1
## Where they are sliding to on ice, or (-1, -1).
var slide_to := Vector2i(-1, -1)
## How long until a heap of bones gets up, or 0 when it isn't one.
var bones_ms: int = 0
## What a mimic is pretending to be: "box", "door", or "" once it's given up.
var disguise: String = ""
## The next blow is a breath of fire, and how long until the one after.
var is_breathing: bool = false
var breath_ms: int = 0
## The bone pile that made it, or -1.
var made_by: int = -1
## Can the party see them, and have they ever?
var in_view: bool = false
var was_seen: bool = false


## Dead, and not coming back.
func is_gone() -> bool:
	return health <= 0 and bones_ms <= 0


func is_calm() -> bool:
	return state == UNAWARE
