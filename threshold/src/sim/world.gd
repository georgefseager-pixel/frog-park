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
const CAST := "cast"
const FAILED := "failed"
const EXPLOSION := "explosion"
const CONDITION := "condition"
const HEALED := "healed"
const PUSHED := "pushed"
const LOCKED := "locked"
const FIGHT_OVER := "fight_over"
const DRUMMING := "drumming"
const DRUMMED := "drummed"
## How a door went, when it was fire that opened it.
const BURNT := 100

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
## Doors nobody can walk through without a key, a kick or a bang.
var door_locked: PackedByteArray
## 1 where nothing gets past: walls, pillars and closed doors.
var blocks_way: PackedByteArray
## The same, and thick clouds as well.
var blocks_sight: PackedByteArray
var sight_version: int = 0
var ground: Ground
## True while any monster is alert. Abilities and armour come back when it ends.
var in_fight: bool = false
## How many cards have set each other off so far in this chain.
var links: int = 0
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
	w.door_locked.resize(floor_map.doors.size())
	w.ground = Ground.new(floor_map)
	w.blocks_way = floor_map.solid.duplicate()
	w.blocks_sight = floor_map.solid.duplicate()
	for d in floor_map.doors:
		w._set_door_sight(d, 1)
		w.door_locked[d.id] = 1 if d.locked else 0
	w.ground.lay_out()
	w.seen.resize(floor_map.w * floor_map.h)
	for n in floor_map.starts.size():
		var hero := Hero.new()
		hero.index = n
		hero.kind = UnitKind.hero(floor_map.hero_kinds[n % floor_map.hero_kinds.size()])
		hero.health = hero.kind.health
		hero.armour = hero.kind.armour
		hero.deal(hero.kind.cards)
		hero.pos = floor_map.starts[n]
		hero.facing = floor_map.start_facing
		hero.plan = Plan.standing(hero.pos)
		w.heroes.append(hero)
	for spot in floor_map.monsters:
		var m := Monster.new()
		m.index = w.monsters.size()
		m.kind = UnitKind.monster(spot["kind"])
		m.health = m.kind.health
		m.armour = m.kind.armour
		m.deal(m.kind.cards)
		m.pos = spot["pos"]
		m.facing = spot["facing"]
		m.squad = spot["squad"]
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
	w.door_locked = door_locked.duplicate()
	w.blocks_way = blocks_way.duplicate()
	w.blocks_sight = blocks_sight.duplicate()
	w.ground = ground.copy_known(seen)
	w.is_preview = true
	for hero in heroes:
		w.heroes.append(hero.copy())
	return w


func step() -> void:
	tick += 1
	events.clear()
	ground.step(self)
	for hero in heroes:
		if hero.is_alive():
			_step_hero(hero)
	_step_doors()
	for u in units():
		if u.is_alive():
			Conditions.step(self, u)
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
	_check_fight()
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
	hero.is_sliding = false
	hero.has_moved = false
	hero.rest_ms = maxi(hero.rest_ms - t.step_ms, 0)
	if hero.is_helpless():
		_step_helpless(hero)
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
		if ground.surface[ground.at(hero.pos)] == Ground.ICE:
			hero.is_sliding = true
			_walk(hero, Tuning.i("conditions", "slide_mm_s") * t.step_ms / 1000)
		else:
			_walk(hero, t.speed_mm_s[here.move] * Conditions.speed_pct(self, hero) / 100 * t.step_ms / 1000)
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
			elif door_locked[door] == 1 and not hero.kind.picks_locks:
				events.append({"kind": LOCKED, "hero": hero.index, "door": door, "pos": hero.pos})
				hero.plan.cut_short()
			else:
				hero.opening = door
			return
		hero.is_running = move == Waypoint.RUN
		hero.has_moved = true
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
	here.card = w.card
	here.aim_at = w.aim_at
	here.aim_hero = w.aim_hero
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
		var look_at := map.doors[here.door].centre if here.act != Waypoint.CAST else aim_of(here)
		if look_at != hero.pos:
			hero.facing = Angles.turn(hero.facing, Angles.of(look_at - hero.pos), t.turn_per_step)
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

## The spot an ability is aimed at right now. Friends move about.
func aim_of(w: Waypoint) -> Vector2i:
	return heroes[w.aim_hero].pos if w.aim_hero >= 0 else w.aim_at


func _cast(hero: Hero, here: Waypoint) -> void:
	var held := hero.held(here.card)
	if held == null or held.uses_left <= 0:
		_end_act(hero, here)
		return
	hero.act_ms += Tuning.shared().step_ms
	if hero.act_ms < held.card.cast_ms:
		return
	var who: Unit = null
	if held.card.aim == "friend" and here.aim_hero >= 0:
		who = heroes[here.aim_hero]
	elif held.card.aim == "enemy":
		who = _monster_near(here.aim_at)
	if not Powers.cast(self, hero, held, here.aim_at, who):
		events.append({"kind": FAILED, "hero": hero.index, "card": here.card, "pos": hero.pos})
	_end_act(hero, here)


func _monster_near(p: Vector2i) -> Monster:
	var best: Monster = null
	for m in monsters:
		if m.is_alive() and (best == null or FloorMap.length(m.pos - p) < FloorMap.length(best.pos - p)):
			best = m
	return best


func _act(hero: Hero, here: Waypoint) -> void:
	if here.act == Waypoint.CAST:
		_cast(hero, here)
		return
	var d := map.doors[here.door]
	if door_open[d.id] == 1 or FloorMap.length(d.near_side(hero.pos) - hero.pos) > FloorMap.CELL:
		_end_act(hero, here)
		return
	if not can_do(hero, d, here.act):
		events.append({"kind": LOCKED, "hero": hero.index, "door": d.id, "pos": hero.pos})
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
		Waypoint.OPEN, Waypoint.KICK, Waypoint.PICK:
			open_door(d, here.act, hero.index, false)
	_end_act(hero, here)


func _end_act(hero: Hero, here: Waypoint) -> void:
	here.act = Waypoint.NO_ACT
	hero.act_ms = 0
	hero.peeking = -1


## Locked doors can't be opened or peeked round, iron ones can't be kicked, and only some
## people can pick a lock.
func can_do(hero: Hero, d: DoorSpec, act: int) -> bool:
	var locked := door_locked[d.id] == 1
	match act:
		Waypoint.PEEK, Waypoint.OPEN:
			return not locked
		Waypoint.KICK:
			return not d.iron
		Waypoint.PICK:
			return locked and hero.kind.picks_locks
	return true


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
		Waypoint.PICK:
			return Tuning.i("doors", "pick_ms")
		Waypoint.CAST:
			return Card.find(w.card).cast_ms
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
		if door_ms[d.id] >= (t.monster_open_ms if monster else open_time(d.id)):
			open_door(d, Waypoint.OPEN, by, monster)


func open_time(door: int) -> int:
	return Tuning.i("doors", "pick_ms") if door_locked[door] == 1 else Tuning.shared().open_quietly_ms


## Fire has eaten through a door.
func burn_door(d: DoorSpec) -> void:
	open_door(d, BURNT, -1, false)
	door_gone[d.id] = 1


func open_door(d: DoorSpec, how: int, by: int, monster: bool) -> void:
	door_open[d.id] = 1
	door_ms[d.id] = 0
	door_charge[d.id] = -1
	door_locked[d.id] = 0
	_set_door_sight(d, 0)
	if not is_preview:
		nav.set_door(d, true)
	events.append({"kind": DOOR_OPENED, "door": d.id, "hero": -1 if monster else by, "how": how})
	if how == Waypoint.BLAST:
		door_gone[d.id] = 1
	if monsters.is_empty():
		return
	if how == Waypoint.OPEN or how == Waypoint.PICK or how == BURNT:
		make_noise(d.centre, Tuning.i("doors", "pick_noise_mm" if how == Waypoint.PICK else "open_noise_mm"))
		return
	var inside := d.far_side(heroes[by].pos) if by >= 0 else _far_from_party(d)
	var blast := how == Waypoint.BLAST
	var surprise := Tuning.i("fight", "blast_surprise_ms" if blast else "surprise_ms")
	var loud := Tuning.i("doors", "blast_noise_mm" if blast else "kick_noise_mm")
	for m in monsters:
		if not m.is_alive() or m.state == Monster.ALERT and m.surprise_ms <= 0:
			continue
		if FloorMap.length(m.pos - d.centre) <= loud and Sight.clear_line(map, blocks_way, inside, m.pos):
			Brain.alarm(m, d.centre)
			m.surprise_ms = surprise
	for m in monsters:
		if m.is_alive() and FloorMap.length(m.pos - inside) <= Tuning.i("doors", "behind_mm") and Sight.clear_line(map, blocks_way, inside, m.pos):
			if blast:
				hurt_monster(m, Tuning.i("doors", "blast_damage"), m.pos, -1)
			else:
				m.stun_ms = Tuning.i("doors", "kick_stun_ms")
	make_noise(d.centre, loud)
	if by >= 0 and not blast:
		Powers.happened(self, "kicked_door", heroes[by], {"door": d})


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
			blocks_way[y * map.w + x] = value
			set_cloud_sight(y * map.w + x, ground.cloud[y * map.w + x] > Ground.GAS)


## Thick clouds block sight as well.
func set_cloud_sight(cell: int, thick: bool) -> void:
	var now := 1 if thick or blocks_way[cell] == 1 else 0
	if blocks_sight[cell] != now:
		blocks_sight[cell] = now
		sight_version += 1


## Sight, for anybody. In a cloud you can still see somebody right in front of you.
func can_see(from: Vector2i, facing: int, to: Vector2i, through_clouds: bool = false) -> bool:
	var gap := to - from
	var near := Tuning.shared().cloud_near_mm
	if through_clouds or gap.x * gap.x + gap.y * gap.y <= near * near:
		return Sight.can_see(map, blocks_way, from, facing, to)
	return Sight.can_see(map, blocks_sight, from, facing, to)


func eyes_of(hero: Hero) -> PackedByteArray:
	return blocks_way if hero.has_flag("sees_through_clouds") else blocks_sight


# --- Sound ------------------------------------------------------------------------------

func make_noise(from: Vector2i, radius_mm: int) -> void:
	if is_preview or monsters.is_empty():
		return
	events.append({"kind": NOISE, "pos": from, "radius": radius_mm})
	# Sharp ears hear it as if it were louder.
	var heard: Dictionary[int, Dictionary] = {}
	for m in monsters:
		var loud := radius_mm * m.kind.hears
		if not m.is_alive() or FloorMap.length(m.pos - from) > loud:
			continue
		if not heard.has(loud):
			heard[loud] = Sound.spread(map, door_open, from, loud)
		var c := map.cell_of(m.pos)
		if heard[loud].get(c.y * map.w + c.x, 0) > 0:
			Brain.hear(self, m, from)


## A monster shouting for its friends.
func call_out(caller: Monster) -> void:
	events.append({"kind": NOISE, "pos": caller.pos, "radius": caller.kind.call_mm, "call": true})
	var left := Sound.spread(map, door_open, caller.pos, caller.kind.call_mm)
	for m in monsters:
		var c := map.cell_of(m.pos)
		if m != caller and m.is_alive() and m.state != Monster.ALERT and left.get(c.y * map.w + c.x, 0) > 0:
			Brain.alarm(m, caller.goal)


## Everybody on the floor comes running.
func drum(m: Monster) -> void:
	events.append({"kind": DRUMMED, "monster": m.index, "pos": m.pos})
	for other in monsters:
		if other != m and other.is_alive() and other.target < 0:
			Brain.alarm(other, m.goal)


## The whole party is by the stairs and nobody is after them.
func can_go_down() -> bool:
	if map.stairs.x < 0 or is_fighting() or heroes_left() == 0:
		return false
	for hero in heroes:
		if hero.is_alive() and FloorMap.length(hero.pos - map.stairs) > Tuning.i("floors", "stairs_reach_mm"):
			return false
	return true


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
			if can_see(hero.pos, hero.facing, m.pos, hero.has_flag("sees_through_clouds")):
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
			Sight.mark_seen(map, eyes_of(hero), hero.pos, hero.facing, seen)


# --- Fighting --------------------------------------------------------------------------------

func _fight(hero: Hero) -> void:
	var here := hero.plan.start()
	hero.target = -1
	if hero.is_helpless() or hero.is_running or hero.is_sliding or hero.act_ms > 0 or here.hold >= 0:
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
	hurt_monster(m, blow_damage(hero, m), hero.pos, hero.index)
	hero.hidden_ms = 0


## Some people do more to a back than to a front.
func blow_damage(hero: Hero, m: Monster) -> int:
	if hero.kind.back_damage > hero.kind.damage and (m.state != Monster.ALERT or not m.faces(hero.pos, Tuning.i("powers", "back_deg") * 10)):
		return hero.kind.back_damage
	return hero.kind.damage


func hurt_monster(m: Monster, amount: int, from: Vector2i, by_hero: int) -> void:
	hurt(m, amount, {"kind": "blow", "from": from, "hero": by_hero})


func hurt_hero(hero: Hero, amount: int, by: String, from: Vector2i) -> void:
	hurt(hero, amount, {"kind": "blow", "from": from, "by": by})


## Everything that takes health away comes through here.
## `how`: kind (blow, magic, blast, fire, poison), from, by (in words), hero (who did it, or -1).
func hurt(u: Unit, amount: int, how: Dictionary) -> void:
	if is_preview or not u.is_alive():
		return
	var from: Vector2i = how.get("from", u.pos)
	var why: String = how["kind"]
	var blow := why == "blow" and from != u.pos
	if blow and is_shielded(u, from):
		events.append(about(u, {"kind": HIT, "pos": u.pos, "amount": 0, "why": why, "from": from}))
		if u is Monster:
			Brain.struck(u, from)
		return
	var soaked := 0
	if u.armour > 0 and why != "fire" and why != "poison" and (not u.kind.armour_front or (from != u.pos and u.faces(from, Tuning.i("powers", "armour_front_deg") * 10))):
		soaked = mini(u.armour, amount)
		u.armour -= soaked
	u.health = maxi(u.health - (amount - soaked), 0)
	events.append(about(u, {"kind": HIT, "pos": u.pos, "amount": amount - soaked, "soaked": soaked, "why": why, "from": from}))
	if u is Monster:
		_monster_hurt(u, from, int(how.get("hero", -1)))
	elif not u.is_alive():
		(u as Hero).target = -1
		events.append({"kind": HERO_DIED, "hero": u.index, "pos": u.pos, "by": how.get("by", "")})
	if u.is_alive():
		Powers.happened(self, "hurt", u, {"why": why})


func _monster_hurt(m: Monster, from: Vector2i, by_hero: int) -> void:
	if m.is_alive():
		Brain.struck(m, from)
		return
	_unmark(m)
	m.in_view = false
	events.append({"kind": MONSTER_DIED, "monster": m.index, "pos": m.pos, "hero": by_hero})


func heal(u: Unit, amount: int) -> void:
	if not is_preview and u.is_alive():
		var before := u.health
		u.health = mini(u.health + amount, u.max_health())
		events.append(about(u, {"kind": HEALED, "pos": u.pos, "amount": u.health - before}))


## Adds who an event is about.
func about(u: Unit, e: Dictionary) -> Dictionary:
	e["hero" if u is Hero else "monster"] = u.index
	if not e.has("pos"):
		e["pos"] = u.pos
	return e


## Does a shield stop a blow from there?
func is_shielded(u: Unit, from: Vector2i) -> bool:
	if u is Monster:
		return Brain.shield_stops(u, from)
	return has_wall_up(u) and u.faces(from, Tuning.i("powers", "wall_half_deg") * 10)


## A shield wall only works standing still.
func has_wall_up(u: Unit) -> bool:
	return u.has_flag("shield_wall") and u.is_alive() and not u.has_moved and not u.is_helpless()


## Whoever an arrow really reaches: a shield wall in the way stops it for the people behind.
func who_gets_hit(from: Vector2i, meant: Hero) -> Hero:
	for hero in heroes:
		if hero == meant or not has_wall_up(hero) or not is_shielded(hero, from):
			continue
		var near := Plan.closest_on_line(from, meant.pos, hero.pos)
		if near != meant.pos and FloorMap.length(near - hero.pos) <= Tuning.i("powers", "wall_covers_mm"):
			return hero
	return meant


func units() -> Array[Unit]:
	var out: Array[Unit] = []
	for hero in heroes:
		if hero.is_alive():
			out.append(hero)
	for m in monsters:
		if m.is_alive():
			out.append(m)
	return out


func explosion(p: Vector2i, chain: int, by: int) -> void:
	var radius := Tuning.i("ground", "blast_mm")
	events.append({"kind": EXPLOSION, "pos": p, "radius": radius})
	for u in units():
		if u.blast_id != chain and FloorMap.length(u.pos - p) <= radius and Sight.clear_line(map, blocks_way, p, u.pos):
			u.blast_id = chain
			Conditions.catch_fire(self, u)
			hurt(u, Tuning.i("ground", "blast_damage"), {"kind": "blast", "from": p, "by": "an explosion", "hero": by})
	make_noise(p, Tuning.i("ground", "blast_noise_mm"))


# --- Being knocked about ---------------------------------------------------------------------

func push(u: Unit, dir: Vector2i, distance: int, stun: int) -> void:
	if u.has_flag("heavy"):
		return
	u.shove = Powers.far_along(dir, 1000)
	u.shove_mm = distance
	u.stun_ms = maxi(u.stun_ms, stun)
	events.append(about(u, {"kind": PUSHED}))


func _step_helpless(u: Unit) -> void:
	var ms := Tuning.shared().step_ms
	if u.shove_mm <= 0:
		u.stun_ms = maxi(u.stun_ms - ms, 0)
		return
	var left := mini(Tuning.i("conditions", "push_mm_s") * ms / 1000, u.shove_mm)
	var hop := FloorMap.CELL / 5
	while left > 0:
		var p := u.pos + u.shove * hop / 1000
		if not map.misses_walls(u.pos, p, Tuning.i("paths", "keep_clear_mm")) or blocks_way[ground.at(p)] == 1:
			u.shove_mm = 0
			break
		u.pos = p
		u.shove_mm -= hop
		left -= hop
	if u.shove_mm <= 0:
		u.shove_mm = 0
		put_down(u, u.pos)


## Puts somebody on the nearest spot they can stand, and joins their path up again.
func put_down(u: Unit, p: Vector2i) -> void:
	var d := map.door_containing(p)
	u.pos = d.near_side(p) if d != null else map.nearest_standing(p, p)
	if u is Monster:
		(u as Monster).way.clear()
		(u as Monster).think_ms = 0
		return
	var hero := u as Hero
	var nodes := hero.plan.nodes
	nodes[0].pos = hero.pos
	if hero.plan.has_path():
		nav.repair(nodes, 0, 1)
		if not nav.is_legal(nodes[0].pos, nodes[1].pos):
			hero.plan.cut_short()


## A fight ends when nobody is alert any more. Armour and fight abilities come back.
func _check_fight() -> void:
	var now := is_fighting()
	if in_fight and not now:
		for hero in heroes:
			if hero.is_alive():
				hero.armour = hero.kind.armour
				hero.refill("fight")
		events.append({"kind": FIGHT_OVER})
	in_fight = now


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
