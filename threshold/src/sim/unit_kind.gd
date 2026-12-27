class_name UnitKind
extends RefCounted
## The numbers for one kind of hero or monster, from data/heroes.json and data/monsters.json.

static var _heroes: Dictionary[String, UnitKind] = {}
static var _monsters: Dictionary[String, UnitKind] = {}

var id: String
var name: String
var health: int
var damage: int
var reach_mm: int
var swing_ms: int
var windup_ms: int
var ranged: bool
var walk_mm_s: int
var chase_mm_s: int
## Tenths of a degree in one step.
var turn_per_step: int
var call_mm: int
## Half the arc a shield covers, in tenths of a degree. 0 for no shield.
var shield_half: int
var big: bool
## Half the arc of a big swing.
var sweep_half: int
var size_mm: int


static func hero(kind_id: String) -> UnitKind:
	if _heroes.is_empty():
		_heroes = _load("res://data/heroes.json")
	return _heroes[kind_id]


static func monster(kind_id: String) -> UnitKind:
	if _monsters.is_empty():
		_monsters = _load("res://data/monsters.json")
	return _monsters[kind_id]


static func _load(path: String) -> Dictionary[String, UnitKind]:
	var out: Dictionary[String, UnitKind] = {}
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	for key: String in all:
		out[key] = UnitKind.new(key, all[key])
	return out


func _init(key: String, d: Dictionary) -> void:
	id = key
	name = d["name"]
	health = int(d["health"])
	damage = int(d["damage"])
	reach_mm = int(d["reach_mm"])
	swing_ms = int(d["swing_ms"])
	windup_ms = int(d.get("windup_ms", 0))
	ranged = d.get("ranged", false)
	walk_mm_s = int(d.get("walk_mm_s", 0))
	chase_mm_s = int(d.get("chase_mm_s", 0))
	turn_per_step = int(d.get("turn_deg_s", 0)) * 10 * Tuning.shared().step_ms / 1000
	call_mm = int(d.get("call_mm", 0))
	shield_half = int(d.get("shield_deg", 0)) * 5
	big = d.get("big", false)
	sweep_half = int(d.get("sweep_deg", 0)) * 5
	size_mm = int(d.get("size_mm", 360))
