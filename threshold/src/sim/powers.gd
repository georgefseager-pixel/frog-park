class_name Powers
extends RefCounted
## Runs cards. A card is a list of simple operations on an area, a line or a person.
## One thing may set off another, but never more than 20 links deep.


## Somebody uses an ability. Returns false when it can't be done.
static func cast(w: World, u: Unit, held: HeldCard, aim_at: Vector2i, aim_unit: Unit, free: bool = false) -> bool:
	var card := held.card
	if not free and held.uses_left <= 0:
		return false
	if card.aim == "friend" or card.aim == "enemy":
		if aim_unit == null or not aim_unit.is_alive() or not can_reach(w, u, card, aim_unit.pos):
			return false
		aim_at = aim_unit.pos
	if not free:
		held.uses_left -= 1
	if w.is_preview:
		w.events.append({"kind": World.CAST, "card": card.id, "from": u.pos, "at": aim_at, "hero": u.index})
		return true
	var ctx := context(w, u, card, aim_at, aim_unit)
	w.events.append(w.about(u, {"kind": World.CAST, "card": card.id, "from": u.pos, "at": ctx["at"], "cells": ctx["cells"]}))
	run(w, card.ops, ctx)
	happened(w, "cast", u, {"card": card, "at": ctx["at"]})
	return true


static func can_reach(w: World, u: Unit, card: Card, p: Vector2i) -> bool:
	return FloorMap.length(p - u.pos) <= card.range_mm and Sight.clear_line(w.map, w.blocks_way, u.pos, p)


## Everything an ability needs to know: who, from where, at what, and who is in the way.
static func context(w: World, u: Unit, card: Card, aim_at: Vector2i, aim_unit: Unit) -> Dictionary:
	var ctx := {"unit": u, "from": u.pos, "at": aim_at, "chain": w.ground.new_chain(), "card": card, "cells": PackedInt32Array(), "units": [] as Array[Unit]}
	match card.aim:
		"self":
			ctx["at"] = u.pos
			if card.radius_mm > 0:
				_fill_round(w, ctx, u.pos, card.radius_mm)
				ctx["units"].erase(u)
			else:
				ctx["units"].append(u)
		"spot":
			ctx["at"] = landing(w, u.pos, aim_at, card.range_mm)
			_fill_round(w, ctx, ctx["at"], card.radius_mm)
		"line":
			ctx["at"] = landing(w, u.pos, u.pos + far_along(aim_at - u.pos, card.range_mm), card.range_mm)
			ctx["cells"] = cells_on_line(w, u.pos, ctx["at"])
			for other in w.units():
				if other != u and FloorMap.length(Plan.closest_on_line(u.pos, ctx["at"], other.pos) - other.pos) <= card.radius_mm:
					ctx["units"].append(other)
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
		"friend", "enemy":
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
	match op["op"]:
		"hurt":
			for other in units:
				if op.has("only") and not other.has_flag(op["only"]) or not other.is_alive():
					continue
				if op.get("how", "") == "lightning" and other.has_flag("lightning_proof") or op.get("how", "") == "fire" and other.has_flag("fireproof"):
					continue
				w.hurt(other, int(op["damage"]), {"kind": op.get("how", "magic"), "from": ctx["from"], "hero": by, "by": blame(u, other, ctx["card"])})
		"heal":
			for other in units:
				w.heal(other, int(op["amount"]))
		"element":
			var element: String = op["element"]
			var from: Vector2i = ctx["from"] if ctx["card"].aim != "self" else u.pos
			w.ground.hit(w, ctx["cells"], element, ctx["chain"], by, op.get("place", false), from)
			for other in units:
				if other.is_alive():
					Conditions.hit_by(w, other, element, from, ctx["chain"])
		"surface":
			for cell: int in ctx["cells"]:
				w.ground.place(w, cell, Ground.SURFACES.find(op["surface"]), ctx["chain"], by, int(op.get("ms", 0)))
		"cloud":
			for cell: int in ctx["cells"]:
				w.ground.place_cloud(w, cell, Ground.CLOUDS.find(op["cloud"]), ctx["chain"], by, int(op.get("ms", 0)))
		"push":
			for other in units:
				w.push(other, other.pos - u.pos, int(op["mm"]), int(op.get("stun_ms", 0)))
		"status":
			for other in units:
				if op["status"] == "hidden":
					other.hidden_ms = int(op["ms"])
				elif op["status"] == "stun":
					other.stun_ms = maxi(other.stun_ms, int(op["ms"]))
		"noise":
			w.make_noise(ctx["at"], int(op["mm"]))


## How the game says who did it.
static func blame(u: Unit, victim: Unit, card: Card) -> String:
	if victim == u:
		return "their own %s" % card.name
	return "the %s's %s" % [u.kind.name.to_lower(), card.name] if u is Hero else "the %s's %s" % [u.kind.name, card.name]


# --- Things cards do by themselves ---------------------------------------------------------------

## Something happened to somebody. Any of their cards that care about it go off.
static func happened(w: World, what: String, u: Unit, about: Dictionary) -> void:
	if w.is_preview or u.cards.is_empty() or w.links >= Tuning.i("powers", "most_links"):
		return
	w.links += 1
	for h in u.cards:
		for hook: Dictionary in h.card.hooks:
			if hook["on"] == what and _applies(u, hook.get("if", {}), about):
				var ctx := {"unit": u, "from": u.pos, "at": u.pos, "chain": w.ground.new_chain(), "card": h.card, "cells": PackedInt32Array([about.get("cell", w.ground.at(u.pos))]), "units": [u] as Array[Unit]}
				run(w, hook["do"], ctx)
	w.links -= 1


static func _applies(u: Unit, rule: Dictionary, _about: Dictionary) -> bool:
	if rule.get("movement", "") == "run" and not (u is Hero and (u as Hero).is_running):
		return false
	return true
