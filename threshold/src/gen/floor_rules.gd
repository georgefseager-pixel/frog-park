class_name FloorRules
extends RefCounted
## What every floor has to be like. The builder and the tests both use this.


static func problems(data: Dictionary) -> PackedStringArray:
	var out := PackedStringArray()
	var map := FloorMap.new(data)
	var nav := Navigator.new(map)
	var squads: Dictionary[int, bool] = {}
	var mimics := 0
	for m in map.monsters:
		if m["as"] == "":
			squads[m["squad"]] = true
		else:
			mimics += 1
		if not map.can_stand(m["pos"]):
			out.append("a %s is stuck at %s" % [m["kind"], m["pos"]])
	var limits: Array = FloorBuilder.spec(int(data["depth"]))["fights"]
	if squads.size() < int(limits[0]) or squads.size() > int(limits[1]):
		out.append("%d fights" % squads.size())
	if map.loot.size() != squads.size() + mimics:
		out.append("%d boxes for %d fights and %d mimics" % [map.loot.size(), squads.size(), mimics])
	if map.starts.size() != 4:
		out.append("%d places to start" % map.starts.size())
		return out
	_check_rooms(map, out)
	_check_reach(map, nav, out)
	return out


## Most rooms have two ways in, and none is too big for the screen.
static func _check_rooms(map: FloorMap, out: PackedStringArray) -> void:
	var ways: Dictionary[int, int] = {}
	var boxes: Dictionary[int, Rect2i] = {}
	for y in map.h:
		for x in map.w:
			var room := map.room_at[y * map.w + x]
			if room >= 0:
				var cell := Rect2i(x, y, 1, 1)
				boxes[room] = boxes[room].merge(cell) if boxes.has(room) else cell
				ways[room] = ways.get(room, 0)
	for d in map.doors:
		var a := map.room_of(d.front)
		var b := map.room_of(d.back)
		if d.wall:
			if a < 0 or b < 0 or a == b or not map.can_stand(d.front) or not map.can_stand(d.back):
				out.append("thin wall %d goes nowhere" % d.id)
			continue
		if a < 0 or b < 0 or a == b:
			out.append("door %d goes nowhere" % d.id)
			continue
		if not map.can_stand(d.front) or not map.can_stand(d.back):
			out.append("no room to stand at door %d" % d.id)
		ways[a] += 1
		ways[b] += 1
	var recipe := FloorBuilder.spec(map.depth)
	for m in map.monsters:
		if m["kind"] == recipe.get("boss", ""):
			var doors: int = ways[map.room_of(m["pos"])]
			if doors < int(recipe["boss_doors"]):
				out.append("the boss room has %d doors" % doors)
			if map.room_of(map.stairs) != map.room_of(m["pos"]):
				out.append("the stairs aren't behind the boss")
	_check_piles(map, recipe, out)
	var several := 0
	var biggest := int(recipe.get("biggest_mm", Tuning.i("floors", "biggest_room_mm")))
	for room in ways:
		if ways[room] >= Tuning.i("floors", "two_ways"):
			several += 1
		if maxi(boxes[room].size.x, boxes[room].size.y) * FloorMap.CELL > biggest:
			out.append("room %d is %s" % [room, boxes[room].size])
	if several * 100 < ways.size() * Tuning.i("floors", "most_ways_pct"):
		out.append("%d of %d rooms have two ways in" % [several, ways.size()])


## Bone piles are in different rooms, and not the king's.
static func _check_piles(map: FloorMap, recipe: Dictionary, out: PackedStringArray) -> void:
	if not recipe.has("piles"):
		return
	var pile := UnitKind.monster(recipe["boss"]).piles
	var rooms: Dictionary[int, bool] = {}
	for m in map.monsters:
		if m["kind"] == pile:
			rooms[map.room_of(m["pos"])] = true
		elif m["kind"] == recipe["boss"] and rooms.has(map.room_of(m["pos"])):
			out.append("a bone pile in the king's own room")
	if rooms.size() != int(recipe["piles"]):
		out.append("bone piles in %d rooms" % rooms.size())


## Everything can be walked to without unlocking anything.
static func _check_reach(map: FloorMap, nav: Navigator, out: PackedStringArray) -> void:
	for d in map.doors:
		if d.locked:
			nav.block_door(d)
	var goals: Array[Vector2i] = [map.stairs]
	for m in map.monsters:
		goals.append(m["pos"])
	var rooms: Dictionary[int, bool] = {}
	for d in map.doors:
		for side: Vector2i in [d.front, d.back]:
			if not rooms.has(map.room_of(side)):
				rooms[map.room_of(side)] = true
				goals.append(side)
	for p in map.starts:
		if not map.can_stand(p):
			out.append("nobody can start at %s" % p)
	for goal in goals:
		if goal != map.starts[0] and nav.route(map.starts[0], goal).is_empty():
			out.append("no way to %s" % goal)
