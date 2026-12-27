class_name MapCamera
extends RefCounted
## Which part of the floor is on screen. The world is drawn in centimetres.

const CM := 0.1

## The part of the screen that isn't covered by the panel, in points.
var area := Rect2(0, 0, 390, 500)
var centre := Vector2.ZERO
var pt_per_m := 30.0
var _want_centre := Vector2.ZERO
var _want_scale := 30.0
var _bounds: Vector2
## On a raid: the smallest it gets, and never showing more than a little past the edge of the
## map. 0 for the old floors, which can be pushed about freely.
var least := 0.0
## How fast the map is still sliding after a flick, in points a second.
var _slide := Vector2.ZERO
## How hard the picture is shaking.
var shake_pt := 0.0


func _init(map: FloorMap) -> void:
	_bounds = Vector2(map.size_mm())
	pt_per_m = Tuning.f("camera", "start_pt_per_m")
	_want_scale = pt_per_m


## Points on screen for each centimetre of dungeon.
func scale() -> float:
	return pt_per_m / 100.0


func to_screen(mm: Vector2) -> Vector2:
	return area.get_center() + (mm - centre) * pt_per_m / 1000.0


func to_mm(screen: Vector2) -> Vector2:
	return centre + (screen - area.get_center()) * 1000.0 / pt_per_m


func canvas() -> Transform2D:
	var ms := float(Time.get_ticks_msec())
	return Transform2D(0.0, Vector2.ONE * scale(), 0.0, to_screen(Vector2.ZERO) + Vector2(sin(ms * 0.071), cos(ms * 0.093)) * shake_pt)


func pan(by_pt: Vector2) -> void:
	_slide = Vector2.ZERO
	centre -= by_pt * 1000.0 / pt_per_m
	_hold_still()


func zoom_at(screen: Vector2, factor: float) -> void:
	_slide = Vector2.ZERO
	var under := to_mm(screen)
	pt_per_m = clampf(pt_per_m * factor, least if least > 0.0 else Tuning.f("camera", "min_pt_per_m"), Tuning.f("camera", "max_pt_per_m"))
	centre += under - to_mm(screen)
	_hold_still()


func _hold_still() -> void:
	centre = _kept_in(centre, pt_per_m)
	_want_centre = centre
	_want_scale = pt_per_m


func _kept_in(mm: Vector2, at_scale: float) -> Vector2:
	if least <= 0.0:
		return mm.clamp(Vector2.ZERO, _bounds)
	var half := area.size / 2.0 * 1000.0 / at_scale
	var past := Tuning.f("camera", "past_edge_mm")
	for k in 2:
		var low := half[k] - past
		var high := _bounds[k] - half[k] + past
		mm[k] = _bounds[k] / 2.0 if low > high else clampf(mm[k], low, high)
	return mm


## Lets go of the map while it's moving.
func flick(pt_a_second: Vector2) -> void:
	_slide = pt_a_second.limit_length(Tuning.f("camera", "fastest_flick"))


func stop() -> void:
	_slide = Vector2.ZERO


## Gets all of these on screen, moving and zooming out no more than it has to. `closer` is
## how close it may come if it's further out than that.
func frame(spots: Array[Vector2], margin: float, closer: float = 0.0) -> void:
	if spots.is_empty():
		return
	var box := Rect2(spots[0], Vector2.ZERO)
	for p in spots:
		box = box.expand(p)
	var room := area.size - Vector2.ONE * margin * 2.0
	var fits := minf(room.x / maxf(box.size.x, 1.0), room.y / maxf(box.size.y, 1.0)) * 1000.0
	var want := clampf(maxf(pt_per_m, closer), least, maxf(fits, least))
	var half := room / 2.0 * 1000.0 / want
	var to := box.get_center()
	if is_equal_approx(want, pt_per_m):
		# Only as far as it takes.
		for k in 2:
			if half[k] * 2.0 >= box.size[k]:
				to[k] = clampf(centre[k], box.end[k] - half[k], box.position[k] + half[k])
	glide_to(to, want)


func jump_to(mm: Vector2, scale_pt: float = 0.0) -> void:
	centre = mm
	if scale_pt > 0.0:
		pt_per_m = scale_pt
	_hold_still()


func glide_to(mm: Vector2, scale_pt: float = 0.0) -> void:
	_slide = Vector2.ZERO
	_want_scale = scale_pt if scale_pt > 0.0 else _want_scale
	_want_centre = _kept_in(mm, _want_scale)


## The whole floor, kept clear of the buttons along the top.
func fit_scale() -> float:
	return minf(area.size.x / _bounds.x, (area.size.y - Tuning.f("camera", "top_pt")) / _bounds.y) * 1000.0


func middle() -> Vector2:
	return _bounds / 2.0 - Vector2(0, Tuning.f("camera", "top_pt") / 2.0 * 1000.0 / fit_scale())


## Brings a spot into view if it is hidden, without moving otherwise.
func reveal(mm: Vector2, margin: float) -> void:
	var p := to_screen(mm)
	var room := area.grow(-margin)
	var fixed := p.clamp(room.position, room.end)
	if fixed != p:
		glide_to(centre + (p - fixed) * 1000.0 / pt_per_m)


func update(delta: float) -> void:
	if _slide != Vector2.ZERO:
		var now := _slide * exp(-delta * Tuning.f("camera", "slide_fades_per_s"))
		pan(_slide * delta)
		_slide = now if now.length() > Tuning.f("camera", "slide_least") else Vector2.ZERO
	var ease := 1.0 - exp(-delta * Tuning.f("camera", "ease_per_s" if least <= 0.0 else "glide_per_s"))
	centre = centre.lerp(_want_centre, ease)
	shake_pt *= exp(-delta * Tuning.f("moves", "shake_fades_per_s"))
	pt_per_m = lerpf(pt_per_m, _want_scale, ease)
