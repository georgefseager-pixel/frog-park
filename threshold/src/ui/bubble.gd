class_name Bubble
extends Control
## A line or two of text on a light card.

const SIZE := 14
const PAD := Vector2(12, 8)

var font: Font
var text := ""


func say(words: String, most_wide: float) -> void:
	text = words
	var room := most_wide - PAD.x * 2.0
	var wide := minf(font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, SIZE).x + 1.0, room)
	size = font.get_multiline_string_size(text, HORIZONTAL_ALIGNMENT_CENTER, wide, SIZE).ceil() + PAD * 2.0
	size.x = wide + PAD.x * 2.0
	queue_redraw()


func _draw() -> void:
	var box := StyleBoxFlat.new()
	box.bg_color = Palette.PAPER
	box.set_corner_radius_all(12)
	draw_style_box(box, Rect2(Vector2.ZERO, size))
	draw_multiline_string(font, PAD + Vector2(0, font.get_ascent(SIZE)), text, HORIZONTAL_ALIGNMENT_CENTER, size.x - PAD.x * 2.0, SIZE, -1, Palette.INK)
