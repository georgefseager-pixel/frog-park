class_name Flank
extends RefCounted
## The way round behind the party: out of the room by another open door, and back to them
## without cutting through the room again.


## Empty when there is no other open door, or no way round.
static func route(w: World, from: Vector2i, party: Vector2i) -> Array[Vector2i]:
	var none: Array[Vector2i] = []
	var room := w.map.room_of(from)
	var front: DoorSpec = null
	var doors: Array[DoorSpec] = []
	for d in w.map.doors:
		if w.map.room_of(d.front) != room and w.map.room_of(d.back) != room:
			continue
		if d.wall and w.door_open[d.id] == 0:
			continue
		doors.append(d)
		if w.door_open[d.id] == 1 and (front == null or FloorMap.length(d.centre - party) < FloorMap.length(front.centre - party)):
			front = d
	if front == null:
		return none
	var behind := _outside(w, front, room)
	var best := none
	var best_length := 1 << 40
	for d in doors:
		if d == front or w.door_open[d.id] == 0:
			continue
		var out := _outside(w, d, room)
		var inside := d.front if out == d.back else d.back
		var way := w.nav.route(from, inside) if inside != from else none.duplicate()
		way.append(out)
		for other in doors:
			w.nav.block_door(other)
		var round_way := w.nav.route(out, behind)
		for other in doors:
			w.nav.unblock_door(other)
		if round_way.is_empty() and out != behind:
			continue
		way.append_array(round_way)
		var length := Navigator.length_of(from, way)
		if length < best_length:
			best_length = length
			best = way
	return best


static func _outside(w: World, d: DoorSpec, room: int) -> Vector2i:
	return d.back if w.map.room_of(d.front) == room else d.front
