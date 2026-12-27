class_name RaidSession
extends Session
## Taking one building. Time stops by itself when everybody is in place, when somebody new
## turns up out of nowhere, and when somebody is in trouble. Never in the middle of a breach.

## Rooms the party has looked right round: 1 for each one that's safe.
var clear: PackedByteArray
## Rooms made safe in the last step, for a cheer.
var just_cleared: Array[int] = []
## Has time ever run? Until then people can still choose where to start.
var has_begun: bool = false
## When somebody last went through a door on your word, and when the last blow landed.
var breached_at: int = -100000
var fought_at: int = -100000
var _warned: PackedByteArray
## Who has been seen through the door somebody is peeking round.
var _spied: Array[int] = []
var _was_peeking := false
var _cells: PackedInt32Array


func _init(floor_map: FloorMap) -> void:
	super(floor_map)
	_count_rooms()
	_warned.resize(world.heroes.size())


func _count_rooms() -> void:
	var most := -1
	for r in map.room_at:
		most = maxi(most, r)
	_cells.resize(most + 1)
	_cells.fill(0)
	for r in map.room_at:
		if r >= 0:
			_cells[r] += 1
	if clear.size() != most + 1:
		clear.resize(most + 1)
	clear[outside()] = 1


func outside() -> int:
	return map.room_of(map.flags[0]["pos"])


func rooms() -> int:
	return clear.size() - 1


func rooms_clear() -> int:
	return clear.count(1) - 1


func would_hold() -> bool:
	return world.is_settled() and Breach.ready_doors(world).is_empty() and world.monsters_left() > 0


func go() -> bool:
	if is_over():
		return false
	has_begun = true
	_holding = world.is_settled()
	_hold_left = Tuning.i("raid", "fight_on_ms")
	orders.forget()
	orders.mind_walls(false)
	notice = {}
	state = RUNNING
	return true


## Sends in everybody waiting at these doors.
func breach(doors: Array[int]) -> int:
	if is_over() or doors.is_empty():
		return 0
	var sent := Breach.go(world, doors)
	if sent > 0:
		breached_at = world.tick
		_warned.fill(0)
		if not is_running():
			go()
			_holding = false
		orders.version += 1
	return sent


func is_breaching() -> bool:
	return (world.tick - breached_at) * Tuning.shared().step_ms < Tuning.i("raid", "breach_ms")


func step() -> void:
	if not is_running():
		return
	just_cleared.clear()
	world.step()
	_look_round()
	if world.heroes_left() == 0:
		_stop(LOST)
		return
	if world.monsters_left() == 0:
		for r in clear.size():
			clear[r] = 1
		_stop(CLEARED)
		return
	var steps := Breach.hear_steps(world)
	_look_through_doors()
	_check_alarms()
	if not is_running() or _was_peeking or not world.is_settled():
		return
	# Nobody has anywhere to go. Let them finish a fight before time stops.
	_hold_left -= Tuning.shared().step_ms
	var ms := (world.tick - fought_at) * Tuning.shared().step_ms
	if world.any_in_view() and world.is_fighting() and ms < Tuning.i("raid", "fight_on_ms") or ms < Tuning.i("raid", "listen_ms") or _holding and _hold_left > 0:
		return
	if steps:
		notice = {"text": "Footsteps! Somebody's coming to look."}
	_stop(FINISHED if Breach.ready_doors(world).is_empty() else WAITING)


func is_peeking() -> bool:
	return world.heroes.any(func(h: Hero) -> bool: return h.is_alive() and h.peeking >= 0)


## Time stops when the peek is over, with word of who's in there.
func _look_through_doors() -> void:
	if is_peeking():
		_was_peeking = true
		for hero in world.heroes:
			if hero.is_alive() and hero.peeking >= 0:
				for m in world.monsters:
					if m.is_alive() and not m.index in _spied and world.sees_by_peeking(hero, m.pos):
						_spied.append(m.index)
	elif _was_peeking:
		_was_peeking = false
		var names: Array = _spied.map(func(n: int) -> String: return called(world.monsters[n].kind))
		_spied.clear()
		notice = {"text": "Nobody in sight from here." if names.is_empty() else "%s. Yellow is what they can see." % _sentence(" and ".join(names) if names.size() < 3 else ", ".join(names.slice(0, -1)) + " and " + names[-1]), "pos": Vector2i.ZERO}
		_stop(PAUSED if Breach.ready_doors(world).is_empty() else WAITING)


func _look_round() -> void:
	if world.tick % Tuning.shared().seen_every != 0:
		return
	var found := PackedInt32Array()
	found.resize(clear.size())
	for n in map.room_at.size():
		if map.room_at[n] >= 0 and world.seen[n] == 1:
			found[map.room_at[n]] += 1
	for r in clear.size():
		if clear[r] == 1 or found[r] * 100 < _cells[r] * Tuning.i("raid", "seen_pct"):
			continue
		if world.monsters.any(func(m: Monster) -> bool: return m.is_alive() and map.room_of(m.pos) == r and (m.in_view or m.was_seen)):
			continue
		clear[r] = 1
		just_cleared.append(r)
	# Nowhere left to look? Whoever slipped past comes to you.
	if rooms_clear() == rooms():
		for m in world.monsters:
			if m.is_alive() and not m.in_view and not m.hunting:
				Brain.come_out(world, m)


func _check_alarms() -> void:
	var calm := (world.tick - maxi(fought_at, breached_at)) * Tuning.shared().step_ms > Tuning.i("raid", "breach_ms")
	var found: Dictionary = {}
	for e in world.events:
		match e["kind"]:
			World.HERO_DIED:
				found = {"text": "%s was killed by %s." % [world.heroes[e["hero"]].called(), e["by"]], "pos": e["pos"], "bad": true}
			World.HIT:
				if e["amount"] > 0:
					fought_at = world.tick
				if not e.has("hero") or e["amount"] <= 0:
					continue
				hits_taken += 1
				var hero := world.heroes[e["hero"]]
				if found.has("bad") or not hero.is_alive():
					continue
				# A breach plays out. Only a death stops it.
				if is_breaching():
					continue
				if hero.health <= Tuning.i("raid", "badly_hurt") and _warned[hero.index] == 0:
					_warned[hero.index] = 1
					found = {"text": "%s is badly hurt!" % hero.called(), "pos": e["pos"]}
				elif calm:
					found = {"text": "%s is hit!" % hero.called(), "pos": e["pos"]}
			World.SEEN:
				var m := world.monsters[e["monster"]]
				if found.is_empty() and calm and not _was_peeking:
					found = {"text": "%s.%s" % [_sentence(called(m.kind)), "" if m.state == Monster.ALERT else " It hasn't noticed you."], "pos": e["pos"]}
			World.DOOR_OPENED:
				if e["hero"] < 0 and e["how"] == Waypoint.OPEN and found.is_empty() and calm and world.is_seen_by_party(e["pos"]):
					found = {"text": "Somebody is coming out!", "pos": e["pos"]}
			World.LOCKED:
				found = {"text": "That door is locked, and nobody there can open it.", "pos": e["pos"]}
			World.FAILED:
				found = {"text": "%s couldn't do that from there." % world.heroes[e["hero"]].called(), "pos": e["pos"]}
	if not found.is_empty():
		notice = found
		_stop(PAUSED)
