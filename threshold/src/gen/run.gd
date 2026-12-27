class_name Run
extends RefCounted
## One go at the dungeon: which floor, and who is still with us.

var seed_number: int
var depth: int = 0
var fights_won: int = 0
var session: Session


static func fresh(with_seed: int) -> Run:
	var r := Run.new()
	r.seed_number = with_seed
	r.go_down()
	return r


## The next floor. Everybody who is left keeps their cards and is healed. Until there is a
## camp, the dead are replaced by somebody new with nothing.
func go_down() -> void:
	depth += 1
	var before: Array[Hero] = []
	if session != null:
		before = session.world.heroes
	var data := FloorBuilder.build(depth, seed_number, Tuning.list("floors", "party"))
	session = Session.new(FloorMap.new(data))
	for n in before.size():
		if before[n].is_alive():
			var hero := session.world.heroes[n]
			hero.cards = before[n].cards
			hero.refill("fight")
			hero.refill("floor")
			hero.health = hero.max_health()
			hero.armour = hero.max_armour()
			hero.last_spell = before[n].last_spell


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
	return r
