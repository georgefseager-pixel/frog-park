class_name Preview
extends RefCounted
## Runs the plan ahead of time on a copy, so what it shows is what will happen.
## It gives each signal as soon as everyone who will wait for it is in place.

const DOOR := "door"
const SIGNAL := "signal"
const CAST := "cast"

var ticks: int = 0
## One array per hero, with an entry for every step from now (0) to the end.
var positions: Array[PackedVector2Array] = []
var facings: Array[PackedInt32Array] = []
## {tick, kind, id, hero}
var events: Array[Dictionary] = []
var _doors_open_now: PackedByteArray


static func of(world: World) -> Preview:
	var p := Preview.new()
	var w := world.copy_for_preview()
	p._doors_open_now = world.door_open.duplicate()
	var last := Tuning.i("preview", "max_seconds") * 1000 / Tuning.shared().step_ms
	for hero in w.heroes:
		p.positions.append(PackedVector2Array([hero.pos]))
		p.facings.append(PackedInt32Array([hero.facing]))
	if w.heroes_left() == 0:
		return p
	while p.ticks < last:
		# Each signal can be given once in a step, so this always comes to an end.
		for n in Waypoint.SIGNALS:
			var sig := w.next_signal()
			if sig < 0:
				break
			w.give_signal(sig)
			p.events.append({"tick": p.ticks, "kind": SIGNAL, "id": sig, "hero": -1})
		if w.is_settled():
			break
		w.step()
		p.ticks += 1
		for hero in w.heroes:
			p.positions[hero.index].append(hero.pos)
			p.facings[hero.index].append(hero.facing)
		for e in w.events:
			if e["kind"] == World.DOOR_OPENED:
				p.events.append({"tick": p.ticks, "kind": DOOR, "id": e["door"], "hero": e["hero"]})
			elif e["kind"] == World.CAST:
				p.events.append({"tick": p.ticks, "kind": CAST, "id": -1, "hero": e["hero"], "card": e["card"], "from": e["from"], "at": e["at"]})
	return p


## Which doors will be open at this step.
func doors_open_at(tick: int) -> PackedByteArray:
	var doors := _doors_open_now.duplicate()
	for e in events:
		if e["kind"] == DOOR and e["tick"] <= tick:
			doors[e["id"]] = 1
	return doors
