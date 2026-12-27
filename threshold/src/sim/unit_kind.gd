class_name UnitKind
extends RefCounted
## The numbers for one kind of hero or monster, from data/heroes.json and data/monsters.json.

static var _heroes: Dictionary[String, UnitKind] = {}
static var _monsters: Dictionary[String, UnitKind] = {}

var id: String
var is_hero: bool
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
var armour: int
var armour_front: bool
## Damage from behind, or to somebody who hasn't noticed.
var back_damage: int
var speed_pct: int
## Who goes first through a door. Low goes first.
var line: int
var picks_locks: bool
var cards: Array
var flags: PackedStringArray
## Hits with something heavy, which breaks bones.
var blunt: bool
## How many times louder their footsteps are.
var loud: int
## Gets up again this long after falling, with this much of its health.
var rises_ms: int
var rises_pct: int
## The kind of pile that keeps it getting up.
var piles: String
## What it calls or makes.
var calls: String
## What it costs to put one on a floor.
var cost: int
## Stands behind the others.
var back_row: bool
## How many times further than usual it hears.
var hears: int
## How long it takes to wake the floor, or 0 if it doesn't.
var drum_ms: int
var boss: bool
## How often it calls for help, and how many can come in all.
var call_every_ms: int
var horde: int
## For each level after the first, the two upgrades to choose from.
var upgrades: Array


static func hero(kind_id: String) -> UnitKind:
	if _heroes.is_empty():
		_heroes = _load("res://data/heroes.json")
		for k in _heroes:
			_heroes[k].is_hero = true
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
	armour = int(d.get("armour", 0))
	armour_front = d.get("armour_front", false)
	back_damage = int(d.get("back_damage", damage))
	speed_pct = int(d.get("speed_pct", 100))
	line = int(d.get("line", 0))
	picks_locks = d.get("picks_locks", false)
	cards = d.get("cards", [])
	flags = PackedStringArray(d.get("flags", []))
	cost = int(d.get("cost", 1))
	back_row = d.get("back_row", false)
	hears = int(d.get("hears", 1))
	drum_ms = int(d.get("drum_ms", 0))
	boss = d.get("boss", false)
	call_every_ms = int(d.get("call_every_ms", 0))
	horde = int(d.get("horde", 0))
	upgrades = d.get("upgrades", [])
	blunt = d.get("blunt", false)
	loud = int(d.get("loud", 1))
	rises_ms = int(d.get("rises_ms", 0))
	rises_pct = int(d.get("rises_pct", 100))
	piles = d.get("piles", "")
	calls = d.get("calls", "goblin")
