class_name Moves
extends RefCounted
## Bobbing, lunging and flinching. This is only how things look: the rules never know.

## Monsters are counted from here, after the heroes.
const MONSTERS := 100

## Set when the phone asks for less movement on screen.
static var calm := false

var _was: Dictionary[int, Vector2] = {}
var _walked: Dictionary[int, float] = {}
var _going: Dictionary[int, float] = {}
var _lunges: Dictionary[int, Dictionary] = {}
var _flinches: Dictionary[int, float] = {}


func add(events: Array[Dictionary], world: World, cam: MapCamera) -> void:
	for e in events:
		match e["kind"]:
			World.SHOT:
				var way := Vector2(e["to"] - e["from"]).normalized()
				var who: int = e["hero"] if e["hero"] >= 0 else _who_is_at(world, e["from"])
				if who >= 0:
					_lunges[who] = {"way": way * (-0.4 if e["ranged"] else 1.0), "age": 0.0}
			World.HIT:
				if e["amount"] > 0:
					_flinches[e["hero"] if e.has("hero") else MONSTERS + e["monster"]] = 0.0
				if e.has("hero") and e["amount"] > 0:
					_jolt(cam, "hurt")
			World.EXPLOSION:
				_jolt(cam, "explosion")
			World.BREATHED:
				_jolt(cam, "breath")
			World.DOOR_OPENED:
				if e["how"] in [Waypoint.KICK, Waypoint.SMASH]:
					_jolt(cam, "kick")


func update(delta: float, view: WorldView) -> void:
	var world := view.session.world
	for hero in world.heroes:
		if hero.is_alive() and _walk(hero.index, view.hero_pos(hero.index), delta) and hero.plan.has_path() and hero.plan.start().move != Waypoint.CREEP:
			Sounds.hear("step")
	for m in world.monsters:
		if m.is_alive() and m.in_view:
			_walk(MONSTERS + m.index, view.monster_pos(m.index), delta)
	for who: int in _lunges.keys():
		_lunges[who]["age"] += delta * 1000.0
		if _lunges[who]["age"] > Tuning.f("moves", "lunge_ms"):
			_lunges.erase(who)
	for who: int in _flinches.keys():
		_flinches[who] += delta * 1000.0
		if _flinches[who] > Tuning.f("moves", "flinch_ms"):
			_flinches.erase(who)


## How far off the ground they are, in points.
func lift(who: int) -> float:
	return absf(sin(PI * _walked.get(who, 0.0) / Tuning.f("moves", "stride_mm"))) * _going.get(who, 0.0) * Tuning.f("moves", "hop_pt")


## How far they have been thrown off their spot, in points.
func shove(who: int) -> Vector2:
	var out := Vector2.ZERO
	if _lunges.has(who):
		out += _lunges[who]["way"] * sin(PI * _lunges[who]["age"] / Tuning.f("moves", "lunge_ms")) * Tuning.f("moves", "lunge_pt")
	if _flinches.has(who):
		out.x += sin(_flinches[who] * 0.06) * (1.0 - flash_age(who)) * Tuning.f("moves", "flinch_pt")
	return out


## 1 just after a hit, 0 when it's over.
func flash(who: int) -> float:
	return 1.0 - flash_age(who) if _flinches.has(who) else 0.0


func flash_age(who: int) -> float:
	return clampf(_flinches[who] / Tuning.f("moves", "flinch_ms"), 0.0, 1.0)


## True each time a foot comes down.
func _walk(who: int, at: Vector2, delta: float) -> bool:
	var gone := at.distance_to(_was.get(who, at))
	_was[who] = at
	# Blinked, or fell through a trapdoor.
	if gone > Tuning.f("moves", "jump_mm"):
		gone = 0.0
	_going[who] = move_toward(_going.get(who, 0.0), 1.0 if gone > 0.0 else 0.0, delta * Tuning.f("moves", "settle_per_s"))
	var stride := Tuning.f("moves", "stride_mm")
	var before := floori(_walked.get(who, 0.0) / stride)
	_walked[who] = _walked.get(who, 0.0) + gone
	return floori(_walked[who] / stride) > before


func _who_is_at(world: World, p: Vector2i) -> int:
	for m in world.monsters:
		if m.pos == p:
			return MONSTERS + m.index
	return -1


func _jolt(cam: MapCamera, what: String) -> void:
	if not calm:
		cam.shake_pt = maxf(cam.shake_pt, Tuning.f("moves", what + "_shake_pt"))
