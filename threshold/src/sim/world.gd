class_name World
extends RefCounted
## Everything that is true at one moment, and the rules for the next 50 ms.
## No randomness and no fractions: the same plans always give the same result.

const DOOR_OPENED := "door_opened"

var map: FloorMap
var heroes: Array[Hero] = []
var tick: int = 0
var door_open: PackedByteArray
var door_ms: PackedInt32Array
## 1 where sight stops: walls, pillars and closed doors.
var blocks_sight: PackedByteArray
## 1 for floor the party has looked at.
var seen: PackedByteArray
var tracks_seen: bool = true
## What happened in the last step.
var events: Array[Dictionary] = []


static func fresh(floor_map: FloorMap) -> World:
	var w := World.new()
	w.map = floor_map
	w.door_open.resize(floor_map.doors.size())
	w.door_ms.resize(floor_map.doors.size())
	w.blocks_sight = floor_map.solid.duplicate()
	for d in floor_map.doors:
		w._set_door_sight(d, 1)
	w.seen.resize(floor_map.w * floor_map.h)
	for n in floor_map.starts.size():
		var hero := Hero.new()
		hero.index = n
		hero.pos = floor_map.starts[n]
		hero.facing = floor_map.start_facing
		hero.plan = Plan.standing(hero.pos)
		w.heroes.append(hero)
	w.look()
	return w


## A copy that knows only what the party knows, for the preview.
func copy_for_preview() -> World:
	var w := World.new()
	w.map = map
	w.tick = tick
	w.door_open = door_open.duplicate()
	w.door_ms = door_ms.duplicate()
	w.blocks_sight = blocks_sight.duplicate()
	w.tracks_seen = false
	for hero in heroes:
		w.heroes.append(hero.copy())
	return w


func step() -> void:
	tick += 1
	events.clear()
	for hero in heroes:
		_step_hero(hero)
	_step_doors()
	if tracks_seen and tick % Tuning.shared().seen_every == 0:
		look()


## Everyone waiting for this signal right now is released. Returns how many that was.
func give_signal(sig: int) -> int:
	var count := 0
	for hero in heroes:
		var w := hero.plan.start()
		if w.wait == Waypoint.SIGNAL and w.sig == sig:
			w.wait = Waypoint.NO_WAIT
			count += 1
	return count


func waiting_for(sig: int) -> int:
	var count := 0
	for hero in heroes:
		if hero.is_waiting_for_signal() and hero.plan.start().sig == sig:
			count += 1
	return count


## True when nothing more can happen until the player does something.
func is_settled() -> bool:
	for hero in heroes:
		if not hero.has_finished() and not hero.is_waiting_for_signal():
			return false
	return true


## The signal a careful player would give now: one that everybody who needs it is ready for.
## If two groups are each waiting for the other, the first signal anyone is waiting for.
func next_signal() -> int:
	var anyone := false
	for hero in heroes:
		anyone = anyone or hero.is_waiting_for_signal()
	if not anyone:
		return -1
	var fallback := -1
	for sig in Waypoint.SIGNALS:
		if waiting_for(sig) == 0:
			continue
		if fallback < 0:
			fallback = sig
		var late := false
		for hero in heroes:
			var ready := hero.is_waiting_for_signal() and hero.plan.start().sig == sig
			if not ready and hero.plan.waits_for(sig):
				late = true
		if not late:
			return sig
	return fallback if is_settled() else -1


func _step_hero(hero: Hero) -> void:
	var t := Tuning.shared()
	var here := hero.plan.start()
	hero.opening = -1
	var still := false
	if here.wait == Waypoint.SECONDS:
		here.wait_ms -= t.step_ms
		if here.wait_ms <= 0:
			here.wait = Waypoint.NO_WAIT
			here.wait_ms = 0
		still = true
	elif here.wait == Waypoint.SIGNAL:
		still = true
	if not still and hero.plan.has_path():
		_walk(hero, t.speed_mm_s[here.move] * t.step_ms / 1000)
	hero.plan.nodes[0].pos = hero.pos
	_turn(hero, t)


func _walk(hero: Hero, steps_mm: int) -> void:
	var nodes := hero.plan.nodes
	var left := steps_mm
	while left > 0 and nodes.size() > 1:
		var target := nodes[1].pos
		var door := _shut_door_between(hero.pos, target)
		if door >= 0:
			hero.opening = door
			return
		var gap := FloorMap.length(target - hero.pos)
		if gap > left:
			hero.pos += Vector2i((target.x - hero.pos.x) * left / gap, (target.y - hero.pos.y) * left / gap)
			return
		hero.pos = target
		left -= gap
		var reached := nodes[1].wp
		nodes.remove_at(1)
		nodes[0].pos = target
		if reached != null:
			_reach(hero.plan, reached)
			return


## The settings of a waypoint take over from the ones before it.
func _reach(plan: Plan, w: Waypoint) -> void:
	var here := plan.start()
	if w.move != Waypoint.SAME:
		here.move = w.move
	if w.face != Waypoint.SAME:
		here.face = w.face
	here.wait = w.wait
	here.wait_ms = w.wait_ms
	here.sig = w.sig
	if not plan.has_path():
		here.move = Waypoint.WALK


func _shut_door_between(a: Vector2i, b: Vector2i) -> int:
	for d in map.doors:
		if door_open[d.id] == 0 and d.is_crossing(a, b):
			return d.id
	return -1


func _turn(hero: Hero, t: Tuning) -> void:
	var here := hero.plan.start()
	if here.face >= 0:
		hero.facing = Angles.turn(hero.facing, here.face, t.turn_per_step)
		if hero.facing == here.face and not hero.plan.has_path():
			here.face = Waypoint.ALONG
		return
	if not hero.plan.has_path():
		return
	var ahead := _point_ahead(hero.plan, t.look_ahead_mm) - hero.pos
	if ahead != Vector2i.ZERO:
		hero.facing = Angles.turn(hero.facing, Angles.of(ahead), t.turn_per_step)


## Looking a little way down the path keeps a wobbly line from making heroes shake their heads.
func _point_ahead(plan: Plan, distance: int) -> Vector2i:
	var left := distance
	for n in range(1, plan.nodes.size()):
		var a := plan.nodes[n - 1].pos
		var b := plan.nodes[n].pos
		var gap := FloorMap.length(b - a)
		if gap >= left:
			return a + Vector2i((b.x - a.x) * left / gap, (b.y - a.y) * left / gap)
		left -= gap
	return plan.nodes[-1].pos


func _step_doors() -> void:
	var t := Tuning.shared()
	for d in map.doors:
		if door_open[d.id] == 1:
			continue
		var by := -1
		for hero in heroes:
			if hero.opening == d.id:
				by = hero.index
				break
		if by < 0:
			door_ms[d.id] = 0
			continue
		door_ms[d.id] += t.step_ms
		if door_ms[d.id] >= t.open_quietly_ms:
			door_open[d.id] = 1
			_set_door_sight(d, 0)
			events.append({"kind": DOOR_OPENED, "door": d.id, "hero": by})


func _set_door_sight(d: DoorSpec, value: int) -> void:
	for y in range(d.cells.position.y, d.cells.end.y):
		for x in range(d.cells.position.x, d.cells.end.x):
			blocks_sight[y * map.w + x] = value


## Marks the floor the party can see right now.
func look() -> void:
	for hero in heroes:
		Sight.mark_seen(map, blocks_sight, hero.pos, hero.facing, seen)
