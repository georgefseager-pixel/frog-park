class_name Chicken
extends RefCounted
## It runs about. Goblins can't help themselves.

var pos: Vector2i
var goal: Vector2i
var left_ms: int = 0
var think_ms: int = 0
var cluck_ms: int = 0
var turns: int = 0
## Nobody can lay a hand on it for this long.
var slippery_ms: int = 0


## False once it's gone.
func step(w: World) -> bool:
	var ms := Tuning.shared().step_ms
	left_ms -= ms
	slippery_ms = maxi(0, slippery_ms - ms)
	if left_ms <= 0:
		return false
	think_ms -= ms
	cluck_ms -= ms
	if cluck_ms <= 0:
		cluck_ms = Tuning.i("chicken", "cluck_every_ms")
		w.make_noise(pos, Tuning.i("chicken", "cluck_mm"))
	if think_ms <= 0 or pos == goal:
		think_ms = Tuning.i("chicken", "turn_every_ms")
		_pick_goal(w)
	var gap := FloorMap.length(goal - pos)
	var far := Tuning.i("chicken", "speed_mm_s") * ms / 1000
	pos = goal if gap <= far else pos + (goal - pos) * far / gap
	return true


## Away from the nearest goblin, more or less. A chicken never goes quite straight.
func _pick_goal(w: World) -> void:
	turns += 1
	var chaser: Monster = null
	for m in w.monsters:
		if m.is_alive() and m.has_flag("loves_chickens") and (chaser == null or FloorMap.length(m.pos - pos) < FloorMap.length(chaser.pos - pos)):
			chaser = m
	var away := Angles.of(pos - chaser.pos) if chaser != null and chaser.pos != pos else turns * 1370
	for n in 8:
		var way := Angles.radians(away + (450 if turns % 2 == 0 else -450) + n * 900 * (1 if turns % 2 == 0 else -1))
		var hop := Tuning.i("chicken", "hop_mm")
		var to := pos + Vector2i(roundi(cos(way) * hop), roundi(sin(way) * hop))
		if w.map.is_clear(pos, to):
			goal = to
			return
	goal = pos
