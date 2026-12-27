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
const MONSTERS: Dictionary[String, Color] = {"goblin": Color("7ed13b"), "archer": Color("b9d94a"), "orc": Color("4f9a57")}
const HEROES: Array[Color] = [Color("3f8cff"), Color("ff7a2f"), Color("c15bff"), Color("16c7a5")]
const SIGNALS: Array[Color] = [Color("ffc93c"), Color("9fc4ff"), Color("ff7fc0")]


static func hero(n: int) -> Color:
	return HEROES[n % HEROES.size()]
