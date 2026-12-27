class_name Looks
extends RefCounted
## Who will see what. Works out, before anybody moves, which parts of a room somebody will
## have looked at by the time they're all in place, and which parts nobody will.


## Marks everything one person will see on their way, from the first shut door on.
## `doors` is which doors will be open by then.
static func mark_way(map: FloorMap, blocks: PackedByteArray, shut: PackedByteArray, plan: Plan, facing: int, seen: PackedByteArray) -> void:
	var step := Tuning.i("raid", "look_step_mm")
	var inside := false
	var looking := facing
	for n in plan.nodes.size():
		var here := plan.nodes[n].pos
		if n > 0 and not inside:
			for d in map.doors:
				if shut[d.id] == 1 and d.is_crossing(plan.nodes[n - 1].pos, here):
					inside = true
		if n == plan.nodes.size() - 1:
			if inside:
				Sight.mark_seen(map, blocks, here, plan.looking_at(n, looking), seen)
			return
		var next := plan.nodes[n + 1].pos
		var gap := FloorMap.length(next - here)
		if not inside or gap == 0:
			continue
		var at := 0
		while at < gap:
			var p := here + (next - here) * at / gap
			looking = plan.looking_from(n, p, looking)
			Sight.mark_seen(map, blocks, p, looking, seen)
			at += step


## The floor nobody will have looked at in the rooms these plans go into, cell by cell.
static func blind_spots(w: World, plans: Array[Plan]) -> PackedInt32Array:
	var out := PackedInt32Array()
	var map := w.map
	var shut := PackedByteArray()
	shut.resize(map.doors.size())
	var rooms: Dictionary[int, bool] = {}
	for hero in w.heroes:
		if not hero.is_alive():
			continue
		var nodes := plans[hero.index].nodes
		for d in map.doors:
			for n in range(1, nodes.size()):
				if w.door_open[d.id] == 0 and d.is_crossing(nodes[n - 1].pos, nodes[n].pos):
					shut[d.id] = 1
					rooms[map.room_of(d.far_side(nodes[n - 1].pos))] = true
	if rooms.is_empty():
		return out
	var seen := covered(w, plans, shut)
	for n in map.room_at.size():
		if rooms.has(map.room_at[n]) and seen[n] == 0 and map.is_open_floor(Vector2i(n % map.w, n / map.w)):
			out.append(n)
	return out


## Everything somebody will have looked at once these doors are open.
static func covered(w: World, plans: Array[Plan], shut: PackedByteArray, but: int = -1) -> PackedByteArray:
	var blocks := w.blocks_sight.duplicate()
	for d in w.map.doors:
		if shut[d.id] == 1:
			open_up(w.map, d, blocks)
	var seen := PackedByteArray()
	seen.resize(w.map.room_at.size())
	for hero in w.heroes:
		if hero.is_alive() and hero.index != but:
			mark_way(w.map, blocks, shut, plans[hero.index], hero.facing, seen)
	return seen


static func open_up(map: FloorMap, d: DoorSpec, blocks: PackedByteArray) -> void:
	for n in map.door_at.size():
		if map.door_at[n] == d.id:
			blocks[n] = 0


## From here, the direction that takes in the most floor of the room they're standing in.
## Floor marked in `known` counts for less: one looks left, so the next looks right.
static func widest(map: FloorMap, blocks: PackedByteArray, p: Vector2i, known := PackedByteArray()) -> int:
	var room := map.room_of(p)
	var best := 0
	var most := -1
	for a in range(0, Angles.FULL, 150):
		var seen := PackedByteArray()
		seen.resize(map.room_at.size())
		Sight.mark_seen(map, blocks, p, a, seen)
		var count := 0
		for n in seen.size():
			if seen[n] == 1 and map.room_at[n] == room:
				count += 1 if not known.is_empty() and known[n] == 1 else 4
		if count > most:
			most = count
			best = a
	return best
