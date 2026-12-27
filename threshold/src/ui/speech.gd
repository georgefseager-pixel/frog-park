class_name Speech
extends Node2D
## Speech bubbles over people's heads. They fade by themselves and never stop you tapping.

## The longest a line can be, in points. Measuring and drawing must agree.
const WIDE := 190.0

var font: Font
var _said: Array[Dictionary] = []


func say(hero: Hero, text: String) -> void:
	if text == "":
		return
	for s in _said:
		if s["hero"] == hero:
			_said.erase(s)
			break
	_said.append({"hero": hero, "text": text, "left": Tuning.f("team", "line_ms") + text.length() * Tuning.f("team", "line_ms_a_letter")})


func update(delta: float, view: WorldView, cam: MapCamera, free: Rect2) -> void:
	for n in range(_said.size() - 1, -1, -1):
		_said[n]["left"] -= delta * 1000.0
		if _said[n]["left"] <= 0.0:
			_said.remove_at(n)
			continue
		var hero: Hero = _said[n]["hero"]
		_said[n]["at"] = cam.to_screen(view.hero_pos(hero.index)) - Vector2(0, view.hero_radius_pt() + 6.0)
		_said[n]["free"] = free
	queue_redraw()


func _draw() -> void:
	var taken: Array[Rect2] = []
	for s in _said:
		if s.has("at"):
			taken.append(draw_bubble(self, font, s["text"], s["at"], s["free"], (s["hero"] as Hero).tint, minf(1.0, s["left"] / 250.0), taken))


## Draws one with its tail at a point, moved to stay inside and clear of the others.
static func draw_bubble(on: CanvasItem, f: Font, text: String, tail: Vector2, inside: Rect2, tint: int, alpha: float, taken: Array[Rect2] = []) -> Rect2:
	var size := f.get_multiline_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, WIDE, 14)
	size.x = minf(size.x, WIDE) + 2.0
	var box := Rect2(tail + Vector2(-size.x / 2.0 - 10.0, -size.y - 24.0), size + Vector2(20, 14))
	for other in taken:
		if other.grow(4).intersects(box):
			box.position.y = other.position.y - box.size.y - 6.0
	box.position = box.position.clamp(inside.position + Vector2(6, 6), (inside.end - box.size - Vector2(6, 6)).max(inside.position + Vector2(6, 6)))
	var foot := clampf(tail.x, box.position.x + 14.0, box.end.x - 14.0)
	if tail.y > box.end.y:
		on.draw_colored_polygon(PackedVector2Array([Vector2(foot - 9, box.end.y - 1), Vector2(foot + 9, box.end.y - 1), Vector2(tail.x, minf(tail.y, box.end.y + 12))]), Color(Palette.tint(tint), alpha))
	var style := StyleBoxFlat.new()
	style.bg_color = Color(Palette.PAPER, alpha)
	style.border_color = Color(Palette.tint(tint), alpha)
	style.set_border_width_all(3)
	style.set_corner_radius_all(12)
	on.draw_style_box(style, box)
	on.draw_multiline_string(f, box.position + Vector2(10, 7 + f.get_ascent(14)), text, HORIZONTAL_ALIGNMENT_LEFT, WIDE, 14, -1, Color(Palette.INK, alpha))
	return box
