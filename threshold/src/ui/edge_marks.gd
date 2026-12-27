class_name EdgeMarks
extends Control
## Little arrows at the edge of the map for people who are off the screen: your own team, and
## any guard who has seen you. Tap one to go and look.

const NOBODY := Vector2(-1, -1)

var _session: Session
var _cam: MapCamera
var _view: WorldView
## [{at, mm}] for what was last drawn.
var _marks: Array[Dictionary] = []


func setup(s: Session, camera: MapCamera, v: WorldView) -> void:
	_session = s
	_cam = camera
	_view = v
	mouse_filter = Control.MOUSE_FILTER_IGNORE


## What the arrow under a finger points at, or NOBODY.
func under(p: Vector2) -> Vector2:
	for mark in _marks:
		if (mark["at"] as Vector2).distance_to(p) < Tuning.f("raid_touch", "hero_pt"):
			return mark["mm"]
	return NOBODY


func _draw() -> void:
	_marks.clear()
	for h in _session.world.heroes:
		if h.is_alive():
			_mark(_view.hero_pos(h.index), Palette.hero(h.index), h.index)
	for m in _session.world.monsters:
		if m.is_alive() and m.in_view and not m.is_calm():
			_mark(_view.monster_pos(m.index), Palette.DANGER, -1)


func _mark(mm: Vector2, color: Color, hero: int) -> void:
	var p := _cam.to_screen(mm)
	if _cam.area.grow(6.0).has_point(p):
		return
	var room := _cam.area.grow(-20.0)
	# Clear of the buttons along the top.
	room.position.y += Tuning.f("camera", "top_pt")
	room.size.y -= Tuning.f("camera", "top_pt")
	var at := p.clamp(room.position, room.end)
	for other in _marks:
		if (other["at"] as Vector2).distance_to(at) < 26.0:
			at.x += 28.0 if at.x < room.get_center().x else -28.0
	_marks.append({"at": at, "mm": mm})
	var way := (p - at).normalized()
	var side := way.orthogonal()
	for ink in 2:
		var r := 15.0 if ink == 0 else 12.0
		var fill := Palette.INK if ink == 0 else color
		draw_circle(at, r, fill)
		draw_colored_polygon(PackedVector2Array([at + way * r * 1.55, at + side * r * 0.8 + way * r * 0.5, at - side * r * 0.8 + way * r * 0.5]), fill)
	if hero >= 0:
		draw_colored_polygon(Icons.hero_mark(hero, at, 6.0), Palette.PAPER)
	else:
		Icons.text(self, _view.font, at, "!", 15, Palette.PAPER)
