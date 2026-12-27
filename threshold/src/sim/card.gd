class_name Card
extends RefCounted
## Something a unit can do or always has. All of them are data, in data/cards.json.

static var _all: Dictionary[String, Card] = {}

var id: String
var name: String
## For small buttons.
var short: String
var type: String
var text: String
var icon: StringName
var rarity: String
var per: String
var uses: int
## self, spot, line, front, friend or enemy
var aim: String
var range_mm: int
var radius_mm: int
var arc_half: int
var cast_ms: int
## What happens when it is used.
var ops: Array
## What it does by itself: [{on, if, do}]
var hooks: Array
var flags: PackedStringArray
## What another copy adds, in words.
var more: String
## Gear only: weapon or worn.
var slot: String
## Gear that changes how somebody fights.
var weapon: Dictionary
## Upgrades: what they add to somebody, and to their abilities.
var stats: Dictionary
var boosts: Dictionary
## Extra damage: {against or self, damage}.
var bonus: Dictionary
var data: Dictionary


static func find(card_id: String) -> Card:
	return all()[card_id]


static func all() -> Dictionary[String, Card]:
	if _all.is_empty():
		for d: Dictionary in JSON.parse_string(FileAccess.get_file_as_string("res://data/cards.json")):
			_all[d["id"]] = Card.new(d)
	return _all


func _init(d: Dictionary) -> void:
	data = d
	id = d["id"]
	name = d["name"]
	short = d.get("short", name)
	type = d["type"]
	text = d["text"]
	icon = StringName(d.get("icon", ""))
	rarity = d.get("rarity", "")
	per = d.get("per", "")
	uses = int(d.get("uses", 0))
	aim = d.get("aim", "")
	range_mm = int(d.get("range_mm", 0))
	radius_mm = int(d.get("radius_mm", 0))
	arc_half = int(d.get("arc_deg", 0)) * 5
	cast_ms = int(d.get("cast_ms", 0))
	ops = d.get("do", [])
	hooks = d.get("hooks", [])
	flags = PackedStringArray(d.get("flags", []))
	more = d.get("more", "")
	slot = d.get("slot", "")
	weapon = d.get("weapon", {})
	stats = d.get("stats", {})
	boosts = d.get("boosts", {})
	bonus = d.get("bonus", {})


## Everything that can come out of a box.
static func loot(of_rarity: String) -> Array[Card]:
	var out: Array[Card] = []
	for key in all():
		if _all[key].rarity == of_rarity:
			out.append(_all[key])
	return out


## A number from the card or one of its operations. "_more" is what each extra copy adds.
static func number(from: Dictionary, key: String, copies: int = 1) -> int:
	return int(from.get(key, 0)) + int(from.get(key + "_more", 0)) * (copies - 1)


func is_ability() -> bool:
	return type == "ability"
