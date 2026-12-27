class_name Throws
extends RefCounted
## Using something at a spot you've chosen, even one nobody can see yet. Works out where on
## somebody's way they'll first be able to, and finds them a way when theirs never gets there.

const POINTED: Array[String] = ["spot", "line", "place", "enemy", "anyone", "self"]


## Has this person been told exactly where to use something?
static func is_pointed(hero: Hero) -> bool:
	return hero.ready != null and Card.find(hero.ready.card).aim in POINTED


## Could they do it from here, with these cells in the way?
static func works(w: World, hero: Hero, card: Card, from: Vector2i, at: Vector2i, blocks: PackedByteArray) -> bool:
	var gap := FloorMap.length(at - from)
	if card.aim == "self":
		return gap <= Tuning.i("raid", "use_here_mm")
	if gap > Powers.range_of(hero, card):
		return false
	return card.aim == "place" or Sight.clear_line(w.map, blocks, from, at)


## The first place on this way they could do it from: {node, pos}, where node is the corner
## before it. {} when there isn't one. Doors count as open from where they'd be opened.
static func from_where(w: World, hero: Hero, plan: Plan, card: Card, at: Vector2i) -> Dictionary:
	var blocks := w.blocks_way.duplicate()
	if works(w, hero, card, plan.nodes[0].pos, at, blocks):
		return {"node": 0, "pos": plan.nodes[0].pos}
	var step := Tuning.i("raid", "throw_every_mm")
	for n in range(1, plan.nodes.size()):
		var a := plan.nodes[n - 1].pos
		var b := plan.nodes[n].pos
		for d in w.map.doors:
			if d.is_crossing(a, b):
				Looks.open_up(w.map, d, blocks)
		var long := FloorMap.length(b - a)
		for gone in range(0, long + step, step):
			var p := a + (b - a) * mini(gone, long) / maxi(long, 1)
			if works(w, hero, card, p, at, blocks):
				return {"node": n - 1, "pos": p}
	return {}


## Are they still on their way to doing it? Then nothing else stops them.
static func is_on_the_way(w: World, hero: Hero) -> bool:
	if not is_pointed(hero) or not hero.plan.has_path():
		return false
	var card := Card.find(hero.ready.card)
	# There already, and nobody was where they thought? Then it's back to fighting.
	if works(w, hero, card, hero.pos, hero.ready.aim_at, w.blocks_way):
		return false
	return not from_where(w, hero, hero.plan, card, hero.ready.aim_at).is_empty()


## This way, carried on until they can do it, or null when there's no getting there. Just
## inside the last door is best, because that's the least time alone in there.
static func way_to(w: World, nav: Navigator, hero: Hero, plan: Plan, card: Card, at: Vector2i) -> Plan:
	var end := plan.nodes[-1].pos
	var goal := w.map.nearest_standing(at, end)
	var way := nav.route(end, goal)
	if way.is_empty():
		return null
	var whole := plan.copy()
	for p in way:
		whole.nodes.append(PathNode.at(p))
	if card.aim != "self":
		for n in range(plan.nodes.size(), whole.nodes.size()):
			for d in w.map.doors:
				if d.is_crossing(whole.nodes[n - 1].pos, whole.nodes[n].pos):
					var inside := _just_inside(w, hero, whole, n, d, card, at)
					if inside != null:
						return _ended(inside)
	var found := from_where(w, hero, whole, card, at)
	if found.is_empty():
		return null
	if card.aim != "self":
		whole.nodes.resize(found["node"] + 1)
		if whole.nodes[-1].pos != found["pos"]:
			whole.nodes.append(PathNode.at(found["pos"]))
	return _ended(whole)


## The way as far as this door and one step in, to whichever side they can do it from
## soonest. Null when it can't be done from either.
static func _just_inside(w: World, hero: Hero, whole: Plan, n: int, d: DoorSpec, card: Card, at: Vector2i) -> Plan:
	var near := d.near_side(whole.nodes[n - 1].pos)
	var best: Plan = null
	var least := 1 << 30
	for rank in Tuning.i("raid", "throw_sides"):
		var out := whole.copy()
		out.nodes.resize(n)
		if out.nodes[-1].pos != near:
			out.nodes.append(PathNode.at(near))
		out.nodes.append(PathNode.at(d.far_side(near)))
		out.nodes.append(PathNode.at(Stroke.inside(w.map, d, near, rank)))
		var found := from_where(w, hero, out, card, at)
		if found.is_empty():
			continue
		var far := FloorMap.length(found["pos"] - d.centre)
		if far < least:
			least = far
			best = out
	return best


static func _ended(plan: Plan) -> Plan:
	if plan.nodes[-1].wp == null:
		plan.nodes[-1].wp = plan.new_waypoint()
	return plan
