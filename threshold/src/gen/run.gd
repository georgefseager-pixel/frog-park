class_name Run
extends RefCounted
## One go at the dungeon: which floor, and who is still with us.

var seed_number: int
var depth: int = 0
var fights_won: int = 0
var session: Session
var chatter := Chatter.new()
## Between floors: {"levels": [who still has to choose], "recruits": {"slot": [three heroes]}}.
## Empty when nobody is in camp.
var camp: Dictionary = {}
## Everybody we've lost: {title, look, tint, kind, level, depth, by, cards}
var fallen: Array = []
## The classes it began with.
var _kinds: Array = []
## Has the party been introduced?
var has_met: bool = false


## Without any classes it's the four everybody knows: Knight, Rogue, Wizard and Cleric.
static func fresh(with_seed: int, kinds: Array = []) -> Run:
	var r := Run.new()
	r._kinds = kinds if not kinds.is_empty() else Tuning.list("floors", "party")
	r.seed_number = with_seed
	r.chatter.seed_number = with_seed
	r.go_down()
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([with_seed, "party"])
	People.party(rng, r.session.world.heroes)
	return r


## How experienced somebody is who has been here from the start.
func team_level() -> int:
	return mini(1 + depth / Tuning.i("team", "floors_a_level"), 1 + Tuning.i("team", "most_upgrades"))


## The floor is done. Everybody left is healed, and there may be choices to make.
func make_camp() -> void:
	var levels: Array = []
	camp = {"levels": levels, "recruits": {}}
	for hero in session.world.heroes:
		if hero.is_alive():
			hero.rest()
			if depth % Tuning.i("team", "floors_a_level") == 0 and hero.level <= hero.kind.upgrades.size():
				levels.append(hero.index)
		else:
			camp["recruits"][str(hero.index)] = People.recruits(self, hero.index)


## The two upgrades this hero can choose from.
func upgrades_for(hero: Hero) -> Array[Card]:
	var out: Array[Card] = []
	for id: String in hero.kind.upgrades[hero.level - 1]:
		out.append(Card.find(id))
	return out


func level_up(hero: Hero, card: Card) -> void:
	hero.level += 1
	hero.give(card)
	hero.rest()
	(camp["levels"] as Array).erase(hero.index)


func take_recruit(slot: int, which: int) -> void:
	var hero: Hero = camp["recruits"][str(slot)][which]
	session.world.heroes[slot] = hero
	(camp["recruits"] as Dictionary).erase(str(slot))


## Is there anything left to decide in camp?
func camp_is_done() -> bool:
	return camp.is_empty() or (camp["levels"] as Array).is_empty() and (camp["recruits"] as Dictionary).is_empty()


## Remembers somebody who has just died.
func mourn(hero: Hero, by: String) -> Dictionary:
	var ids: Array = []
	for h in hero.cards:
		if h.card.type != "upgrade" and not hero.kind.cards.has(h.card.id):
			ids.append(h.card.id)
	var them := {"title": hero.title, "look": hero.look, "tint": hero.tint, "kind": hero.kind.id, "level": hero.level, "depth": depth, "by": by, "cards": ids}
	fallen.append(them)
	return them


## The next floor, with everybody who is left.
func go_down() -> void:
	camp = {}
	depth += 1
	var before: Array[Hero] = []
	if session != null:
		before = session.world.heroes
	var kinds := _kinds
	if not before.is_empty():
		kinds = before.map(func(h: Hero) -> String: return h.kind.id)
	var data := FloorBuilder.build(depth, seed_number, kinds)
	session = Session.new(FloorMap.new(data))
	for n in before.size():
		if before[n].is_alive():
			var hero := session.world.heroes[n]
			hero.become(before[n])
			hero.rest()


## The last floor there is so far.
func is_last() -> bool:
	return depth >= FloorBuilder.how_many()


func to_text() -> String:
	var d := Saver.fields(self)
	d["now"] = Saver.session_to_data(session)
	return Saver.to_text(d)


## Null when there's nothing there or it can't be read.
static func from_text(text: String) -> Run:
	var d := Saver.from_text(text)
	if d.is_empty():
		return null
	var r := Run.new()
	r.session = Saver.session_from_data(d["now"])
	d.erase("now")
	Saver.fill(r, d)
	# Runs from before anybody had a name.
	if r.session.world.heroes[0].title == "":
		var rng := RandomNumberGenerator.new()
		rng.seed = hash([r.seed_number, "party"])
		People.party(rng, r.session.world.heroes)
	return r
