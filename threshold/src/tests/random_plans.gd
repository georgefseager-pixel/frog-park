class_name RandomPlans
extends RefCounted
## Scribbles on the map the way a careless finger would, for the tests only.

var rng := RandomNumberGenerator.new()


func _init(number: int) -> void:
	rng.seed = number


func point(map: FloorMap) -> Vector2i:
	return Vector2i(rng.randi_range(0, map.size_mm().x), rng.randi_range(0, map.size_mm().y))


func scribble(session: Session, hero: int, extend: bool) -> Plan:
	var base := session.orders.plan_of(hero)
	var brush := PathBrush.new(session.nav, base) if extend else PathBrush.fresh(session.nav, base)
	var at := Vector2(brush.tip())
	var heading := rng.randf() * TAU
	var jitter := rng.randf_range(0.0, 0.5)
	for n in rng.randi_range(4, 60):
		heading += rng.randf_range(-jitter, jitter)
		if rng.randf() < 0.04:
			heading += PI
		at += Vector2.from_angle(heading) * rng.randf_range(40.0, 450.0)
		if rng.randf() < 0.01:
			at = Vector2(point(session.map))
		brush.add(Vector2i(at))
	return brush.finish()


## One planning step picked at random. Not all of them change anything.
func change(session: Session) -> void:
	var hero := rng.randi_range(0, session.world.heroes.size() - 1)
	var orders := session.orders
	var plan := orders.plan_of(hero)
	var ids: PackedInt32Array = []
	for n in plan.nodes:
		if n.wp != null:
			ids.append(n.wp.id)
	var id := ids[rng.randi_range(0, ids.size() - 1)]
	match rng.randi_range(0, 9):
		0, 1:
			orders.set_plan(hero, scribble(session, hero, false))
		2:
			orders.set_plan(hero, scribble(session, hero, true))
		3, 4:
			orders.add_waypoint(hero, plan.nodes[rng.randi_range(0, plan.nodes.size() - 1)].pos + Vector2i(rng.randi_range(-900, 900), rng.randi_range(-900, 900)))
		5:
			var from := plan.nodes[plan.index_of(id)].pos
			var reach := 1500 if rng.randf() < 0.7 else 9000
			orders.set_plan(hero, orders.with_moved(hero, id, from + Vector2i(rng.randi_range(-reach, reach), rng.randi_range(-reach, reach))))
		6:
			orders.set_move(hero, id, rng.randi_range(0, 2))
		7:
			orders.set_face(hero, id, rng.randi_range(0, 3599) if rng.randf() < 0.8 else Waypoint.ALONG)
		8:
			if rng.randf() < 0.4:
				orders.set_wait_ms(hero, id, rng.randi_range(1, 60) * 50)
			else:
				orders.set_wait_signal(hero, id, rng.randi_range(0, 2))
		9:
			if rng.randf() < 0.3:
				orders.remove_waypoint(hero, id)
			else:
				orders.set_no_wait(hero, id)


func fill(session: Session) -> void:
	for hero in session.world.heroes.size():
		if rng.randf() < 0.9:
			session.orders.set_plan(hero, scribble(session, hero, false))
	for n in rng.randi_range(3, 14):
		change(session)
