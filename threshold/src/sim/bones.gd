class_name Bones
extends RefCounted
## Skeletons fall to bones and get up again, unless somebody smashes or burns them.
## The Skeleton King does the same for as long as one of his bone piles is standing.


## Called when something dies. True when it has only fallen to bits.
static func falls(w: World, m: Monster, how: Dictionary) -> bool:
	if m.kind.rises_ms <= 0:
		return false
	if m.kind.piles != "":
		if piles_left(w, m) == 0:
			return false
	elif how.get("weapon", "") == "blunt" or how["kind"] in ["blast", "fire", "water"]:
		return false
	m.bones_ms = m.kind.rises_ms
	m.windup_ms = -1
	m.way.clear()
	w.events.append({"kind": World.FELL, "monster": m.index, "pos": m.pos})
	return true


## How many of his piles are still standing.
static func piles_left(w: World, king: Monster) -> int:
	var count := 0
	for m in w.monsters:
		if m.is_alive() and m.kind.id == king.kind.piles:
			count += 1
	return count


static func step(w: World) -> void:
	for m: Monster in w.monsters.duplicate():
		if m.bones_ms > 0:
			_step_one(w, m)


static func _step_one(w: World, m: Monster) -> void:
	var is_king := m.kind.piles != ""
	if is_king:
		if piles_left(w, m) == 0:
			w.finish(m, -1)
			return
	elif w.ground.surface[w.ground.at(m.pos)] == Ground.FIRE:
		w.finish(m, -1)
		return
	else:
		for hero in w.heroes:
			if hero.is_alive() and not hero.is_helpless() and FloorMap.length(hero.pos - m.pos) <= Tuning.i("bones", "smash_mm") and Sight.clear_line(w.map, w.blocks_way, hero.pos, m.pos):
				w.events.append({"kind": World.SMASHED, "monster": m.index, "pos": m.pos, "hero": hero.index})
				w.finish(m, hero.index)
				return
	m.bones_ms -= Tuning.shared().step_ms
	if m.bones_ms > 0:
		return
	m.bones_ms = 0
	m.health = maxi(m.kind.health * m.kind.rises_pct / 100, 1)
	m.armour = m.kind.armour
	m.stun_ms = 0
	m.rest_ms = Tuning.i("bones", "groggy_ms")
	m.surprise_ms = 0
	Brain.alarm(m, m.goal)
	w.events.append({"kind": World.ROSE, "monster": m.index, "pos": m.pos})


## An explosion scatters any bones it reaches.
static func blown_up(w: World, p: Vector2i, radius: int, by: int) -> void:
	for m: Monster in w.monsters.duplicate():
		if m.bones_ms > 0 and m.kind.piles == "" and FloorMap.length(m.pos - p) <= radius and Sight.clear_line(w.map, w.blocks_way, p, m.pos):
			w.finish(m, by)


## A bone pile keeps making skeletons while its king is awake.
static func pile_step(w: World, m: Monster) -> void:
	var king := _king_of(w, m)
	if king == null or king.state == Monster.UNAWARE:
		return
	m.call_ms -= Tuning.shared().step_ms
	if m.call_ms > 0:
		return
	m.call_ms = m.kind.call_every_ms
	var mine := 0
	for other in w.monsters:
		if other.made_by == m.index and not other.is_gone():
			mine += 1
	if mine >= m.kind.horde:
		return
	var way := Vector2i(roundi(cos(Angles.radians(m.facing)) * 900), roundi(sin(Angles.radians(m.facing)) * 900))
	var k := w.add_monster(m.kind.calls, w.map.nearest_standing(m.pos + way, m.pos), m.squad)
	k.made_by = m.index
	Brain.alarm(k, king.goal)
	w.events.append({"kind": World.CALLED, "pos": k.pos, "monster": m.index})


static func _king_of(w: World, pile: Monster) -> Monster:
	for m in w.monsters:
		if m.kind.piles == pile.kind.id and not m.is_gone():
			return m
	return null


## Hurting a pile wakes the king.
static func pile_hurt(w: World, pile: Monster) -> void:
	var king := _king_of(w, pile)
	if king != null:
		Brain.alarm(king, pile.pos)


## When the king is gone, everything he raised falls apart.
static func king_gone(w: World, king: Monster) -> void:
	for m: Monster in w.monsters.duplicate():
		if m.made_by >= 0 and not m.is_gone() and m.squad == king.squad:
			m.health = 0
			w.finish(m, -1)
