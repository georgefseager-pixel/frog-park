class_name Breach
extends RefCounted
## Taking a building. Anybody whose path goes through a shut door stops beside it and
## waits. When you say go, every door you send opens at the same moment.

## Signals from here up belong to doors: this one is door 0.
const GO := 10


static func sig_of(door: int) -> int:
	return GO + door


static func set_up(w: World) -> void:
	var count := w.map.doors.size()
	w.door_way.resize(count)
	w.door_go.resize(count)
	w.door_ears.resize(count)
	w.door_fuse.resize(count)
	w.door_peek.resize(count)
	w.kegs = Tuning.i("raid", "kegs")
	for d in w.map.doors:
		w.door_way[d.id] = Waypoint.BLAST if d.cracked else (Waypoint.PICK if d.locked else Waypoint.KICK)


## How far off a door being opened this way is heard.
static func noise_mm(way: int) -> int:
	match way:
		Waypoint.KICK:
			return Tuning.i("raid", "kick_noise_mm")
		Waypoint.BLAST:
			return Tuning.i("raid", "blast_noise_mm")
		Waypoint.PICK:
			return Tuning.i("doors", "pick_noise_mm")
	return Tuning.i("doors", "open_noise_mm")


## Coming at somebody who's looking the other way. That's what a second door is for.
static func is_flanked(m: Monster, from: Vector2i) -> bool:
	return from != m.pos and not m.faces(from, Tuning.i("raid", "front_deg") * 10)


# --- Lining up ------------------------------------------------------------------------------

## The ways this door could be opened by the people going through it, best first.
static func choices(w: World, d: DoorSpec, people: Array[int]) -> Array[int]:
	var out: Array[int] = []
	if w.door_open[d.id] == 1:
		return out
	for way: int in [Waypoint.KICK, Waypoint.OPEN, Waypoint.PICK, Waypoint.BLAST]:
		if way == Waypoint.BLAST and w.door_charge[d.id] < 0 and _kegs_free(w, d.id) <= 0:
			continue
		if people.any(func(n: int) -> bool: return w.can_do(w.heroes[n], d, way)):
			out.append(way)
	return out


## Charges that no other door has been promised.
static func _kegs_free(w: World, door: int) -> int:
	var left := w.kegs
	for d in w.map.doors:
		if d.id != door and w.door_open[d.id] == 0 and w.door_way[d.id] == Waypoint.BLAST and w.door_charge[d.id] < 0 and not going_through(w, d).is_empty():
			left -= 1
	return left


## Everybody whose path goes through this door.
static func going_through(w: World, d: DoorSpec) -> Array[int]:
	var out: Array[int] = []
	for hero in w.heroes:
		if hero.is_alive() and hero.plan.crossing(d) >= 0:
			out.append(hero.index)
	return out


## Puts everybody's places beside their doors into their plans. Call it after any change.
static func arrange(w: World, plans: Array[Plan]) -> void:
	for d in w.map.doors:
		if w.door_open[d.id] == 1 or w.door_go[d.id] == 1:
			continue
		for hero in w.heroes:
			if hero.is_alive():
				_forget(w, plans[hero.index], d.id)
	for d in w.map.doors:
		if w.door_open[d.id] == 1 or w.door_go[d.id] == 1:
			continue
		for near: Vector2i in [d.front, d.back]:
			var people: Array[int] = []
			for hero in w.heroes:
				if hero.is_alive():
					var at := plans[hero.index].crossing(d)
					if at >= 0 and plans[hero.index].nodes[at].pos == near:
						people.append(hero.index)
			if not people.is_empty():
				people.sort_custom(func(a: int, b: int) -> bool: return w.heroes[a].kind.line < w.heroes[b].kind.line)
				_line_up(w, d, near, people, plans)


static func _forget(w: World, plan: Plan, door: int) -> void:
	var nodes := plan.nodes
	var changed := false
	for n in range(nodes.size() - 1, 0, -1):
		if nodes[n].auto == door:
			nodes.remove_at(n)
			changed = true
		elif nodes[n].lent == door:
			nodes[n].wp = null
			nodes[n].lent = -1
	var here := plan.start()
	if here.wait == Waypoint.SIGNAL and here.sig == sig_of(door):
		here.wait = Waypoint.NO_WAIT
		here.face = Waypoint.ALONG
	if here.act != Waypoint.NO_ACT and here.door == door:
		here.act = Waypoint.NO_ACT
	here.move = Waypoint.WALK
	if changed:
		w.nav.repair(nodes, 0, nodes.size() - 1)


static func _line_up(w: World, d: DoorSpec, near: Vector2i, people: Array[int], plans: Array[Plan]) -> void:
	var ways := choices(w, d, people)
	if not ways.is_empty() and not w.door_way[d.id] in ways:
		w.door_way[d.id] = ways[0]
	var way := w.door_way[d.id] if not ways.is_empty() else Waypoint.NO_ACT
	var opener := -1
	for n in people:
		if opener < 0 and way != Waypoint.NO_ACT and w.can_do(w.heroes[n], d, way):
			opener = n
	var spots := Sweeps._stack_spots(w.map, d, near, people.size())
	for k in people.size():
		_place(w, d, near, spots[k], plans[people[k]], way if people[k] == opener else Waypoint.NO_ACT)


## One person's place beside the door, and what they do before and after waiting there.
static func _place(w: World, d: DoorSpec, near: Vector2i, spot: Vector2i, plan: Plan, way: int) -> void:
	var nodes := plan.nodes
	var at := plan.crossing(d)
	if at == 0:
		nodes.insert(1, _auto(near, d.id))
		at = 1
	# No need to walk right up to the door before stepping aside.
	while at > 1 and nodes[at - 1].wp == null and nodes[at - 1].auto < 0 and not w.nav.is_door_point(nodes[at - 1].pos) and FloorMap.length(nodes[at - 1].pos - near) < Tuning.i("sweep", "side_mm") * 3 / 2:
		nodes.remove_at(at - 1)
		at -= 1
	var first := at
	var last := nodes[at - 1].pos
	var added: Array[PathNode] = []
	var early := way == Waypoint.PICK and w.door_locked[d.id] == 1 or way == Waypoint.BLAST and w.door_charge[d.id] < 0
	if early:
		_go(w, added, last, near, d.id)
		var fix := plan.new_waypoint()
		fix.act = way
		fix.door = d.id
		fix.act_sig = sig_of(d.id)
		added[-1].wp = fix
		last = near
	if last == spot and added.is_empty() and at == 1:
		var here := plan.start()
		here.wait = Waypoint.SIGNAL
		here.sig = sig_of(d.id)
		here.face = Angles.of(d.centre - spot)
	else:
		_go(w, added, last, spot, d.id)
		var ready := plan.new_waypoint()
		ready.wait = Waypoint.SIGNAL
		ready.sig = sig_of(d.id)
		ready.face = Angles.of(d.centre - spot)
		added[-1].wp = ready
	for k in added.size():
		nodes.insert(at + k, added[k])
	at += added.size()
	var step_up := plan.new_waypoint()
	step_up.move = Waypoint.WALK
	step_up.face = Waypoint.ALONG
	# Told to look at something just inside? Then they look as soon as the door is open.
	var walk := 0
	for n in range(at + 1, nodes.size()):
		walk += FloorMap.length(nodes[n].pos - nodes[n - 1].pos)
		if walk > Tuning.i("raid", "look_early_mm"):
			break
		if nodes[n].wp != null and nodes[n].wp.face == Waypoint.AT and nodes[n].auto < 0 and n < nodes.size() - 1:
			step_up.face = Waypoint.AT
			step_up.watch = nodes[n].wp.watch
			break
	if way in [Waypoint.KICK, Waypoint.OPEN, Waypoint.PICK]:
		step_up.act = Waypoint.OPEN if way == Waypoint.PICK else way
		step_up.door = d.id
	nodes[at].wp = step_up
	if nodes[at].auto < 0:
		nodes[at].lent = d.id
	_hush(w, plan, first, d.id)


static func _auto(p: Vector2i, door: int) -> PathNode:
	var n := PathNode.at(p)
	n.auto = door
	return n


static func _go(w: World, out: Array[PathNode], from: Vector2i, to: Vector2i, door: int) -> void:
	for p in w.nav.route(from, to):
		out.append(_auto(p, door))
	if out.is_empty() or out[-1].pos != to:
		out.append(_auto(to, door))


## Everybody goes quietly for the last stretch before a door.
static func _hush(w: World, plan: Plan, first: int, door: int) -> void:
	var nodes := plan.nodes
	var left := Tuning.i("raid", "creep_from_mm")
	var n := first
	while n > 0:
		var a := nodes[n - 1].pos
		var b := nodes[n].pos
		var gap := FloorMap.length(b - a)
		if w.map.doors.any(func(d: DoorSpec) -> bool: return d.is_crossing(a, b)):
			# Just through another door. Quietly from here.
			nodes.insert(n + 1, _creep(plan, b, door))
			return
		if gap >= left:
			nodes.insert(n, _creep(plan, b + (a - b) * left / gap, door))
			return
		left -= gap
		n -= 1
	plan.start().move = Waypoint.CREEP


static func _creep(plan: Plan, p: Vector2i, door: int) -> PathNode:
	var quiet := _auto(p, door)
	quiet.wp = plan.new_waypoint()
	quiet.wp.move = Waypoint.CREEP
	return quiet


# --- Going in -----------------------------------------------------------------------------------

## Doors with somebody waiting to be sent.
static func ready_doors(w: World) -> Array[int]:
	var out: Array[int] = []
	for d in w.map.doors:
		if not waiting_at(w, d.id).is_empty():
			out.append(d.id)
	return out


static func waiting_at(w: World, door: int) -> Array[int]:
	var out: Array[int] = []
	for hero in w.heroes:
		if hero.is_alive() and hero.plan.start().wait == Waypoint.SIGNAL and hero.plan.start().sig == sig_of(door) and w.door_go[door] == 0:
			out.append(hero.index)
	return out


## Sends everybody at these doors in. Slow ways of opening a door start first, so that all
## of them open together. Returns how many people were sent.
static func go(w: World, doors: Array[int]) -> int:
	var lead: Dictionary[int, int] = {}
	var longest := 0
	for door in doors:
		lead[door] = _time_to_open(w, door)
		longest = maxi(longest, lead[door])
	var sent := 0
	for door in doors:
		var people := waiting_at(w, door)
		var start := longest - lead[door]
		var blast := w.door_charge[door] >= 0 and w.door_open[door] == 0
		if blast:
			w.door_charge[door] = -1
			w.door_fuse[door] = maxi(start, Tuning.shared().step_ms)
			start += Tuning.i("raid", "after_blast_ms")
		people.sort_custom(func(a: int, b: int) -> bool: return _rank(w, a, door) < _rank(w, b, door))
		var throwing := false
		for k in people.size():
			var hero := w.heroes[people[k]]
			var here := hero.plan.start()
			var throws := _throws_in(w, hero, door)
			here.move = Waypoint.WALK
			here.wait = Waypoint.SECONDS
			here.wait_ms = start + k * Tuning.i("raid", "stagger_ms") + (Tuning.i("raid", "throw_first_ms") if throwing and not throws else 0)
			throwing = throwing or throws
			hero.on_signal = true
			sent += 1
		w.door_go[door] = 1
	return sent


## Whoever opens the door goes first, then anybody with something to throw through it.
static func _rank(w: World, n: int, door: int) -> int:
	var hero := w.heroes[n]
	for node in hero.plan.nodes:
		if node.wp != null and node.wp.door == door and node.wp.act != Waypoint.NO_ACT:
			return -20
	return hero.kind.line - (10 if _throws_in(w, hero, door) else 0)


static func _throws_in(w: World, hero: Hero, door: int) -> bool:
	if hero.ready == null or Card.find(hero.ready.card).aim not in ["spot", "line", "place", "enemy", "anyone"]:
		return false
	var d := w.map.doors[door]
	return w.map.room_of(hero.ready.aim_at) == w.map.room_of(d.far_side(hero.pos))


static func _time_to_open(w: World, door: int) -> int:
	if w.door_open[door] == 1 or w.door_charge[door] >= 0:
		return 0
	var d := w.map.doors[door]
	for n in waiting_at(w, door):
		for node in w.heroes[n].plan.nodes:
			if node.wp != null and node.wp.door == door and node.wp.act in [Waypoint.KICK, Waypoint.OPEN]:
				var walk := FloorMap.length(d.near_side(w.heroes[n].pos) - w.heroes[n].pos)
				return walk * 1000 / (Tuning.shared().speed_mm_s[Waypoint.WALK] * Conditions.speed_pct(w, w.heroes[n]) / 100) + World.act_time(node.wp)
	return 0


## Is anybody still getting into place? Until they are, nobody starts a fight.
static func is_lining_up(w: World) -> bool:
	for hero in w.heroes:
		if not hero.is_alive():
			continue
		for node in hero.plan.nodes:
			if node.wp != null and node.wp.wait == Waypoint.SIGNAL and w.door_go[node.wp.sig - GO] == 0:
				return true
	return false


## False while somebody has their ear to a door.
static func is_settled(w: World) -> bool:
	for door in ready_doors(w):
		if w.door_open[door] == 0 and (w.door_ears[door] >= 0 or w.door_peek[door] > 0):
			return false
	return w.door_fuse.count(0) == w.door_fuse.size()


static func step(w: World) -> void:
	for hero in w.heroes:
		var here := hero.plan.start()
		if here.wait == Waypoint.SIGNAL and w.door_go[here.sig - GO] == 1:
			# Late, but the others have gone already.
			here.wait = Waypoint.NO_WAIT
	for door in ready_doors(w):
		w.door_peek[door] = maxi(w.door_peek[door] - Tuning.shared().step_ms, 0)
		if w.door_open[door] == 1 or w.door_ears[door] < 0:
			continue
		w.door_ears[door] += Tuning.shared().step_ms
		if w.door_ears[door] >= Tuning.i("raid", "listen_ms"):
			w.door_ears[door] = -1
			_listen(w, door)


## Hears roughly where everybody is in the room behind the door.
static func _listen(w: World, door: int) -> void:
	var d := w.map.doors[door]
	var room := w.map.room_of(d.far_side(w.heroes[waiting_at(w, door)[0]].pos))
	var blur := Tuning.i("doors", "listen_blur_mm")
	var found := 0
	for m in w.monsters:
		if m.is_alive() and w.map.room_of(m.pos) == room and FloorMap.length(m.pos - d.centre) <= Tuning.i("raid", "listen_mm"):
			found += 1
			if not m.in_view:
				w._mark(m, Vector2i(m.pos.x / blur * blur + blur / 2, m.pos.y / blur * blur + blur / 2), true)
	w.events.append({"kind": World.HEARD, "count": found, "pos": d.centre, "door": door})


## Anybody close by can hear a guard on the move, though not quite where. True if there is one.
static func hear_steps(w: World) -> bool:
	var blur := Tuning.i("raid", "steps_blur_mm")
	var any := false
	for m in w.monsters:
		if not m.is_alive() or m.in_view or not m.hunting:
			continue
		if not w.heroes.any(func(h: Hero) -> bool: return h.is_alive() and FloorMap.length(h.pos - m.pos) <= Tuning.i("raid", "listen_mm")):
			continue
		any = true
		if w.tick % 10 == 0:
			w._mark(m, m.pos / blur * blur + Vector2i(blur, blur) / 2, true)
	return any



## The nearest person waiting there opens the door a crack and has a look.
static func start_peek(w: World, door: int) -> void:
	w.door_peek[door] = Tuning.i("raid", "peek_ms")


## The door this person has their eye to, or -1.
static func peeks(w: World, hero: Hero) -> int:
	for door in w.door_peek.size():
		if w.door_peek[door] > 0 and w.door_open[door] == 0:
			var people := waiting_at(w, door)
			if not people.is_empty() and people[0] == hero.index:
				return door
	return -1


## Swinging round to aim is slower than looking about. That's why it matters where you look.
static func aim_turn(t: Tuning) -> int:
	return Tuning.i("raid", "aim_turn_deg_s") * 10 * t.step_ms / 1000


# --- What people do without being told --------------------------------------------------------

## A shot they were saving, or a charge at somebody close. True when it took up this step.
static func acts(w: World, hero: Hero) -> bool:
	var here := hero.plan.start()
	if here.act != Waypoint.NO_ACT:
		return false
	if hero.ready != null and (hero.act_ms > 0 or has_shot(w, hero)):
		if Card.find(hero.ready.card).aim == "front":
			# They may have stepped out of sight since it was started.
			var them := _closest(w, hero, Powers.range_of(hero, Card.find(hero.ready.card)))
			if them != null:
				hero.ready.aim_at = them.pos
		var at := w.aim_of(hero.ready)
		if at != hero.pos:
			hero.facing = Angles.turn(hero.facing, Angles.of(at - hero.pos), Tuning.shared().turn_per_step)
		w._cast(hero, hero.ready)
		if hero.ready.act == Waypoint.NO_ACT:
			hero.ready = null
		return true
	if Throws.is_on_the_way(w, hero):
		return false
	if not hero.is_ranged():
		return _charge(w, hero)
	return _stop_and_shoot(w, hero) or _face_up(w, hero)


## Bows and staffs stop when they see somebody, shoot, and carry on when there's nobody
## left to see. So edging round a corner meets one guard at a time.
static func _stop_and_shoot(w: World, hero: Hero) -> bool:
	if not hero.plan.has_path() or w.map.door_containing(hero.pos) != null or is_lining_up(w):
		return false
	var best: Monster = null
	var least := hero.reach_mm() + 1
	for m in w.monsters:
		# No use standing there shooting at a shield. Keep going, and get round it.
		if m.is_alive() and m.disguise == "" and hero.watched_ms[m.index] > 0 and not Brain.shield_stops(m, hero.pos) and FloorMap.length(m.pos - hero.pos) < least:
			least = FloorMap.length(m.pos - hero.pos)
			best = m
	if best == null:
		hero.kept_off_ms = 0
		return false
	if hero.kept_off_ms >= Tuning.i("raid", "keep_off_ms"):
		return false
	hero.kept_off_ms += Tuning.shared().step_ms
	hero.facing = Angles.turn(hero.facing, Angles.of(best.pos - hero.pos), aim_turn(Tuning.shared()))
	return true


## A sword with nothing left to do walks round the furniture to help in the same room.
static func _go_round(w: World, hero: Hero) -> bool:
	if hero.plan.has_path() or not hero.plan.start().wait in [Waypoint.NO_WAIT, Waypoint.CLEAR] or is_lining_up(w):
		return false
	var best: Monster = null
	var least := Tuning.i("raid", "help_mm") + 1
	for m in w.monsters:
		if m.is_alive() and m.in_view and m.state == Monster.ALERT and m.disguise == "" and w.map.room_of(m.pos) == w.map.room_of(hero.pos):
			var gap := FloorMap.length(m.pos - hero.pos)
			if gap < least:
				least = gap
				best = m
	if best == null:
		return false
	var way := w.nav.route(hero.pos, w.map.nearest_standing(best.pos, hero.pos))
	if way.is_empty():
		return false
	var gap := FloorMap.length(way[0] - hero.pos)
	var steps := mini(Tuning.i("raid", "charge_mm_s") * Conditions.speed_pct(w, hero) / 100 * Tuning.shared().step_ms / 1000, gap)
	if steps <= 0:
		return false
	hero.facing = Angles.turn(hero.facing, Angles.of(best.pos - hero.pos), aim_turn(Tuning.shared()))
	hero.pos += (way[0] - hero.pos) * steps / gap
	hero.has_moved = true
	hero.plan.nodes[0].pos = hero.pos
	return true


## With nothing left to do, they turn to the nearest enemy they have a clear line to.
static func _face_up(w: World, hero: Hero) -> bool:
	if hero.plan.has_path() or not hero.plan.start().wait in [Waypoint.NO_WAIT, Waypoint.CLEAR]:
		return false
	var m := _closest(w, hero, hero.reach_mm())
	if hero.target >= 0:
		return false
	if m == null:
		return _look_where_it_came_from(hero)
	hero.facing = Angles.turn(hero.facing, Angles.of(m.pos - hero.pos), aim_turn(Tuning.shared()))
	return true


## Hit by somebody they weren't watching? They turn round, if they get the chance.
static func _look_where_it_came_from(hero: Hero) -> bool:
	if hero.stung.x < 0 or hero.stung == hero.pos:
		return false
	hero.facing = Angles.turn(hero.facing, Angles.of(hero.stung - hero.pos), aim_turn(Tuning.shared()))
	if hero.faces(hero.stung, Tuning.i("raid", "aim_within_deg") * 10):
		hero.stung = Vector2i(-1, -1)
	return true


static func has_shot(w: World, hero: Hero) -> bool:
	var card := Card.find(hero.ready.card)
	var held := hero.held(card.id)
	if held == null or held.uses_left <= 0:
		return false
	match card.aim:
		"front":
			return _closest(w, hero, Powers.range_of(hero, card)) != null
		"enemy", "anyone":
			return w.who_is_at(hero, card, hero.ready.aim_at) != null and Powers.can_reach(w, hero, card, hero.ready.aim_at)
	return Throws.works(w, hero, card, hero.pos, w.aim_of(hero.ready), w.blocks_way)


## The nearest enemy they can see and get at in a straight line. Somebody with nothing left
## to do also hears about anybody a friend is fighting.
static func _closest(w: World, hero: Hero, within: int) -> Monster:
	var is_free := not hero.plan.has_path() and hero.plan.start().wait in [Waypoint.NO_WAIT, Waypoint.CLEAR]
	var best: Monster = null
	var least := within + 1
	var holding := is_lining_up(w)
	for m in w.monsters:
		if not m.is_alive() or m.disguise != "" or not (hero.watched_ms[m.index] > 0 or is_free and m.in_view and m.state == Monster.ALERT) or holding and m.state != Monster.ALERT:
			continue
		var gap := FloorMap.length(m.pos - hero.pos)
		if gap < least and w.map.is_clear(hero.pos, m.pos, Tuning.i("raid", "charge_clear_mm")):
			least = gap
			best = m
	return best


## Swords and axes run at anybody who comes close, then go back to what they were doing.
static func _charge(w: World, hero: Hero) -> bool:
	if w.map.door_containing(hero.pos) != null:
		return false
	# Somebody with nothing left to do goes further to help.
	var m := _closest(w, hero, Tuning.i("raid", "charge_mm" if hero.plan.has_path() else "help_mm"))
	# Turn to whoever they're already hitting, not to a shield that happens to be nearer.
	if hero.target >= 0 and w.monsters[hero.target].is_alive():
		m = w.monsters[hero.target]
	if m == null:
		return _go_round(w, hero) or not hero.plan.has_path() and hero.plan.start().wait in [Waypoint.NO_WAIT, Waypoint.CLEAR] and _look_where_it_came_from(hero)
	hero.facing = Angles.turn(hero.facing, Angles.of(m.pos - hero.pos), aim_turn(Tuning.shared()))
	var gap := FloorMap.length(m.pos - hero.pos)
	var stop := hero.reach_mm() * 4 / 5
	if gap <= stop:
		return true
	var steps := mini(Tuning.i("raid", "charge_mm_s") * Conditions.speed_pct(w, hero) / 100 * Tuning.shared().step_ms / 1000, gap - stop)
	var to := hero.pos + (m.pos - hero.pos) * steps / gap
	if not w.map.can_stand(to, Tuning.i("raid", "charge_clear_mm")):
		return false
	hero.pos = to
	hero.has_moved = true
	hero.plan.nodes[0].pos = to
	if hero.plan.has_path() and not w.nav.is_legal(to, hero.plan.nodes[1].pos):
		w.nav.repair(hero.plan.nodes, 0, 1)
	return true
