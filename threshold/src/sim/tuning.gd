class_name Tuning
extends RefCounted
## Every number in the game comes from data/tuning.json through here.
## The ones used in busy loops get their own typed field.

const PATH := "res://data/tuning.json"

static var _shared: Tuning

var step_ms: int
var speed_mm_s: PackedInt32Array
var turn_per_step: int
var look_ahead_mm: int
var cone_half: int
var range_mm: int
var near_mm: int
var seen_every: int
var seen_line_gap: int
var open_quietly_ms: int
var monster_open_ms: int
var peek_half: int
var step_noise_mm: PackedInt32Array
var hero_react_ms: int
var monster_react_ms: int
var aim_within: int
var look_turn_per_step: int

var _data: Dictionary


static func shared() -> Tuning:
	if _shared == null:
		_shared = Tuning.new()
	return _shared


## A whole number, for the rules. For example Tuning.i("paths", "tidy_mm").
static func i(group: String, key: String) -> int:
	return int(shared()._data[group][key])


## A fraction, for drawing and touch.
static func f(group: String, key: String) -> float:
	return float(shared()._data[group][key])


static func list(group: String, key: String) -> Array:
	return shared()._data[group][key]


func _init() -> void:
	_data = JSON.parse_string(FileAccess.get_file_as_string(PATH))
	step_ms = int(_data["time"]["step_ms"])
	var move: Dictionary = _data["movement"]
	speed_mm_s = PackedInt32Array([int(move["creep_mm_s"]), int(move["walk_mm_s"]), int(move["run_mm_s"])])
	turn_per_step = int(move["turn_deg_s"]) * 10 * step_ms / 1000
	look_ahead_mm = int(move["look_ahead_mm"])
	var sight: Dictionary = _data["sight"]
	cone_half = int(sight["cone_deg"]) * 10 / 2
	range_mm = int(sight["range_mm"])
	near_mm = int(sight["near_mm"])
	seen_every = int(sight["seen_every_steps"])
	seen_line_gap = int(sight["seen_line_gap_deg"]) * 10
	open_quietly_ms = int(_data["doors"]["open_quietly_ms"])
	monster_open_ms = int(_data["doors"]["monster_open_ms"])
	peek_half = int(_data["doors"]["peek_cone_deg"]) * 5
	var noise: Dictionary = _data["noise"]
	step_noise_mm = PackedInt32Array([int(noise["creep_mm"]), int(noise["walk_mm"]), int(noise["run_mm"])])
	var fight: Dictionary = _data["fight"]
	hero_react_ms = int(fight["hero_react_ms"])
	monster_react_ms = int(fight["monster_react_ms"])
	aim_within = int(fight["aim_within_deg"]) * 10
	look_turn_per_step = int(_data["brain"]["look_turn_deg_s"]) * 10 * step_ms / 1000
