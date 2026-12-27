class_name PadButton
extends Button
## A chunky button with a drawn icon, a label or both. Hold it to have it explained.

signal explain(topic: String)

var icon_name: StringName = &""
var label := ""
var accent := Palette.PAPER
var fill := Palette.BUTTON
var picked := false
## Set, but only because something earlier on the path set it.
var carried := false
var pulse := false
var note := ""
var topic := ""
var font: Font
var painter: Callable
## The sound it makes.
var hears := "tap"

## Says what a painter's picture depends on, so it's only drawn again when that changes.
var painter_key: Callable

var _drawn: Array = []
var _since := 0
var _explained := false


static func make(f: Font, icon: StringName, words: String, help: String) -> PadButton:
	var b := PadButton.new()
	b.font = f
	b.icon_name = icon
	b.label = words
	b.topic = help
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	for state: String in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(state, StyleBoxEmpty.new())
	return b


func _ready() -> void:
	button_down.connect(func() -> void:
		_since = Time.get_ticks_msec()
		_explained = false
		queue_redraw())
	button_up.connect(func() -> void: queue_redraw())
	pressed.connect(func() -> void:
		if not _explained:
			Sounds.hear(hears))


## True if this press was a hold, so the tap should be ignored.
func was_explained() -> bool:
	return _explained


func _process(_delta: float) -> void:
	if button_pressed or is_pressed():
		if not _explained and Time.get_ticks_msec() - _since > Tuning.i("touch", "hold_ms"):
			_explained = true
			explain.emit(topic)
	if pulse and is_visible_in_tree():
		queue_redraw()


## Draws it again, but only if it would look different.
func freshen() -> void:
	var now: Array = [icon_name, label, accent, fill, picked, carried, note, disabled, size, painter_key.call() if painter_key.is_valid() else null]
	if now != _drawn:
		_drawn = now
		queue_redraw()


func _draw() -> void:
	var box := StyleBoxFlat.new()
	box.set_corner_radius_all(12)
	box.bg_color = Palette.BUTTON_ON if picked else fill
	if carried:
		box.border_color = Palette.BUTTON_ON
		box.set_border_width_all(2)
	if disabled:
		box.bg_color = Color(fill, 0.4)
	elif is_pressed():
		box.bg_color = box.bg_color.lightened(0.25)
	if pulse and not disabled:
		var wave := 0.5 + 0.5 * sin(Time.get_ticks_msec() / 160.0)
		box.bg_color = fill.lerp(accent, 0.25 + 0.3 * wave)
		box.border_color = accent
		box.set_border_width_all(2)
	draw_style_box(box, Rect2(Vector2.ZERO, size))
	var ink := Palette.INK if picked else accent
	if disabled:
		ink = Color(ink, 0.35)
	var c := size / 2.0
	if painter.is_valid():
		painter.call(self, ink)
		return
	var both := icon_name != &"" and label != ""
	if icon_name != &"":
		var r := minf(size.x, size.y) * (0.24 if both else 0.28)
		Icons.draw_named(self, icon_name, c + (Vector2(0, -8) if both else Vector2.ZERO), r, ink)
	if label != "":
		var letters := 11 if both else 15
		while letters > 9 and font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, letters).x > size.x - 8.0:
			letters -= 1
		Icons.text(self, font, c + (Vector2(0, size.y / 2.0 - 10.0) if both else Vector2.ZERO), label, letters, ink)
	if note != "" and size.x > 130.0 and icon_name == &"":
		Icons.text(self, font, Vector2(c.x, size.y - 9.0), note, 9, Color(ink, 0.6))
	elif note != "":
		Icons.text(self, font, Vector2(size.x - 16, 12), note, 12, ink)
