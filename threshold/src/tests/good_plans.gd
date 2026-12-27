class_name GoodPlans
extends RefCounted
## One plan for each test room that clears it with nobody lost.

## door, sweep, how the door is opened, bows first, how far they look to the side
const PLANS: Array = [
	[0, Sweeps.SPLIT, Waypoint.OPEN, true, 20],
	[0, Sweeps.CROSS, Waypoint.KICK, true, 20],
	[1, Sweeps.TWO_DOORS, Waypoint.KICK, false, 20],
	[0, Sweeps.CROSS, Waypoint.BLAST, false, 20],
	[0, Sweeps.SPLIT, Waypoint.KICK, false, -1],
	[0, Sweeps.CROSS, Waypoint.KICK, true, 50],
	[2, Sweeps.CROSS, Waypoint.OPEN, false, 20],
	[0, Sweeps.CROSS, Waypoint.KICK, false, 55],
]


static func play(room: int) -> Dictionary:
	var session := Play.room(room)
	var p: Array = PLANS[room - 1]
	session.orders.set_plans(Sweeps.plans(session.world, p[0], p[1], p[2], p[3], p[4]))
	if room == 5:
		while not session.is_over() and session.world.monsters_left() > 1:
			_carry_on(session)
		_run_down(session, session.world.monsters.filter(func(m: Monster) -> bool: return m.is_alive())[0])
	return Play.out(session)


static func _carry_on(session: Session) -> void:
	var sig := session.world.next_signal()
	if sig >= 0:
		session.give_signal(sig)
	if not session.is_running():
		session.go()
	session.step()


## The archer has a long line down the hall. Bows step out of it, swords run in.
static func _run_down(session: Session, archer: Monster) -> void:
	session.pause()
	for hero in session.world.heroes:
		if not hero.is_alive():
			continue
		var plan := Plan.standing(hero.pos)
		plan.start().move = Waypoint.RUN
		var to := session.map.doors[0].back if hero.kind.ranged else session.map.nearest_standing(archer.pos + Vector2i(-700, 500 + hero.index * 300), hero.pos)
		for q in session.nav.route(hero.pos, to):
			plan.nodes.append(PathNode.at(q))
		if plan.has_path():
			plan.nodes[-1].wp = plan.new_waypoint()
		session.orders.set_plan(hero.index, plan)
