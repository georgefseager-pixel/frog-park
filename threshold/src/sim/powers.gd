class_name Powers
extends RefCounted
## Runs cards. A card is a list of simple operations on an area, a line or a person.
## One thing may set off another, but never more than 20 links deep.


## Somebody uses an ability. Returns false when it can't be done.
static func cast(w: World, u: Unit, held: HeldCard, aim_at: Vector2i, aim_unit: Unit, free: bool = false) -> bool:
	var card := held.card
	if not free and held.uses_left <= 0:
		return false
	if card.aim in ["friend", "enemy", "anyone"]:
		if aim_unit == null or not aim_unit.is_alive() or not can_reach(w, u, card, aim_unit.pos):
			return false
		aim_at = aim_unit.pos
	if not free:
		held.uses_left -= 1
	if w.is_preview:
		w.events.append({"kind": World.CAST, "card": card.id, "from": u.pos, "at": aim_at, "hero": u.index})
		for op: Dictionary in card.ops:
			if op["op"] == "teleport" or op["op"] == "swap":
				_do(w, op, context(w, u, card, aim_at, aim_unit))
		return true
	var ctx := context(w, u, card, aim_at, aim_unit)
	w.events.append(w.about(u, {"kind": World.CAST, "card": card.id, "from": u.pos, "at": ctx["at"], "cells": ctx["cells"]}))
	run(w, card.ops, ctx)
	if u is Hero and card.aim != "self" and card.aim != "friend":
		(u as Hero).last_spell = card.id
	happened(w, "cast", u, {"card": card, "at": ctx["at"]})
	return true


## How wide an ability is in these hands.
static func radius_of(u: Unit, card: Card) -> int:
	return card.radius_mm + u.boost(card.id, "radius_mm") + (u.copies_of("bigger_boom") * Tuning.i("powers", "boom_wider_mm") if card.flags.has("boom") else 0)


## Magic from a glass cannon counts double as well.
static func strength(u: Unit, card: Card, damage: int) -> int:
	damage += u.boost(card.id, "damage")
	if card.flags.has("boom"):
		damage += u.copies_of("bigger_boom") * Tuning.i("powers", "boom_damage")
	return damage * u.times_damage()


static func range_of(u: Unit, card: Card) -> int:
	return card.range_mm + u.boost(card.id, "range_mm")


static func can_reach(w: World, u: Unit, card: Card, p: Vector2i) -> bool:
	return FloorMap.length(p - u.pos) <= range_of(u, card) and Sight.clear_line(w.map, w.blocks_way, u.pos, p)


## Everything an ability needs to know: who, from where, at what, and who is in the way.
static func context(w: World, u: Unit, card: Card, aim_at: Vector2i, aim_unit: Unit) -> Dictionary:
	var ctx := {"unit": u, "from": u.pos, "at": aim_at, "chain": w.ground.new_chain(), "card": card, "copies": 1, "cells": PackedInt32Array(), "units": [] as Array[Unit]}
	match card.aim:
		"self":
			ctx["at"] = u.pos
			if card.radius_mm > 0:
				_fill_round(w, ctx, u.pos, radius_of(u, card))
				ctx["units"].erase(u)
			else:
				ctx["units"].append(u)
		"spot":
			ctx["at"] = landing(w, u.pos, aim_at, range_of(u, card))
			_fill_round(w, ctx, ctx["at"], radius_of(u, card))
		"line":
			ctx["at"] = landing(w, u.pos, u.pos + far_along(aim_at - u.pos, range_of(u, card)), range_of(u, card))
			var wide := radius_of(u, card)
			ctx["cells"] = cells_on_line(w, u.pos, ctx["at"]) if not card.data.get("wide", false) else cells_by_line(w, u.pos, ctx["at"], wide)
			for other in w.units():
				var near := Plan.closest_on_line(u.pos, ctx["at"], other.pos)
				if other != u and FloorMap.length(near - other.pos) <= wide and Sight.clear_line(w.map, w.blocks_way, near, other.pos):
					ctx["units"].append(other)
		"place":
			ctx["at"] = u.pos + far_along(aim_at - u.pos, mini(FloorMap.length(aim_at - u.pos), range_of(u, card)))
			ctx["at"] = w.map.nearest_standing(ctx["at"], ctx["at"])
		"front":
			var way := Angles.of(aim_at - u.pos) if aim_at != u.pos else u.facing
			var best: Unit = null
			for other in w.units():
				if other == u or (other is Hero) == (u is Hero) or not can_reach(w, u, card, other.pos):
					continue
				if absi(Angles.diff(way, Angles.of(other.pos - u.pos))) > card.arc_half:
					continue
				if best == null or FloorMap.length(other.pos - u.pos) < FloorMap.length(best.pos - u.pos):
					best = other
			if best != null:
				ctx["units"].append(best)
				ctx["at"] = best.pos
		"friend", "enemy", "anyone":
			if aim_unit != null:
				ctx["units"].append(aim_unit)
	return ctx


static func _fill_round(w: World, ctx: Dictionary, p: Vector2i, radius: int) -> void:
	ctx["cells"] = w.ground.cells_near(w, p, radius)
	for other in w.units():
		if FloorMap.length(other.pos - p) <= radius and Sight.clear_line(w.map, w.blocks_way, p, other.pos):
			ctx["units"].append(other)


static func far_along(dir: Vector2i, distance: int) -> Vector2i:
	var len := FloorMap.length(dir)
	return Vector2i(0, distance) if len == 0 else dir * distance / len


## Where something thrown really lands: at the target, or at the first wall or shut door.
static func landing(w: World, from: Vector2i, to: Vector2i, range_mm: int) -> Vector2i:
	var gap := to - from
	var len := FloorMap.length(gap)
	if len > range_mm:
		to = from + gap * range_mm / len
		len = range_mm
	var last := from
	var step := FloorMap.CELL / 5
	for d in range(step, len + step, step):
		var p := from + gap * mini(d, len) / maxi(FloorMap.length(gap), 1)
		var c := w.map.cell_of(p)
		if not w.map.inside(c) or w.blocks_way[c.y * w.map.w + c.x] == 1:
			return last
		last = p
	return last


## A strip, for wind.
static func cells_by_line(w: World, a: Vector2i, b: Vector2i, wide: int) -> PackedInt32Array:
	var out: PackedInt32Array = []
	for cell in w.ground.cells_near(w, (a + b) / 2, FloorMap.length(b - a) / 2 + wide):
		var c := w.ground.centre(cell)
		var near := Plan.closest_on_line(a, b, c)
		if FloorMap.length(near - c) <= wide and Sight.clear_line(w.map, w.blocks_way, near, c):
			out.append(cell)
	return out


static func cells_on_line(w: World, a: Vector2i, b: Vector2i) -> PackedInt32Array:
	var out: PackedInt32Array = []
	var len := maxi(FloorMap.length(b - a), 1)
	for d in range(0, len + 1, FloorMap.CELL / 4):
		var cell := w.ground.at(a + (b - a) * d / len)
		if w.blocks_way[cell] == 0 and not out.has(cell):
			out.append(cell)
	return out


# --- Operations ------------------------------------------------------------------------------

static func run(w: World, ops: Array, ctx: Dictionary) -> void:
	for op: Dictionary in ops:
		_do(w, op, ctx)


static func _do(w: World, op: Dictionary, ctx: Dictionary) -> void:
	var u: Unit = ctx["unit"]
	var by := u.index if u is Hero else -1
	var units: Array[Unit] = ctx["units"]
	var copies: int = ctx["copies"]
	var card: Card = ctx["card"]
	if op.get("self", false):
		units = [u]
	match op["op"]:
		"hurt":
			for other in units:
				if op.has("only") and not other.has_flag(op["only"]) or not other.is_alive():
					continue
				if op.get("how", "") == "lightning" and other.has_flag("lightning_proof") or op.get("how", "") == "fire" and other.has_flag("fireproof"):
					continue
				if strength(u, card, int(op["damage"])) > 0:
					w.hurt(other, strength(u, card, int(op["damage"])), {"kind": op.get("how", "magic"), "from": ctx["from"], "hero": by, "by": blame(u, other, card)})
		"heal":
			for other in units:
				w.heal(other, Card.number(op, "amount", copies) + u.boost(card.id, "amount"))
		"element":
			var element: String = op["element"]
			var from: Vector2i = ctx["from"] if ctx["card"].aim != "self" else u.pos
			w.ground.hit(w, ctx["cells"], element, ctx["chain"], by, op.get("place", false), from)
			for other in units:
				if other.is_alive():
					Conditions.hit_by(w, other, element, from, ctx["chain"])
		"surface":
			var cells: PackedInt32Array = w.ground.cells_near(w, ctx["at"], Card.number(op, "around_mm", copies)) if op.has("around_mm") else ctx["cells"]
			for cell in cells:
				w.ground.place(w, cell, Ground.SURFACES.find(op["surface"]), ctx["chain"], by, Card.number(op, "ms", copies))
		"cloud":
			var cells: PackedInt32Array = w.ground.cells_near(w, ctx["at"], Card.number(op, "around_mm", copies)) if op.has("around_mm") else ctx["cells"]
			for cell in cells:
				w.ground.place_cloud(w, cell, Ground.CLOUDS.find(op["cloud"]), ctx["chain"], by, int(op.get("ms", 0)))
		"push":
			for other in units:
				w.push(other, other.pos - u.pos, Card.number(op, "mm", copies) + u.boost(card.id, "push_mm"), int(op.get("stun_ms", 0)) + u.boost(card.id, "stun_ms"))
		"status":
			for other in units:
				if op["status"] == "hidden":
					other.hidden_ms = Card.number(op, "ms", copies) + u.boost(card.id, "ms")
				elif op["status"] == "stun":
					other.stun_ms = maxi(other.stun_ms, int(op["ms"]) + u.boost(card.id, "ms"))
				elif op["status"] == "toad":
					other.toad_ms = int(op["ms"]) + u.boost(card.id, "ms")
					w.events.append(w.about(other, {"kind": World.CONDITION, "what": "toad"}))
		"taunt":
			for other in units:
				if other is Monster:
					var m := other as Monster
					Brain.alarm(m, u.pos)
					m.taunted_by = by
					m.taunt_ms = int(op["ms"]) + u.boost(card.id, "ms")
					m.flanking = false
					if not m.has_flag("still") and m.disguise == "":
						m.facing = Angles.of(u.pos - m.pos)
		"fuse":
			var spot: Vector2i = ctx["at"]
			if op.get("through", false):
				var d: DoorSpec = ctx["door"]
				var inside := d.far_side(u.pos)
				spot = landing(w, inside, inside + far_along(inside - d.centre, Tuning.i("powers", "entry_mm")), Tuning.i("powers", "entry_mm"))
			w.ground.light_fuse(w, w.ground.at(spot), maxi(Card.number(op, "ms", copies), 100), ctx["chain"], by)
		"pull":
			for other in units:
				var gap: Vector2i = ctx["at"] - other.pos
				w.push(other, gap, mini(int(op["mm"]), FloorMap.length(gap)), 0)
		"armour":
			for other in units + [u] as Array[Unit]:
				if (other is Hero) == (u is Hero):
					other.armour += int(op["amount"]) + u.boost(card.id, "amount")
		"hurt_self":
			w.hurt(u, int(op["damage"]), {"kind": "magic", "from": u.pos, "by": blame(u, u, card)})
		"hurt_back":
			var other := _nearest(w, ctx["source"], Tuning.i("powers", "hurt_back_mm"), [u] as Array[Unit], true)
			if other != null:
				w.hurt(other, strength(u, card, Card.number(op, "damage", copies)), {"kind": "magic", "from": u.pos, "hero": by, "by": blame(u, other, card)})
		"burst":
			for other in w.units():
				if other != u and FloorMap.length(other.pos - u.pos) <= int(op["mm"]) and Sight.clear_line(w.map, w.blocks_way, u.pos, other.pos):
					w.hurt(other, strength(u, card, Card.number(op, "damage", copies)), {"kind": "magic", "from": u.pos, "hero": by, "by": blame(u, other, card)})
		"touch":
			for other in units:
				if other.is_alive():
					Conditions.hit_by(w, other, op["element"], u.pos, ctx["chain"])
		"refill":
			for h in u.cards:
				if h.card.is_ability() and h.card.id != card.id:
					h.uses_left = h.uses()
		"noise":
			w.make_noise(ctx["at"], int(op["mm"]))
		"kill":
			for other in units:
				w.hurt(other, other.health + other.armour, {"kind": "magic", "from": u.pos, "hero": by, "by": blame(u, other, card)})
		"teleport":
			w.move_to(u, ctx["at"])
		"swap":
			for other in units:
				var here := u.pos
				w.move_to(u, other.pos)
				w.move_to(other, here)
		"chain":
			_chain(w, u, card, units, Card.number(op, "jumps", copies), int(op["mm"]), int(op["damage"]), ctx["chain"])
		"discharge":
			_discharge(w, u, card, Card.number(op, "targets", copies), int(op["mm"]), int(op["damage"]), ctx["chain"])
		"chicken":
			w.release_chicken(ctx["at"], int(op["ms"]))
		"gust":
			_gust(w, u, ctx, Card.number(op, "mm", copies))
		"recast":
			_recast(w, u, ctx, int(op["mm"]))


# --- Bigger operations ------------------------------------------------------------------------

## Lightning strikes one unit: damage, a stun, and whatever it's standing on.
static func _strike(w: World, u: Unit, card: Card, other: Unit, damage: int, chain: int) -> void:
	var by := u.index if u is Hero else -1
	w.events.append({"kind": World.ZAP, "from": u.pos, "at": other.pos})
	if not other.has_flag("lightning_proof"):
		w.hurt(other, strength(u, card, damage), {"kind": "lightning", "from": u.pos, "hero": by, "by": blame(u, other, card)})
	Conditions.hit_by(w, other, "lightning", u.pos, chain)
	w.ground.hit(w, PackedInt32Array([w.ground.at(other.pos)]), "lightning", chain, by)


## From one to the nearest that hasn't been hit, friend or enemy. Wet ones are free.
static func _chain(w: World, u: Unit, card: Card, first: Array[Unit], jumps: int, reach: int, damage: int, chain: int) -> void:
	var hit: Array[Unit] = [u]
	var here: Unit = first[0] if not first.is_empty() else null
	var from: Unit = u
	while here != null:
		hit.append(here)
		w.events.append({"kind": World.ZAP, "from": from.pos, "at": here.pos})
		var spot := here.pos
		var was_wet := here.wet_ms > 0
		if not here.has_flag("lightning_proof"):
			w.hurt(here, strength(u, card, damage), {"kind": "lightning", "from": from.pos, "hero": u.index if u is Hero else -1, "by": blame(u, here, card)})
		Conditions.hit_by(w, here, "lightning", from.pos, chain)
		w.ground.hit(w, PackedInt32Array([w.ground.at(spot)]), "lightning", chain, u.index if u is Hero else -1)
		if hit.size() > 2 and not was_wet:
			jumps -= 1
		from = here
		here = _nearest(w, spot, reach, hit) if jumps > 0 else null


static func _nearest(w: World, p: Vector2i, reach: int, not_these: Array[Unit], only_enemies: bool = false) -> Unit:
	var best: Unit = null
	for other in w.units():
		if not_these.has(other) or only_enemies and other is Hero or FloorMap.length(other.pos - p) > reach:
			continue
		if (best == null or FloorMap.length(other.pos - p) < FloorMap.length(best.pos - p)) and Sight.clear_line(w.map, w.blocks_way, p, other.pos):
			best = other
	return best


## A lightning rod passes it on. Twice as hard when the rod is wet.
static func _discharge(w: World, u: Unit, card: Card, targets: int, reach: int, damage: int, chain: int) -> void:
	var hit: Array[Unit] = [u]
	for n in targets:
		var other := _nearest(w, u.pos, reach, hit, u is Hero)
		if other == null:
			return
		hit.append(other)
		_strike(w, u, card, other, damage * (2 if u.wet_ms > 0 else 1), chain)


## Wind through the door that was just kicked.
static func _gust(w: World, u: Unit, ctx: Dictionary, reach: int) -> void:
	var d: DoorSpec = ctx["door"]
	var inside := d.far_side(u.pos)
	var cells: PackedInt32Array = []
	for cell in w.ground.cells_near(w, inside, reach):
		var c := w.ground.centre(cell)
		if d.near_side(c) == inside:
			cells.append(cell)
	w.events.append({"kind": World.GUST, "from": d.centre, "at": inside, "radius": reach})
	w.ground.hit(w, cells, "wind", ctx["chain"], u.index if u is Hero else -1, false, d.centre)
	for other in w.units():
		if other != u and d.near_side(other.pos) == inside and FloorMap.length(other.pos - inside) <= reach and Sight.clear_line(w.map, w.blocks_way, inside, other.pos):
			Conditions.hit_by(w, other, "wind", d.centre, ctx["chain"])


## The last spell again, through the door, for nothing.
static func _recast(w: World, u: Unit, ctx: Dictionary, reach: int) -> void:
	if not u is Hero or (u as Hero).last_spell == "":
		return
	var held := u.held((u as Hero).last_spell)
	if held == null:
		return
	var d: DoorSpec = ctx["door"]
	var inside := d.far_side(u.pos)
	var at := inside + far_along(inside - d.centre, reach)
	var who: Unit = null
	if held.card.aim == "enemy" or held.card.aim == "anyone":
		who = _nearest(w, at, held.card.range_mm, [u] as Array[Unit], true)
	cast(w, u, held, at, who, true)


## How the game says who did it.
static func blame(u: Unit, victim: Unit, card: Card) -> String:
	if victim == u:
		return "their own %s" % card.name
	return "%s's %s" % [(u as Hero).title if (u as Hero).title != "" else "the " + u.kind.name.to_lower(), card.name] if u is Hero else "the %s's %s" % [u.kind.name, card.name]


# --- Things cards do by themselves ---------------------------------------------------------------

## Something happened to somebody. Any of their cards that care about it go off.
static func happened(w: World, what: String, u: Unit, about: Dictionary) -> void:
	if w.is_preview or u.cards.is_empty() or w.links >= Tuning.i("powers", "most_links"):
		return
	w.links += 1
	w.most_links = maxi(w.most_links, w.links)
	for h: HeldCard in u.cards.duplicate():
		for hook: Dictionary in h.card.hooks:
			if hook["on"] != what or not _applies(w, u, hook.get("if", {}), about):
				continue
			# Some only work so many times a fight. An echo is on the house.
			if h.card.uses > 0:
				if h.uses_left <= 0 and not about.get("echo", false):
					continue
				if not about.get("echo", false):
					h.uses_left -= 1
			var target: Unit = about.get("target", u)
			var ctx := {"unit": u, "from": u.pos, "at": target.pos, "chain": about.get("chain", 0) if about.has("chain") else w.ground.new_chain(), "card": h.card, "copies": h.copies, "cells": PackedInt32Array([about.get("cell", w.ground.at(u.pos))]), "units": [target] as Array[Unit], "door": about.get("door"), "source": about.get("from", u.pos)}
			run(w, hook["do"], ctx)
	w.links -= 1


static func _applies(w: World, u: Unit, rule: Dictionary, about: Dictionary) -> bool:
	if rule.has("why") and not (rule["why"] as Array).has(about.get("why", "")):
		return false
	if rule.get("target", "") == "frozen" and (about["target"] as Unit).frozen_ms <= 0:
		return false
	if rule.get("target", "") == "wet" and (about["target"] as Unit).wet_ms <= 0:
		return false
	if rule.has("close_mm") and (about["from"] == u.pos or FloorMap.length(about["from"] - u.pos) > int(rule["close_mm"])):
		return false
	if rule.get("floor", "") == "bare" and w.ground.surface[about["cell"]] != Ground.BARE:
		return false
	if rule.get("movement", "") == "run" and not (u is Hero and (u as Hero).is_running):
		return false
	return true
