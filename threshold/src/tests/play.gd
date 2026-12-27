class_name Play
extends RefCounted
## Plays a session to the end the way a patient player would, for the tests.


static func room(n: int) -> Session:
	return Session.new(FloorMap.load_file("res://data/rooms/room%d.json" % n))


## Presses Go after every pause and gives each signal when everyone is ready for it.
## Returns {won, lost, hits, seconds, log}
static func out(session: Session, limit: int = 1200, note: bool = false) -> Dictionary:
	var log: PackedStringArray = []
	var idle := 0
	for n in limit:
		if session.is_over():
			break
		var sig := session.world.next_signal()
		if sig >= 0:
			session.give_signal(sig)
			if note:
				log.append("%.2f signal %d" % [session.world.tick / 20.0, sig])
		if not session.is_running():
			if not session.go():
				break
		session.step()
		if note:
			for e in session.world.events:
				if e["kind"] in [World.HIT, World.HERO_DIED, World.MONSTER_DIED, World.DOOR_OPENED, World.SEEN, World.BIG_ATTACK]:
					log.append("%.2f %s" % [session.world.tick / 20.0, e])
		idle = idle + 1 if session.world.is_settled() and not session.world.is_fighting() else 0
		if idle > 400:
			break
	return {
		"won": session.state == Session.CLEARED,
		"lost": session.world.heroes.size() - session.world.heroes_left(),
		"hits": session.hits_taken,
		"seconds": session.world.tick / 20.0,
		"left": session.world.monsters_left(),
		"log": log,
	}


## Everyone runs straight for the middle of the monsters.
static func rush(session: Session, move: int) -> void:
	var middle := Vector2i.ZERO
	for m in session.world.monsters:
		middle += m.pos
	middle /= session.world.monsters.size()
	for hero in session.world.heroes:
		var plan := Plan.standing(hero.pos)
		plan.start().move = move
		var to := session.map.nearest_standing(middle + Vector2i((hero.index % 2) * 800 - 400, (hero.index / 2) * 800 - 400), middle)
		for p in session.nav.route(hero.pos, to):
			plan.nodes.append(PathNode.at(p))
		plan.nodes[-1].wp = plan.new_waypoint()
		session.orders.set_plan(hero.index, plan)
