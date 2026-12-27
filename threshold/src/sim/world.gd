class_name World
extends RefCounted
## Everything that is true at one moment, and the rules for the next 50 ms.
## No randomness and no fractions: the same plans always give the same result.

const DOOR_OPENED := "door_opened"
const CHARGE_SET := "charge_set"
const NOISE := "noise"
const HEARD := "heard"
const HIT := "hit"
const SHOT := "shot"
const SEEN := "seen"
const BIG_ATTACK := "big_attack"
const HERO_DIED := "hero_died"
const MONSTER_DIED := "monster_died"

var map: FloorMap
var nav: Navigator
var heroes: Array[Hero] = []
var monsters: Array[Monster] = []
var tick: int = 0
var door_open: PackedByteArray
## 1 for doors blown off their hinges.
var door_gone: PackedByteArray
var door_ms: PackedInt32Array
## The signal that will set off a charge on this door, or -1.
var door_charge: PackedInt32Array
## 1 where sight stops: walls, pillars and closed doors.
var blocks_sight: PackedByteArray
## 1 for floor the party has looked at.
var seen: PackedByteArray
## Where monsters were last seen or heard: {monster, pos, ms, heard, kind}
var markers: Array[Dictionary] = []
var is_preview: bool = false
## What happened in the last step.
var events: Array[Dictionary] = []


static func fresh(floor_map: FloorMap, navigator: Navigator) -> World:
	var w := World.new()
	w.map = floor_map
	w.nav = navigator
	w.door_open.resize(floor_map.doors.size())
	w.door_gone.resize(floor_map.doors.size())
	w.door_ms.resize(floor_map.doors.size())
	w.door_charge.resize(floor_map.doors.size())
	w.door_charge.fill(-1)
	w.blocks_sight = floor_map.solid.duplicate()
	for d in floor_map.doors:
		w._set_door_sight(d, 1)
	w.seen.resize(floor_map.w * floor_map.h)
	for n in floor_map.starts.size():
		var hero := Hero.new()
		hero.index = n
		hero.kind = UnitKind.hero(floor_map.hero_kinds[n % floor_map.hero_kinds.size()])
		hero.health = hero.kind.health
		hero.pos = floor_map.starts[n]
		hero.facing = floor_map.start_facing
		hero.plan = Plan.standing(hero.pos)
		w.heroes.append(hero)
	for spot in floor_map.monsters:
		var m := Monster.new()
		m.index = w.monsters.size()
		m.kind = UnitKind.monster(spot["kind"])
		m.health = m.kind.health
		m.pos = spot["pos"]
		m.facing = spot["facing"]
		m.home = m.pos
		m.home_facing = m.facing
		m.goal = m.pos
		w.monsters.append(m)
	for hero in w.heroes:
		hero.watched_ms.resize(w.monsters.size())
	w._update_views()
	for hero in w.heroes:
		hero.watched_ms.fill(0)
	w.events.clear()
	w.look()
	return w


## A copy that knows only what the party knows, for the preview. It has no monsters in it,
## so it can't give any away.
func copy_for_preview() -> World:
	var w := World.new()
	w.map = map
	w.nav = nav
	w.tick = tick
	w.door_open = door_open.duplicate()
	w.door_gone = door_gone.duplicate()
	w.door_ms = door_ms.duplicate()
	w.door_charge = door_charge.duplicate()
	w.blocks_sight = blocks_sight.duplicate()
	w.is_preview = true
	for hero in heroes:
		w.heroes.append(hero.copy())
	return w


func step() -> void:
	tick += 1
	events.clear()
	for hero in heroes:
		if hero.is_alive():
			_step_hero(hero)
	_step_doors()
	if is_preview:
		return
	_step_markers()
	_update_views()
	for hero in heroes:
		if hero.is_alive():
			_fight(hero)
	for m in monsters:
		if m.is_alive():
			Brain.step(self, m)
	Brain.keep_apart(self)
	if tick % Tuning.shared().seen_every == 0:
		look()


# --- Signals ---------------------------------------------------------------------

## Everyone waiting for this signal right now is released, and charges set for it go off.
func give_signal(sig: int) -> int:
	var count := 0
	for hero in heroes:
		if not hero.is_alive():
			continue
		var w := hero.plan.start()
		if hero.wants(sig):
			count += 1
		if w.wait == Waypoint.SIGNAL and w.sig == sig:
			w.wait = Waypoint.NO_WAIT
		if w.hold == sig:
			w.hold = Waypoint.FREE
	for d in map.doors:
		if door_charge[d.id] == sig:
			door_charge[d.id] = -1
			count += 1
			if door_open[d.id] == 0:
				open_door(d, Waypoint.BLAST, -1, false)
	return count


## How many are ready for this signal now.
func waiting_for(sig: int) -> int:
	var count := door_charge.count(sig)
	for hero in heroes:
		if hero.is_alive() and hero.wants(sig):
			count += 1
	return count


## How many are ready for it, or will be later in their plan.
func needing(sig: int) -> int:
	var count := door_charge.count(sig)
	for hero in heroes:
		if hero.is_alive() and (hero.wants(sig) or hero.plan.waits_for(sig)):
			count += 1
	return count


## True when nothing more can happen until the player does something.
func is_settled() -> bool:
	for hero in heroes:
		if hero.is_alive() and not hero.has_finished() and not hero.is_waiting_for_signal():
			return false
	return true


## The signal a careful player would give now: one that everybody who needs it is ready for.
## If two groups are each waiting for the other, the first signal anyone is waiting for.
func next_signal() -> int:
	var fallback := -1
	for sig in Waypoint.SIGNALS:
		var ready := waiting_for(sig)
		if ready == 0:
			continue
		if fallback < 0:
			fallback = sig
		if ready == needing(sig):
			return sig
	return fallback if is_settled() else -1


# --- Heroes: orders -----------------------------------------------------------------

func _step_hero(hero: Hero) -> void:
	var t := Tuning.shared()
	hero.opening = -1
	hero.blocked_sig = -1
	hero.peeking = -1
	hero.is_running = false
	hero.rest_ms = maxi(hero.rest_ms - t.step_ms, 0)
	if hero.stun_ms > 0:
		hero.stun_ms -= t.step_ms
		return
	var here := hero.plan.start()
	var still := false
	match here.wait:
		Waypoint.SECONDS:
			here.wait_ms -= t.step_ms
			if here.wait_ms <= 0:
				here.wait = Waypoint.NO_WAIT
				here.wait_ms = 0
			still = true
		Waypoint.SIGNAL:
			still = true
		Waypoint.CLEAR:
			if any_in_view():
				still = true
			else:
				here.wait = Waypoint.NO_WAIT
	if not still and here.act != Waypoint.NO_ACT:
		_act(hero, here)
		still = true
	if not still and hero.plan.has_path():
		_walk(hero, t.speed_mm_s[here.move] * t.step_ms / 1000)
	hero.plan.nodes[0].pos = hero.pos
	_turn(hero, t)


func any_in_view() -> bool:
	for m in monsters:
		if m.is_alive() and m.in_view:
			return true
	return false


func _walk(hero: Hero, steps_mm: int) -> void:
	var nodes := hero.plan.nodes
	var move := nodes[0].wp.move
	var left := steps_mm
	while left > 0 and nodes.size() > 1:
		var target := nodes[1].pos
		var door := shut_door_between(hero.pos, target)
		if door >= 0:
			if door_charge[door] >= 0:
				hero.blocked_sig = door_charge[door]
			else:
				hero.opening = door
			return
		hero.is_running = move == Waypoint.RUN
		var gap := FloorMap.length(target - hero.pos)
		if gap > left:
			hero.pos += Vector2i((target.x - hero.pos.x) * left / gap, (target.y - hero.pos.y) * left / gap)
			break
		hero.pos = target
		left -= gap
		var reached := nodes[1].wp
		nodes.remove_at(1)
		nodes[0].pos = target
		if reached != null:
			_reach(hero.plan, reached)
			break
	hero.walked_ms += Tuning.shared().step_ms
	if hero.walked_ms >= Tuning.i("noise", "step_every_ms"):
		hero.walked_ms = 0
		make_noise(hero.pos, Tuning.shared().step_noise_mm[move])


## The settings of a waypoint take over from the ones before it.
func _reach(plan: Plan, w: Waypoint) -> void:
	var here := plan.start()
	if w.move != Waypoint.SAME:
		here.move = w.move
	if w.face != Waypoint.SAME:
		here.face = w.face
	if w.hold != Waypoint.SAME:
		here.hold = w.hold
	here.wait = w.wait
	here.wait_ms = w.wait_ms
	here.sig = w.sig
	here.act = w.act
	here.act_ms = w.act_ms
	here.door = w.door
	here.act_sig = w.act_sig
	if not plan.has_path():
		here.move = Waypoint.WALK


func shut_door_between(a: Vector2i, b: Vector2i) -> int:
	for d in map.doors:
		if door_open[d.id] == 0 and d.is_crossing(a, b):
			return d.id
	return -1


func _turn(hero: Hero, t: Tuning) -> void:
	var here := hero.plan.start()
	if hero.target >= 0 and monsters[hero.target].is_alive():
		hero.facing = Angles.turn(hero.facing, Angles.of(monsters[hero.target].pos - hero.pos), t.turn_per_step)
		return
	if here.act != Waypoint.NO_ACT and here.wait == Waypoint.NO_WAIT:
		hero.facing = Angles.turn(hero.facing, Angles.of(map.doors[here.door].centre - hero.pos), t.turn_per_step)
		return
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


# --- Heroes: doors ----------------------------------------------------------------------

func _act(hero: Hero, here: Waypoint) -> void:
	var d := map.doors[here.door]
	if door_open[d.id] == 1:
		_end_act(hero, here)
		return
	hero.act_ms += Tuning.shared().step_ms
	if here.act == Waypoint.PEEK:
		if hero.act_ms == Tuning.shared().step_ms:
			make_noise(d.centre, Tuning.i("doors", "peek_noise_mm"))
		hero.peeking = d.id
	if hero.act_ms < act_time(here):
		return
	match here.act:
		Waypoint.LISTEN:
			_listen(d, hero.pos)
		Waypoint.BLAST:
			door_charge[d.id] = here.act_sig
			events.append({"kind": CHARGE_SET, "door": d.id})
		Waypoint.OPEN, Waypoint.KICK:
			open_door(d, here.act, hero.index, false)
	_end_act(hero, here)


func _end_act(hero: Hero, here: Waypoint) -> void:
	here.act = Waypoint.NO_ACT
	hero.act_ms = 0
	hero.peeking = -1


static func act_time(w: Waypoint) -> int:
	match w.act:
		Waypoint.LISTEN:
			return Tuning.i("doors", "listen_ms")
		Waypoint.PEEK:
			return w.act_ms
		Waypoint.OPEN:
			return Tuning.shared().open_quietly_ms
		Waypoint.KICK:
			return Tuning.i("doors", "kick_ms")
		Waypoint.BLAST:
			return Tuning.i("doors", "blast_set_ms")
	return 0


## Rough positions only: snapped to a grid a metre wide.
func _listen(d: DoorSpec, _from: Vector2i) -> void:
	var blur := Tuning.i("doors", "listen_blur_mm")
	var found := 0
	for m in monsters:
		if m.is_alive() and not m.in_view and FloorMap.length(m.pos - d.centre) <= Tuning.i("doors", "listen_mm"):
			var rough := Vector2i(m.pos.x / blur * blur + blur / 2, m.pos.y / blur * blur + blur / 2)
			_mark(m, rough, true)
			found += 1
	events.append({"kind": HEARD, "count": found, "pos": d.centre})


func _step_doors() -> void:
	var t := Tuning.shared()
	for d in map.doors:
		if door_open[d.id] == 1:
			continue
		var by := -1
		var monster := false
		for hero in heroes:
			if hero.is_alive() and hero.opening == d.id:
				by = hero.index
				break
		if by < 0:
			for m in monsters:
				if m.is_alive() and m.opening == d.id:
					by = m.index
					monster = true
					break
		if by < 0:
			door_ms[d.id] = 0
			continue
		door_ms[d.id] += t.step_ms
		if door_ms[d.id] >= (t.monster_open_ms if monster else t.open_quietly_ms):
			open_door(d, Waypoint.OPEN, by, monster)


func open_door(d: DoorSpec, how: int, by: int, monster: bool) -> void:
	door_open[d.id] = 1
	door_ms[d.id] = 0
	door_charge[d.id] = -1
	_set_door_sight(d, 0)
	if not is_preview:
		nav.set_door(d, true)
	events.append({"kind": DOOR_OPENED, "door": d.id, "hero": -1 if monster else by, "how": how})
	if monsters.is_empty():
		return
	if how == Waypoint.OPEN:
		make_noise(d.centre, Tuning.i("doors", "open_noise_mm"))
		return
	var inside := d.far_side(heroes[by].pos) if by >= 0 else _far_from_party(d)
	var blast := how == Waypoint.BLAST
	if blast:
		door_gone[d.id] = 1
	var surprise := Tuning.i("fight", "blast_surprise_ms" if blast else "surprise_ms")
	var loud := Tuning.i("doors", "blast_noise_mm" if blast else "kick_noise_mm")
	for m in monsters:
		if not m.is_alive() or m.state == Monster.ALERT and m.surprise_ms <= 0:
			continue
		if FloorMap.length(m.pos - d.centre) <= loud and Sight.clear_line(map, blocks_sight, inside, m.pos):
			Brain.alarm(m, d.centre)
			m.surprise_ms = surprise
	for m in monsters:
		if m.is_alive() and FloorMap.length(m.pos - inside) <= Tuning.i("doors", "behind_mm") and Sight.clear_line(map, blocks_sight, inside, m.pos):
			if blast:
				hurt_monster(m, Tuning.i("doors", "blast_damage"), m.pos, -1)
			else:
				m.stun_ms = Tuning.i("doors", "kick_stun_ms")
	make_noise(d.centre, loud)


## The side of a door with fewer heroes on it.
func _far_from_party(d: DoorSpec) -> Vector2i:
	var front := 0
	for hero in heroes:
		if hero.is_alive():
			front += 1 if d.near_side(hero.pos) == d.front else -1
	return d.back if front >= 0 else d.front


func _set_door_sight(d: DoorSpec, value: int) -> void:
	for y in range(d.cells.position.y, d.cells.end.y):
		for x in range(d.cells.position.x, d.cells.end.x):
			blocks_sight[y * map.w + x] = value


# --- Sound ------------------------------------------------------------------------------

func make_noise(from: Vector2i, radius_mm: int) -> void:
	if is_preview or monsters.is_empty():
		return
	events.append({"kind": NOISE, "pos": from, "radius": radius_mm})
	var left: Dictionary[int, int] = {}
	for m in monsters:
		if not m.is_alive() or FloorMap.length(m.pos - from) > radius_mm:
			continue
		if left.is_empty():
			left = Sound.spread(map, door_open, from, radius_mm)
		var c := map.cell_of(m.pos)
		if left.get(c.y * map.w + c.x, 0) > 0:
			Brain.hear(self, m, from)


## A monster shouting for its friends.
func call_out(caller: Monster) -> void:
	events.append({"kind": NOISE, "pos": caller.pos, "radius": caller.kind.call_mm, "call": true})
	var left := Sound.spread(map, door_open, caller.pos, caller.kind.call_mm)
	for m in monsters:
		var c := map.cell_of(m.pos)
		if m != caller and m.is_alive() and m.state != Monster.ALERT and left.get(c.y * map.w + c.x, 0) > 0:
			Brain.alarm(m, caller.goal)


# --- Sight --------------------------------------------------------------------------------

func _update_views() -> void:
	var step := Tuning.shared().step_ms
	for m in monsters:
		if not m.is_alive():
			continue
		var was := m.in_view
		m.in_view = false
		for hero in heroes:
			if not hero.is_alive():
				continue
			if Sight.can_see(map, blocks_sight, hero.pos, hero.facing, m.pos):
				hero.watched_ms[m.index] += step
				m.in_view = true
			else:
				hero.watched_ms[m.index] = 0
			if hero.peeking >= 0 and sees_by_peeking(hero, m.pos):
				m.in_view = true
		if m.in_view:
			_unmark(m)
			if not m.was_seen:
				m.was_seen = true
				events.append({"kind": SEEN, "monster": m.index, "pos": m.pos})
		elif was:
			_mark(m, m.pos, false)


func sees_by_peeking(hero: Hero, p: Vector2i) -> bool:
	var eye := peek_eye(hero)
	return Sight.can_see(map, blocks_sight, eye[0], eye[1], p, Tuning.shared().peek_half, 0)


## Where a peeking hero looks from, and which way: [place, direction].
func peek_eye(hero: Hero) -> Array:
	var d := map.doors[hero.peeking]
	var inside := d.far_side(hero.pos)
	return [inside, Angles.of(inside - d.centre)]


func _mark(m: Monster, p: Vector2i, heard: bool) -> void:
	_unmark(m)
	markers.append({"monster": m.index, "pos": p, "ms": Tuning.i("brain", "marker_ms"), "heard": heard, "kind": m.kind.id})


func _unmark(m: Monster) -> void:
	for n in range(markers.size() - 1, -1, -1):
		if markers[n]["monster"] == m.index:
			markers.remove_at(n)


func _step_markers() -> void:
	for n in range(markers.size() - 1, -1, -1):
		markers[n]["ms"] -= Tuning.shared().step_ms
		if markers[n]["ms"] <= 0:
			markers.remove_at(n)


## Marks the floor the party can see right now.
func look() -> void:
	for hero in heroes:
		if hero.is_alive():
			Sight.mark_seen(map, blocks_sight, hero.pos, hero.facing, seen)


# --- Fighting --------------------------------------------------------------------------------

func _fight(hero: Hero) -> void:
	var here := hero.plan.start()
	hero.target = -1
	if hero.stun_ms > 0 or hero.is_running or hero.act_ms > 0 or here.hold >= 0:
		return
	var best := 1 << 30
	for m in monsters:
		if not m.is_alive() or hero.watched_ms[m.index] == 0:
			continue
		var gap := FloorMap.length(m.pos - hero.pos)
		if gap > hero.kind.reach_mm:
			continue
		# A shield in the way makes a target a last resort.
		if Brain.shield_stops(m, hero.pos):
			gap += Tuning.shared().range_mm
		if gap < best:
			best = gap
			hero.target = m.index
	if hero.target < 0 or hero.rest_ms > 0:
		return
	var m := monsters[hero.target]
	if hero.watched_ms[m.index] < Tuning.shared().hero_react_ms or not hero.faces(m.pos, Tuning.shared().aim_within):
		return
	hero.rest_ms = hero.kind.swing_ms
	events.append({"kind": SHOT, "from": hero.pos, "to": m.pos, "ranged": hero.kind.ranged, "hero": hero.index})
	hurt_monster(m, hero.kind.damage, hero.pos, hero.index)


func hurt_monster(m: Monster, amount: int, from: Vector2i, by_hero: int) -> void:
	if from != m.pos and Brain.shield_stops(m, from):
		events.append({"kind": HIT, "pos": m.pos, "amount": 0, "monster": m.index})
		Brain.struck(m, from)
		return
	m.health = maxi(m.health - amount, 0)
	events.append({"kind": HIT, "pos": m.pos, "amount": amount, "monster": m.index})
	if m.is_alive():
		Brain.struck(m, from)
		return
	_unmark(m)
	m.in_view = false
	events.append({"kind": MONSTER_DIED, "monster": m.index, "pos": m.pos, "hero": by_hero})


func hurt_hero(hero: Hero, amount: int, by: String, from: Vector2i) -> void:
	if not hero.is_alive():
		return
	hero.health = maxi(hero.health - amount, 0)
	events.append({"kind": HIT, "pos": hero.pos, "amount": amount, "hero": hero.index, "from": from})
	if not hero.is_alive():
		hero.target = -1
		events.append({"kind": HERO_DIED, "hero": hero.index, "pos": hero.pos, "by": by})


func heroes_left() -> int:
	var count := 0
	for hero in heroes:
		count += 1 if hero.is_alive() else 0
	return count


func monsters_left() -> int:
	var count := 0
	for m in monsters:
		count += 1 if m.is_alive() else 0
	return count


## A fight is on while any monster is alert.
func is_fighting() -> bool:
	for m in monsters:
		if m.is_alive() and m.state == Monster.ALERT:
			return true
	return false
