class_name Session
extends RefCounted
## A game in progress: plan, Go, pause, plan again.

enum { NOTHING_TO_DO, RUNNING, WAITING, FINISHED, PAUSED, LOST, CLEARED, WON }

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
	return state == LOST or state == CLEARED or state == WON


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
	orders.mind_walls(false)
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
	# A practice room is over when it's clear. A floor is over when you leave it.
	if map.depth == 0 and not world.monsters.is_empty() and world.monsters_left() == 0:
		_stop(CLEARED)
		return
	if not is_running():
		return
	for e in world.events:
		if e["kind"] == World.FIGHT_OVER and map.depth > 0:
			notice = {"text": "The fight is over. Armour and abilities are back.", "pos": world.heroes[_first_alive()].pos}
			_stop(PAUSED)
			return
	if not world.is_settled():
		_holding = false
		return
	if _holding:
		_hold_left -= Tuning.shared().step_ms
		if _hold_left > 0 or world.any_in_view() and world.is_fighting():
			return
	var waiting := false
	for hero in world.heroes:
		waiting = waiting or (hero.is_alive() and hero.is_waiting_for_signal())
	_stop(WAITING if waiting else FINISHED)


func _first_alive() -> int:
	for hero in world.heroes:
		if hero.is_alive():
			return hero.index
	return 0


func _stop(why: int) -> void:
	state = why
	orders.mind_walls(true)
	orders.version += 1


func _check_alarms() -> void:
	var found: Dictionary = {}
	var urgent := false
	for e in world.events:
		match e["kind"]:
			World.HERO_DIED:
				found = {"text": "%s was killed by %s." % [world.heroes[e["hero"]].called(), e["by"]], "pos": e["pos"]}
				urgent = true
			World.HIT:
				var slow: bool = e.get("why", "") in ["fire", "poison"]
				if e.has("hero") and not urgent and not slow and e["amount"] + e.get("soaked", 0) > 0:
					found = {"text": "%s is hit!" % world.heroes[e["hero"]].called(), "pos": e["pos"]}
				if e.has("hero") and e["amount"] > 0:
					hits_taken += 1
			World.CONDITION:
				if e.has("hero") and not urgent and e["what"] in ["burning", "poisoned"]:
					found = {"text": "%s is %s!" % [world.heroes[e["hero"]].called(), "on fire" if e["what"] == "burning" else "poisoned"], "pos": e["pos"]}
			World.LOCKED:
				if found.is_empty():
					var it := map.doors[e["door"]]
					found = {"text": "That's a wall. It needs a Barbarian." if it.wall else "That door is %s." % ("locked" if world.door_locked[e["door"]] == 1 else "iron. It won't be kicked in"), "pos": e["pos"]}
			World.FAILED:
				if found.is_empty():
					found = {"text": "%s couldn't reach with %s." % [world.heroes[e["hero"]].called(), Card.find(e["card"]).name], "pos": e["pos"]}
			World.BIG_ATTACK:
				if found.is_empty() and world.monsters[e["monster"]].in_view:
					var it := world.monsters[e["monster"]]
					found = {"text": "The dragon breathes in. Get out of the way or behind something!" if it.is_breathing else "The %s is winding up a big swing." % it.kind.name, "pos": e["pos"]}
			World.FUSE:
				if found.is_empty() and world.is_seen_by_party(e["pos"]):
					found = {"text": "It's about to go off. Get clear!", "pos": e["pos"]}
			World.SINGED:
				if e.has("hero") and not urgent:
					found = {"text": "%s went in the lava!" % world.heroes[e["hero"]].called(), "pos": e["pos"]}
			World.DRUMMING:
				if world.monsters[e["monster"]].in_view and not urgent:
					found = {"text": "The drummer is about to wake the whole floor!", "pos": e["pos"]}
			World.DRUMMED:
				if not urgent:
					found = {"text": "The drum has woken the whole floor.", "pos": e["pos"]}
			World.CALLED:
				if not urgent:
					found = {"text": "The Goblin King calls for more goblins!" if world.monsters[e["monster"]].kind.boss else "More bones are getting up. Break the piles!", "pos": e["pos"]}
			World.ROSE:
				if not urgent and world.monsters[e["monster"]].in_view:
					var boss: bool = world.monsters[e["monster"]].kind.boss
					found = {"text": "The Skeleton King gets up again. Break his bone piles!" if boss else "The bones get up again. Walk over them to smash them.", "pos": e["pos"]}
			World.SPRUNG:
				if not urgent:
					found = {"text": "It's a mimic!", "pos": e["pos"]}
			World.DOOR_OPENED:
				if e["how"] == Waypoint.SMASH and e["hero"] < 0 and not urgent and world.is_seen_by_party(e["pos"]):
					found = {"text": "Something big comes through the wall!", "pos": e["pos"]}
			World.SEEN:
				if found.is_empty():
					found = {"text": "%s!" % _sentence(called(world.monsters[e["monster"]].kind)), "pos": e["pos"]}
	if found.is_empty():
		return
	# Several things often happen in the same breath. One pause covers them.
	var gap := Tuning.i("fight", "pause_gap_ms") / Tuning.shared().step_ms
	if not urgent and world.tick - _last_alarm < gap:
		return
	_last_alarm = world.tick
	notice = found
	_stop(PAUSED)


## "a goblin", but "the Goblin King".
static func called(k: UnitKind) -> String:
	return "the " + k.name if k.boss else with_article(k.name)


static func with_article(name: String) -> String:
	return ("an " if name.left(1).to_lower() in ["a", "e", "i", "o", "u"] else "a ") + name


static func _sentence(words: String) -> String:
	return words.left(1).to_upper() + words.substr(1)
