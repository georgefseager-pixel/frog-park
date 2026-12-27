class_name RoomList
extends CanvasLayer
## The menu behind the floor's name: carry on, start a new run, or try a practice room.

signal chosen(path: String)
signal new_run

const FOLDER := "res://data/rooms"

var _back := ColorRect.new()
var _font: Font
var _sure := false


static func paths() -> PackedStringArray:
	var out := PackedStringArray(["res://data/maps/training.json"])
	for n in range(1, 100):
		var path := "%s/room%d.json" % [FOLDER, n]
		if not FileAccess.file_exists(path):
			break
		out.append(path)
	return out


## `run` is what to call going back to the run, or "" when there isn't one.
func setup(font: Font, screen: Vector2, build: String, run: String) -> void:
	layer = 10
	_font = font
	_back.color = Color(Palette.INK, 0.94)
	_back.size = screen
	_back.gui_input.connect(func(e: InputEvent) -> void:
		if e is InputEventScreenTouch and not (e as InputEventScreenTouch).pressed:
			queue_free())
	_back.draw.connect(func() -> void:
		Icons.text(_back, font, Vector2(screen.x / 2.0, _back.size.y - 14.0), "build " + build, 11, Color(Palette.PAPER, 0.5)))
	add_child(_back)
	var all := paths()
	var columns := 2 if screen.x < screen.y else 5
	var gap := 6.0
	var wide := minf((screen.x - gap * (columns + 1)) / columns, 190.0)
	var rows := ceili(all.size() / float(columns)) + 2
	var tall := minf((screen.y - 90.0) / rows - gap, 50.0)
	var left := (screen.x - columns * (wide + gap) + gap) / 2.0
	var top := maxf((screen.y - rows * (tall + gap)) / 2.0, 48.0)
	var half := (columns * (wide + gap) - gap * 2.0) / 2.0
	var fresh := _add("New run", Rect2(left + (half + gap if run != "" else 0.0), top, half if run != "" else half * 2.0 + gap, tall), Callable())
	fresh.pressed.connect(func() -> void:
		# Starting again throws the old run away, so it takes two taps.
		if _sure or run == "":
			new_run.emit()
			queue_free()
		_sure = true
		fresh.label = "Sure? Tap again"
		fresh.fill = Palette.DANGER
		fresh.queue_redraw())
	if run != "":
		_add(run, Rect2(left, top, half, tall), func() -> void: chosen.emit("")).fill = Palette.GO.darkened(0.35)
	top += tall + gap
	var third := (half * 2.0 - gap) / 3.0
	_add_switch("Sound", Rect2(left, top, third, tall), func() -> bool: return Sounds.sound_on, Sounds.set_sound)
	_add_switch("Music", Rect2(left + third + gap, top, third, tall), func() -> bool: return Sounds.music_on, Sounds.set_music)
	_add_switch("Hints", Rect2(left + (third + gap) * 2.0, top, third, tall), Guide.is_on, Guide.turn)
	top += tall + gap * 3.0
	for n in all.size():
		var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(all[n]))
		_add(data["name"], Rect2(left + (n % columns) * (wide + gap), top + (n / columns) * (tall + gap), wide, tall), func() -> void: chosen.emit(all[n]))


## Something that is either on or off. The menu stays open.
func _add_switch(what: String, box: Rect2, is_on: Callable, turn: Callable) -> void:
	var b := _add("", box, Callable())
	var show_it := func() -> void:
		b.label = "%s %s" % [what, "on" if is_on.call() else "off"]
		b.accent = Palette.PAPER if is_on.call() else Color(Palette.PAPER, 0.45)
		b.queue_redraw()
	b.pressed.connect(func() -> void:
		turn.call(not is_on.call())
		show_it.call())
	show_it.call()


func _add(words: String, box: Rect2, act: Callable) -> PadButton:
	var b := PadButton.make(_font, &"", words, "")
	b.position = box.position
	b.size = box.size
	if act.is_valid():
		b.pressed.connect(func() -> void:
			act.call()
			queue_free())
	_back.add_child(b)
	return b
