class_name TestCase
extends RefCounted
## Every method starting with test_ is run on a new object.

var failures: PackedStringArray = []
var checks: int = 0


func check(ok: bool, what: String) -> void:
	checks += 1
	if not ok and failures.size() < 5:
		failures.append(what)


func same(got: Variant, want: Variant, what: String) -> void:
	check(got == want, "%s: got %s, wanted %s" % [what, got, want])


static func training_map() -> FloorMap:
	return FloorMap.load_file("res://data/maps/training.json")


static func small_map(rows: Array) -> FloorMap:
	return FloorMap.new({"rows": rows, "start_facing_deg": 0})


## Draws with a finger that moves in straight lines between the points given.
static func draw(session: Session, hero: int, points: Array[Vector2i], extend: bool = false) -> void:
	var base := session.orders.plan_of(hero)
	var brush := PathBrush.new(session.nav, base) if extend else PathBrush.fresh(session.nav, base)
	var last := brush.tip()
	for p in points:
		var parts := maxi(FloorMap.length(p - last) / 100, 1)
		for k in range(1, parts + 1):
			brush.add(last + (p - last) * k / parts)
		last = p
	session.orders.set_plan(hero, brush.finish())


static func last_id(session: Session, hero: int) -> int:
	return session.orders.plan_of(hero).nodes[-1].wp.id


## Runs until nobody can do anything more. Returns the number of steps.
static func run_out(session: Session, limit: int = 4000) -> int:
	var n := 0
	session.go()
	while session.is_running() and n < limit:
		session.step()
		n += 1
	return n


static func path_problem(nav: Navigator, plan: Plan) -> String:
	for n in range(1, plan.nodes.size()):
		if not nav.is_legal(plan.nodes[n - 1].pos, plan.nodes[n].pos):
			return "step %d from %s to %s" % [n, plan.nodes[n - 1].pos, plan.nodes[n].pos]
	return ""
