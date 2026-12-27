class_name Hero
extends Unit

## Who they are. Practice rooms have nobody in particular in them.
var title: String = ""
var look: int = 0
var tint: int = 0
## Their personality.
var nature: String = ""
var level: int = 1
var plan: Plan
## The door being opened by walking up to it this step, or -1.
var opening: int = -1
## The signal that will blow the door they are standing at, or -1.
var blocked_sig: int = -1
## The door they are peeking through, or -1.
var peeking: int = -1
var is_running: bool = false
## On ice there is no stopping and no fighting until the end of the line.
var is_sliding: bool = false
## How long they have been doing the action at this waypoint.
var act_ms: int = 0
## Monster they are fighting, or -1.
var target: int = -1
## How long each monster has been in view.
var watched_ms: PackedInt32Array = []
## The last spell they cast, for Spellkick.
var last_spell: String = ""
## Doing something that a signal set off.
var on_signal: bool = false
## A spell or a trick they'll use the moment they have a clear shot at where it's aimed.
var ready: Waypoint = null
## How long they've stood back to shoot at somebody who's in their way.
var kept_off_ms: int = 0
## Where the last blow came from, until they've turned to face it. Raids only.
var stung := Vector2i(-1, -1)
## How long they have been standing still.
var still_ms: int = 0
## Time since their last footstep was loud enough to matter.
var walked_ms: int = 0


## Their name, or their class if they haven't got one.
func called() -> String:
	return title if title != "" else kind.name


## The same person, on another floor.
func become(who: Hero) -> void:
	title = who.title
	look = who.look
	tint = who.tint
	nature = who.nature
	level = who.level
	cards = who.cards
	last_spell = who.last_spell


## A night in camp: healed, with everything full again.
func rest() -> void:
	refill("fight")
	refill("floor")
	health = max_health()
	armour = max_armour()


func copy() -> Hero:
	var c := Hero.new()
	copy_unit(c)
	c.title = title
	c.tint = tint
	c.plan = plan.copy()
	c.kept_off_ms = kept_off_ms
	c.stung = stung
	c.act_ms = act_ms
	c.last_spell = last_spell
	c.on_signal = on_signal
	return c


## Would this signal release them, or let them attack, right now?
func wants(sig: int) -> bool:
	var here := plan.start()
	return waiting_sig() == sig or here.hold == sig


## The signal they are standing still for, or -1.
func waiting_sig() -> int:
	var here := plan.start()
	if here.wait == Waypoint.SIGNAL:
		return here.sig
	return blocked_sig


func is_waiting_for_signal() -> bool:
	return waiting_sig() >= 0


func has_finished() -> bool:
	var here := plan.start()
	if plan.has_path() or here.wait != Waypoint.NO_WAIT or here.act != Waypoint.NO_ACT:
		return false
	if here.face == Waypoint.AT and here.watch != pos and target < 0:
		return absi(Angles.diff(facing, Angles.of(here.watch - pos))) <= 20
	return here.face < 0 or here.face == facing or target >= 0
