class_name World
extends RefCounted
## Everything that is true at one moment, and the rules for the next 50 ms.
## No randomness and no fractions: the same plans always give the same result.

const DOOR_OPENED := "door_opened"
const CHARGE_SET := "charge_set"
const NOISE := "noise"
const HEARD := "heard"
const GOES_TO_LOOK := "goes_to_look"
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
const ZAP := "zap"
const GUST := "gust"
const ECHO := "echo"
const BOX := "box"
const CAUGHT := "caught"
const CALLED := "called"
const FELL := "fell"
const ROSE := "rose"
const SMASHED := "smashed"
const SPLIT := "split"
const SPRUNG := "sprung"
const FUSE := "fuse"
const FLANKED := "flanked"
const SINGED := "singed"
const BREATHED := "breathed"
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
## Raids only. How each door will be opened, whether they've been told to go, how long
## somebody has listened at it (-1 when they've heard enough), and the time left on its fuse.
var door_way: PackedInt32Array
var door_go: PackedByteArray
var door_ears: PackedInt32Array
var door_fuse: PackedInt32Array
## How much longer somebody has their eye to each door.
var door_peek: PackedInt32Array
## Charges left to blow doors with.
var kegs: int = 0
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
var most_links: int = 0
## Loose chickens.
var chickens: Array[Chicken] = []
## Things about to happen a second time: {ms, hero, act, door, card, at, friend}
var echoes: Array[Dictionary] = []
## Loot boxes: {squad, pos, cards, dropped, opened (how many cards have been given out)}
var boxes: Array[Dictionary] = []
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
	if floor_map.raid:
		Breach.set_up(w)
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
		hero.tint = n
		hero.kind = UnitKind.hero(floor_map.hero_kinds[n % floor_map.hero_kinds.size()])
		hero.long_mm = _long_mm(floor_map, hero.kind)
		hero.health = hero.kind.health
		hero.deal(hero.kind.cards)
		hero.armour = hero.max_armour()
		hero.pos = floor_map.starts[n]
		hero.facing = floor_map.start_facing
		hero.plan = Plan.standing(hero.pos)
		w.heroes.append(hero)
	for spot in floor_map.monsters:
		var m := Monster.new()
		m.index = w.monsters.size()
		m.kind = UnitKind.monster(spot["kind"])
		m.long_mm = _long_mm(floor_map, m.kind)
		m.health = m.kind.health
		m.armour = m.kind.armour
		m.deal(m.kind.cards)
		m.pos = spot["pos"]
		m.facing = spot["facing"]
		m.squad = spot["squad"]
		m.home = m.pos
		m.home_facing = m.facing
		m.goal = m.pos
		m.disguise = spot["as"]
		w.monsters.append(m)
	for walk: Array in floor_map.source.get("walks", []):
		_give_beat(w, walk)
	for n in floor_map.loot.size():
		w.boxes.append({"squad": n, "pos": Vector2i.ZERO, "cards": floor_map.loot[n], "dropped": false, "opened": 0})
	for hero in w.heroes:
		hero.watched_ms.resize(w.monsters.size())
	w._update_views()
	for hero in w.heroes:
		hero.watched_ms.fill(0)
	w.events.clear()
	for n in w.seen.size():
		if floor_map.yard[n] == 1:
			w.seen[n] = 1
	w.look()
	return w


static func _long_mm(m: FloorMap, kind: UnitKind) -> int:
	return int(Tuning.shared()._data["raid"]["long_mm"].get(kind.id, 0)) if m.raid else 0


## The goblin nearest the start of a walk gets the job.
static func _give_beat(w: World, walk: Array) -> void:
	var ends: Array[Vector2i] = []
	for c: Array in walk:
		ends.append(w.map.cell_centre(Vector2i(int(c[0]), int(c[1]))))
	var best: Monster = null
	for m in w.monsters:
		if m.kind.id == "goblin" and m.beat.is_empty() and w.map.room_of(m.pos) == w.map.room_of(ends[0]) and (best == null or FloorMap.length(m.pos - ends[0]) < FloorMap.length(best.pos - ends[0])):
			best = m
	if best != null:
		best.beat = ends
		best.home = ends[0]
		best.beat_ms = Tuning.i("raid", "beat_rest_ms")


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
	if map.raid:
		Breach.step(self)
	_step_markers()
	_step_echoes()
	for n in range(chickens.size() - 1, -1, -1):
		if not chickens[n].step(self):
			chickens.remove_at(n)
	Bones.step(self)
	_update_views()
	for hero in heroes:
		if hero.is_alive() and not _overwatch(hero):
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
			hero.on_signal = true
		if w.hold == sig:
			w.hold = Waypoint.FREE
		# Stuck behind a door that was waiting for this. The next step works out if they still are.
		if hero.blocked_sig == sig:
			hero.blocked_sig = -1
	for d in map.doors:
		if door_charge[d.id] == sig:
			door_charge[d.id] = -1
			count += 1
			if door_open[d.id] == 0:
				open_door(d, Waypoint.BLAST, -1, false)
				_echo_blast(d)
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
	if map.raid and not Breach.is_settled(self):
		return false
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
	hero.peeking = Breach.peeks(self, hero) if map.raid else -1
	hero.is_running = false
	hero.is_sliding = false
	hero.has_moved = false
	hero.rest_ms = maxi(hero.rest_ms - t.step_ms, 0)
	var stood_at := hero.pos
	if hero.is_helpless():
		_step_helpless(hero)
		return
	if map.raid and Breach.acts(self, hero):
		hero.plan.nodes[0].pos = hero.pos
		hero.still_ms = hero.still_ms + t.step_ms if hero.pos == stood_at else 0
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
		if ground.surface[ground.at(hero.pos)] == Ground.ICE and not hero.has_flag("sure_footed"):
			hero.is_sliding = true
			_walk(hero, Tuning.i("conditions", "slide_mm_s") * t.step_ms / 1000)
		else:
			_walk(hero, t.speed_mm_s[here.move] * Conditions.speed_pct(self, hero) / 100 * t.step_ms / 1000)
	hero.plan.nodes[0].pos = hero.pos
	hero.still_ms = hero.still_ms + t.step_ms if hero.pos == stood_at else 0
	# Setting off is what the signal was for, unless there was something to do first.
	if hero.has_moved:
		hero.on_signal = false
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
			elif map.doors[door].wall or door_locked[door] == 1 and not hero.picks_locks():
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
		make_noise(hero.pos, hero.step_noise_mm(move) * (Tuning.i("raid", "step_noise_pct") if map.raid else 100) / 100)


## The settings of a waypoint take over from the ones before it.
func _reach(plan: Plan, w: Waypoint) -> void:
	var here := plan.start()
	if w.move != Waypoint.SAME:
		here.move = w.move
	if w.face != Waypoint.SAME:
		here.face = w.face
		here.watch = w.watch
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
		hero.facing = Angles.turn(hero.facing, Angles.of(monsters[hero.target].pos - hero.pos), Breach.aim_turn(t) if map.raid else t.turn_per_step)
		return
	if here.act != Waypoint.NO_ACT and here.wait == Waypoint.NO_WAIT:
		var look_at := map.doors[here.door].centre if here.act != Waypoint.CAST else aim_of(here)
		if look_at != hero.pos:
			hero.facing = Angles.turn(hero.facing, Angles.of(look_at - hero.pos), t.turn_per_step)
		return
	if here.face == Waypoint.AT:
		if here.watch != hero.pos:
			hero.facing = Angles.turn(hero.facing, Angles.of(here.watch - hero.pos), t.turn_per_step)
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
	elif held.card.aim == "enemy" or held.card.aim == "anyone":
		who = who_is_at(hero, held.card, here.aim_at)
	if not Powers.cast(self, hero, held, here.aim_at, who):
		events.append({"kind": FAILED, "hero": hero.index, "card": here.card, "pos": hero.pos})
	else:
		_echo(hero, here)
	_end_act(hero, here)


## Who an ability is aimed at. Some work on friends as well.
func who_is_at(caster: Unit, card: Card, p: Vector2i) -> Unit:
	var best: Unit = null
	for u in units():
		if u == caster or u is Hero and card.aim == "enemy" or u is Monster and not (u as Monster).in_view:
			continue
		if FloorMap.length(u.pos - p) <= Tuning.i("powers", "aim_near_mm") and (best == null or FloorMap.length(u.pos - p) < FloorMap.length(best.pos - p)):
			best = u
	return best if best != null or card.aim == "anyone" else _monster_near(p)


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
			kegs -= 1
		Waypoint.OPEN, Waypoint.KICK, Waypoint.PICK, Waypoint.SMASH:
			if here.act == Waypoint.SMASH:
				hero.held("smash").uses_left -= 1
			# On a raid the lock is picked first, and the door stays shut until they're told to go.
			if map.raid and here.act == Waypoint.PICK:
				door_locked[d.id] = 0
				make_noise(d.centre, Tuning.i("doors", "pick_noise_mm"))
				_end_act(hero, here)
				return
			open_door(d, here.act, hero.index, false)
			_echo(hero, here)
	_end_act(hero, here)


func _end_act(hero: Hero, here: Waypoint) -> void:
	here.act = Waypoint.NO_ACT
	hero.act_ms = 0
	hero.peeking = -1
	hero.on_signal = false


## Locked doors can't be opened or peeked round, iron ones can't be kicked, and only some
## people can pick a lock.
func can_do(hero: Hero, d: DoorSpec, act: int) -> bool:
	var locked := door_locked[d.id] == 1
	if d.cracked:
		return act == Waypoint.BLAST or act == Waypoint.LISTEN
	if d.wall or act == Waypoint.SMASH:
		return act == Waypoint.LISTEN or d.wall and act == Waypoint.SMASH and hero.held("smash") != null and hero.held("smash").uses_left > 0
	match act:
		Waypoint.PEEK, Waypoint.OPEN:
			return not locked
		Waypoint.KICK:
			return not d.iron
		Waypoint.PICK:
			return locked and hero.picks_locks()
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
		Waypoint.SMASH:
			return Tuning.i("doors", "smash_ms")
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
		if map.raid and door_fuse[d.id] > 0:
			door_fuse[d.id] -= t.step_ms
			if door_fuse[d.id] <= 0:
				open_door(d, Waypoint.BLAST, -1, false)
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
			open_door(d, Waypoint.SMASH if d.wall else Waypoint.OPEN, by, monster)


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
	events.append({"kind": DOOR_OPENED, "door": d.id, "hero": -1 if monster else by, "how": how, "pos": d.centre})
	if how == Waypoint.BLAST or how == Waypoint.SMASH:
		door_gone[d.id] = 1
	if is_preview:
		return
	if how == Waypoint.SMASH and monster:
		make_noise(d.centre, Tuning.i("doors", "smash_noise_mm"))
		return
	if how == Waypoint.OPEN or how == Waypoint.PICK or how == BURNT:
		make_noise(d.centre, Tuning.i("doors", "pick_noise_mm" if how == Waypoint.PICK else "open_noise_mm"))
		return
	_burst_in(d, how, by, false)


## The bang of a kick or a blast, and what it does to the room behind.
func _burst_in(d: DoorSpec, how: int, by: int, again: bool) -> void:
	var inside := d.far_side(heroes[by].pos) if by >= 0 else _far_from_party(d)
	var blast := how == Waypoint.BLAST
	var surprise := Tuning.i("raid" if map.raid else "fight", "blast_surprise_ms" if blast else "surprise_ms")
	var loud := Tuning.i("doors", "smash_noise_mm") if how == Waypoint.SMASH else (Breach.noise_mm(how) if map.raid else Tuning.i("doors", "blast_noise_mm" if blast else "kick_noise_mm"))
	for m in monsters:
		# On a raid, any door they aren't watching startles them.
		if not m.is_alive() or m.state == Monster.ALERT and m.surprise_ms <= 0 and not map.raid:
			continue
		if (map.raid or FloorMap.length(m.pos - d.centre) <= loud) and Sight.clear_line(map, blocks_way, inside, m.pos):
			var watching := map.raid and not blast and m.faces(d.centre, Tuning.i("raid", "watching_deg") * 10)
			Brain.alarm(m, d.centre)
			if watching:
				# They've had their aim on it all along.
				m.react_ms = 0
			# Through two doors at once, they don't know which way to turn.
			m.surprise_ms = (Tuning.i("raid", "watching_surprise_ms") if watching else surprise) + (m.surprise_ms + Tuning.i("raid", "two_doors_ms") if map.raid and m.surprise_ms > 0 else 0)
	for m in monsters:
		if m.is_alive() and FloorMap.length(m.pos - inside) <= Tuning.i("doors", "behind_mm") and Sight.clear_line(map, blocks_way, inside, m.pos):
			if blast:
				hurt_monster(m, Tuning.i("doors", "blast_damage"), m.pos, -1)
			else:
				m.stun_ms = Tuning.i("doors", "kick_stun_ms")
	make_noise(d.centre, loud)
	if by >= 0 and not blast:
		Powers.happened(self, "kicked_door", heroes[by], {"door": d, "echo": again})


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
	var who: Array[Monster] = []
	for m in monsters:
		var loud := radius_mm * m.kind.hears
		if not m.is_alive() or FloorMap.length(m.pos - from) > loud:
			continue
		if not heard.has(loud):
			heard[loud] = Sound.spread(map, door_open, from, loud)
		var c := map.cell_of(m.pos)
		if heard[loud].get(c.y * map.w + c.x, 0) > 0:
			Brain.hear(self, m, from)
			who.append(m)
	if map.raid and radius_mm >= Tuning.i("raid", "look_noise_mm"):
		Brain.send_to_look(self, who, from)


## A monster shouting for its friends.
func call_out(caller: Monster) -> void:
	events.append({"kind": NOISE, "pos": caller.pos, "radius": caller.kind.call_mm, "call": true})
	var left := Sound.spread(map, door_open, caller.pos, caller.kind.call_mm)
	var who: Array[Monster] = []
	for m in monsters:
		var c := map.cell_of(m.pos)
		if m != caller and m.is_alive() and left.get(c.y * map.w + c.x, 0) > 0:
			who.append(m)
			if m.state != Monster.ALERT:
				Brain.alarm(m, caller.goal)
	if map.raid:
		Brain.send_to_look(self, who, caller.goal)


## Everybody on the floor comes running.
func drum(m: Monster) -> void:
	events.append({"kind": DRUMMED, "monster": m.index, "pos": m.pos})
	for other in monsters:
		if other != m and other.is_alive() and other.target < 0:
			Brain.alarm(other, m.goal)


## The whole party is by the stairs and nobody is after them.
func can_go_down() -> bool:
	if map.stairs.x < 0 or is_fighting() or heroes_left() == 0 or boss_is_alive():
		return false
	for hero in heroes:
		if hero.is_alive() and FloorMap.length(hero.pos - map.stairs) > Tuning.i("floors", "stairs_reach_mm"):
			return false
	return true


## Nobody gets past the boss.
func boss_is_alive() -> bool:
	for m in monsters:
		if not m.is_gone() and m.kind.boss:
			return true
	return false


# --- Sight --------------------------------------------------------------------------------

func _update_views() -> void:
	var step := Tuning.shared().step_ms
	for m in monsters:
		if m.is_gone() or m.disguise != "":
			continue
		var was := m.in_view
		m.in_view = false
		for hero in heroes:
			if not hero.is_alive():
				continue
			if can_see(hero.pos, hero.facing, m.pos, hero.has_flag("sees_through_clouds")):
				# On a raid the aim only builds once they're pointing at them. A few degrees off
				# costs time, and so does a second guard somewhere else.
				if map.raid and not hero.faces(m.pos, Tuning.i("raid", "aim_within_deg") * 10):
					hero.watched_ms[m.index] = mini(hero.watched_ms[m.index] + step, Tuning.i("raid", "notice_ms"))
				else:
					hero.watched_ms[m.index] += step
				m.in_view = true
			else:
				hero.watched_ms[m.index] = 0
			if hero.peeking >= 0 and sees_by_peeking(hero, m.pos):
				m.in_view = true
		if m.in_view:
			_unmark(m)
			if not m.was_seen and m.is_alive():
				m.was_seen = true
				events.append({"kind": SEEN, "monster": m.index, "pos": m.pos})
		elif was:
			_mark(m, m.pos, false)


func is_seen_by_party(p: Vector2i) -> bool:
	for hero in heroes:
		if hero.is_alive() and can_see(hero.pos, hero.facing, p):
			return true
	return false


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
	markers.append({"monster": m.index, "pos": p, "ms": Tuning.i("raid" if map.raid else "brain", "marker_ms"), "heard": heard, "kind": m.kind.id, "facing": m.facing})


func _unmark(m: Monster) -> void:
	for n in range(markers.size() - 1, -1, -1):
		if markers[n]["monster"] == m.index:
			markers.remove_at(n)


func _step_markers() -> void:
	if map.raid:
		# Somebody has looked there again, and they've gone.
		for n in range(markers.size() - 1, -1, -1):
			if is_seen_by_party(markers[n]["pos"]):
				markers.remove_at(n)
	for n in range(markers.size() - 1, -1, -1):
		markers[n]["ms"] -= Tuning.shared().step_ms
		if markers[n]["ms"] <= 0:
			markers.remove_at(n)


## Marks the floor the party can see right now.
func look() -> void:
	for hero in heroes:
		if hero.is_alive():
			Sight.mark_seen(map, eyes_of(hero), hero.pos, hero.facing, seen)
			if map.raid and hero.peeking >= 0:
				var eye := peek_eye(hero)
				Sight.mark_seen(map, blocks_sight, eye[0], eye[1], seen)


# --- Fighting --------------------------------------------------------------------------------

func _fight(hero: Hero) -> void:
	var here := hero.plan.start()
	hero.target = -1
	if hero.is_helpless() or hero.is_running or hero.is_sliding or hero.act_ms > 0 or here.hold >= 0:
		return
	var best := 1 << 30
	var holding := map.raid and Breach.is_lining_up(self)
	for m in monsters:
		if not m.is_alive() or m.disguise != "" or hero.watched_ms[m.index] == 0 or holding and m.state != Monster.ALERT:
			continue
		var gap := FloorMap.length(m.pos - hero.pos)
		if gap > hero.reach_mm():
			continue
		# A shield in the way makes a target a last resort.
		if Brain.shield_stops(m, hero.pos):
			gap += Tuning.shared().range_mm
		if gap < best:
			best = gap
			hero.target = m.index
	if hero.target < 0:
		_shoot_round_corners(hero)
		return
	if hero.rest_ms > 0:
		return
	var m := monsters[hero.target]
	if hero.watched_ms[m.index] < Tuning.shared().hero_react_ms or not hero.faces(m.pos, Tuning.i("raid", "aim_within_deg") * 10 if map.raid else Tuning.shared().aim_within):
		return
	_strike(hero, m, hero.pos)


## Is somebody with Overwatch ready to shoot down their line?
func is_watching(hero: Hero) -> bool:
	return hero.has_flag("overwatch") and hero.is_alive() and hero.is_ranged() and hero.still_ms >= Tuning.i("overwatch", "ready_ms") and not hero.is_helpless() and hero.act_ms == 0 and hero.plan.start().hold < 0


## The end of the line they are watching.
func watch_end(hero: Hero) -> Vector2i:
	var way := Angles.radians(hero.facing)
	return Powers.landing(self, hero.pos, hero.pos + Vector2i(roundi(cos(way) * hero.reach_mm()), roundi(sin(way) * hero.reach_mm())), hero.reach_mm())


## The first enemy to cross the line is shot at once. True when somebody was.
func _overwatch(hero: Hero) -> bool:
	if hero.rest_ms > 0 or not is_watching(hero):
		return false
	var end := watch_end(hero)
	var best: Monster = null
	for m in monsters:
		if not m.is_alive() or m.disguise != "" or Brain.shield_stops(m, hero.pos) or FloorMap.length(m.pos - hero.pos) > hero.reach_mm():
			continue
		if FloorMap.length(Plan.closest_on_line(hero.pos, end, m.pos) - m.pos) > Tuning.i("overwatch", "wide_mm") or not Sight.clear_line(map, eyes_of(hero), hero.pos, m.pos):
			continue
		if map.raid and m.state != Monster.ALERT and Breach.is_lining_up(self):
			continue
		if best == null or FloorMap.length(m.pos - hero.pos) < FloorMap.length(best.pos - hero.pos):
			best = m
	if best == null:
		return false
	hero.target = best.index
	_strike(hero, best, hero.pos, true)
	return true


## Some people do more to a back than to a front.
func blow_damage(hero: Hero, m: Monster) -> int:
	var amount := hero.damage()
	if hero.back_damage() > hero.damage() and not hero.is_ranged() and (m.state != Monster.ALERT or not m.faces(hero.pos, Tuning.i("powers", "back_deg") * 10)):
		amount = hero.back_damage()
	var patient := hero.held("patient_shot")
	if patient != null:
		amount += mini(hero.still_ms / 1000, Card.number(patient.card.data, "most", patient.copies))
	if hero.copies_of("sees_through_clouds") > 1 and not can_see(m.pos, m.facing, hero.pos):
		amount += hero.copies_of("sees_through_clouds") - 1
	for h in hero.cards:
		if not h.card.bonus.is_empty() and _counts(hero, m, h.card.bonus):
			amount += Card.number(h.card.bonus, "damage", h.copies)
	return amount * hero.times_damage()


## Does this extra damage apply right now?
func _counts(hero: Hero, m: Monster, rule: Dictionary) -> bool:
	match rule.get("against", ""):
		"helpless":
			return m.is_helpless()
		"wet":
			return m.wet_ms > 0
		"unaware":
			return m.state != Monster.ALERT
		"big":
			return m.kind.big
		"undead":
			return m.has_flag("undead")
	match rule.get("self", ""):
		"hurt":
			return hero.health <= Tuning.i("powers", "last_stand_health")
		"alone":
			return not heroes.any(func(h: Hero) -> bool: return h != hero and h.is_alive() and FloorMap.length(h.pos - hero.pos) <= Tuning.i("powers", "alone_mm"))
	return true


## One attack. `from` is where it seems to come from, which matters to shields.
func _strike(hero: Hero, m: Monster, from: Vector2i, watching: bool = false) -> void:
	hero.rest_ms = hero.swing_ms()
	events.append({"kind": SHOT, "from": from, "to": m.pos, "ranged": hero.is_ranged(), "hero": hero.index})
	var amount := blow_damage(hero, m)
	var flanked := map.raid and Breach.is_flanked(m, from) and not is_shielded(m, from)
	if map.raid:
		amount += Tuning.i("raid", "bite")
	if flanked:
		amount = maxi(amount, hero.damage() + Tuning.i("raid", "bite") + Tuning.i("raid", "flank_damage"))
	if watching:
		amount = amount * Tuning.i("overwatch", "times") + hero.boost("overwatch", "damage")
	hero.still_ms = 0
	hero.hidden_ms = 0
	if not is_shielded(m, from):
		Powers.happened(self, "strikes", hero, {"target": m})
	hurt_monster(m, amount, from, hero.index, hero.weapon_kind())
	if flanked:
		events.append({"kind": FLANKED, "pos": m.pos, "monster": m.index})


## Shots that bounce off one wall, at monsters somebody else can see.
func _shoot_round_corners(hero: Hero) -> void:
	var held := hero.held("bouncing_bow")
	if held == null or hero.rest_ms > 0 or tick % Tuning.i("powers", "bounce_every_steps") != 0:
		return
	for m in monsters:
		if not m.is_alive() or not m.in_view:
			continue
		var off := Bounce.find(map, blocks_way, hero.pos, m.pos, hero.reach_mm())
		if off == Bounce.NONE:
			continue
		hero.facing = Angles.of(off - hero.pos)
		events.append({"kind": SHOT, "from": hero.pos, "to": off, "ranged": true, "hero": hero.index})
		_strike(hero, m, off)
		return


func hurt_monster(m: Monster, amount: int, from: Vector2i, by_hero: int, weapon: String = "") -> void:
	hurt(m, amount, {"kind": "blow", "from": from, "hero": by_hero, "weapon": weapon})


func hurt_hero(hero: Hero, amount: int, by: String, from: Vector2i) -> void:
	hurt(hero, amount, {"kind": "blow", "from": from, "by": by})


## Everything that takes health away comes through here.
## `how`: kind (blow, magic, blast, fire, poison), from, by (in words), hero (who did it, or -1),
## weapon (blade, blunt or shot, for a blow from a hero).
func hurt(u: Unit, amount: int, how: Dictionary) -> void:
	if is_preview or not u.is_alive():
		return
	var from: Vector2i = how.get("from", u.pos)
	var why: String = how["kind"]
	var blow := why == "blow" and from != u.pos
	if (blow or why == "magic" and u.has_flag("door_shield")) and is_shielded(u, from):
		_use_door_shield(u, from)
		events.append(about(u, {"kind": HIT, "pos": u.pos, "amount": 0, "why": why, "from": from}))
		if u is Monster:
			Brain.struck(u, from)
			if map.raid and how.get("weapon", "") in ["blade", "blunt"]:
				_batter(u)
		return
	var soaked := 0
	if u.armour > 0 and why != "fire" and why != "poison" and (not u.kind.armour_front or u.has_flag("armour_all") or (from != u.pos and u.faces(from, Tuning.i("powers", "armour_front_deg") * 10))):
		soaked = mini(u.armour, amount)
		u.armour -= soaked
	u.health = maxi(u.health - (amount - soaked), 0)
	events.append(about(u, {"kind": HIT, "pos": u.pos, "amount": amount - soaked, "soaked": soaked, "why": why, "from": from}))
	if u is Hero and map.raid and from != u.pos:
		(u as Hero).stung = from
	if u is Monster:
		_monster_hurt(u, from, how)
	elif not u.is_alive():
		(u as Hero).target = -1
		events.append({"kind": HERO_DIED, "hero": u.index, "pos": u.pos, "by": how.get("by", "")})
	if u.is_alive():
		Powers.happened(self, "hurt", u, {"why": why, "from": from})
	elif u is Hero:
		for held in u.cards:
			held.uses_left = 0


## Enough blows on a shield knock it aside for a moment.
func _batter(m: Monster) -> void:
	m.battered += 1
	if m.battered >= Tuning.i("raid", "shield_blows"):
		m.battered = 0
		m.surprise_ms = maxi(m.surprise_ms, Tuning.i("raid", "shield_open_ms"))


func _monster_hurt(m: Monster, from: Vector2i, how: Dictionary) -> void:
	if m.disguise != "":
		spring(m)
	if m.has_flag("still"):
		Bones.pile_hurt(self, m)
	if m.is_alive():
		Brain.struck(m, from)
		if how.get("weapon", "") == "blade" and m.has_flag("splits"):
			_split(m)
		return
	if not Bones.falls(self, m, how):
		finish(m, int(how.get("hero", -1)))


## Dead for good.
func finish(m: Monster, by_hero: int) -> void:
	_unmark(m)
	m.in_view = false
	m.bones_ms = 0
	events.append({"kind": MONSTER_DIED, "monster": m.index, "pos": m.pos, "hero": by_hero})
	Powers.happened(self, "died", m, {})
	if by_hero >= 0 and by_hero < heroes.size() and heroes[by_hero].is_alive():
		Powers.happened(self, "kills", heroes[by_hero], {"target": m})
	if m.kind.piles != "":
		Bones.king_gone(self, m)
	_drop_box(m)


## A slime cut in two. Each half has half of what was left.
func _split(m: Monster) -> void:
	if m.health < 2:
		return
	var way := Angles.radians(m.facing + Angles.FULL / 4)
	var gap := Tuning.i("brain", "keep_apart_mm")
	var half := add_monster(m.kind.id, map.nearest_standing(m.pos + Vector2i(roundi(cos(way) * gap), roundi(sin(way) * gap)), m.pos), m.squad)
	half.health = m.health / 2
	m.health -= half.health
	half.facing = m.facing
	half.was_seen = m.was_seen
	half.has_called = true
	Brain.alarm(half, m.goal)
	events.append({"kind": SPLIT, "monster": m.index, "pos": m.pos})


## A mimic stops pretending.
func spring(m: Monster) -> void:
	m.disguise = ""
	m.was_seen = true
	m.has_called = true
	events.append({"kind": SPRUNG, "monster": m.index, "pos": m.pos})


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
	return has_wall_up(u) and u.faces(from, Tuning.i("powers", "wall_half_deg") * 10) or _door_shield(u, from) != null


## The door they are carrying, if it's between them and that.
func _door_shield(u: Unit, from: Vector2i) -> HeldCard:
	var held := u.held("a_door")
	if held == null or held.uses_left <= 0 or u.is_helpless() or not u.faces(from, Tuning.i("powers", "door_shield_deg") * 10):
		return null
	return held


## A shield wall is free. The door takes knocks.
func _use_door_shield(u: Unit, from: Vector2i) -> void:
	if has_wall_up(u) and u.faces(from, Tuning.i("powers", "wall_half_deg") * 10):
		return
	var held := _door_shield(u, from)
	if held != null:
		held.uses_left -= 1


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
	var bigger := 0
	if by >= 0 and by < heroes.size():
		bigger = heroes[by].copies_of("bigger_boom")
		for h in heroes[by].cards:
			bigger += h.copies - 1 if h.card.flags.has("wider_boom") else 0
	var radius := Tuning.i("ground", "blast_mm") + bigger * Tuning.i("powers", "boom_wider_mm")
	var harm := Tuning.i("ground", "blast_damage") + bigger * Tuning.i("powers", "boom_damage")
	events.append({"kind": EXPLOSION, "pos": p, "radius": radius})
	for u in units():
		if u.blast_id != chain and FloorMap.length(u.pos - p) <= radius and Sight.clear_line(map, blocks_way, p, u.pos):
			u.blast_id = chain
			Conditions.catch_fire(self, u)
			hurt(u, harm, {"kind": "blast", "from": p, "by": "an explosion", "hero": by})
	Bones.blown_up(self, p, radius, by)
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
			if map.is_lava(u.pos + u.shove * (hop + Tuning.i("paths", "keep_clear_mm") * 3 / 2) / 1000):
				_singe(u)
			break
		u.pos = p
		u.shove_mm -= hop
		left -= hop
	if u.shove_mm <= 0:
		u.shove_mm = 0
		put_down(u, u.pos)


## Knocked into the lava, and straight back out of it.
func _singe(u: Unit) -> void:
	events.append(about(u, {"kind": SINGED}))
	if not u.has_flag("fireproof"):
		hurt(u, Tuning.i("ground", "lava_damage"), {"kind": "fire", "from": u.pos, "by": "lava"})


## Fire over half the room. Anything solid stops it, and so does a shield wall.
func breathe(m: Monster) -> void:
	var chain := ground.new_chain()
	for cell in ground.cells_near(self, m.pos, Tuning.i("dragon", "reach_mm")):
		if not Brain.in_breath(m, ground.centre(cell)):
			continue
		if ground.surface[cell] == Ground.BARE and ground.cloud[cell] == Ground.CLEAR:
			ground.place(self, cell, Ground.FIRE, chain, -1, Tuning.i("dragon", "burns_ms"))
		else:
			ground.react(self, cell, "fire", chain, -1)
	for u in units():
		if u == m or u.has_flag("fireproof") or not Brain.in_breath(m, u.pos) or not Sight.clear_line(map, blocks_way, m.pos, u.pos):
			continue
		if u is Hero and is_shielded(who_gets_hit(m.pos, u as Hero), m.pos):
			continue
		Conditions.catch_fire(self, u)
		hurt(u, Tuning.i("dragon", "breath_damage"), {"kind": "blow", "from": m.pos, "by": "dragon fire"})
	events.append({"kind": BREATHED, "monster": m.index, "pos": m.pos})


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
				hero.armour = hero.max_armour()
				Powers.happened(self, "fight_over", hero, {})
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
		count += 0 if m.is_gone() else 1
	return count


## A fight is on while any monster is alert.
func is_fighting() -> bool:
	for m in monsters:
		if not m.is_gone() and m.state == Monster.ALERT:
			return true
	return false


# --- Echoes, chickens and other surprises -------------------------------------------------------

## Something done on a signal happens again a moment later, once a fight.
func _echo(hero: Hero, here: Waypoint) -> void:
	var held := hero.held("echo")
	if is_preview or held == null or held.uses_left <= 0 or not hero.on_signal:
		return
	held.uses_left -= 1
	echoes.append({"ms": Tuning.i("powers", "echo_ms"), "hero": hero.index, "act": here.act, "door": here.door, "card": here.card, "at": here.aim_at, "friend": here.aim_hero})


## A charge belongs to whoever has the Echo.
func _echo_blast(d: DoorSpec) -> void:
	for hero in heroes:
		var held := hero.held("echo")
		if hero.is_alive() and held != null and held.uses_left > 0 and not is_preview:
			held.uses_left -= 1
			echoes.append({"ms": Tuning.i("powers", "echo_ms"), "hero": hero.index, "act": Waypoint.BLAST, "door": d.id})
			return


func _step_echoes() -> void:
	for n in range(echoes.size() - 1, -1, -1):
		var e := echoes[n]
		e["ms"] -= Tuning.shared().step_ms
		if e["ms"] > 0:
			continue
		echoes.remove_at(n)
		var hero := heroes[e["hero"]]
		if not hero.is_alive():
			continue
		events.append({"kind": ECHO, "hero": hero.index, "pos": hero.pos})
		match e["act"]:
			Waypoint.CAST:
				var held := hero.held(e["card"])
				if held != null:
					var who: Unit = heroes[e["friend"]] if e["friend"] >= 0 else (who_is_at(hero, held.card, e["at"]) if held.card.aim in ["enemy", "anyone"] else null)
					Powers.cast(self, hero, held, e["at"], who, true)
			Waypoint.KICK:
				_burst_in(map.doors[e["door"]], Waypoint.KICK, hero.index, true)
			Waypoint.BLAST:
				_burst_in(map.doors[e["door"]], Waypoint.BLAST, -1, true)


## Somebody new turns up in the middle of a fight.
func add_monster(kind_id: String, p: Vector2i, squad: int) -> Monster:
	var m := Monster.new()
	m.index = monsters.size()
	m.kind = UnitKind.monster(kind_id)
	m.health = m.kind.health
	m.armour = m.kind.armour
	m.deal(m.kind.cards)
	m.squad = squad
	m.pos = p
	m.home = p
	m.goal = p
	monsters.append(m)
	for hero in heroes:
		hero.watched_ms.resize(monsters.size())
	return m


func release_chicken(p: Vector2i, ms: int) -> void:
	var c := Chicken.new()
	c.pos = map.nearest_standing(p, p)
	c.goal = c.pos
	c.left_ms = ms
	c.slippery_ms = Tuning.i("chicken", "slippery_ms")
	chickens.append(c)


## Puts somebody somewhere else in the blink of an eye.
func move_to(u: Unit, p: Vector2i) -> void:
	u.shove_mm = 0
	put_down(u, p)
	u.cell = ground.at(u.pos)


# --- Loot -----------------------------------------------------------------------------------------

## The last one of a group to fall drops the box.
func _drop_box(m: Monster) -> void:
	if m.squad < 0 or m.squad >= boxes.size() or boxes[m.squad]["dropped"]:
		return
	for other in monsters:
		if not other.is_gone() and other.squad == m.squad:
			return
	boxes[m.squad]["dropped"] = true
	boxes[m.squad]["pos"] = map.nearest_standing(m.pos, m.pos)
	events.append({"kind": BOX, "pos": boxes[m.squad]["pos"]})


## A box waiting to be opened, or -1.
func waiting_box() -> int:
	if is_fighting():
		return -1
	for n in boxes.size():
		if boxes[n]["dropped"] and boxes[n]["opened"] < boxes[n]["cards"].size():
			return n
	return -1


## Hands the next thing in a box to a hero. Returns the card it replaced, or null.
func give_from_box(box: int, hero: int) -> Card:
	var b := boxes[box]
	var card := Card.find(b["cards"][b["opened"]])
	b["opened"] += 1
	return heroes[hero].give(card)
