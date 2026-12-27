class_name RoomList
extends CanvasLayer
## Picks a test room. Only here until there are real floors.

signal chosen(path: String)

const FOLDER := "res://data/rooms"

var _back := ColorRect.new()


static func paths() -> PackedStringArray:
	var out := PackedStringArray(["res://data/maps/training.json"])
	for n in range(1, 100):
		var path := "%s/room%d.json" % [FOLDER, n]
		if not FileAccess.file_exists(path):
			break
		out.append(path)
	return out


func setup(font: Font, screen: Vector2) -> void:
	layer = 10
	_back.color = Color(Palette.INK, 0.9)
	_back.size = screen
	_back.gui_input.connect(func(e: InputEvent) -> void:
		if e is InputEventScreenTouch and not (e as InputEventScreenTouch).pressed:
			queue_free())
	add_child(_back)
	var all := paths()
	var columns := 2 if screen.x < screen.y else 4
	var gap := 8.0
	var wide := minf((screen.x - gap * (columns + 1)) / columns, 190.0)
	var tall := 54.0
	var rows := ceili(all.size() / float(columns))
	var corner := Vector2((screen.x - columns * (wide + gap) + gap) / 2.0, maxf((screen.y - rows * (tall + gap)) / 2.0, gap))
	for n in all.size():
		var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(all[n]))
		var b := PadButton.make(font, &"", data["name"], "")
		b.position = corner + Vector2((n % columns) * (wide + gap), (n / columns) * (tall + gap))
		b.size = Vector2(wide, tall)
		b.pressed.connect(func() -> void:
			chosen.emit(all[n])
			queue_free())
		_back.add_child(b)
