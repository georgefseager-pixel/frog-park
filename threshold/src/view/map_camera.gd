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
	centre -= by_pt * 1000.0 / pt_per_m
	_hold_still()


func zoom_at(screen: Vector2, factor: float) -> void:
	var under := to_mm(screen)
	pt_per_m = clampf(pt_per_m * factor, Tuning.f("camera", "min_pt_per_m"), Tuning.f("camera", "max_pt_per_m"))
	centre += under - to_mm(screen)
	_hold_still()


func _hold_still() -> void:
	centre = centre.clamp(Vector2.ZERO, _bounds)
	_want_centre = centre
	_want_scale = pt_per_m


func jump_to(mm: Vector2, scale_pt: float = 0.0) -> void:
	centre = mm
	if scale_pt > 0.0:
		pt_per_m = scale_pt
	_hold_still()


func glide_to(mm: Vector2, scale_pt: float = 0.0) -> void:
	_want_centre = mm.clamp(Vector2.ZERO, _bounds)
	_want_scale = scale_pt if scale_pt > 0.0 else _want_scale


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
	var ease := 1.0 - exp(-delta * Tuning.f("camera", "ease_per_s"))
	centre = centre.lerp(_want_centre, ease)
	shake_pt *= exp(-delta * Tuning.f("moves", "shake_fades_per_s"))
	pt_per_m = lerpf(pt_per_m, _want_scale, ease)
