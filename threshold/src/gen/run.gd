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


## The next floor. Until there is a camp, everybody is healed and the dead are replaced.
func go_down() -> void:
	depth += 1
	var data := FloorBuilder.build(depth, seed_number, Tuning.list("floors", "party"))
	session = Session.new(FloorMap.new(data))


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
