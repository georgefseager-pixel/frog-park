class_name Palette
extends RefCounted

const NIGHT := Color("13172e")
const PLAN_FLOOR := Color("242c58")
const PLAN_LINE := Color("323c73")
const SEEN := Color("6f6a86")
const STONE_A := Color("f0dfb4")
const STONE_B := Color("e6d09c")
const GROUT := Color("cdb27c")
const WALL := Color("8a93c9")
## Each part of the dungeon has its own stone.
const AREAS: Dictionary[String, Dictionary] = {
	"warren": {"a": Color("f0dfb4"), "b": Color("e6d09c"), "grout": Color("cdb27c"), "wall": Color("8a93c9"), "side": Color("4a528c"), "plan": Color("242c58"), "line": Color("323c73")},
	"crypt": {"a": Color("cfe3e4"), "b": Color("bcd4d8"), "grout": Color("8fb0b8"), "wall": Color("6fa0ad"), "side": Color("34596c"), "plan": Color("1b3a4a"), "line": Color("284e60")},
	"caverns": {"a": Color("f2c9a2"), "b": Color("e8b78a"), "grout": Color("c98a5e"), "wall": Color("b56a66"), "side": Color("6c2f3f"), "plan": Color("45222f"), "line": Color("5e3140")},
	"lair": {"a": Color("ead9a0"), "b": Color("dcc583"), "grout": Color("b0915a"), "wall": Color("9a6bb8"), "side": Color("52306e"), "plan": Color("33204d"), "line": Color("473066")},
}
const WALL_SIDE := Color("4a528c")
const WOOD := Color("b5713a")
const WOOD_DARK := Color("6d3d1c")
const INK := Color("1a1d38")
const PAPER := Color("fff8e7")
const GO := Color("37c871")
const PAUSE := Color("ffb52e")
const PANEL := Color("1d2247")
const BUTTON := Color("323a73")
const BUTTON_ON := Color("fff1c4")
const DANGER := Color("ff4d4d")
const BLOOD := Color("e8374a")
const HEALTH := Color("ff5a6e")
const EMPTY := Color("5a3550")
const NOISE := Color("ffd76a")
const MONSTERS: Dictionary[String, Color] = {"king": Color("9be052"), "drummer": Color("c6d63b"), "wolf": Color("9aa3b8"), "goblin": Color("7ed13b"), "archer": Color("b9d94a"), "orc": Color("4f9a57"), "skeleton": Color("f1ead6"), "bone_king": Color("f6e7b8"), "bone_pile": Color("e6dcc2"), "ghost": Color("bfe6ff"), "slime": Color("b4ee3c"), "mimic": Color("c07a3c"), "ogre": Color("dc9058"), "imp": Color("ff6a2b"), "golem": Color("a08f86"), "dragon": Color("d8344a")}
const STEEL := Color("c9ced8")
const HEAL := Color("5ff09a")
const POWERS: Dictionary[String, Color] = {"fire": Color("ff8a2f"), "bolt": Color("ffe95c"), "oil": Color("9a78c9"), "water": Color("4fb4ff"), "heal": Color("5ff09a"), "bash": Color("c9ced8"), "shield": Color("c9ced8"), "sneak": Color("9fb0d8"), "frost": Color("a8ecff"), "wind": Color("d8f5e6"), "poison": Color("8fe03a"), "blink": Color("c08bff"), "swap": Color("ff9ad5"), "toad": Color("7ed13b"), "chicken": Color("fff3d6"), "feet": Color("ff8a2f"), "glass": Color("b8f3ff"), "bow": Color("e0a35a"), "cloak": Color("4fb4ff"), "door": Color("e0a35a"), "kick": Color("ffd23f"), "blast": Color("ff5a5a"), "roar": Color("ff8f6b"), "note": Color("ffd76a"), "chord": Color("ffa3e0"), "eye": Color("9fe8c0"), "magnet": Color("ff7a7a"), "cloud": Color("b9c0d6"), "banana": Color("ffe14d"), "fangs": Color("ff5f7a"), "meteor": Color("ff9a3d"), "spikes": Color("c9d3ea"), "skull": Color("efe6cf"), "hammer": Color("c9d3ea"), "spear": Color("d8c39a"), "daggers": Color("c9d3ea"), "pan": Color("9aa3bd"), "boots": Color("7fd0ff"), "mask": Color("8fcf7a"), "ring": Color("ffd23f"), "ghost": Color("bfe6ff"), "undo": Color("9fe8c0")}
const RARITY: Dictionary[String, Color] = {"common": Color("8fc7ff"), "rare": Color("c08bff"), "epic": Color("ffb43a")}
## What the first reaction will leave in a square.
const RESULTS: Dictionary[String, Color] = {"steam": Color("f4f8ff"), "ice": Color("b5f0ff"), "melt": Color("3f9cff"), "burn": Color("ff5a1f"), "electrify": Color("fff04d"), "explode": Color("ff2f6e"), "spread": Color("9a78c9"), "to_gas": Color("8fe03a"), "settle": Color("6cb81f"), "rain": Color("3f9cff")}
const HEROES: Array[Color] = [Color("3f8cff"), Color("ff7a2f"), Color("c15bff"), Color("16c7a5"), Color("ff5f9e"), Color("e8b500"), Color("8a93ff"), Color("c4623a")]
const SKIN: Array[Color] = [Color("ffdcc0"), Color("f4c19a"), Color("e0a377"), Color("bf7f53"), Color("8f5a3a"), Color("63402c"), Color("f6cfc4")]
const HAIR: Array[Color] = [Color("3a2a22"), Color("6b4226"), Color("a5602c"), Color("d9682a"), Color("eec45a"), Color("e8e4dc"), Color("7c7f90"), Color("b0413e")]
const SIGNALS: Array[Color] = [Color("ffc93c"), Color("9fc4ff"), Color("ff7fc0")]


## Which colour and which class each place in the party has.
static var _tints: Array[int] = [0, 1, 2, 3]
static var _kinds: Array[String] = ["", "", "", ""]


static func set_party(heroes: Array[Hero]) -> void:
	_tints.clear()
	_kinds.clear()
	for h in heroes:
		_tints.append(h.tint)
		_kinds.append(h.kind.id)


## The colour of somebody in the party.
static func hero(n: int) -> Color:
	return tint(_tints[n % _tints.size()])


static func kind(n: int) -> String:
	return _kinds[n % _kinds.size()]


static func tint(n: int) -> Color:
	return HEROES[n % HEROES.size()]
