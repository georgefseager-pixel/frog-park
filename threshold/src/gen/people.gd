class_name People
extends RefCounted
## Makes somebodies: a name, a face, a colour, a class and a big personality.

static var _all: Dictionary = {}


static func all() -> Dictionary:
	if _all.is_empty():
		_all = JSON.parse_string(FileAccess.get_file_as_string("res://data/people.json"))
	return _all


static func nature(id: String) -> Dictionary:
	return all()["personalities"].get(id, {"name": "", "word": "", "lines": {}})


## Four different classes, with somebody to go through the door first.
static func classes(rng: RandomNumberGenerator) -> Array:
	var front: Array = Tuning.list("floors", "front_line")
	var out: Array = [front[rng.randi_range(0, front.size() - 1)]]
	var rest: Array = Tuning.list("floors", "classes").filter(func(k: String) -> bool: return not out.has(k))
	for n in 3:
		out.append(rest.pop_at(rng.randi_range(0, rest.size() - 1)))
	return out


## Four people who have never met.
static func party(rng: RandomNumberGenerator, heroes: Array[Hero]) -> void:
	var names := {}
	var natures: Array = []
	for hero in heroes:
		_dress(rng, hero, names, natures)
		hero.tint = hero.index
		names[hero.title] = true
		natures.append(hero.nature)


static func _dress(rng: RandomNumberGenerator, hero: Hero, names: Dictionary, natures: Array) -> void:
	var free: Array = (all()["names"] as Array).filter(func(n: String) -> bool: return not names.has(n))
	hero.title = free[rng.randi_range(0, free.size() - 1)]
	hero.look = rng.randi_range(1, 1 << 30)
	var left: Array = (all()["personalities"] as Dictionary).keys().filter(func(n: String) -> bool: return not natures.has(n))
	if left.is_empty():
		left = (all()["personalities"] as Dictionary).keys()
	hero.nature = left[rng.randi_range(0, left.size() - 1)]


## Three to choose from, each of a different class, a level behind, with one card each.
static func recruits(run: Run, slot: int) -> Array[Hero]:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([run.seed_number, run.depth, slot, "recruits"])
	var party_now := run.session.world.heroes
	var names := {}
	for f: Dictionary in run.fallen:
		names[f["title"]] = true
	var natures: Array = []
	for hero in party_now:
		names[hero.title] = true
		if hero.is_alive():
			natures.append(hero.nature)
	for n: String in run.camp.get("recruits", {}):
		for other: Hero in run.camp["recruits"][n]:
			names[other.title] = true
	var kinds: Array = Tuning.list("floors", "classes").duplicate()
	var out: Array[Hero] = []
	for n in Tuning.i("team", "recruits"):
		var hero := Hero.new()
		hero.index = slot
		hero.kind = UnitKind.hero(kinds.pop_at(rng.randi_range(0, kinds.size() - 1)))
		hero.deal(hero.kind.cards)
		_dress(rng, hero, names, natures)
		names[hero.title] = true
		natures.append(hero.nature)
		hero.tint = party_now[slot].tint
		hero.level = maxi(1, run.team_level() - 1)
		for level in range(2, hero.level + 1):
			hero.give(Card.find(hero.kind.upgrades[level - 2][rng.randi_range(0, 1)]))
		hero.give(FloorBuilder.pick_card(rng, run.depth))
		hero.rest()
		hero.plan = Plan.standing(Vector2i.ZERO)
		out.append(hero)
	return out
