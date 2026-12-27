class_name Saver
extends RefCounted
## Turns a game in progress into plain values and back again.
## It writes down every variable of every object, so new rules are saved without extra work.

const VERSION := 1

## What to leave out: things made from the map, or worked out again by themselves.
const SKIP: Dictionary[String, Array] = {
	"World": ["map", "nav", "is_preview", "events"],
	"Ground": ["map"],
	"Orders": ["world", "nav"],
	"Session": ["map", "nav", "world", "orders", "state"],
	"RaidSession": ["map", "nav", "world", "orders", "state", "just_cleared"],
	"Run": ["session"],
	"Raid": ["session"],
}


static func maker(type: String) -> RefCounted:
	match type:
		"Hero":
			return Hero.new()
		"Chatter":
			return Chatter.new()
		"Monster":
			return Monster.new()
		"Chicken":
			return Chicken.new()
		"HeldCard":
			return HeldCard.new()
		"Plan":
			return Plan.new()
		"PathNode":
			return PathNode.new()
		"Waypoint":
			return Waypoint.new()
	return null


static func session_to_data(s: Session) -> Dictionary:
	var orders := fields(s.orders)
	orders["_undo"] = (orders["_undo"] as Array).slice(-Tuning.i("save", "undo_steps"))
	return {
		"map": s.map.source,
		"session": fields(s),
		"world": fields(s.world),
		"orders": orders,
		"stopped": s.state if s.state != Session.RUNNING else Session.PAUSED,
	}


static func session_from_data(d: Dictionary, kind: GDScript = Session) -> Session:
	var s: Session = kind.new(FloorMap.new(d["map"]))
	# The party can be a hero short, or have been dealt cards since.
	s.world.heroes.clear()
	s.world.monsters.clear()
	fill(s.world, d["world"])
	fill(s, d["session"])
	fill(s.orders, d["orders"])
	s.state = d["stopped"]
	for door in s.map.doors:
		if s.world.door_open[door.id] == 1:
			s.nav.set_door(door, true)
	s.orders.mind_walls(true)
	return s


static func to_text(d: Dictionary) -> String:
	var raw := var_to_bytes({"version": VERSION, "data": d})
	var small := Marshalls.raw_to_base64(raw.compress(FileAccess.COMPRESSION_DEFLATE))
	return "%d:%d:%s" % [raw.size(), small.hash(), small]


## Empty when it can't be read.
static func from_text(text: String) -> Dictionary:
	var parts := text.split(":")
	if parts.size() != 3 or parts[2] == "" or str(parts[2].hash()) != parts[1]:
		return {}
	var raw := Marshalls.base64_to_raw(parts[2]).decompress(parts[0].to_int(), FileAccess.COMPRESSION_DEFLATE)
	if raw.is_empty():
		return {}
	var all: Variant = bytes_to_var(raw)
	return all["data"] if all is Dictionary and all.get("version") == VERSION else {}


static func fields(o: RefCounted) -> Dictionary:
	var out := {}
	for key in _names_of(o):
		out[key] = pack(o.get(key))
	return out


## The variables each kind of object has. Asking is slow, so it's only asked once.
static var _names: Dictionary[Script, PackedStringArray] = {}


static func _names_of(o: RefCounted) -> PackedStringArray:
	var type: Script = o.get_script()
	if not _names.has(type):
		var skip: Array = SKIP.get(type.get_global_name(), [])
		var found := PackedStringArray()
		for p in o.get_property_list():
			if p["usage"] & PROPERTY_USAGE_SCRIPT_VARIABLE and not skip.has(p["name"]):
				found.append(p["name"])
		_names[type] = found
	return _names[type]


static func fill(o: RefCounted, d: Dictionary) -> void:
	for key: String in d:
		if not key in o:
			continue
		var was: Variant = o.get(key)
		var now: Variant = unpack(d[key])
		if was is Array:
			(was as Array).assign(now)
		elif was is Dictionary:
			(was as Dictionary).assign(now)
		elif was is Ground:
			fill(was, now)
		else:
			o.set(key, now)


static func pack(v: Variant) -> Variant:
	if v is Card:
		return {"*": "Card", "id": (v as Card).id}
	if v is UnitKind:
		var k := v as UnitKind
		return {"*": "HeroKind" if k.is_hero else "MonsterKind", "id": k.id}
	if v is Ground:
		return fields(v)
	if v is RefCounted:
		return {"*": ((v as RefCounted).get_script() as Script).get_global_name(), "is": fields(v)}
	if v is Array:
		var out: Array = []
		for item: Variant in v:
			out.append(pack(item))
		return out
	if v is Dictionary:
		var out := {}
		for key: Variant in v:
			out[key] = pack(v[key])
		return out
	return v


static func unpack(v: Variant) -> Variant:
	if v is Array:
		var out: Array = []
		for item: Variant in v:
			out.append(unpack(item))
		return out
	if not v is Dictionary:
		return v
	var d: Dictionary = v
	if not d.has("*"):
		var out := {}
		for key: Variant in d:
			out[key] = unpack(d[key])
		return out
	match d["*"]:
		"Card":
			return Card.find(d["id"])
		"HeroKind":
			return UnitKind.hero(d["id"])
		"MonsterKind":
			return UnitKind.monster(d["id"])
	var o := maker(d["*"])
	fill(o, d["is"])
	return o
