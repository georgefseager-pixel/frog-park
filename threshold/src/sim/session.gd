class_name Session
extends RefCounted
## A game in progress: plan, Go, pause, plan again.

enum { NOTHING_TO_DO, RUNNING, WAITING, FINISHED, PAUSED }

var map: FloorMap
var nav: Navigator
var world: World
var orders: Orders
var state: int = PAUSED


func _init(floor_map: FloorMap) -> void:
	map = floor_map
	nav = Navigator.new(map)
	world = World.fresh(map)
	orders = Orders.new(world, nav)


func is_running() -> bool:
	return state == RUNNING


## Runs the plan. Says no when there is nothing to run, or everyone needs a signal first.
func go() -> bool:
	if world.is_settled():
		return false
	orders.forget()
	state = RUNNING
	return true


func pause() -> void:
	if state == RUNNING:
		state = PAUSED
		orders.version += 1


## Releases everyone waiting for this signal, and sets time going if it was stopped.
func give_signal(sig: int) -> int:
	var count := world.give_signal(sig)
	if count > 0 and not is_running():
		orders.forget()
		if not go():
			orders.version += 1
	return count


## One step of the rules. Stops by itself when nobody has anything left to do.
func step() -> void:
	if not is_running():
		return
	world.step()
	for e in world.events:
		if e["kind"] == World.DOOR_OPENED:
			nav.set_door(map.doors[e["door"]], true)
	if world.is_settled():
		var waiting := false
		for hero in world.heroes:
			waiting = waiting or hero.is_waiting_for_signal()
		state = WAITING if waiting else FINISHED
		orders.version += 1
