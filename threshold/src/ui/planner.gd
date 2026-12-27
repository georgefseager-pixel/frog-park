class_name Planner
extends RefCounted
## Works out what a touch on the map means and turns it into orders.

signal changed

enum { FLOOR, HANDLE, WAYPOINT, END, HERO, PATH, DOOR, AIM, STAIRS, BOX }

const CELL := FloorMap.CELL
## Kinds of ability that are pointed at a spot on the map.
const AIMED: Array[String] = ["spot", "line", "front", "enemy", "anyone", "place"]

var session: Session
var cam: MapCamera
var view: WorldView

## What is picked, or -1.
var hero: int = -1
var waypoint: int = -1
## The door whose actions are showing, or -1.
var door: int = -1
## How a sweep opens its door. Follows the last way of opening that was picked.
var sweep_act: int = Waypoint.KICK
var sound_changed: Callable
## True just after an ability is picked: the next tap on the map aims it.
var aiming: bool = false
## Just sent everybody to the stairs.
var went_to_stairs: bool = false
## The box that was just tapped, or -1.
var tapped_box: int = -1
## The mimic that was just taken for a box or a door, or -1.
var tapped_mimic: int = -1
var _casts: Array[Dictionary] = []
var _casts_look := -1
var preview: Preview
## Where the slider is, in steps from now.
var scrub: float = 0.0

var _seen_version := -1
var _look := 0
var _grab := FLOOR
var _live: Plan
var _brush: PathBrush
var _offset := Vector2.ZERO
var _finger := Vector2.ZERO
var _travel := 0.0
var _dragging := false


func setup(s: Session, camera: MapCamera, v: WorldView) -> void:
	session = s
	cam = camera
	view = v


func look_version() -> int:
	return _look


func _touch() -> void:
	_look += 1
	if sound_changed.is_valid():
		sound_changed.call()
	changed.emit()


func update(delta: float) -> void:
	if _seen_version != session.orders.version and not session.is_running():
		_seen_version = session.orders.version
		preview = Preview.of(session.world)
		scrub = minf(scrub, preview.ticks)
		if hero >= 0 and waypoint > 0 and session.orders.plan_of(hero).index_of(waypoint) < 0:
			waypoint = -1
		_touch()
	if _dragging and is_editing():
		_edge_pan(delta)


func plan_shown(n: int) -> Plan:
	if n == hero and _live != null:
		return _live
	return session.orders.plan_of(n)


func pick(n: int, id: int) -> void:
	aiming = false
	if hero != n or waypoint != id or door >= 0:
		hero = n
		waypoint = id
		door = -1
		_touch()


## Shows a door's actions. Whoever is picked does them, or whoever is going that way,
## or whoever is closest.
func pick_door(id: int) -> void:
	var d := session.map.doors[id]
	aiming = false
	if d.wall:
		for h in session.world.heroes:
			if h.is_alive() and session.world.can_do(h, d, Waypoint.SMASH):
				hero = h.index
	if hero < 0:
		for h in session.world.heroes:
			if h.is_alive() and h.plan.crossing(d) >= 0:
				hero = h.index
				break
	if hero < 0:
		var best := 1 << 40
		for h in session.world.heroes:
			if h.is_alive():
				var gap := mini(FloorMap.length(h.plan.nodes[-1].pos - d.front), FloorMap.length(h.plan.nodes[-1].pos - d.back))
				if gap < best:
					best = gap
					hero = h.index
	waypoint = -1
	door = id
	_touch()


## Another hero for the door that is showing.
func pick_for_door(n: int) -> void:
	hero = n
	_touch()


## What the picked hero will do at the picked door.
func door_waypoint() -> Waypoint:
	if door < 0 or hero < 0:
		return null
	for n in session.orders.plan_of(hero).nodes:
		if n.wp != null and n.wp.act != Waypoint.NO_ACT and n.wp.door == door:
			return n.wp
	return null


## Tapping an action sets it. Tapping it again steps through its choices, then takes it off.
func door_act(act: int) -> void:
	var now := door_waypoint()
	var ms := 0
	var sig := Waypoint.SUN
	var peeks := Tuning.list("doors", "peek_choices_ms")
	if act == Waypoint.PEEK:
		ms = int(peeks[0])
	if now != null and now.act == act:
		var more := false
		if act == Waypoint.PEEK:
			for p: float in peeks:
				if int(p) > now.act_ms:
					ms = int(p)
					more = true
					break
		elif act == Waypoint.BLAST and now.act_sig + 1 < Waypoint.SIGNALS:
			sig = now.act_sig + 1
			more = true
		if not more:
			session.orders.clear_act(hero, now.id)
			return
	session.orders.set_door_act(hero, door, act, ms, sig)
	if act >= Waypoint.OPEN and act != Waypoint.SMASH:
		sweep_act = Waypoint.OPEN if act == Waypoint.PICK else act


func sweep(kind: int) -> bool:
	var plans := Sweeps.plans(session.world, door, kind, sweep_act)
	return session.orders.set_plans(plans)


## The sound of what is picked: {pos, radius}, or empty.
func noise_shown() -> Dictionary:
	if session.is_running() or hero < 0:
		return {}
	if door >= 0:
		var w := door_waypoint()
		var key: String = "" if w == null else ["", "", "peek_noise_mm", "open_noise_mm", "kick_noise_mm", "blast_noise_mm", "pick_noise_mm", "", "smash_noise_mm"][w.act]
		return {} if key == "" else {"pos": session.map.doors[door].centre, "radius": Tuning.i("doors", key)}
	if waypoint < 0 or _brush != null or session.world.monsters.is_empty():
		return {}
	var plan := plan_shown(hero)
	var n := plan.index_of(waypoint)
	if n < 0 or not plan.has_path():
		return {}
	return {"pos": plan.nodes[n].pos, "radius": Tuning.shared().step_noise_mm[plan.move_at(n)] * session.world.heroes[hero].kind.loud}


func clear() -> void:
	pick(-1, -1)


## True while a finger is drawing or moving something, so the magnifier should show.
func is_editing() -> bool:
	return _dragging and _grab in [HERO, END, WAYPOINT, HANDLE, AIM]


func wants_loupe() -> bool:
	return _dragging and _grab in [HERO, END, WAYPOINT]


## The spot the magnifier looks at.
func focus_mm() -> Vector2:
	if _brush != null:
		return Vector2(_brush.shown_tip())
	if _live != null:
		var n := _live.index_of(waypoint)
		if n >= 0:
			return Vector2(_live.nodes[n].pos)
	return cam.to_mm(_finger)


func finger() -> Vector2:
	return _finger


# --- What is under a finger -------------------------------------------------

func what_is_at(p: Vector2) -> Dictionary:
	var reach := Tuning.f("touch", "hit_radius_pt")
	if hero >= 0 and waypoint >= 0:
		var card := picked_card()
		if card != null and card.aim in AIMED and cam.to_screen(_aim_handle(hero, picked_node())).distance_to(p) < reach:
			return {"kind": AIM, "hero": hero, "id": waypoint}
		var handle := _handle_at()
		if handle.distance_to(p) < reach:
			return {"kind": HANDLE, "hero": hero, "id": waypoint}
	var best := {"kind": FLOOR, "hero": -1, "id": -1}
	var best_gap := reach
	if hero >= 0:
		var plan := session.orders.plan_of(hero)
		for n in range(1, plan.nodes.size()):
			var w := plan.nodes[n].wp
			if w == null:
				continue
			var gap := cam.to_screen(Vector2(plan.nodes[n].pos)).distance_to(p)
			if gap < best_gap:
				best_gap = gap
				best = {"kind": END if n == plan.nodes.size() - 1 else WAYPOINT, "hero": hero, "id": w.id}
	for h in session.world.heroes:
		if not h.is_alive():
			continue
		var gap := cam.to_screen(Vector2(h.pos)).distance_to(p)
		if gap < best_gap:
			best_gap = gap
			best = {"kind": HERO, "hero": h.index, "id": 0}
	if best["kind"] != FLOOR:
		return best
	for n in session.world.boxes.size():
		var b := session.world.boxes[n]
		if b["dropped"] and b["opened"] < b["cards"].size() and cam.to_screen(Vector2(b["pos"])).distance_to(p) < reach:
			return {"kind": BOX, "hero": -1, "id": n}
	for m in session.world.monsters:
		if m.disguise != "" and session.world.seen[session.world.ground.at(m.pos)] == 1 and cam.to_screen(Vector2(m.pos)).distance_to(p) < reach:
			return {"kind": BOX if m.disguise == "box" else DOOR, "hero": -1, "id": -1, "mimic": m.index}
	var mm := Vector2i(cam.to_mm(p))
	var near := Tuning.f("touch", "path_hit_pt") * 1000.0 / cam.pt_per_m
	var closest := near
	for h in session.world.heroes:
		if hero >= 0 and h.index != hero or not h.is_alive():
			continue
		var gap: float = h.plan.nearest_on_path(mm)["gap"]
		if h.plan.has_path() and gap < closest:
			closest = gap
			best = {"kind": PATH, "hero": h.index, "id": -1}
	if best["kind"] != FLOOR:
		return best
	for d in session.map.doors:
		if Rect2(d.rect).grow(near).has_point(mm):
			return {"kind": DOOR, "hero": -1, "id": d.id}
	if session.map.stairs.x >= 0 and FloorMap.length(session.map.stairs - mm) < CELL + int(near):
		return {"kind": STAIRS, "hero": -1, "id": -1}
	return best


func _handle_at() -> Vector2:
	var plan := plan_shown(hero)
	var n := plan.index_of(waypoint)
	if n < 0:
		return Vector2.INF
	var dir := Vector2.from_angle(Angles.radians(plan.looking_at(n, session.world.heroes[hero].facing)))
	return cam.to_screen(Vector2(plan.nodes[n].pos)) + dir * Tuning.f("touch", "handle_distance_pt")


# --- Gestures ----------------------------------------------------------------

func tap(p: Vector2) -> void:
	if aiming and _aim_with_tap(p):
		return
	var at := what_is_at(p)
	if at.has("mimic"):
		clear()
		tapped_mimic = at["mimic"]
		return
	match at["kind"]:
		HERO, WAYPOINT, END:
			pick(at["hero"], at["id"])
		HANDLE, AIM:
			pass
		PATH:
			var id := session.orders.add_waypoint(at["hero"], Vector2i(cam.to_mm(p)))
			pick(at["hero"], id)
		DOOR:
			pick_door(at["id"])
		BOX:
			clear()
			tapped_box = at["id"]
		STAIRS:
			clear()
			went_to_stairs = session.orders.set_plans(Sweeps.to_stairs(session.world))
		_:
			clear()


## Returns false when the drag should move the map instead.
func drag_start(p: Vector2, now: Vector2) -> bool:
	var at := what_is_at(p)
	_grab = at["kind"]
	if _grab in [FLOOR, PATH, DOOR, STAIRS, BOX]:
		return false
	hero = at["hero"]
	waypoint = at["id"]
	door = -1
	scrub = 0.0
	_dragging = true
	_travel = 0.0
	_finger = p
	var plan := session.orders.plan_of(hero)
	match _grab:
		HERO:
			_brush = PathBrush.fresh(session.nav, plan)
			_offset = Vector2(plan.nodes[0].pos) - cam.to_mm(p)
		END:
			_brush = PathBrush.new(session.nav, plan)
			_offset = Vector2(plan.nodes[-1].pos) - cam.to_mm(p)
		WAYPOINT:
			_offset = Vector2(plan.nodes[plan.index_of(waypoint)].pos) - cam.to_mm(p)
		AIM:
			_offset = _aim_handle(hero, plan.index_of(waypoint)) - cam.to_mm(p)
			aiming = false
	drag(now)
	return true


func drag(p: Vector2) -> void:
	_travel += cam.to_mm(p).distance_to(cam.to_mm(_finger))
	_finger = p
	_follow()


func _follow() -> void:
	var mm := cam.to_mm(_finger)
	match _grab:
		HERO, END:
			# The line starts at the hero and catches up with the finger over the first stretch.
			var ease := maxf(0.0, 1.0 - _travel / Tuning.f("touch", "grab_ease_mm"))
			_brush.add(Vector2i(mm + _offset * ease))
			_live = _brush.shown()
		WAYPOINT:
			_live = session.orders.with_moved(hero, waypoint, Vector2i(mm + _offset))
		AIM:
			_live = session.orders.plan_of(hero).copy()
			_live.nodes[_live.index_of(waypoint)].wp.aim_at = Vector2i(mm + _offset)
		HANDLE:
			_live = session.orders.plan_of(hero).copy()
			var n := _live.index_of(waypoint)
			var gap := Vector2i(mm) - _live.nodes[n].pos
			if gap != Vector2i.ZERO:
				_live.nodes[n].wp.face = Angles.of(gap)
	_touch()


func drag_end() -> void:
	if not _dragging:
		return
	var plan := _live
	if _brush != null:
		plan = _brush.finish()
		if plan.length() < Tuning.i("paths", "min_length_mm"):
			plan.nodes.resize(1)
		waypoint = plan.nodes[-1].wp.id
	session.orders.set_plan(hero, plan)
	_stop_drag()


func drag_cancel() -> void:
	if _dragging:
		_stop_drag()


func _stop_drag() -> void:
	_live = null
	_brush = null
	_dragging = false
	_grab = FLOOR
	_touch()


## Slides the map when the finger gets near the edge.
func _edge_pan(delta: float) -> void:
	if _grab == HANDLE:
		return
	var room := cam.area.grow(-Tuning.f("touch", "edge_pan_margin_pt"))
	var over := _finger - _finger.clamp(room.position, room.end)
	if over == Vector2.ZERO:
		return
	var push := (over / Tuning.f("touch", "edge_pan_margin_pt")).limit_length(1.0)
	cam.pan(-push * Tuning.f("touch", "edge_pan_pt_s") * delta)
	_travel += push.length() * delta * 1000.0
	_follow()


# --- What to draw besides the real thing ---------------------------------------

func ghosts() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if scrub <= 0.0 or preview == null or session.is_running():
		return out
	var n := int(scrub)
	var next := mini(n + 1, preview.ticks)
	for h in session.world.heroes.size():
		if not session.world.heroes[h].is_alive():
			continue
		var from := preview.facings[h][n]
		var turn := Angles.diff(from, preview.facings[h][next]) * (scrub - n)
		out.append({"hero": h, "pos": preview.positions[h][n].lerp(preview.positions[h][next], scrub - n), "facing": (from + turn) / 10.0})
	return out


func glow_key() -> Array:
	return [scrub, _look, session.is_running(), session.world.door_open.count(1)]


func glows() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if session.is_running():
		return out
	if scrub > 0.0:
		var blocks := _sight_with(preview.doors_open_at(int(scrub)))
		for g in ghosts():
			out.append({"blocks": blocks, "pos": g["pos"], "facing": g["facing"], "color": Color(Palette.hero(g["hero"]), 0.4)})
	elif hero >= 0 and waypoint >= 0 and _brush == null:
		var plan := plan_shown(hero)
		var n := plan.index_of(waypoint)
		if n > 0 or (n == 0 and _grab == HANDLE) or (n == 0 and plan.face_at(0) >= 0):
			var doors := session.world.door_open.duplicate()
			for k in range(1, n + 1):
				for d in session.map.doors:
					if d.is_crossing(plan.nodes[k - 1].pos, plan.nodes[k].pos):
						doors[d.id] = 1
			var facing := plan.looking_at(n, session.world.heroes[hero].facing) / 10.0
			out.append({"blocks": _sight_with(doors), "pos": Vector2(plan.nodes[n].pos), "facing": facing, "color": Color(Palette.hero(hero), 0.45)})
	return out


func _sight_with(doors: PackedByteArray) -> PackedByteArray:
	var map := session.map
	var blocks := map.solid.duplicate()
	for n in blocks.size():
		if map.door_at[n] >= 0 and doors[map.door_at[n]] == 0:
			blocks[n] = 1
	return blocks


# --- Abilities --------------------------------------------------------------------

func picked_node() -> int:
	return -1 if hero < 0 or waypoint < 0 else plan_shown(hero).index_of(waypoint)


## The ability planned at the waypoint that is picked, or null.
func picked_card() -> Card:
	var n := picked_node()
	if n < 0:
		return null
	var w := plan_shown(hero).nodes[n].wp
	return Card.find(w.card) if w.act == Waypoint.CAST else null


## Tapping an ability plans it at the picked waypoint. Tapping it again takes it off, or
## for one that is meant for a friend, moves on to the next friend. Returns what to tell the player.
func use(card: Card) -> String:
	var n := picked_node()
	if n < 0:
		return ""
	var plan := session.orders.plan_of(hero)
	var w := plan.nodes[n].wp
	var on := w.act == Waypoint.CAST and w.card == card.id
	if card.aim == "wall":
		return _smash_nearest(plan.nodes[n].pos)
	if card.aim == "friend":
		var friend := _next_friend(w.aim_hero if on else -1)
		if friend < 0:
			session.orders.clear_act(hero, waypoint)
			return ""
		session.orders.set_cast(hero, waypoint, card.id, Vector2i(session.world.heroes[friend].pos), friend)
		return "%s for %s. Tap again for somebody else." % [card.name, session.world.heroes[friend].called()]
	if on:
		session.orders.clear_act(hero, waypoint)
		aiming = false
		return ""
	session.orders.set_cast(hero, waypoint, card.id, _first_aim(plan, n, card))
	aiming = card.aim in AIMED
	return ("Tap somebody to aim at." if card.aim in ["enemy", "anyone"] else "Tap the map to aim, or drag the marker.") if aiming else card.text


## Goes for the closest cracked wall, which can then be changed like any door.
func _smash_nearest(from: Vector2i) -> String:
	var best: DoorSpec = null
	var best_way := 1 << 40
	for d in session.map.doors:
		if not d.wall or session.world.door_open[d.id] == 1:
			continue
		for side: Vector2i in [d.front, d.back]:
			var far := FloorMap.length(side - from) if session.map.is_clear(from, side) else Navigator.length_of(from, session.nav.route(from, side))
			if (far > 0 or side == from) and far < best_way:
				best_way = far
				best = d
	if best == null:
		return "There's no cracked wall to go through on this floor."
	session.orders.set_door_act(hero, best.id, Waypoint.SMASH)
	pick_door(best.id)
	return "The nearest cracked wall. Tap a different one to change, or line everybody up."


## Whoever is hurt most first, then round the party.
func _next_friend(now: int) -> int:
	var order: Array[Hero] = []
	for h in session.world.heroes:
		if h.is_alive():
			order.append(h)
	order.sort_custom(func(a: Hero, b: Hero) -> bool:
		var ga := a.max_health() - a.health
		var gb := b.max_health() - b.health
		return a.index < b.index if ga == gb else ga > gb)
	if now < 0:
		return order[0].index
	for k in order.size() - 1:
		if order[k].index == now:
			return order[k + 1].index
	return -1


## At the nearest monster in view, or a little way ahead.
func _first_aim(plan: Plan, n: int, card: Card) -> Vector2i:
	var from := plan.nodes[n].pos
	var best := Vector2i.ZERO
	var best_gap := Powers.range_of(session.world.heroes[hero], card)
	for m in session.world.monsters:
		var gap := FloorMap.length(m.pos - from)
		if m.is_alive() and m.in_view and gap < best_gap:
			best_gap = gap
			best = m.pos
	if best != Vector2i.ZERO:
		return best
	var way := Angles.radians(plan.looking_at(n, session.world.heroes[hero].facing))
	var far := mini(Powers.range_of(session.world.heroes[hero], card), Tuning.i("powers", "first_aim_mm"))
	return from + Vector2i(roundi(cos(way) * far), roundi(sin(way) * far))


func _aim_with_tap(p: Vector2) -> bool:
	var card := picked_card()
	if card == null:
		aiming = false
		return false
	aiming = false
	session.orders.set_cast(hero, waypoint, card.id, Vector2i(cam.to_mm(p)))
	return true


## Where the marker to drag is, in millimetres.
func _aim_handle(n: int, node: int) -> Vector2:
	var plan := plan_shown(n)
	return Vector2(plan.nodes[node].wp.aim_at)


## Every planned spell: where from, where it lands, what it covers, and which friends are in it.
func casts_shown() -> Array[Dictionary]:
	if _casts_look == _look:
		return _casts
	_casts_look = _look
	_casts.clear()
	for h in session.world.heroes:
		if not h.is_alive():
			continue
		var plan := plan_shown(h.index)
		var order := -1
		for n in plan.nodes.size():
			var w := plan.nodes[n].wp
			if w == null or w.act != Waypoint.CAST:
				continue
			order += 1
			_casts.append(_one_cast(h, plan, n, order))
	return _casts


func _one_cast(h: Hero, plan: Plan, n: int, order: int) -> Dictionary:
	var w := plan.nodes[n].wp
	var card := Card.find(w.card)
	# A stand-in world with everybody where they'll be when it goes off.
	var then := World.new()
	then.map = session.map
	then.ground = Ground.new(session.map)
	var when := _tick_of_cast(h.index, order)
	then.blocks_way = _sight_with(preview.doors_open_at(when) if preview != null else session.world.door_open)
	for other in session.world.heroes:
		var c := other.copy()
		if preview != null and other.is_alive():
			c.pos = Vector2i(preview.positions[other.index][mini(when, preview.ticks)])
		then.heroes.append(c)
	var caster := then.heroes[h.index]
	caster.pos = plan.nodes[n].pos
	var aim := then.heroes[w.aim_hero].pos if w.aim_hero >= 0 else w.aim_at
	var ctx := Powers.context(then, caster, card, aim, then.heroes[w.aim_hero] if w.aim_hero >= 0 else null)
	var friends: Array[Vector2] = []
	if card.aim == "anyone":
		for h2 in then.heroes:
			if h2 != caster and h2.is_alive() and FloorMap.length(h2.pos - aim) <= Tuning.i("powers", "aim_near_mm"):
				friends.append(Vector2(h2.pos))
				break
	elif card.aim != "friend" and (card.aim != "self" or card.radius_mm > 0):
		for u: Unit in ctx["units"]:
			friends.append(Vector2(u.pos))
	return {"hero": h.index, "card": card, "from": caster.pos, "at": ctx["at"] if card.aim != "front" else aim, "handle": aim, "cells": ctx["cells"], "friends": friends, "results": _first_results(card, ctx["cells"]), "picked": h.index == hero and w.id == waypoint}


## When the preview says this hero's spell goes off, in steps from now.
func _tick_of_cast(h: int, order: int) -> int:
	if preview != null:
		for e in preview.events:
			if e["kind"] == Preview.CAST and e["hero"] == h:
				if order == 0:
					return e["tick"]
				order -= 1
		return preview.ticks
	return 0


## The first thing the table says will happen in each square, for floor the party has seen.
## What happens after that is left as a surprise.
func _first_results(card: Card, cells: PackedInt32Array) -> Dictionary[int, String]:
	var out: Dictionary[int, String] = {}
	var g := session.world.ground
	for op: Dictionary in card.ops:
		if op["op"] != "element":
			continue
		for cell in cells:
			if session.world.seen[cell] == 0:
				continue
			for what: String in [Ground.CLOUDS[g.cloud[cell]], Ground.SURFACES[g.surface[cell]]]:
				if what != "" and Palette.RESULTS.has(Ground.table()[what][op["element"]]):
					out[cell] = Ground.table()[what][op["element"]]
	return out
