class_name Session
extends RefCounted
## A game in progress: plan, Go, pause, plan again.

enum { NOTHING_TO_DO, RUNNING, WAITING, FINISHED, PAUSED, LOST, CLEARED }

var map: FloorMap
var nav: Navigator
var world: World
var orders: Orders
var state: int = PAUSED
## Why it stopped, and where to look: {text, pos}. Empty when the player stopped it.
var notice: Dictionary = {}
var hits_taken: int = 0

var _last_alarm: int = -1000
var _holding: bool = false
var _hold_left: int = 0


func _init(floor_map: FloorMap) -> void:
	map = floor_map
	nav = Navigator.new(map)
	world = World.fresh(map, nav)
	orders = Orders.new(world, nav)


func is_running() -> bool:
	return state == RUNNING


func is_over() -> bool:
	return state == LOST or state == CLEARED


## True when Go would only make everyone hold their ground for a moment.
func would_hold() -> bool:
	return world.is_settled() and world.monsters_left() > 0


## Runs the plan. Says no when there is nothing to run and nothing to wait for.
func go() -> bool:
	if is_over():
		return false
	_holding = world.is_settled()
	if _holding and world.monsters_left() == 0:
		return false
	_hold_left = Tuning.i("fight", "hold_ms")
	orders.forget()
	notice = {}
	state = RUNNING
	return true


func pause() -> void:
	if state == RUNNING:
		_stop(PAUSED)


## Releases everyone waiting for this signal, and sets time going if it was stopped.
func give_signal(sig: int) -> int:
	if is_over():
		return 0
	var count := world.give_signal(sig)
	if count > 0 and not is_running():
		orders.forget()
		if not go():
			orders.version += 1
	return count


## One step of the rules. Stops by itself when something important happens.
func step() -> void:
	if not is_running():
		return
	world.step()
	_check_alarms()
	if world.heroes_left() == 0:
		_stop(LOST)
		return
	if not world.monsters.is_empty() and world.monsters_left() == 0:
		_stop(CLEARED)
		return
	if not is_running():
		return
	if not world.is_settled():
		_holding = false
		return
	if _holding:
		_hold_left -= Tuning.shared().step_ms
		if _hold_left > 0 or world.any_in_view():
			return
	var waiting := false
	for hero in world.heroes:
		waiting = waiting or (hero.is_alive() and hero.is_waiting_for_signal())
	_stop(WAITING if waiting else FINISHED)


func _stop(why: int) -> void:
	state = why
	orders.version += 1


func _check_alarms() -> void:
	var found: Dictionary = {}
	var urgent := false
	for e in world.events:
		match e["kind"]:
			World.HERO_DIED:
				found = {"text": "%s was killed by %s." % [world.heroes[e["hero"]].kind.name, with_article(e["by"])], "pos": e["pos"]}
				urgent = true
			World.HIT:
				if e.has("hero") and not urgent:
					found = {"text": "%s is hit!" % world.heroes[e["hero"]].kind.name, "pos": e["pos"]}
				if e.has("hero"):
					hits_taken += 1
			World.BIG_ATTACK:
				if found.is_empty() and world.monsters[e["monster"]].in_view:
					found = {"text": "The %s is winding up a big swing." % world.monsters[e["monster"]].kind.name, "pos": e["pos"]}
			World.SEEN:
				if found.is_empty():
					found = {"text": "%s!" % _sentence(with_article(world.monsters[e["monster"]].kind.name)), "pos": e["pos"]}
	if found.is_empty():
		return
	# Several things often happen in the same breath. One pause covers them.
	var gap := Tuning.i("fight", "pause_gap_ms") / Tuning.shared().step_ms
	if not urgent and world.tick - _last_alarm < gap:
		return
	_last_alarm = world.tick
	notice = found
	_stop(PAUSED)


static func with_article(name: String) -> String:
	return ("an " if name.left(1).to_lower() in ["a", "e", "i", "o", "u"] else "a ") + name


static func _sentence(words: String) -> String:
	return words.left(1).to_upper() + words.substr(1)
