class_name Raid
extends RefCounted
## One building, one team, and whoever happens to be on guard today.

const MAP := "res://data/raids/gatehouse.json"
const PARTY: Array[String] = ["knight", "rogue", "ranger", "wizard"]

var seed_number: int
## Buildings taken so far with this team. Each one has a few more guards.
var wins: int = 0
var session: RaidSession
var chatter := Chatter.new()


static func fresh(with_seed: int) -> Raid:
	var r := Raid.new()
	r.seed_number = with_seed
	r.chatter.seed_number = with_seed
	r._start([])
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([with_seed, "party"])
	People.party(rng, r.session.world.heroes)
	# One trick each to begin with. The rest comes out of the chest.
	var kit: Dictionary = Tuning.shared()._data["raid"]["kit"]
	for h in r.session.world.heroes:
		if kit.has(h.kind.id):
			h.cards.clear()
			h.deal(kit[h.kind.id])
	return r


## The same building with the same guards, and everybody back on their feet.
func again() -> void:
	_start(session.world.heroes)


## Somebody new is on guard, and the team keeps what it found.
func next() -> void:
	wins += 1
	_start(session.world.heroes)


func _start(team: Array[Hero]) -> void:
	session = RaidSession.new(FloorMap.new(build(seed_number, wins)))
	for n in team.size():
		var hero := session.world.heroes[n]
		hero.become(team[n])
		hero.rest()


## The map with today's guards in it. The same number always gives the same guards.
static func build(with_seed: int, won: int) -> Dictionary:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(MAP))
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([with_seed, won, "guards"])
	var left := mini(Tuning.i("raid", "guards") + won * Tuning.i("raid", "guards_a_win"), Tuning.i("raid", "most_guards"))
	var monsters: Array = []
	var squad := 1
	var open: Array = []
	for name: String in data["rooms"]:
		var room: Dictionary = data["rooms"][name]
		room["squad"] = squad
		room["count"] = 0
		squad += 1
		var spots: Array = room["spots"]
		for k in range(spots.size() - 1, 0, -1):
			var j := rng.randi_range(0, k)
			var t: Variant = spots[k]
			spots[k] = spots[j]
			spots[j] = t
		if room.has("must"):
			for spot: Array in spots:
				if room["must"] in ["any", spot[3]]:
					spots.erase(spot)
					spots.push_front(spot)
					break
			_post(rng, room, monsters)
			left -= 1
		open.append(room)
	# Every room has somebody in it more often than not, but you can never be sure.
	while left > 0 and not open.is_empty():
		var room: Dictionary = open[rng.randi_range(0, open.size() - 1)]
		if room["count"] >= int(room["most"]) or room["spots"].is_empty():
			open.erase(room)
			continue
		_post(rng, room, monsters)
		left -= 1
	data["monsters"] = monsters
	data["loot"] = [_treasure(rng, won)]
	data["heroes"] = PARTY
	data["starts"] = []
	for k in PARTY.size():
		data["starts"].append(data["flags"][0].slice(1, 3))
	# Two people walk about. Which two depends on the day.
	var beats: Array = data["beats"]
	var walks: Array = []
	for k in 2:
		walks.append(beats.pop_at(rng.randi_range(0, beats.size() - 1)))
	data["walks"] = walks
	return data


static func _post(rng: RandomNumberGenerator, room: Dictionary, monsters: Array) -> void:
	var spot: Array = room["spots"].pop_front()
	var kind := "goblin"
	if spot[3] == "far" and rng.randf() < 0.8:
		kind = "archer"
	elif spot[3] == "big" and (room.get("must", "") == "big" or rng.randf() < 0.6):
		kind = "orc"
	elif rng.randi_range(0, 99) < Tuning.i("raid", "archers_pct"):
		kind = "archer"
	monsters.append([kind, spot[0], spot[1], spot[2], room["squad"]])
	room["count"] += 1


static func _treasure(rng: RandomNumberGenerator, won: int) -> Array:
	var out: Array = []
	while out.size() < Tuning.i("raid", "treasure"):
		var card := FloorBuilder.pick_card(rng, 1 + won)
		if not card.id in out:
			out.append(card.id)
	return out


# --- Before time runs ------------------------------------------------------------------------------

## Puts somebody at one of the places to start from.
static func place(s: Session, n: int, flag: int) -> void:
	var hero := s.world.heroes[n]
	hero.pos = free_spot(s, n, flag)
	hero.facing = s.map.flags[flag]["face"]
	hero.plan = Plan.standing(hero.pos)
	s.world.look()


## Where they'd stand there, clear of everybody else.
static func free_spot(s: Session, n: int, flag: int) -> Vector2i:
	var f: Dictionary = s.map.flags[flag]
	var hero := s.world.heroes[n]
	var gap := Tuning.i("raid", "flag_gap_mm")
	var taken: Array[Vector2i] = []
	for other in s.world.heroes:
		if other != hero:
			taken.append(other.pos)
	var best: Vector2i = f["pos"]
	var least := 1 << 30
	var ahead := Vector2i(Vector2.from_angle(Angles.radians(f["face"])).round()).abs()
	for y in range(-2, 3):
		for x in range(-2, 3):
			var p: Vector2i = f["pos"] + Vector2i(x, y) * gap
			if not s.map.can_stand(p) or taken.any(func(q: Vector2i) -> bool: return FloorMap.length(q - p) < gap - 50):
				continue
			var far := FloorMap.length(p - f["pos"]) + (absi(x) * ahead.x + absi(y) * ahead.y) * gap * 2
			if far < least:
				least = far
				best = p
	return best


# --- Saving -------------------------------------------------------------------------------------------

func to_text() -> String:
	var d := Saver.fields(self)
	d["now"] = Saver.session_to_data(session)
	return Saver.to_text(d)


## Null when there's nothing there or it can't be read.
static func from_text(text: String) -> Raid:
	var d := Saver.from_text(text)
	if d.is_empty() or not d.has("now"):
		return null
	var r := Raid.new()
	r.session = Saver.session_from_data(d["now"], RaidSession)
	d.erase("now")
	Saver.fill(r, d)
	# Saved before the building was rebuilt? The team keeps what it has and starts on the new one.
	if r.session.map.source["rows"] != build(r.seed_number, r.wins)["rows"]:
		r._start(r.session.world.heroes)
	return r
