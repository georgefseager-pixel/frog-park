class_name Brain
extends RefCounted
## What monsters do. They only know what they have seen or heard.


const NOWHERE := Vector2i(-1, -1)


static func step(w: World, m: Monster) -> void:
	var t := Tuning.shared()
	m.opening = -1
	m.rest_ms = maxi(m.rest_ms - t.step_ms, 0)
	m.taunt_ms = maxi(m.taunt_ms - t.step_ms, 0)
	m.breath_ms = maxi(m.breath_ms - t.step_ms, 0)
	m.has_moved = false
	if m.disguise != "":
		_pretend(w, m)
		return
	if m.is_helpless():
		# Bosses are put off for a moment, but don't forget what they were doing.
		if not m.kind.boss:
			m.windup_ms = -1
		m.drum_ms = 0
		m.slide_to = NOWHERE
		w._step_helpless(m)
		return
	if m.slide_to != NOWHERE:
		_slide(w, m, t)
		return
	if m.has_flag("still"):
		Bones.pile_step(w, m)
		return
	if m.windup_ms >= 0:
		_wind_up(w, m, t)
		return
	if m.kind.drum_ms > 0 and m.state == Monster.ALERT and m.surprise_ms <= 0:
		_drum(w, m, t)
		return
	if not w.chickens.is_empty() and m.surprise_ms <= 0 and _chase_chicken(w, m, t):
		return
	if m.flanking and _sneak_round(w, m, t):
		return
	var hero := _hero_in_view(w, m)
	if hero != null:
		_hero_seen(w, m, hero, t)
		return
	m.target = -1
	m.react_ms = _react_ms(w)
	if m.surprise_ms > 0:
		m.surprise_ms -= t.step_ms
		return
	_notice_peeking(w, m, t)
	if holds(w, m) and m.state in [Monster.SUSPICIOUS, Monster.ALERT]:
		_stand_guard(w, m, t)
		return
	match m.state:
		Monster.UNAWARE:
			_go_home(w, m, t)
		Monster.SUSPICIOUS:
			_turn_to(m, m.goal)
			if m.pause_ms > 0:
				m.pause_ms -= t.step_ms
			elif _walk_to(w, m, m.goal, m.kind.walk_mm_s, t):
				_start_looking(m)
		Monster.ALERT:
			if m.pause_ms > 0:
				m.pause_ms -= t.step_ms
				_turn_to(m, m.goal)
			elif _walk_to(w, m, m.goal, m.kind.chase_mm_s, t):
				_start_looking(m)
		Monster.SEARCHING:
			m.facing = posmod(m.facing + t.look_turn_per_step, Angles.FULL)
			m.pause_ms -= t.step_ms
			if m.pause_ms <= 0:
				m.state = Monster.UNAWARE
				m.has_called = false
				m.hunting = false
				m.way.clear()


## Most guards on a raid don't leave their posts because of a noise. The ones who do are on
## their rounds, or were sent to look, or have seen somebody to chase.
static func holds(w: World, m: Monster) -> bool:
	return w.map.raid and m.beat.is_empty() and not m.hunting


## One goblin from each other room that heard it goes to see, opening doors on the way. The
## rest stay and watch the door. Archers and orcs never go.
static func send_to_look(w: World, heard: Array[Monster], from: Vector2i) -> void:
	var room := w.map.room_of(from)
	var best: Dictionary[int, Monster] = {}
	for m in heard:
		if m.kind.ranged or m.kind.big or m.target >= 0 or not holds(w, m) or w.map.room_of(m.pos) == room:
			continue
		if not best.has(m.squad) or FloorMap.length(m.pos - from) < FloorMap.length(best[m.squad].pos - from):
			best[m.squad] = m
	for squad in best:
		if not w.monsters.any(func(o: Monster) -> bool: return o.is_alive() and o.squad == squad and (o.hunting or o.look_in_ms >= 0)):
			best[squad].look_in_ms = Tuning.i("raid", "look_after_ms")


## Leaves whatever they were doing and goes for the nearest hero.
static func come_out(w: World, m: Monster) -> void:
	var best := NOWHERE
	for hero in w.heroes:
		if hero.is_alive() and (best == NOWHERE or FloorMap.length(hero.pos - m.pos) < FloorMap.length(best - m.pos)):
			best = hero.pos
	if best != NOWHERE:
		alarm(m, best)
		m.hunting = true


## They turn to the door that trouble would come through, and stay like that. Which leaves
## their backs to all the others.
static func _stand_guard(w: World, m: Monster, t: Tuning) -> void:
	if m.watch_for != m.goal:
		m.watch_for = m.goal
		m.watching = way_in(w, m, m.goal)
		m.hold_ms = Tuning.i("raid", "hold_ms")
		m.way.clear()
	_turn_to(m, m.watching)
	if m.look_in_ms >= 0:
		m.look_in_ms -= t.step_ms
		if m.look_in_ms < 0:
			m.hunting = true
			m.watch_for = NOWHERE
			w.events.append({"kind": World.GOES_TO_LOOK, "monster": m.index, "pos": m.pos})
			return
	m.hold_ms -= t.step_ms
	if m.hold_ms <= 0:
		m.state = Monster.UNAWARE
		m.has_called = false
		m.watch_for = NOWHERE
		m.home = m.pos
		m.home_facing = m.facing


## The first door between them and there, or the place itself if it's in the same room.
static func way_in(w: World, m: Monster, from: Vector2i) -> Vector2i:
	var at := m.pos
	for p in w.nav.route(m.pos, w.map.nearest_standing(from, m.pos)):
		for d in w.map.doors:
			if d.is_crossing(at, p) or d.in_doorway(p):
				return d.centre
		at = p
	return from


## Goblins drop everything for a chicken they can see. True while there is one.
static func _chase_chicken(w: World, m: Monster, t: Tuning) -> bool:
	if not m.has_flag("loves_chickens"):
		return false
	var best: Chicken = null
	for c in w.chickens:
		var gap := FloorMap.length(c.pos - m.pos)
		if gap <= Tuning.i("chicken", "sees_mm") and (best == null or gap < FloorMap.length(best.pos - m.pos)) and Sight.clear_line(w.map, w.blocks_sight, m.pos, c.pos):
			best = c
	if best == null:
		return false
	m.target = -1
	m.drum_ms = 0
	if best.slippery_ms <= 0 and FloorMap.length(best.pos - m.pos) <= Tuning.i("chicken", "caught_mm"):
		w.chickens.erase(best)
		m.pause_ms = Tuning.i("chicken", "eat_ms")
		m.stun_ms = maxi(m.stun_ms, m.pause_ms)
		w.events.append({"kind": World.CAUGHT, "pos": m.pos, "monster": m.index})
		return true
	_walk_to(w, m, best.pos, m.kind.chase_mm_s, t)
	return true


## On the way round behind them. Gives it up when somebody gets close. True while it's on.
static func _sneak_round(w: World, m: Monster, t: Tuning) -> bool:
	for hero in w.heroes:
		if hero.is_alive() and FloorMap.length(hero.pos - m.pos) <= Tuning.i("king", "give_up_mm") and Sight.clear_line(w.map, w.blocks_way, m.pos, hero.pos):
			m.flanking = false
			m.way.clear()
			return false
	if m.way.is_empty():
		m.flanking = false
		return false
	var end := m.way[-1]
	m.think_ms = 1000
	if _walk_to(w, m, end, m.kind.chase_mm_s, t):
		m.flanking = false
	return true


## The king shouts, and two goblins climb out from behind the throne. If there is another
## door open they go out through it and come round behind. If not, they come straight at you.
static func _call_horde(w: World, m: Monster, t: Tuning) -> void:
	if m.kind.horde <= m.called:
		return
	m.call_ms -= t.step_ms
	if m.call_ms > 0:
		return
	m.call_ms = m.kind.call_every_ms
	var after := w.heroes[m.target].pos if m.target >= 0 else m.goal
	w.events.append({"kind": World.CALLED, "pos": m.pos, "monster": m.index})
	for n in Tuning.i("king", "at_once"):
		var k := w.add_monster("goblin", w.map.nearest_standing(m.home + Vector2i(n * 700 - 350, 0), m.home), m.squad)
		m.called += 1
		alarm(k, after)
		var way := Flank.route(w, k.pos, after)
		if not way.is_empty():
			k.flanking = true
			k.way = way


## Drummers don't fight. They stand there and drum until somebody stops them.
static func _drum(w: World, m: Monster, t: Tuning) -> void:
	var hero := _hero_in_view(w, m)
	if hero != null:
		m.goal = hero.pos
	_turn_to(m, m.goal)
	if m.drum_ms == 0:
		w.events.append({"kind": World.DRUMMING, "monster": m.index, "pos": m.pos})
	m.drum_ms += t.step_ms
	if m.drum_ms < m.kind.drum_ms:
		return
	m.drum_ms = 0
	w.drum(m)
	if hero == null:
		_start_looking(m)


static func _start_looking(m: Monster) -> void:
	m.state = Monster.SEARCHING
	m.pause_ms = Tuning.i("brain", "look_round_ms")


## A mimic sits quite still until somebody comes close.
static func _pretend(w: World, m: Monster) -> void:
	for hero in w.heroes:
		if hero.is_alive() and FloorMap.length(hero.pos - m.pos) <= Tuning.i("mimic", "spring_mm") and Sight.clear_line(w.map, w.blocks_way, m.pos, hero.pos):
			w.spring(m)
			alarm(m, hero.pos)
			m.react_ms = 0
			m.facing = Angles.of(hero.pos - m.pos)
			return


## Something has given the heroes away.
static func alarm(m: Monster, where: Vector2i) -> void:
	if m.disguise != "" or m.has_flag("still"):
		return
	if m.state != Monster.ALERT:
		m.pause_ms = 0
		m.way.clear()
	m.state = Monster.ALERT
	m.goal = where
	m.react_ms = Tuning.shared().monster_react_ms
	m.think_ms = 0


static func hear(w: World, m: Monster, from: Vector2i) -> void:
	if m.target >= 0 or m.disguise != "" or m.has_flag("still"):
		return
	if m.state == Monster.ALERT:
		m.goal = from
		return
	if m.state != Monster.SUSPICIOUS:
		m.pause_ms = Tuning.i("brain", "suspicious_pause_ms")
	m.state = Monster.SUSPICIOUS
	m.goal = from


## Being hit always wakes them, but it is still a shock.
static func struck(m: Monster, from: Vector2i) -> void:
	m.drum_ms = 0
	if m.state == Monster.ALERT or m.has_flag("still"):
		return
	var shocked := m.state == Monster.UNAWARE
	alarm(m, from)
	if shocked:
		m.surprise_ms = maxi(m.surprise_ms, Tuning.i("fight", "surprise_ms"))


static func shield_stops(m: Monster, from: Vector2i) -> bool:
	return m.kind.shield_half > 0 and not m.is_helpless() and m.surprise_ms <= 0 and m.faces(from, m.kind.shield_half)


static func _hero_in_view(w: World, m: Monster) -> Hero:
	if m.taunt_ms > 0:
		var loud := w.heroes[m.taunted_by]
		if loud.is_alive() and Sight.clear_line(w.map, w.blocks_way, m.pos, loud.pos):
			return loud
	var best: Hero = null
	var best_gap := 1 << 30
	for hero in w.heroes:
		if not hero.is_alive():
			continue
		var gap := FloorMap.length(hero.pos - m.pos)
		if gap >= best_gap:
			continue
		# Creeping up on somebody who isn't looking for you works at a distance.
		if m.state != Monster.ALERT and hero.plan.start().move == Waypoint.CREEP and gap > Tuning.i("fight", "creep_notice_mm"):
			continue
		if hero.hidden_ms > 0 and (hero.plan.start().move == Waypoint.CREEP or not hero.plan.has_path()) and gap > Tuning.i("powers", "hidden_near_mm"):
			continue
		if hero.has_flag("ghost_sheet") and hero.plan.has_path() and hero.plan.start().move == Waypoint.CREEP and gap > Tuning.i("powers", "ghost_sheet_mm"):
			continue
		if w.can_see(m.pos, m.facing, hero.pos):
			best = hero
			best_gap = gap
	return best


static func _hero_seen(w: World, m: Monster, hero: Hero, t: Tuning) -> void:
	if m.state != Monster.ALERT:
		if m.state == Monster.UNAWARE:
			m.surprise_ms = maxi(m.surprise_ms, Tuning.i("raid", "watching_surprise_ms") if w.map.raid else Tuning.i("fight", "surprise_ms"))
		alarm(m, hero.pos)
	m.goal = hero.pos
	m.target = hero.index
	m.hunting = not m.kind.ranged and not m.kind.big
	if m.surprise_ms > 0:
		m.surprise_ms -= t.step_ms
		return
	if m.kind.horde > 0:
		_call_horde(w, m, t)
	_turn_to(m, hero.pos, Tuning.i("raid", "guard_turn_pct") if w.map.raid else 100)
	if m.react_ms > 0:
		m.react_ms -= t.step_ms
		if m.react_ms > 0:
			return
	if not m.has_called:
		m.has_called = true
		w.call_out(m)
	if _draws_breath(w, m, hero):
		return
	# A ghost has to come out of the wall to hit anybody.
	if FloorMap.length(hero.pos - m.pos) <= m.reach_mm() and w.blocks_way[w.ground.at(m.pos)] == 0:
		if m.rest_ms <= 0 and m.faces(hero.pos, t.aim_within):
			m.windup_ms = m.kind.windup_ms * Tuning.i("raid", "guard_windup_pct") / 100 if w.map.raid and not m.kind.big else m.kind.windup_ms
			m.is_breathing = false
			m.windup_facing = Angles.of(hero.pos - m.pos)
			if m.kind.big:
				w.events.append({"kind": World.BIG_ATTACK, "monster": m.index, "pos": m.pos})
		return
	# Orcs fill a room. They don't leave it.
	if not m.kind.ranged and not (w.map.raid and m.kind.big and w.map.room_of(hero.pos) != w.map.room_of(m.home)):
		_walk_to(w, m, hero.pos, m.kind.chase_mm_s, t)


static func _wind_up(w: World, m: Monster, t: Tuning) -> void:
	if not m.kind.big and m.target >= 0:
		_turn_to(m, w.heroes[m.target].pos)
	m.windup_ms -= t.step_ms
	if m.windup_ms > 0:
		return
	m.windup_ms = -1
	m.rest_ms = m.kind.swing_ms
	if m.is_breathing:
		m.is_breathing = false
		m.breath_ms = Tuning.i("dragon", "every_ms")
		w.breathe(m)
		return
	if m.kind.big:
		for hero in w.heroes:
			if hero.is_alive() and in_sweep(m, hero.pos) and Sight.clear_line(w.map, w.blocks_way, m.pos, hero.pos):
				w.hurt_hero(hero, _damage(w, m), Session.called(m.kind), m.pos)
		for other in w.monsters:
			if other != m and other.is_alive() and in_sweep(m, other.pos) and Sight.clear_line(w.map, w.blocks_way, m.pos, other.pos):
				w.hurt_monster(other, m.kind.damage, m.pos, -1)
		return
	if m.target < 0:
		return
	var hero := w.heroes[m.target]
	if m.kind.ranged:
		hero = w.who_gets_hit(m.pos, hero)
	w.events.append({"kind": World.SHOT, "from": m.pos, "to": hero.pos, "ranged": m.kind.ranged, "hero": -1})
	var reach := m.reach_mm() if m.kind.ranged else m.kind.reach_mm * 5 / 4
	if hero.is_alive() and FloorMap.length(hero.pos - m.pos) <= reach and Sight.clear_line(w.map, w.blocks_way, m.pos, hero.pos):
		var blocked := w.is_shielded(hero, m.pos)
		w.hurt_hero(hero, _damage(w, m), Session.called(m.kind), m.pos)
		if not blocked:
			Powers.happened(w, "strikes", m, {"target": hero, "cell": w.ground.at(hero.pos)})


## How long they need to take in what they see, before they can aim.
static func _react_ms(w: World) -> int:
	return Tuning.i("raid", "guard_react_ms") if w.map.raid else Tuning.shared().monster_react_ms


## On a raid, two hits and you're out.
static func _damage(w: World, m: Monster) -> int:
	return m.kind.damage * Tuning.i("raid", "guard_hits_pct") / 100 if w.map.raid else m.kind.damage


## The dragon fills its lungs, and there's time to get behind something.
static func _draws_breath(w: World, m: Monster, hero: Hero) -> bool:
	if not m.has_flag("breathes_fire") or m.breath_ms > 0 or m.rest_ms > 0:
		return false
	if FloorMap.length(hero.pos - m.pos) > Tuning.i("dragon", "reach_mm") or not m.faces(hero.pos, Tuning.i("dragon", "aim_deg") * 10):
		return false
	m.windup_ms = Tuning.i("dragon", "windup_ms")
	m.windup_facing = Angles.of(hero.pos - m.pos)
	m.is_breathing = true
	w.events.append({"kind": World.BIG_ATTACK, "monster": m.index, "pos": m.pos})
	return true


static func in_breath(m: Monster, p: Vector2i) -> bool:
	return p != m.pos and FloorMap.length(p - m.pos) <= Tuning.i("dragon", "reach_mm") and absi(Angles.diff(m.windup_facing, Angles.of(p - m.pos))) <= Tuning.i("dragon", "half_deg") * 10


static func in_sweep(m: Monster, p: Vector2i) -> bool:
	if FloorMap.length(p - m.pos) > m.kind.reach_mm * 5 / 4:
		return false
	return p == m.pos or absi(Angles.diff(m.windup_facing, Angles.of(p - m.pos))) <= m.kind.sweep_half


## A door held ajar too long gets noticed by anyone facing it.
static func _notice_peeking(w: World, m: Monster, t: Tuning) -> void:
	if m.state == Monster.ALERT:
		return
	for hero in w.heroes:
		if hero.is_alive() and hero.peeking >= 0:
			var eye: Vector2i = w.peek_eye(hero)[0]
			if Sight.can_see(w.map, w.blocks_sight, m.pos, m.facing, eye):
				m.peek_ms += t.step_ms
				if m.peek_ms >= Tuning.i("doors", "peek_notice_ms"):
					m.peek_ms = 0
					alarm(m, eye)
				return
	m.peek_ms = 0


static func _go_home(w: World, m: Monster, t: Tuning) -> void:
	if m.pos != m.home:
		_walk_to(w, m, m.home, m.kind.walk_mm_s, t)
	elif m.facing != m.home_facing:
		m.facing = Angles.turn(m.facing, m.home_facing, m.kind.turn_per_step)
	elif not m.beat.is_empty():
		m.beat_ms -= t.step_ms
		if m.beat_ms <= 0:
			m.beat_ms = Tuning.i("raid", "beat_rest_ms")
			m.beat_at = (m.beat_at + 1) % m.beat.size()
			m.home = m.beat[m.beat_at]
			m.home_facing = Angles.of(m.home - m.pos)
			m.way.clear()


static func _turn_to(m: Monster, p: Vector2i, slower_pct: int = 100) -> void:
	if p != m.pos:
		m.facing = Angles.turn(m.facing, Angles.of(p - m.pos), m.kind.turn_per_step * slower_pct / 100)


## True once there.
static func _walk_to(w: World, m: Monster, to: Vector2i, speed: int, t: Tuning) -> bool:
	if m.has_flag("ghostly"):
		return _drift_to(w, m, to, speed, t)
	# Dragons don't leave their gold.
	if m.has_flag("stays_home") and w.map.room_of(to) != w.map.room_of(m.home):
		return true
	m.think_ms -= t.step_ms
	var inside := w.map.door_containing(m.pos)
	# Nobody changes their mind halfway through a doorway.
	if m.way.is_empty() or m.think_ms <= 0 and inside == null:
		m.think_ms = Tuning.i("brain", "rethink_ms")
		var goal := to
		for d in w.map.doors:
			if d.in_doorway(goal):
				goal = d.near_side(m.pos)
		goal = w.map.nearest_standing(goal, m.pos)
		if goal == m.pos:
			return true
		if inside != null:
			m.way = _way_out(w, inside, goal)
		elif m.has_flag("breaks_walls") and m.state != Monster.UNAWARE:
			m.way = w.nav.route_through_walls(m.pos, goal, w.door_open)
		else:
			m.way = w.nav.route(m.pos, goal)
		if m.way.is_empty():
			return true
	var left := speed * Conditions.speed_pct(w, m) / 100 * t.step_ms / 1000
	var was := m.pos
	var cell := w.ground.at(was)
	while left > 0 and not m.way.is_empty():
		var door := w.shut_door_between(m.pos, m.way[0])
		if door >= 0:
			m.opening = door
			return false
		_turn_to(m, m.way[0])
		var gap := FloorMap.length(m.way[0] - m.pos)
		if gap > left:
			m.pos += Vector2i((m.way[0].x - m.pos.x) * left / gap, (m.way[0].y - m.pos.y) * left / gap)
			left = 0
		else:
			m.pos = m.way.pop_front()
			left -= gap
		var now := w.ground.at(m.pos)
		# Nobody walks into fire or poison on purpose, unless they're in it already.
		if now != cell and w.ground.is_scary(now) and not w.ground.is_scary(cell) and m.burning_ms <= 0:
			m.pos = was
			m.way.clear()
			return false
		m.has_moved = true
		if w.ground.surface[now] == Ground.ICE and not m.way.is_empty():
			m.slide_to = m.way[0]
			return false
	return m.way.is_empty()


## Ghosts go straight there, whatever is in the way. True once there.
static func _drift_to(w: World, m: Monster, to: Vector2i, speed: int, t: Tuning) -> bool:
	var left := speed * Conditions.speed_pct(w, m) / 100 * t.step_ms / 1000
	var gap := FloorMap.length(to - m.pos)
	_turn_to(m, to)
	if gap <= left:
		m.pos = to
		return true
	m.pos += Vector2i((to.x - m.pos.x) * left / gap, (to.y - m.pos.y) * left / gap)
	m.has_moved = true
	return false


## From a doorway, out of whichever side is closer to where they're going.
static func _way_out(w: World, d: DoorSpec, goal: Vector2i) -> Array[Vector2i]:
	var best: Array[Vector2i] = []
	var best_length := 1 << 40
	for side: Vector2i in [d.front, d.back]:
		var way: Array[Vector2i] = [side]
		if goal != side:
			way.append_array(w.nav.route(side, goal))
		var length := Navigator.length_of(side, way)
		if length < best_length:
			best_length = length
			best = way
	return best


## On ice they keep going to the end of the straight they were on.
static func _slide(w: World, m: Monster, t: Tuning) -> void:
	var left := Tuning.i("conditions", "slide_mm_s") * t.step_ms / 1000
	var gap := FloorMap.length(m.slide_to - m.pos)
	if w.ground.surface[w.ground.at(m.pos)] != Ground.ICE or w.shut_door_between(m.pos, m.slide_to) >= 0:
		m.slide_to = NOWHERE
		m.way.clear()
	elif gap > left:
		m.pos += Vector2i((m.slide_to.x - m.pos.x) * left / gap, (m.slide_to.y - m.pos.y) * left / gap)
	else:
		m.pos = m.slide_to
		m.slide_to = NOWHERE
		m.way.clear()


## Stops monsters standing on top of each other.
static func keep_apart(w: World) -> void:
	var room := Tuning.i("brain", "keep_apart_mm")
	var push := Tuning.i("brain", "push_mm")
	for a in w.monsters.size():
		var m := w.monsters[a]
		if not m.is_alive():
			continue
		for b in range(a + 1, w.monsters.size()):
			var o := w.monsters[b]
			if not o.is_alive():
				continue
			var gap := o.pos - m.pos
			var dist := FloorMap.length(gap)
			if dist >= room:
				continue
			var shove := Vector2i(push, 0) if dist == 0 else Vector2i(gap.x * push / dist, gap.y * push / dist)
			if w.map.can_stand(m.pos - shove) and w.map.can_stand(m.pos):
				m.pos -= shove
			if w.map.can_stand(o.pos + shove) and w.map.can_stand(o.pos):
				o.pos += shove
