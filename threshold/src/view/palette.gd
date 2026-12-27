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
const MONSTERS: Dictionary[String, Color] = {"king": Color("9be052"), "drummer": Color("c6d63b"), "wolf": Color("9aa3b8"), "goblin": Color("7ed13b"), "archer": Color("b9d94a"), "orc": Color("4f9a57")}
const STEEL := Color("c9ced8")
const HEAL := Color("5ff09a")
const POWERS: Dictionary[String, Color] = {"fire": Color("ff8a2f"), "bolt": Color("ffe95c"), "oil": Color("9a78c9"), "water": Color("4fb4ff"), "heal": Color("5ff09a"), "bash": Color("c9ced8"), "shield": Color("c9ced8"), "sneak": Color("9fb0d8"), "frost": Color("a8ecff"), "wind": Color("d8f5e6"), "poison": Color("8fe03a"), "blink": Color("c08bff"), "swap": Color("ff9ad5"), "toad": Color("7ed13b"), "chicken": Color("fff3d6"), "feet": Color("ff8a2f"), "glass": Color("b8f3ff"), "bow": Color("e0a35a"), "cloak": Color("4fb4ff"), "door": Color("e0a35a"), "kick": Color("ffd23f"), "blast": Color("ff5a5a")}
const RARITY: Dictionary[String, Color] = {"common": Color("8fc7ff"), "rare": Color("c08bff"), "epic": Color("ffb43a")}
## What the first reaction will leave in a square.
const RESULTS: Dictionary[String, Color] = {"steam": Color("f4f8ff"), "ice": Color("b5f0ff"), "melt": Color("3f9cff"), "burn": Color("ff5a1f"), "electrify": Color("fff04d"), "explode": Color("ff2f6e"), "spread": Color("9a78c9"), "to_gas": Color("8fe03a"), "settle": Color("6cb81f"), "rain": Color("3f9cff")}
const HEROES: Array[Color] = [Color("3f8cff"), Color("ff7a2f"), Color("c15bff"), Color("16c7a5")]
const SIGNALS: Array[Color] = [Color("ffc93c"), Color("9fc4ff"), Color("ff7fc0")]


static func hero(n: int) -> Color:
	return HEROES[n % HEROES.size()]
