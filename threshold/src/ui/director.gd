class_name Director
extends Planner
## What a touch on the building means. Drag from somebody to draw their way, tap to send
## them, tap a door to say how it's opened. Nothing here moves the map or needs a waypoint.

## Something worth telling the player, in a few words.
signal spoke(words: String)

## Kept well clear of the numbers a Planner uses for the same thing.
enum { LINE = 100, EYE }

## The ability being pointed somewhere, or "".
var casting := ""
## They've picked somebody and drawn at least once, so the first hints can stop.
var has_drawn := false
## And they've told somebody where to look.
var has_looked := false
## Whoever has a finger on them, or -1.
var held := -1

## Is a finger moving the target?
var _moving := false
## Ways that were made just to use something at a spot, by person, as they were made.
var _made: Dictionary[int, Array] = {}
var _nav: Navigator
var _stroke: Stroke
## Which look is being moved: a node on their way.
var _eye := -1
var _blind := PackedInt32Array()
var _blind_look := -1
var _blind_at := 0


func setup(s: Session, camera: MapCamera, v: WorldView) -> void:
	super(s, camera, v)
	_nav = Navigator.for_drawing(session.map)


func raid() -> RaidSession:
	return session as RaidSession


func update(delta: float) -> void:
	# Not until the finger has gone somewhere, or picking somebody up by the edge moves the map.
	if _dragging and _travel > Tuning.f("raid_touch", "edge_after_pt"):
		_edge_pan(delta)
	if _seen_version != session.orders.version:
		_seen_version = session.orders.version
		_touch()
	if hero >= 0 and not session.world.heroes[hero].is_alive():
		pick(-1, -1)
	if door >= 0 and session.world.door_open[door] == 1:
		door = -1
		_touch()


func pick(n: int, _id: int) -> void:
	hero = n
	waypoint = -1
	door = -1
	casting = ""
	_touch()


func is_editing() -> bool:
	return _dragging


func is_drawing() -> bool:
	return _dragging and _grab == LINE


func wants_loupe() -> bool:
	return false


# --- Changing plans ------------------------------------------------------------------------

func _copies() -> Array[Plan]:
	var out: Array[Plan] = []
	for h in session.world.heroes:
		out.append(h.plan.copy())
	return out


## Gives somebody a new plan and lines everybody up at their doors again.
func give(n: int, plan: Plan) -> void:
	var plans := _copies()
	plans[n] = plan
	Breach.arrange(session.world, plans)
	var changed: Dictionary[int, Plan] = {}
	for k in plans.size():
		if k == n or plans[k].to_data() != session.world.heroes[k].plan.to_data():
			changed[k] = plans[k]
	session.orders.set_plans(changed)


## Lines everybody up again without it counting as a change to undo.
func settle() -> void:
	var plans := _copies()
	Breach.arrange(session.world, plans)
	for k in plans.size():
		if session.world.heroes[k].is_alive():
			session.world.heroes[k].plan = plans[k]
	session.orders.mind_walls(true)
	session.orders.version += 1


func open_with(way: int) -> void:
	session.world.door_way[door] = way
	settle()


## The plan without its places beside doors, up to where drawing carries on from.
func _bare(n: int) -> Plan:
	var plans := _copies()
	for d in session.map.doors:
		if session.world.door_go[d.id] == 0:
			Breach._forget(session.world, plans[n], d.id)
	return plans[n]


## Walks somebody to a spot, round the houses if need be.
func send(n: int, to: Vector2i) -> bool:
	var h := session.world.heroes[n]
	var p := session.map.nearest_standing(to, h.pos)
	var way := session.nav.route(h.pos, p)
	if way.is_empty():
		return false
	var plan := Plan.standing(h.pos)
	plan.next_id = h.plan.next_id
	for q in way:
		plan.nodes.append(PathNode.at(q))
	plan.nodes[-1].wp = plan.new_waypoint()
	give(n, plan)
	return true


## Sends somebody in through a door. Each one after the first takes a different corner.
func send_in(n: int, d: DoorSpec) -> bool:
	var h := session.world.heroes[n]
	var best: Array[Vector2i] = []
	var near := Vector2i.ZERO
	var least := 1 << 40
	for side: Vector2i in [d.front, d.back]:
		# From the side they can get to without going through this very door.
		var way := session.nav.route(h.pos, side)
		if way.is_empty() and h.pos != side or _uses(h.pos, way, d):
			continue
		var cost := Sweeps.walk_cost(session.nav, h.pos, side)
		if cost < least:
			least = cost
			best = way
			near = side
	if least == 1 << 40:
		return false
	var plan := Plan.standing(h.pos)
	plan.next_id = h.plan.next_id
	for q in best:
		plan.nodes.append(PathNode.at(q))
	if plan.nodes[-1].pos != near:
		plan.nodes.append(PathNode.at(near))
	plan.nodes.append(PathNode.at(d.back if near == d.front else d.front))
	var others := Breach.going_through(session.world, d).filter(func(k: int) -> bool: return k != n)
	plan.nodes.append(PathNode.at(Stroke.inside(session.map, d, near, others.size()), plan.new_waypoint()))
	var blocks := session.world.blocks_sight.duplicate()
	Looks.open_up(session.map, d, blocks)
	var shut := PackedByteArray()
	shut.resize(session.map.doors.size())
	for k in session.map.doors:
		shut[k.id] = 1 if k == d or session.world.door_open[k.id] == 0 and not Breach.going_through(session.world, k).is_empty() else 0
	plan.nodes[-1].wp.face = Looks.widest(session.map, blocks, plan.nodes[-1].pos, Looks.covered(session.world, _copies(), shut, n))
	give(n, plan)
	return true


func _uses(from: Vector2i, way: Array[Vector2i], d: DoorSpec) -> bool:
	var at := from
	for q in way:
		if d.is_crossing(at, q):
			return true
		at = q
	return false


# --- What's under the finger ------------------------------------------------------------------

func _screen(mm: Vector2i) -> Vector2:
	return cam.to_screen(Vector2(mm))


func _hero_near(p: Vector2, room: float) -> int:
	var best := -1
	for h in session.world.heroes:
		if h.is_alive():
			var gap := _screen(h.pos).distance_to(p) - (4.0 if h.index == hero else 0.0)
			if gap < room:
				room = gap
				best = h.index
	return best


func _door_near(p: Vector2) -> DoorSpec:
	var best: DoorSpec = null
	var room := Tuning.f("raid_touch", "door_pt")
	var arrows := ways_on()
	for d in session.map.doors:
		if session.world.door_open[d.id] == 0:
			# The arrow beside a door counts as the door.
			var gap := _screen(d.centre).distance_to(p) - (Tuning.f("raid_touch", "arrow_pt") if arrows.has(d) else 0.0)
			if gap < room:
				room = gap
				best = d
	return best


# --- Before time runs ------------------------------------------------------------------------

## The places to start from that whoever is picked isn't at, by number.
func other_starts() -> Array[int]:
	var out: Array[int] = []
	if hero >= 0 and not _dragging and casting == "" and not raid().has_begun:
		var here := _start_near(session.world.heroes[hero].pos)
		for k in session.map.flags.size():
			if k != here:
				out.append(k)
	return out


func _start_near(p: Vector2i) -> int:
	var best := -1
	var least := 1 << 30
	for k in session.map.flags.size():
		var far := FloorMap.length(session.map.flags[k]["pos"] - p)
		if far < least:
			least = far
			best = k
	return best


## The place somebody would start to go in through this door, or -1 if it isn't a way in
## from the yard or time has run already.
func start_of(d: DoorSpec) -> int:
	if raid().has_begun or not raid().outside() in [session.map.room_of(d.front), session.map.room_of(d.back)]:
		return -1
	return _start_near(d.centre)


## Stands them somewhere else to begin with. What they do from there is up to you.
func start_at(n: int, start: int) -> void:
	Raid.place(session, n, start)
	settle()
	session.orders.forget()
	Sounds.hear("tap")


## The shut doors whoever is picked could take next, each with the side they'd go in from:
## {door: spot}. That's every one between a room that's safe and one that isn't.
func ways_on() -> Dictionary[DoorSpec, Vector2i]:
	var out: Dictionary[DoorSpec, Vector2i] = {}
	var s := raid()
	if hero < 0 or _dragging or casting != "" or s.is_running() or s.is_over() or not s.has_begun:
		return out
	for d in s.map.doors:
		if s.world.door_open[d.id] == 1 or s.world.heroes[hero].plan.crossing(d) >= 0:
			continue
		var a := s.map.room_of(d.front)
		var b := s.map.room_of(d.back)
		if a >= 0 and b >= 0 and a != s.outside() and b != s.outside() and s.clear[a] != s.clear[b]:
			out[d] = d.front if s.clear[a] == 1 else d.back
	return out


## Whoever is under a finger that has only just come down, so they can show they've felt it.
func press(p: Vector2) -> void:
	held = _hero_near(p, Tuning.f("raid_touch", "hero_pt")) if casting == "" and not session.is_over() else -1


func let_go() -> void:
	held = -1


## The eyes for whoever is picked: [{node, at, from}], in screen points. One for the end of
## their way, and one for every spot on it where they were told to look somewhere.
func eyes() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if hero < 0 or _dragging and _grab != EYE or casting != "":
		return out
	var plan := plan_shown(hero)
	var last := plan.nodes.size() - 1
	for n in plan.nodes.size():
		var node := plan.nodes[n]
		var from := _screen(node.pos)
		if node.wp != null and node.wp.face == Waypoint.AT and node.auto < 0 and node.lent < 0 and (n > 0 or last == 0):
			out.append({"node": n, "at": _screen(node.wp.watch), "from": from})
		elif n == last:
			var way := Vector2.from_angle(Angles.radians(_looking(plan, n)))
			out.append({"node": n, "at": from + way * Tuning.f("raid_touch", "eye_pt"), "from": from})
	return out


## The one at the end of their way.
func eye_spot() -> Vector2:
	var all := eyes()
	return all[-1]["at"] if not all.is_empty() else Vector2.INF


## Tapping somebody's own line: from here on they keep their eyes on a spot. Tapping the
## same place again takes it away.
func _look_from(line: Array) -> void:
	var plan := _bare(hero)
	var at: Vector2i = line[2]
	for n in range(1, plan.nodes.size() - 1):
		var node := plan.nodes[n]
		if node.wp != null and node.wp.face == Waypoint.AT and _screen(node.pos).distance_to(_screen(at)) < Tuning.f("raid_touch", "eye_hit_pt"):
			node.wp.face = Waypoint.ALONG
			give(hero, plan)
			Sounds.hear("tap")
			return
	var before: int = line[1]
	var way := Vector2(plan.nodes[before + 1].pos - plan.nodes[before].pos).normalized()
	var node := PathNode.at(at, plan.new_waypoint())
	node.wp.face = Waypoint.AT
	# Off to the side with more to see, a little way ahead.
	var reach := Tuning.f("raid", "first_look_mm")
	var best := -1.0
	for turn: float in [-1.0, 1.0]:
		var spot := Vector2(at) + way.rotated(turn) * reach
		var free := Sight._cast(session.map, session.world.blocks_sight, Vector2(at), way.rotated(turn), reach)
		if free > best:
			best = free
			node.wp.watch = Vector2i(spot)
	plan.nodes.insert(before + 1, node)
	give(hero, plan)
	Sounds.hear("tap")
	spoke.emit("From there they watch the eye. Drag it to a corner or a doorway.")


## Floor in the rooms they're about to enter that nobody will have looked at. Worked out a
## few times a second while a line is being drawn, because it's a lot of looking.
func blind() -> PackedInt32Array:
	if session.is_running() or session.is_over() or casting != "":
		return PackedInt32Array()
	if _blind_look != _look and (not _dragging or Time.get_ticks_msec() - _blind_at > Tuning.i("raid", "blind_every_ms")):
		_blind_look = _look
		_blind_at = Time.get_ticks_msec()
		var plans: Array[Plan] = []
		for h in session.world.heroes:
			plans.append(plan_shown(h.index))
		_blind = Looks.blind_spots(session.world, plans)
	return _blind


## What blocks sight once every door they've been sent through is open.
func blocks_then() -> PackedByteArray:
	var blocks := session.world.blocks_sight.duplicate()
	for d in session.map.doors:
		if session.world.door_open[d.id] == 0 and not Breach.going_through(session.world, d).is_empty():
			Looks.open_up(session.map, d, blocks)
	return blocks


func _looking(plan: Plan, n: int) -> int:
	if n == 0 and plan.face_at(0) == Waypoint.ALONG:
		return session.world.heroes[hero].facing
	return plan.looking_at(n, session.world.heroes[hero].facing)


## [hero, node, where on the line] for the closest line to a finger, or [].
func _line_near(p: Vector2) -> Array:
	var best: Array = []
	var room := Tuning.f("raid_touch", "line_pt")
	for h in session.world.heroes:
		if not h.is_alive() or not h.plan.has_path():
			continue
		var plan := _bare(h.index)
		var end := _screen(plan.nodes[-1].pos).distance_to(p)
		if end < Tuning.f("raid_touch", "end_pt") and end * 0.6 < room:
			room = end * 0.6
			best = [h.index, plan.nodes.size() - 1, plan.nodes[-1].pos]
		# Only the line of whoever is picked, or moving the map would keep catching on lines.
		if h.index != hero:
			continue
		for n in range(1, plan.nodes.size()):
			var on := Plan.closest_on_line(plan.nodes[n - 1].pos, plan.nodes[n].pos, Vector2i(cam.to_mm(p)))
			var gap := _screen(on).distance_to(p)
			if gap < room:
				room = gap
				best = [h.index, n - 1, on]
	return best


# --- Tapping ------------------------------------------------------------------------------------

func tap(p: Vector2) -> void:
	var mm := Vector2i(cam.to_mm(p))
	if casting != "":
		_point(mm)
		return
	var who := _hero_near(p, Tuning.f("raid_touch", "hero_pt"))
	for k in other_starts():
		if _screen(Raid.free_spot(session, hero, k)).distance_to(p) < Tuning.f("raid_touch", "hero_pt"):
			start_at(hero, k)
			return
	var d := _door_near(p)
	if d != null and (who < 0 or _screen(d.centre).distance_to(p) < _screen(session.world.heroes[who].pos).distance_to(p) * 0.7):
		_tap_door(d)
		return
	if who >= 0:
		pick(-1 if who == hero and door < 0 else who, -1)
		return
	if door >= 0:
		door = -1
		_touch()
		return
	if hero < 0:
		return
	var line := _line_near(p)
	if not line.is_empty() and line[0] == hero and line[1] < _bare(hero).nodes.size() - 1:
		_look_from(line)
		has_looked = true
		return
	# A tap never rubs out a line somebody has drawn.
	if session.world.heroes[hero].plan.has_path():
		pick(-1, -1)
		return
	if send(hero, mm):
		has_drawn = true
		Sounds.hear("tap")
	else:
		spoke.emit("They can't get there.")


func _tap_door(d: DoorSpec) -> void:
	var there := Breach.going_through(session.world, d)
	if hero >= 0 and start_of(d) in other_starts():
		start_at(hero, start_of(d))
		return
	if hero >= 0 and not hero in there:
		if not send_in(hero, d):
			spoke.emit("%s can't get to that door." % session.world.heroes[hero].called())
			return
		has_drawn = true
		door = d.id
		Sounds.hear("tap")
		_touch()
		return
	if there.is_empty():
		spoke.emit("Tap one of your people first, then the door they should take.")
		return
	door = d.id if door != d.id else -1
	_touch()


# --- Dragging -----------------------------------------------------------------------------------

func drag_start(p: Vector2, now: Vector2) -> bool:
	_dragging = false
	_travel = 0.0
	_finger = p
	held = -1
	# The target can always be picked up again. Anything else still moves the map while
	# they're choosing where to use something.
	if casting == "" and target_spot().distance_to(p) < Tuning.f("raid_touch", "eye_hit_pt"):
		casting = session.world.heroes[hero].ready.card
		_moving = true
		_grab = AIM
		_dragging = true
		drag(now)
		return true
	if casting != "":
		return false
	var near := Tuning.f("raid_touch", "eye_hit_pt")
	_eye = -1
	for e in eyes():
		if (e["at"] as Vector2).distance_to(p) < near:
			near = (e["at"] as Vector2).distance_to(p)
			_eye = e["node"]
	if _eye >= 0:
		_grab = EYE
		_dragging = true
		has_looked = true
		drag(now)
		return true
	var who := _hero_near(p, Tuning.f("raid_touch", "hero_pt"))
	var line := _line_near(p)
	# The end of a line beats the person who's standing next to it, but only just.
	if who >= 0 and (line.is_empty() or _screen(session.world.heroes[who].pos).distance_to(p) < _screen(line[2]).distance_to(p) + 6.0):
		var plan := Plan.standing(session.world.heroes[who].pos)
		plan.next_id = session.world.heroes[who].plan.next_id
		_begin(who, plan, now)
		return true
	if not line.is_empty():
		var plan := _bare(line[0])
		plan.nodes.resize(line[1] + 1)
		if plan.nodes[-1].pos != line[2]:
			plan.nodes.append(PathNode.at(line[2]))
		_begin(line[0], plan, now)
		return true
	return false


func _begin(who: int, plan: Plan, now: Vector2) -> void:
	hero = who
	door = -1
	_grab = LINE
	_dragging = true
	_stroke = Stroke.new(_nav, plan)
	drag(now)


func drag(p: Vector2) -> void:
	_travel += p.distance_to(_finger)
	_finger = p
	_follow()


## The map can move under a finger that's keeping still.
func _follow() -> void:
	var p := _finger
	var mm := Vector2i(cam.to_mm(p))
	match _grab:
		LINE:
			_stroke.add(mm)
			_live = _stroke.plan
		EYE:
			_live = session.orders.plan_of(hero).copy()
			var node := _live.nodes[_eye]
			if mm != node.pos:
				node.wp.face = Waypoint.AT
				node.wp.watch = mm.clamp(Vector2i.ZERO, session.map.size_mm())
		AIM:
			_aim_spot = mm
	_touch()


func drag_end() -> void:
	if not _dragging:
		return
	match _grab:
		LINE:
			var plan := _stroke.finish()
			var short := plan.length() < Tuning.i("paths", "min_length_mm")
			if raid().has_begun:
				if short:
					plan.nodes.resize(1)
				give(hero, plan)
			elif session.map.room_of(plan.nodes[-1].pos) != raid().outside():
				give(hero, plan)
			elif not short:
				# Dragged across the yard: that's where they'd like to start.
				start_at(hero, _start_near(plan.nodes[-1].pos))
			has_drawn = has_drawn or session.world.heroes[hero].plan.has_path()
		EYE:
			give(hero, _live)
		AIM:
			_point(Vector2i(cam.to_mm(_finger)))
	_stop_drag()


func _stop_drag() -> void:
	_stroke = null
	_aim_spot = NOWHERE
	if _moving:
		_moving = false
		casting = ""
	super()


func ghosts() -> Array[Dictionary]:
	return []


# --- Abilities ------------------------------------------------------------------------------------

const NOWHERE := Vector2i(-1000000, -1000000)
var _aim_spot := NOWHERE


## Presses an ability. Most want a spot, which can be somewhere nobody has seen yet.
func use(card: Card) -> String:
	var h := session.world.heroes[hero]
	if casting == card.id:
		casting = ""
		_touch()
		return ""
	casting = ""
	if h.ready != null and h.ready.card == card.id:
		session.orders.set_ready(hero, null)
		_touch()
		return _words("kept") % h.called()
	door = -1
	if card.aim == "front":
		_save_up(card, h.pos, -1)
		return _words("front") % h.called()
	casting = card.id
	_touch()
	return ""


func _words(what: String) -> String:
	return RaidHud.words()["powers"][what]


## What to do with the ability that's been pressed, or what will come of the one that's saved.
func power_words() -> String:
	if hero < 0:
		return ""
	var h := session.world.heroes[hero]
	if casting != "" and _moving:
		return ""
	if casting != "":
		var aim := Card.find(casting).aim
		return _words(aim) % h.called() if aim == "self" else _words(aim if aim in ["friend", "enemy", "anyone"] else "spot")
	if not Throws.is_pointed(h):
		return ""
	var card := Card.find(h.ready.card)
	var from := Throws.from_where(session.world, h, h.plan, card, h.ready.aim_at)
	if from.is_empty():
		return _words("blocked") % h.called()
	return _words("here" if from["pos"] == h.pos else "mark") % h.called()


func _save_up(card: Card, at: Vector2i, friend: int, alone: bool = true) -> void:
	var w := Waypoint.new()
	w.act = Waypoint.CAST
	w.card = card.id
	w.aim_at = at
	w.aim_hero = friend
	session.orders.set_ready(hero, w, alone)
	casting = ""
	_touch()


## They'll do it from the first place on their way that they can. When there isn't one, or
## they've no way yet, their way is carried on to where there is.
func _point(mm: Vector2i) -> void:
	var card := Card.find(casting)
	var h := session.world.heroes[hero]
	if card.aim == "friend":
		var who := _hero_near(cam.to_screen(Vector2(mm)), Tuning.f("raid_touch", "hero_pt") * 1.5)
		if who >= 0:
			_save_up(card, session.world.heroes[who].pos, who)
			spoke.emit(_words("helps") % [h.called(), session.world.heroes[who].called()])
		return
	mm = mm.clamp(Vector2i.ZERO, session.map.size_mm() - Vector2i.ONE)
	if card.aim == "self":
		mm = h.pos if FloorMap.length(mm - h.pos) < FloorMap.CELL else session.map.nearest_standing(mm, h.pos)
	var alone := true
	# A way that was only made for the last spot isn't one they drew.
	var plan := h.plan
	if h.ready != null and _made.get(hero, []) == plan.to_data():
		plan = Plan.standing(h.pos)
		plan.next_id = h.plan.next_id
	if Throws.from_where(session.world, h, plan, card, mm).is_empty():
		var base := _bare(hero) if plan == h.plan else plan
		var longer := Throws.way_to(session.world, session.nav, h, base, card, mm)
		if longer == null:
			spoke.emit(_words("no_way") % h.called())
			_touch()
			return
		give(hero, longer)
		_made[hero] = h.plan.to_data() if not base.has_path() else []
		alone = false
		has_drawn = true
	elif plan != h.plan:
		give(hero, plan)
		alone = false
	_save_up(card, mm, -1, alone)
	Sounds.hear("tap")


## The spot whoever is picked has been told to use something at, on the screen.
func target_spot() -> Vector2:
	if hero < 0 or not Throws.is_pointed(session.world.heroes[hero]) or session.is_running():
		return Vector2.INF
	return _screen(session.world.heroes[hero].ready.aim_at)


func casts_shown() -> Array[Dictionary]:
	if _casts_look == _look:
		return _casts
	_casts_look = _look
	_casts.clear()
	for h in session.world.heroes:
		if not h.is_alive():
			continue
		if h.index == hero and casting != "" and _aim_spot != NOWHERE:
			_casts.append(_shown(h, Card.find(casting), _aim_spot, true))
		elif h.ready != null and Card.find(h.ready.card).aim != "front":
			_casts.append(_shown(h, Card.find(h.ready.card), session.world.aim_of(h.ready), h.index == hero))
	return _casts


func _shown(h: Hero, card: Card, at: Vector2i, strong: bool) -> Dictionary:
	# Where they'll do it from. Without anywhere, show it going wrong from the end of their way.
	var found := Throws.from_where(session.world, h, h.plan, card, at) if card.aim in Throws.POINTED else {"pos": h.pos}
	var from: Vector2i = found.get("pos", h.plan.nodes[-1].pos)
	var then := World.new()
	then.map = session.map
	then.ground = Ground.new(session.map)
	var doors := session.world.door_open.duplicate()
	doors.fill(1)
	then.blocks_way = _sight_with(doors)
	for other in session.world.heroes:
		var c := other.copy()
		c.pos = other.plan.nodes[-1].pos
		then.heroes.append(c)
	var caster := then.heroes[h.index]
	caster.pos = from
	var ctx := Powers.context(then, caster, card, at, null)
	var friends: Array[Vector2] = []
	if not card.aim in ["friend", "anyone", "enemy"]:
		for u: Unit in ctx["units"]:
			if u != caster or card.radius_mm > 0 and card.aim != "line":
				friends.append(Vector2(u.pos))
	return {"hero": h.index, "card": card, "from": from, "at": ctx["at"], "handle": at, "cells": ctx["cells"], "friends": friends, "results": _first_results(card, ctx["cells"]), "picked": strong, "blocked": found.is_empty() and not _moving, "mark": from != h.pos}


# --- What the map shows ----------------------------------------------------------------------------

func glow_key() -> Array:
	return [_look, hero, session.is_running(), session.world.door_open.count(1)]


## What whoever is picked will see from the end of their line, or from where you're drawing.
func glows() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if hero < 0 or session.is_running() and not _dragging or casting != "":
		return out
	var plan := plan_shown(hero)
	var n := plan.nodes.size() - 1
	if n == 0 and _grab != EYE:
		return out
	var doors := session.world.door_open.duplicate()
	for k in range(1, n + 1):
		for d in session.map.doors:
			if d.is_crossing(plan.nodes[k - 1].pos, plan.nodes[k].pos):
				doors[d.id] = 1
	var blocks := _sight_with(doors)
	if _dragging and _grab == EYE:
		n = _eye
	out.append({"blocks": blocks, "pos": Vector2(plan.nodes[n].pos), "facing": _looking(plan, n) / 10.0, "color": Color(Palette.hero(hero), 0.5)})
	if not _dragging:
		for e in eyes():
			if e["node"] != n:
				out.append({"blocks": blocks, "pos": Vector2(plan.nodes[e["node"]].pos), "facing": _looking(plan, e["node"]) / 10.0, "color": Color(Palette.hero(hero), 0.28)})
	return out


## Who will hear the door that's picked being opened.
func noise_shown() -> Dictionary:
	if door < 0 or session.is_running():
		return {}
	return {"pos": session.map.doors[door].centre, "radius": Breach.noise_mm(session.world.door_way[door])}
