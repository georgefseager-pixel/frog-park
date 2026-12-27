class_name Bot
extends RefCounted
## A middling player. Covers each door from outside, throws spells at crowds when the game
## pauses, heals, then sweeps the room. Used to check that rooms and floors can be won.

var session: Session
var world: World
var _covered: Dictionary[int, bool] = {}
var _swept: Dictionary[int, bool] = {}
var log: PackedStringArray = []
## Pauses often, dodges, and keeps people fighting.
var careful := false
var stuck: bool = false
## How it likes to open doors, and how it goes in.
var opening: int = Waypoint.KICK
var way_in: int = Sweeps.SPLIT
var wizard_first: bool = false
## Called after every step.
var watch: Callable


func _init(s: Session) -> void:
	session = s
	world = s.world


## Plays a whole run, choosing upgrades and recruits by turns. Returns what happened on each floor.
static func play_run(seed_number: int, limit: int = 20000) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_number
	var run := Run.fresh(seed_number, People.classes(rng))
	var floors: Array = []
	while true:
		var bot := Bot.new(run.session)
		bot.careful = true
		var by: Array = []
		bot.watch = func() -> void:
			for e in run.session.world.events:
				if e["kind"] == World.HERO_DIED:
					by.append(e["by"])
		var before := run.session.world.heroes_left()
		var r := bot.play(limit)
		bot.share_out()
		floors.append({"depth": run.depth, "won": r.won, "lost": before - run.session.world.heroes_left(), "seconds": r.seconds, "stuck": not r.won and run.session.world.heroes_left() > 0, "by": by})
		if not r.won or run.is_last():
			break
		run.make_camp()
		for n: int in (run.camp["levels"] as Array).duplicate():
			var hero := run.session.world.heroes[n]
			run.level_up(hero, run.upgrades_for(hero)[(seed_number + n + run.depth) % 2])
		for slot: String in (run.camp["recruits"] as Dictionary).keys():
			run.take_recruit(int(slot), (seed_number + int(slot)) % Tuning.i("team", "recruits"))
		run.go_down()
	return {"seed": seed_number, "floors": floors}


## One floor, with a full party that has the cards and levels they'd have by then.
static func play_floor(seed_number: int, depth: int, limit: int = 20000) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_number * 31 + depth
	var run := Run.fresh(seed_number, People.classes(rng))
	while run.depth < depth:
		var bot := Bot.new(run.session)
		for n in run.session.world.boxes.size():
			run.session.world.boxes[n]["dropped"] = true
		bot.share_out()
		run.make_camp()
		for n: int in (run.camp["levels"] as Array).duplicate():
			var hero := run.session.world.heroes[n]
			run.level_up(hero, run.upgrades_for(hero)[rng.randi_range(0, 1)])
		run.go_down()
	var bot := Bot.new(run.session)
	bot.careful = true
	var by: Array = []
	bot.watch = func() -> void:
		for e in run.session.world.events:
			if e["kind"] == World.HERO_DIED:
				by.append(e["by"])
	var r := bot.play(limit)
	return {"seed": seed_number, "floors": [{"depth": depth, "won": r.won, "lost": 4 - run.session.world.heroes_left(), "seconds": r.seconds, "stuck": not r.won and run.session.world.heroes_left() > 0, "by": by}]}


## Plays until it's over. Returns {won, lost, hits, seconds, left}
func play(limit: int = 6000) -> Dictionary:
	var dull := 0
	for n in limit:
		if session.is_over() or stuck or world.monsters_left() == 0 or is_over_early():
			break
		if not session.is_running():
			_think()
			if session.is_running():
				continue
			var sig := world.next_signal()
			if sig >= 0:
				session.give_signal(sig)
			elif not session.go():
				break
		else:
			var sig := world.next_signal()
			if sig >= 0 and world.waiting_for(sig) == world.needing(sig):
				session.give_signal(sig)
		session.step()
		# A careful player stops to look every so often.
		if careful and world.is_fighting() and session.is_running() and world.tick % 24 == 0:
			session.pause()
		if watch.is_valid():
			watch.call()
		dull += 1
		for e in world.events:
			if e["kind"] == World.HIT and e["amount"] > 0:
				dull = 0
		# Nothing is happening: stop waiting and go and get them.
		if dull > 120 and world.is_fighting() and session.is_running():
			dull = 0
			session.pause()
			_hunt()
	return {"won": session.state == Session.CLEARED or is_over_early() or world.monsters_left() == 0 and world.heroes_left() > 0, "lost": world.heroes.size() - world.heroes_left(), "hits": session.hits_taken, "seconds": world.tick / 20.0, "left": world.monsters_left()}


func _think() -> void:
	share_out()
	var seen: Array[Monster] = []
	for m in world.monsters:
		if m.is_alive() and m.in_view:
			seen.append(m)
	for hero in world.heroes:
		if hero.is_alive() and hero.act_ms == 0:
			_use_something(hero, seen)
	_smash_bones()
	if seen.is_empty() and _find_piles():
		return
	if careful:
		_dodge()
		_close_in(seen)
	if world.is_fighting() or not world.is_settled():
		return
	if seen.is_empty():
		_move_on()
	else:
		_hunt()


## The dragon dead is the end of it.
func is_over_early() -> bool:
	return world.map.area == "lair" and not world.boss_is_alive() and world.heroes_left() > 0


## Is anything about to land here?
func _is_doomed(p: Vector2i) -> bool:
	if world.ground.is_scary(world.ground.at(p)) or world.ground.surface[world.ground.at(p)] == Ground.POISON:
		return true
	for m in world.monsters:
		if m.is_alive() and m.windup_ms > 0 and m.in_view and m.kind.big:
			if (Brain.in_breath(m, p) if m.is_breathing else Brain.in_sweep(m, p)) and Sight.clear_line(world.map, world.blocks_way, m.pos, p):
				return true
	for f in world.ground.fuses(world):
		if FloorMap.length(f["pos"] - p) <= Tuning.i("ground", "blast_mm") + 200:
			return true
	return false


## Runs to the closest place that's out of it.
func _dodge() -> void:
	for hero in world.heroes:
		if not hero.is_alive() or hero.is_helpless() or not _is_doomed(hero.pos) or world.has_wall_up(hero):
			continue
		var best := Vector2i(-1, -1)
		var least := 1 << 30
		for ring in range(1, 9):
			for k in 16:
				var p := hero.pos + Powers.far_along(Vector2i(roundi(cos(TAU * k / 16.0) * 1000.0), roundi(sin(TAU * k / 16.0) * 1000.0)), ring * 500)
				if not world.map.can_stand(p) or _is_doomed(p) or world.ground.is_scary(world.ground.at(p)) or not world.map.is_clear(hero.pos, p):
					continue
				if ring * 500 < least:
					least = ring * 500
					best = p
			if best.x >= 0:
				break
		if best.x >= 0:
			_send(hero, best)
			hero.plan.start().move = Waypoint.RUN


## In a fight, people with short weapons go and use them.
func _close_in(seen: Array[Monster]) -> void:
	for hero in world.heroes:
		if not hero.is_alive() or hero.is_ranged() or hero.plan.has_path() or hero.act_ms > 0 or hero.plan.start().act != Waypoint.NO_ACT or world.has_wall_up(hero) and hero.health < 4:
			continue
		var best: Monster = null
		var gap := 7000
		for m in seen:
			var far := FloorMap.length(m.pos - hero.pos)
			if far < gap and not m.kind.piles != "":
				gap = far
				best = m
		if best == null or gap <= hero.reach_mm():
			continue
		var to := world.map.nearest_standing(best.pos - Powers.far_along(best.pos - hero.pos, hero.reach_mm() * 3 / 4), hero.pos)
		if best.kind.shield_half > 0 or best.is_breathing or best.has_flag("breathes_fire"):
			to = world.map.nearest_standing(best.pos - Powers.far_along(Vector2i(roundi(cos(Angles.radians(best.facing)) * 1000.0), roundi(sin(Angles.radians(best.facing)) * 1000.0)), hero.reach_mm() * 3 / 4), hero.pos)
		if not _is_doomed(to) and not world.ground.is_scary(world.ground.at(to)):
			_send(hero, to)


## Sends whoever is nearest to walk over each heap of bones.
func _smash_bones() -> void:
	for m in world.monsters:
		if m.bones_ms <= 0 or m.kind.piles != "" or not m.in_view:
			continue
		var best: Hero = null
		var least := 0
		for hero in world.heroes:
			# Archers and wizards only go if everybody else is far away.
			var cost := FloorMap.length(hero.pos - m.pos) + (6000 if hero.is_ranged() else 0)
			if hero.is_alive() and hero.act_ms == 0 and (best == null or cost < least):
				best = hero
				least = cost
		if best != null and least < 16000:
			_send(best, world.map.nearest_standing(m.pos, best.pos))


## While the Skeleton King is in bits, everybody runs for the nearest bone pile.
func _find_piles() -> bool:
	if not world.monsters.any(func(m: Monster) -> bool: return m.bones_ms > 0 and m.kind.piles != ""):
		return false
	var lead: Hero = null
	for hero in world.heroes:
		if hero.is_alive() and lead == null:
			lead = hero
	var best: Monster = null
	var least := 1 << 30
	for m in world.monsters:
		if m.is_alive() and m.kind.id == "bone_pile":
			var way := session.nav.route(lead.pos, world.map.nearest_standing(m.pos, lead.pos))
			var far := 0
			for k in range(1, way.size()):
				far += FloorMap.length(way[k] - way[k - 1])
			if way.size() > 1 and far < least:
				least = far
				best = m
	if best == null:
		return false
	for hero in world.heroes:
		if hero.is_alive() and not hero.plan.has_path() and FloorMap.length(hero.pos - best.pos) > 1500:
			_send(hero, world.map.nearest_standing(best.pos, hero.pos))
	return true


func _send(hero: Hero, to: Vector2i) -> void:
	var plan := Plan.standing(hero.pos)
	for p in session.nav.route(hero.pos, to):
		plan.nodes.append(PathNode.at(p))
	if plan.has_path():
		plan.nodes[-1].wp = plan.new_waypoint()
		session.orders.set_plan(hero.index, plan)


func _use_something(hero: Hero, seen: Array[Monster]) -> void:
	if hero.plan.start().act != Waypoint.NO_ACT:
		return
	for held in hero.cards:
		if not held.card.is_ability() or held.uses_left <= 0:
			continue
		var at := Vector2i(-1, -1)
		var friend := -1
		match held.card.aim:
			"friend":
				for other in world.heroes:
					if other.is_alive() and other.health <= other.max_health() - 3 and Powers.can_reach(world, hero, held.card, other.pos):
						friend = other.index
						at = other.pos
			"front":
				for m in seen:
					if Powers.can_reach(world, hero, held.card, m.pos):
						at = m.pos
			"spot", "line":
				if held.card.id == "emergency_chicken":
					for m in seen:
						if m.has_flag("loves_chickens") and FloorMap.length(m.pos - hero.pos) < held.card.range_mm:
							at = m.pos
				elif not held.card.id in ["oil_flask", "grease_bomb", "blink"]:
					at = _best_spot(hero, held.card, seen)
			"enemy":
				var most := 2
				for m in seen:
					if m.health > most and m.toad_ms <= 0 and Powers.can_reach(world, hero, held.card, m.pos):
						most = m.health
						at = m.pos
			"self":
				var near := 0
				for m in seen:
					if FloorMap.length(m.pos - hero.pos) < held.card.radius_mm:
						near += 1
				for other in world.heroes:
					if held.card.id == "power_chord" and other != hero and other.is_alive() and FloorMap.length(other.pos - hero.pos) < held.card.radius_mm:
						near = 0
				if near >= 2:
					at = hero.pos
		if at.x >= 0:
			session.orders.set_plan(hero.index, Plan.standing(hero.pos))
			session.orders.set_cast(hero.index, 0, held.card.id, at, friend)
			log.append("%.1f %s uses %s" % [world.tick / 20.0, hero.kind.name, held.card.name])
			return


## Opens every box. Repeats go to whoever has one, abilities to whoever has fewest.
func share_out() -> void:
	while world.waiting_box() >= 0:
		var n := world.waiting_box()
		var card := Card.find(world.boxes[n]["cards"][world.boxes[n]["opened"]])
		var best: Hero = null
		var least := 1 << 30
		for hero in world.heroes:
			if not hero.is_alive():
				continue
			var score := hero.cards.size() * 10
			if card.is_ability():
				score = hero.bar().size() * 10
			if hero.held(card.id) != null:
				score = -100
			elif card.id in ["glass_cannon", "bigger_boom", "patient_shot", "bouncing_bow"] and hero.kind.id == "wizard":
				score = -50
			elif card.id in ["a_door", "fireproof", "heavy_boots", "lightning_rod"] and hero.kind.id == "knight":
				score = -50
			elif card.slot != "":
				for h in hero.cards:
					if h.card.slot == card.slot:
						score += 100
			if score < least:
				least = score
				best = hero
		world.give_from_box(n, best.index)
		log.append("%.1f %s gets %s" % [world.tick / 20.0, best.kind.name, card.name])


## Where it catches at least two monsters and no friends.
func _best_spot(hero: Hero, card: Card, seen: Array[Monster]) -> Vector2i:
	var best := Vector2i(-1, -1)
	var most := 1
	for m in seen:
		if FloorMap.length(m.pos - hero.pos) > card.range_mm:
			continue
		var ctx := Powers.context(world, hero, card, m.pos, null)
		var count := 0
		for u: Unit in ctx["units"]:
			count += -10 if u is Hero else (2 if u.wet_ms > 0 and card.aim == "line" else 1)
		if card.aim == "spot" and FloorMap.length(ctx["at"] - hero.pos) < card.radius_mm + 400:
			continue
		if count > most:
			most = count
			best = m.pos
	return best


func _move_on() -> void:
	var from: Array[Vector2i] = []
	for hero in world.heroes:
		if hero.is_alive():
			from.append(hero.pos)
	var best := -1
	var best_cost := 1 << 40
	var busy: Dictionary[int, bool] = {}
	for m in world.monsters:
		if m.is_alive() and m.kind.piles == "":
			busy[world.map.room_of(m.pos)] = true
	for d in world.map.doors:
		if d.wall and world.door_open[d.id] == 0 or _swept.has(d.id) or world.map.depth > 0 and not busy.has(world.map.room_of(d.front)) and not busy.has(world.map.room_of(d.back)):
			continue
		var side := Sweeps.near_point(session.nav, d, from)
		var cost := Sweeps.walk_cost(session.nav, from[0], side)
		if cost < best_cost:
			best_cost = cost
			best = d.id
	if best < 0:
		_hunt()
		return
	var d := world.map.doors[best]
	var kind := way_in
	if world.door_open[best] == 0 and not _covered.has(best):
		kind = Sweeps.HOLD
		_covered[best] = true
	else:
		_swept[best] = true
	log.append("%.1f %s door %d" % [world.tick / 20.0, "covers" if kind == Sweeps.HOLD else "sweeps", d.id])
	session.orders.set_plans(Sweeps.plans(world, best, kind, opening, wizard_first, 20))


## Walks to whoever is left.
func _hunt() -> void:
	var order := world.monsters.duplicate()
	order.sort_custom(func(a: Monster, b: Monster) -> bool: return _urgency(a) < _urgency(b))
	for m: Monster in order:
		if m.is_alive():
			log.append("%.1f hunts" % [world.tick / 20.0])
			for hero in world.heroes:
				if hero.is_alive():
					# Round behind it first, then either side.
					var way := Angles.radians(m.facing + [1800, 1100, 2500, 0][hero.index % 4])
					_send(hero, world.map.nearest_standing(m.pos + Vector2i(roundi(cos(way) * 900), roundi(sin(way) * 900)), m.pos))
			return
	stuck = true


## Bone piles first, then whoever is in view, and the king himself last.
func _urgency(m: Monster) -> int:
	if m.has_flag("still"):
		return 0
	return 1 if m.in_view else (3 if m.kind.piles != "" else 2)
